import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { DIST, PUBLIC, ROOT, SRC } from "./lib/paths.mjs";

function draftBlogSlugs() {
  const blogDir = join(ROOT, "content", "blog");
  if (!existsSync(blogDir)) return new Set();
  const slugs = new Set();
  for (const file of readdirSync(blogDir)) {
    if (!file.endsWith(".md")) continue;
    const raw = readFileSync(join(blogDir, file), "utf8");
    if (/^draft:\s*true\s*$/m.test(raw)) slugs.add(file.slice(0, -3));
  }
  return slugs;
}

function sha10(text) {
  return createHash("sha256").update(text).digest("hex").slice(0, 10);
}

/**
 * Split src/styles.css into dist/css/styles.css (core) plus per-section
 * bundles delimited by `/* @bundle:name *\/` ... `/* @end:name *\/`.
 */
export function buildCssBundles() {
  const raw = readFileSync(join(SRC, "styles.css"), "utf8");
  const bundles = new Map();
  const core = raw.replace(
    /\/\*\s*@bundle:([a-z0-9-]+)\s*\*\/([\s\S]*?)\/\*\s*@end:\1\s*\*\//g,
    (_, name, chunk) => {
      bundles.set(name, (bundles.get(name) ?? "") + chunk.trim() + "\n");
      return "";
    },
  );
  const cssDir = join(DIST, "css");
  mkdirSync(cssDir, { recursive: true });
  const hashes = {};
  writeFileSync(join(cssDir, "styles.css"), core, "utf8");
  hashes["styles.css"] = sha10(core);
  for (const [name, content] of bundles) {
    const filename = `${name}.css`;
    writeFileSync(join(cssDir, filename), content, "utf8");
    hashes[filename] = sha10(content);
  }
  return hashes;
}

export function prepareDist() {
  const excludeDrafts = process.env.BLOG_DRAFTS !== "1";
  const hiddenBlogDirs = excludeDrafts ? draftBlogSlugs() : new Set();

  mkdirSync(DIST, { recursive: true });
  for (const entry of readdirSync(DIST)) {
    rmSync(join(DIST, entry), { recursive: true, force: true });
  }
  cpSync(PUBLIC, DIST, {
    recursive: true,
    filter: (src) => {
      if (!hiddenBlogDirs.size) return true;
      const rel = relative(PUBLIC, src).replaceAll("\\", "/");
      for (const slug of hiddenBlogDirs) {
        if (rel === `assets/blog/${slug}` || rel.startsWith(`assets/blog/${slug}/`)) {
          return false;
        }
      }
      return true;
    },
  });
  const cssHashes = buildCssBundles();
  cpSync(join(ROOT, "content", "llms.txt"), join(DIST, "llms.txt"));
  writeFileSync(join(DIST, ".nojekyll"), "");
  return { cssHashes };
}
