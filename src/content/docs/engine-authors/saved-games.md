---
title: "Saved games and game libraries"
description: "What the engine writes in a saved game, what the game library writes, and who owns versions and migration."
---

This page is for authors of game libraries (the `gamex86.dll` of a mod, or a native 64-bit library such as kp-mod's) and
for engine programmers.

## Who writes what

A saved game is a folder under `save` in the game directory: `save\current` while playing, and a copy for each named
save. The engine writes two of its files; the game library writes the rest, through four calls of the game interface:

| File | Written by | Holds |
|---|---|---|
| `server.ssv` | the engine | a comment, the map command, and the latched settings (`deathmatch`, `skill`, `maxclients` and the like) |
| `<map>.sv2` | the engine | the map's configuration strings and which area portals are open |
| `game.ssv` | the game library (`WriteGame`, `ReadGame`) | the state kept between levels: the players' health, inventory and other persistent data |
| `<map>.sav` | the game library (`WriteLevel`, `ReadLevel`) | the entities of one level and the level's own state |

The engine gives the library a file name and the library reads or writes that file itself. The engine does not open
`game.ssv` or `<map>.sav`, does not stamp them, and does not compare them with the library that is loaded.

## Who owns the format

**A save belongs to the game library that wrote it.** The format of `game.ssv` and `<map>.sav` is the library's; so are
its versions and the migration of old saves. Community Kingpin adds no version check, no refusal and no conversion of
its own. A library that is changed in a way that changes its files is expected to deal with the old files itself:

- Put a stamp at the start of each file you write: a format version of your own, and what the layout depends on (the
  size of a pointer and of the structures written, for a library that writes its structures as they are in memory).
- When you read a file, compare the stamp. If the file is one you can convert, convert it. If it is not, refuse it with
  an error message that says what is wrong (`gi.error`, as the Quake II game library does for a save from an older version), before changing any game state.

A native 64-bit library that writes the game's structures in memory writes different files from the 32-bit library,
because pointers and many structures differ in size. Authors who ship such a library own the stamping and the migration
from the 32-bit library's saves, if they want to offer it. kp-mod already stamps its saves.
