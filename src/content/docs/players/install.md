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

## Community Kingpin

1. Make a backup copy of the original `kingpin.exe` and `ref_gl.dll` in your Kingpin folder: the release zip replaces both.
2. Extract the release zip into the Kingpin folder. It contains:

    | File | Purpose |
    |---|---|
    | `kingpin.exe`, `kingpin.pdb` | the engine and its symbols. Crash reports name functions and lines when the `.pdb` sits beside the exe. |
    | `ref_gl.dll`, `ref_gl.pdb` | the renderer and its symbols. It provides the glTF, MD3, PBR, bloom and overlay features. With the `.pdb` beside it, a problem report names the renderer's functions. |
    | `main\retail.cfg` | `exec retail.cfg` restores the original 1.21 settings and look (see [The original look](/players/original-look/)). |
    | `README.md`, `LICENSE`, `CREDITS.md`, `ref_gl-CREDITS.md`, `SOURCE.txt` | licence, credits, and where the source code is published |

3. Start `kingpin.exe`. The release number is at the bottom left of the menus, and in the output of the `version` command.

The engine plays the original game's files, its `gamex86.dll`, savegames, demos and servers. Do not use the community `wsock32.dll` patch with this engine: that patch modifies the original executable, and its features are built into Community Kingpin.

### Uninstall

To go back, delete the new `kingpin.exe`, `ref_gl.dll` and their `.pdb` files, and put your backup `kingpin.exe` and `ref_gl.dll` back.


Next: check the [requirements](/players/requirements/), then the [settings](/players/settings/).
