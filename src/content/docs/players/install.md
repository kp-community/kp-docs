---
title: "Install"
description: "Install Community Kingpin beside the original game in your Kingpin 1.21 folder, and remove it again."
---

You need your own copy of *Kingpin: Life of Crime*, patched to version 1.21. Community Kingpin does not include game data.

Community Kingpin installs **beside** the original game: it replaces none of its files. The Kingpin folder then holds
both, and you start whichever you want. Both use the same settings (`main\config.cfg`), saved games and demos.

| Start | To play |
|---|---|
| `kingpin_kpc.exe` (Start menu: *Kingpin – Community Edition*) | Community Kingpin, with the original game's `gamex86.dll` or a mod's |
| `kingpin_kpc64.exe` (Start menu, if chosen: *Kingpin – Community Edition (64-bit)*) | Community Kingpin for a 64-bit game library, `gamex86_64.dll`, such as kp-mod's. It is not part of the release, and the original `gamex86.dll` does not load in it. |
| `kingpin.exe` | the original game, unchanged |

## Windows: the installer

1. Download the installer, `community-kingpin.msi`, from the
   [latest release](https://github.com/kp-community/Kingpin/releases/latest).
2. Run it. It looks for your Kingpin folder (a CD, Steam or GOG install) and suggests it; choose another one if
   yours is elsewhere. The folder must hold the game: the original `kingpin.exe` and `main\pak0.pak`.
3. Choose whether you want shortcuts on the desktop and in the Start menu. They start the 32-bit engine; tick *Also for
   the 64-bit engine* for shortcuts to the 64-bit one as well.
4. Start *Kingpin – Community Edition*. The release number is at the bottom left of the menus, and in the output of
   the `version` command.

To remove it, uninstall *Kingpin – Community Edition* in Windows' Settings (Apps). That removes exactly the files it added: the
original game, your settings, saved games and demos stay.

## Which package

The installer holds both Windows engines. Each release also comes as packages to extract yourself:

| Package | Runs on | Game library |
|---|---|---|
| Windows x86 (`kingpin-<version>-windows-x86.zip`) | 32-bit and 64-bit Windows | the original game's `gamex86.dll`, or a mod's |
| Windows x64 (`kingpin-<version>-windows-x64.zip`) | 64-bit Windows | a 64-bit game library, `gamex86_64.dll`, such as kp-mod's, not part of the release |
| Linux x86-64 (`kingpin-<version>-linux-x86_64.tar.gz`) | 64-bit Linux | a 64-bit game library, `gamex86_64.so`, likewise not part of the release. See [Linux](/players/linux/). |

To play the original game, or a mod that comes with a `gamex86.dll`, take the installer or the Windows x86 package.

## Windows: the zip packages

Extract a zip package into the Kingpin folder. The x86 package contains (the x64 one the same with `kpc64` in the names):

| File | Purpose |
|---|---|
| `kingpin_kpc.exe`, `ref_kpc.dll` | the game: the engine and its renderer. They belong together; always take both from the same release. |
| `kingpin_kpc.pdb`, `ref_kpc.pdb` | their symbols. With these beside the game, a problem report names functions and lines (see [Problem reports](/players/problem-reports/)). |
| `SDL3_kpc.dll`, `SDL3-LICENSE.txt` | the SDL3 library and its licence. The game makes its window and reads the keyboard, the mouse and the sound device through it, so it must sit beside `kingpin_kpc.exe`. |
| `main\retail.cfg` | `exec retail.cfg` restores the original 1.21 settings and look (see [The original look](/players/original-look/)). |
| `README.md`, `LICENSE`, `CREDITS.md`, `ref_gl-CREDITS.md`, `SOURCE.txt` | licence, credits, and where the source code is published |

To remove a zip install, delete those files.

## The community patch

Community Kingpin plays the original game's files, its `gamex86.dll`, saved games, demos and servers, and has the
community patch's features built in. The patch's `wsock32.dll` can stay in the Kingpin folder for the original
`kingpin.exe`: Community Kingpin never loads it.

Next: check the [requirements](/players/requirements/), then the [settings](/players/settings/).
