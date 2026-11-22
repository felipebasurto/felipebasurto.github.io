---
title: "You never really quit Minecraft"
description: "I discovered Minecraft at twelve on version 1.0.0 and had not written Java since a university chess assignment. A coding agent built Warbands from scratch: the code, the pixel art, an in-game guide, 30 enemy camp layouts, four bosses and its own automated tests. I did not read a single line of code."
summary: "How a coding agent built and tested an Age of Empires-style Minecraft mod from scratch, and what came out the other side."
date: 2026-11-22
cover: /assets/blog/you-never-really-quit-minecraft/cover.svg
og_image: /assets/blog/you-never-really-quit-minecraft/og.png
cover_alt: "A blocky 3D Minecraft soldier outlined in green, with dashed red and gray copies behind it."
tags: Minecraft, AI agents, Game development
draft: false
---

I discovered Minecraft on version 1.0.0. I was around twelve. I watched every modded series Willyrex and Alexelcapo put out: BuildCraft, IndustrialCraft, Thaumcraft, all of it. I hosted servers for my friends over LogMeIn Hamachi, spun up a Bukkit server just to get WorldEdit, and played CaptainSparklez parodies on repeat.

![Windows 7 desktop running Minecraft 1.0.0 with the BuildCraft mod in December 2011](/assets/blog/you-never-really-quit-minecraft/minecraft-1-0-buildcraft.webp "Peak 2011: Windows 7, Fraps, Skype, INVedit, and a YouTube tutorial for installing BuildCraft on Minecraft 1.0.0.")

Then one day you park it for an indeterminate number of years, because **you never really quit Minecraft**. Everyone comes back for one reason or another. This time I barely played at all and had more fun modding it than playing. *I guess we get older.*

## Back to Java, without reading a line

I had not written Java since university, when an assignment had me build a chess game by hand, long before coding agents existed. I shared my code with a few classmates and the professor caught them copying because they only renamed the variables. I got away with it by sheer luck. Later I took a Data Structures class in Java, and I remember none of it.

This time **I did not write or read a single line of code**. Two weeks after my first message to a coding agent, Warbands was live on [CurseForge](https://www.curseforge.com/minecraft/mc-mods/warbands), **100% agent-made**: the code, the pixel art, the buildings, the in-game guide, thirty enemy camp layouts, four bosses and the test suite.

## "please understand how to make a minecraft mod"

My first message *did not even ask for a mod*. I told Claude Code I wanted to build Minecraft mods with AI, and asked it to learn how modern Minecraft modding works before writing anything.

That mattered because a recent Minecraft update renamed the game's internal classes and methods. Mod code Claude remembered from older versions would not compile, and even parts of the official online guides were already out of date.

Instead of guessing from memory, the agent installed Java locally, found the current mod loader versions on its own, and booted a throwaway mod without opening a game window. Whenever it needed to use a Minecraft class, it checked the real compiled game files directly. Online docs became a hint, and **the game's own files became the truth**.

{{FIG_WARBANDS_TRUTH}}

## From a ramble to a rough prototype

Once the setup booted, I rambled out loud about the game: place a building, deposit food, wood, stone and gold, and train soldiers that follow you into battle. I asked Claude for ten multiple-choice questions, took most of its recommendations, and approved the design doc it wrote.

I did not want custom combat AI written from scratch, so I told it to reuse existing Minecraft mobs. **My soldiers started as wolves in armor**, with archers adapted from skeleton bow behavior. Day 1 gave us two rough units and a two-button menu.

{{FIG_WARBANDS_WOLVES}}

![Two early soldiers, one red, one green](/assets/blog/you-never-really-quit-minecraft/militia-and-archer-v1.webp "Day 1 in-game: the first two prototype units, Militia and Archer.")

![Town Center menu with two unit buttons](/assets/blog/you-never-really-quit-minecraft/town-center-menu-v1.webp "The first Town Center menu, before ages, queues or upgrades existed.")

## Playing the game itself

Writing the mod was only half the job. The agent needed to verify that it worked, and it cannot use a mouse and keyboard. So it wrote **a scripted player**: an automated test that boots a real singleplayer world, places a Town Center, deposits resources, trains soldiers, opens every menu and guide page, and saves screenshots. Then the agent opens those screenshots and checks them visually.

Early runs caught bugs in the test script itself. A menu opened out of reach, and one run passed every check and hung on exit until the agent inspected the JVM threads and killed the stuck command.

When the mod added ages that take a minute to research, the test suite grew to more than five minutes per run. I asked the agent to speed it up. It read its timing logs and saw that a 60-second research timer was *literally waiting 60 real-world seconds*. It rewrote the test to run each building's internal tick loop directly instead of waiting in real time.

{{FIG_WARBANDS_TEST}}

The next run finished in **49 seconds** with more checks. Soon the suite ran **197 automated checks**, photographed every screen, and left **207 screenshots taking up 54 MB** on my Mac.

{{FIG_WARBANDS_BUGS}}

![Mosaic of 96 screenshots taken by the coding agent during Warbands tests](/assets/blog/you-never-really-quit-minecraft/agent-screenshots-wall.webp "A slice of the 207 screenshots (54 MB) the agent saved on my Mac while testing Warbands.")

## Drawing its own art, pixel by pixel

A mod needs item icons, block textures and a skin for every soldier. In Minecraft, a block is wrapped in flat 16x16 PNGs, and a soldier skin is a flat 64x64 pixel grid split into rectangles for each side of the head, torso, arms and legs, plus an overlay layer for helmets, hoods and quivers.

![Anatomy of a 16x16 Minecraft grass block texture and a 64x64 Militia skin](/assets/blog/you-never-really-quit-minecraft/texture-anatomy.webp "How Minecraft art works: flat 16x16 block textures on the left, and a 64x64 soldier skin grid on the right.")

The agent wrote a Python script to paint every texture from scratch, with **no image editor and no image library**. For each side of a soldier's body, it drew small character grids where every letter maps to a color or a tiny pattern for chainmail rings and quilted cloth, plus subtle pixel noise so flat areas look like Minecraft cloth and metal. The script then wrote those pixels straight into PNG files byte by byte.

To check its own work, it stitched enlarged contact sheets, opened them as images, and redrew whatever looked wrong. On the first pass, the blueprint icons looked like the letter "A". Recoloring enemy skins took three tries because one color rule accidentally dyed a soldier's blond hair red. Round by round, combining its own visual checks with my feedback, it refined the helmets, chainmail, belts and emblems.

## Seeing its own buildings

Buildings are generated in Python too, block by block, into the structure files Minecraft loads.

Once I started playing, I sent feedback the way players do: the Barracks looked terrible, and the Stable was way too plain.

Launching Minecraft every time you adjust a roof is slow. So the agent wrote its own isometric renderer: a Python script that reads the generated building, applies Minecraft's real block textures, and draws it in **about a second**.

![Four buildings in isometric view](/assets/blog/you-never-really-quit-minecraft/iso-render.webp "Town Center, Barracks, Blacksmith and Stable rendered in about a second by the agent's isometric preview script.")

One look at the first render explained my complaint. The Barracks was *a three-block-high plank box under a pyramid roof*. The agent rebuilt four buildings in one session, checking every tweak in its renderer first and in the real game second.

![Barracks changing from plank box to hall](/assets/blog/you-never-really-quit-minecraft/barracks-morph.webp "The Barracks rebuilt from a plain plank box into a proper hall.")

## Playtesting, complaints and fuzzing

Once those tools existed, my role was simple: play the mod while the agent watched the live game log, and send back bugs and rough notes. After one hour-long session, the agent ran **three read-only passes in parallel** to trace every complaint to its cause. Several bugs turned out to be quirks of vanilla Minecraft, like soldiers attacking without swinging their arms because the game only animates swings for monsters and players.

For the enemy camps, hand-testing was not enough. The agent wrote a fuzz test that spawns all 30 camp layouts across different terrain until zero placement bugs remained.

{{FIG_WARBANDS_FUZZ}}

![Isometric views of enemy camps cycling](/assets/blog/you-never-really-quit-minecraft/camps-carousel.webp "Enemy camp layouts cycled through the isometric renderer before fuzz-testing them across terrain.")

## Inside Warbands

![Four-step Warbands loop: Build, Stock, Train, Grow](/assets/blog/you-never-really-quit-minecraft/the-path.webp "The four-step Warbands loop: Build, Stock, Train, Grow.")

![Town Center rising on bare grass](/assets/blog/you-never-really-quit-minecraft/town-center-rises.webp "Placing a blueprint constructs the Town Center block by block in front of you.")

![Age of Empires resource and town loop](/assets/blog/you-never-really-quit-minecraft/aoe-loop.webp "Stock food, wood, stone and gold, advance ages and march troops out of your town.")

As you advance from the Village Age through the Feudal Age to the Castle Age, your Town Center upgrades from timber to stone to blackstone. Each age adds new buildings, training queues, Watch Tower garrisons and Blacksmith upgrades. Compare these late-stage screens to the *two-button menu* from Day 1.

![Town progression across three ages](/assets/blog/you-never-really-quit-minecraft/three-ages.webp "A town evolving from Village Age timber to Feudal stonework and Castle Age blackstone defenses.")

![Menus for Barracks, Archery Range, Stable, Watch Tower and Blacksmith](/assets/blog/you-never-really-quit-minecraft/phase2-menus.webp "Late-stage town menus: training queues, Watch Tower garrison slots and Blacksmith upgrades.")

Because a mod this size is hard to learn blind, I asked the agent to create an **in-game guide book**. Without it, a new player had no way to know what to build first, how resources work, or how to command troops. The result surprised me: custom pixel-art step-by-step illustrations with no baked-in text so they work in both English and Spanish, paired with item icons and clean page layouts inside a custom Minecraft screen. *I still do not know how it pulled that off so well.*

![Six pages of the in-game guide](/assets/blog/you-never-really-quit-minecraft/guide-pages.webp "Pages from the in-game Warbands handbook, with custom pixel-art illustrations drawn by the agent.")

## Your army

Each age adds units with clear roles and counters: frontline Militia, tower-garrisoning Archers, anti-cavalry Spearmen, long-range Crossbowmen, armored mounted Knights and rolling Battering Rams built to smash fortress gates.

![Grid of six trainable Warbands units](/assets/blog/you-never-really-quit-minecraft/units-grid.webp "All six trainable units across the three ages: roles, counters, resource costs and training times.")

In the field, the War Horn switches your army between three stances on the fly before you march on a fortress or hold off a night raid.

{{FIG_WARBANDS_HORN}}

![Army lined up with War Horn HUD](/assets/blog/you-never-really-quit-minecraft/war-horn-hud.webp "Holding the War Horn to command your formation in front of a Castle Age Town Center.")

![Animated battle between armies](/assets/blog/you-never-really-quit-minecraft/battle-loop.webp "Melee and ranged units clashing in real time outside stone walls.")

## Enemy camps and warlords

Enemy camps are the most fun part of Warbands, so I put a lot of emphasis on them. You buy a War Map at your Town Center, march your army out into the world, fight through defenses and traps, clear the garrison and claim the camp's standard for resources, trophies and a War Chest.

The finished mod ships with **11 camp types** across **3 ages**, with **30 handcrafted layouts** in total:

{{FIG_WARBANDS_CAMP_TIERS}}

Each camp prefers matching biomes, hides a themed loot stash inside its walls, scales dynamically to your party, and comes wired with working redstone defenses. Taking a Feudal or Castle camp also triggers a revenge raid on your town the next night.

{{FIG_WARBANDS_TRAPS}}

![Raider squad with boss bar approaching town](/assets/blog/you-never-really-quit-minecraft/raid-boss-bar.webp "A revenge raid marching on your town with armored cavalry, a battering ram and a raid boss bar.")

**Every single one of these camps was designed and built 100% by the AI.** I did not place a single block. I am still amazed that a coding agent writing Python scripts can build structures with this much taste, proportion and architectural detail on its own. *I would have done a much worse job myself.*

![Grid of twelve AI-built enemy camps](/assets/blog/you-never-really-quit-minecraft/camps-grid.webp "Twelve of the 30 enemy camp layouts, generated block by block in Python across Village, Feudal and Castle ages.")

![Frozen Outpost camp in snowy hills](/assets/blog/you-never-really-quit-minecraft/camp-frozen-outpost.webp "A Frozen Outpost spawned in a real snowy biome next to a river.")

Each Castle-age camp is led by a named warlord with a distinct look, combat role and signature drop. Three are mini-bosses guarding their strongholds. **Warlord Vorak** in the Raider Keep is a full **three-phase boss** with a red health bar, a war cry that buffs his garrison, a charge and a ground slam.

![Grid of four named Warbands bosses and their drops](/assets/blog/you-never-really-quit-minecraft/bosses-grid.webp "The four Castle-age warlords, what each one does in combat, and the named weapons and armor they drop.")

## The trailer

Even the CurseForge screenshots and launch trailer came out of the same test script: switch to spectator mode, hide the HUD, stage a battle at sunset and capture the frames automatically.

![Two armies face each other in Minecraft at sunset](/assets/blog/you-never-really-quit-minecraft/war.webp "Staged sunset battle between two armies, captured automatically by the test script.")

{{FIG_WARBANDS_TRAILER}}

## What made it work

I sent messages, played the game, and picked between options. By day four the mod reached **13,984 lines of Java**, and I had not written or read any of it. Two things made that possible:

{{FIG_WARBANDS_TAKEAWAYS}}

The buildings got good the day the agent could see them, and so did the skins, the guide, the menus and the camps.

Warbands is a beta on [CurseForge](https://www.curseforge.com/minecraft/mc-mods/warbands). Dedicated servers and co-op are untested, and the [source](https://github.com/felipebasurto/warbands) is public if you want to find the bugs I have not met.

*I still have not touched Java since that chess assignment.*

{{FIG_WARBANDS_AURA}}
