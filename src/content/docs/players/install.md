---
title: "Install"
description: "Install kp-engine, or kp-refgl in the original kingpin.exe 1.21."
---

You need your own copy of *Kingpin: Life of Crime*, patched to version 1.21. Neither project includes game data. Choose one of the two setups; [Which setup do I need?](/#which-setup-do-i-need) compares them.

## kp-engine

kp-engine is the full set of features. It comes with kp-refgl as its renderer.

1. Make a backup copy of the original `kingpin.exe` and `ref_gl.dll` in your Kingpin folder: the release zip replaces both.
2. Extract the release zip into the Kingpin folder. It contains:

    | File | Purpose |
    |---|---|
    | `kingpin.exe`, `kingpin.pdb` | the engine and its symbols. Crash reports name functions and lines when the `.pdb` sits beside the exe. |
    | `ref_gl.dll`, `ref_gl.pdb` | the kp-refgl renderer and its symbols. It provides the glTF, MD3, PBR, bloom and overlay features. With the `.pdb` beside it, a problem report names the renderer's functions. |
    | `main\retail.cfg` | `exec retail.cfg` restores the original 1.21 settings and look (see [The original look](/players/original-look/)). |
    | `README.md`, `LICENSE`, `CREDITS.md`, `kp-refgl-CREDITS.md`, `SOURCE.txt` | licence, credits, and where the source code is published |

3. Start `kingpin.exe`. The release number is at the bottom left of the menus, and in the output of the `version` command.

The engine plays the original game's files, its `gamex86.dll`, savegames, demos and servers. The original 1.21 `ref_gl.dll` also works with it, but without the modern features. Do not use the community `wsock32.dll` patch with this engine: that patch modifies the original executable, and its features are built into kp-engine.

To go back, put your backup `kingpin.exe` and the original `ref_gl.dll` back.

## kp-refgl in the original kingpin.exe

1. Find your Kingpin folder: the one that holds `kingpin.exe`.
2. Back up the game's own renderer: rename `ref_gl.dll` to `ref_gl.dll.orig`.
3. Copy `ref_gl.dll` and `ref_gl.pdb` from the kp-engine release zip into that folder, next to `kingpin.exe`. The `.pdb` file is optional, but
   with it a problem report names the renderer's functions (see [Problem reports](/players/problem-reports/)).
4. Start the game as usual. The renderer is chosen by `vid_ref`, whose default is `gl`, so nothing else needs to change.

### Uninstall

1. Delete (or rename) the kp-refgl `ref_gl.dll` and `ref_gl.pdb`.
2. Rename `ref_gl.dll.orig` back to `ref_gl.dll`.

Next: check the [requirements](/players/requirements/), then the [settings](/players/settings/).
