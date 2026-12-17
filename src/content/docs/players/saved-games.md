---
title: "Saved games"
description: "Which saved games load where: a save belongs to the game library that wrote it."
---

A saved game is written by the game library, not by the engine: `gamex86.dll` for the original game, or the library of
the mod you are playing. The engine writes two small files of its own (the map command and the server's settings, and
the map's configuration), and leaves the rest to the library. Saves go in the `save` folder of the game folder you are
playing (`main\save`, or the mod's own folder).

**A save belongs to the game library that wrote it.** Community Kingpin hands a save to the library to read and does not
look inside it. Whether a save loads is therefore the library's matter:

- A save from the original game's `gamex86.dll` loads with that same library, in Community Kingpin as in Kingpin 1.21.
- A save made with one version of a mod's library may not load with another version of the mod. When you update a mod,
  finish the level you are on first, or keep a copy of the `save` folder.
- A 32-bit library and a 64-bit library write different files, because the game's data takes different space in each.
  A save from one is not read by the other unless the library's author says it is.

If a save does not load, the game library says why: the game stops with its message. Keep a copy of the `save`
folder before you change the game library you play with.
