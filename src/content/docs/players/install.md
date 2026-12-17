---
title: "Install"
description: "Install Community Kingpin over your Kingpin 1.21 folder, and go back to the original files."
---

You need your own copy of *Kingpin: Life of Crime*, patched to version 1.21. Community Kingpin does not include game data.

## Which package

Each Community Kingpin release comes in three packages. All three play the game's own data; they differ in the game
library they load, the game code in `main` (the original game's is `gamex86.dll`).

| Package | Runs on | Game library |
|---|---|---|
| Windows x86 (`kingpin-<version>-windows-x86.zip`) | 32-bit and 64-bit Windows | the original game's `gamex86.dll`, or a mod's |
| Windows x64 (`kingpin-<version>-windows-x64.zip`) | 64-bit Windows | a 64-bit game library, `gamex86_64.dll`, such as kp-mod's. It is not part of the release, and the original `gamex86.dll` does not load in this package. |
| Linux x86-64 (`kingpin-<version>-linux-x86_64.tar.gz`) | 64-bit Linux | a 64-bit game library, `gamex86_64.so`, such as kp-mod's, likewise not part of the release. See [Linux](/players/linux/). |

To play the original game, or a mod that comes with a `gamex86.dll`, take the Windows x86 package. The steps below are
for the Windows packages; on Linux, see [Linux](/players/linux/).

## Install

1. Make a backup copy of the original `kingpin.exe` and `ref_gl.dll` in your Kingpin folder: the release zip replaces both.
2. Extract the release zip into the Kingpin folder. It contains:

    | File | Purpose |
    |---|---|
    | `kingpin.exe`, `ref_gl.dll` | the game: the engine and its renderer. They belong together; always take both from the same release. |
    | `kingpin.pdb`, `ref_gl.pdb` | their symbols. With these beside the game, a problem report names functions and lines (see [Problem reports](/players/problem-reports/)). |
    | `SDL3.dll`, `SDL3-LICENSE.txt` | the SDL3 library and its licence. The game makes its window and reads the keyboard, the mouse and the sound device through it, so it must sit beside `kingpin.exe`. |
    | `main\retail.cfg` | `exec retail.cfg` restores the original 1.21 settings and look (see [The original look](/players/original-look/)). |
    | `README.md`, `LICENSE`, `CREDITS.md`, `ref_gl-CREDITS.md`, `SOURCE.txt` | licence, credits, and where the source code is published |

3. Start `kingpin.exe`. The release number is at the bottom left of the menus, and in the output of the `version` command.

The game plays the original game's files, its `gamex86.dll`, saved games, demos and servers. Do not use the community
`wsock32.dll` patch with it: that patch modifies the original executable, and its features are built into Community
Kingpin. Remove the patch's `wsock32.dll` from the Kingpin folder.

## Uninstall

Delete the new `kingpin.exe`, `ref_gl.dll` and their `.pdb` files, and put your backup `kingpin.exe` and `ref_gl.dll`
back. `SDL3.dll` and `SDL3-LICENSE.txt` can stay or go: the original game does not use them.

Next: check the [requirements](/players/requirements/), then the [settings](/players/settings/).
