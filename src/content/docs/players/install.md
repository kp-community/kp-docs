---
title: "Install"
description: "Install Community Kingpin, or just its renderer in the original kingpin.exe 1.21."
---

You need your own copy of *Kingpin: Life of Crime*, patched to version 1.21. Community Kingpin does not include game data. Choose one of the two setups; [Which setup do I need?](/#which-setup-do-i-need) compares them.

## Community Kingpin

This is the full set of features: the engine and the renderer.

1. Make a backup copy of the original `kingpin.exe` and `ref_gl.dll` in your Kingpin folder: the release zip replaces both.
2. Extract the release zip into the Kingpin folder. It contains:

    | File | Purpose |
    |---|---|
    | `kingpin.exe`, `kingpin.pdb` | the engine and its symbols. Crash reports name functions and lines when the `.pdb` sits beside the exe. |
    | `ref_gl.dll`, `ref_gl.pdb` | the renderer and its symbols. It provides the glTF, MD3, PBR, bloom and overlay features. With the `.pdb` beside it, a problem report names the renderer's functions. |
    | `SDL3.dll`, `SDL3-LICENSE.txt` | the SDL3 library and its licence. The engine makes its window and reads the keyboard, the mouse and the sound device through it, so it must sit beside `kingpin.exe`. |
    | `main\retail.cfg` | `exec retail.cfg` restores the original 1.21 settings and look (see [The original look](/players/original-look/)). |
    | `README.md`, `LICENSE`, `CREDITS.md`, `kp-refgl-CREDITS.md`, `SOURCE.txt` | licence, credits, and where the source code is published |

3. Start `kingpin.exe`. The release number is at the bottom left of the menus, and in the output of the `version` command.

The engine plays the original game's files, its `gamex86.dll`, savegames, demos and servers. The engine needs the `ref_gl.dll` of the same release: the original 1.21 `ref_gl.dll` cannot draw in the engine's SDL3 window, and the engine stops with a message that says so. Do not use the community `wsock32.dll` patch with this engine: that patch modifies the original executable, and its features are built into Community Kingpin.

To go back, put your backup `kingpin.exe` and the original `ref_gl.dll` back. `SDL3.dll` and `SDL3-LICENSE.txt` can stay or go: the original game does not use them.

## Just the renderer, in the original kingpin.exe

1. Find your Kingpin folder: the one that holds `kingpin.exe`.
2. Back up the game's own renderer: rename `ref_gl.dll` to `ref_gl.dll.orig`.
3. Copy `ref_gl.dll` and `ref_gl.pdb` from the Community Kingpin release zip into that folder, next to `kingpin.exe`. The `.pdb` file is optional, but
   with it a problem report names the renderer's functions (see [Problem reports](/players/problem-reports/)).
4. Start the game as usual. The renderer is chosen by `vid_ref`, whose default is `gl`, so nothing else needs to change.

### Uninstall

1. Delete (or rename) the new `ref_gl.dll` and `ref_gl.pdb`.
2. Rename `ref_gl.dll.orig` back to `ref_gl.dll`.

Next: check the [requirements](/players/requirements/), then the [settings](/players/settings/).
