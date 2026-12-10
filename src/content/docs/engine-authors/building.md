---
title: "Building kingpin.exe and ref_gl.dll"
description: "What you need to build the engine and the renderer from source on Windows, the CMake commands, where the files go and how to install them into a game folder."
---

This page is for people who build kp-engine and kp-refgl from the [Kingpin repository](https://github.com/kp-community/Kingpin).
The build is CMake with Ninja. The engine and the renderer are two targets of one build, and the files come out side by
side, laid out as in the game folder. The makefiles (`engine.mak`, `refgl.mak`) are gone; CMake gives the same
`kingpin.exe` and `ref_gl.dll`, byte for byte, for the same commit and compiler.

## What you need

- Windows, 64-bit. The build uses the x64-hosted x86 compiler.
- Visual Studio 2022 Build Tools with the C++ x86 compiler, MSVC 14.44 (14.44.35207 is what `tools\vc14env.cmd`
  expects), and the CMake tools. The CMake and Ninja that come with the Build Tools do the build, so you install nothing
  else.
- Windows SDK 10.0.26100.
- Git, if you want the commit in the build's name (see [Build identity](#build-identity)).

`tools\vc14env.cmd` puts the x86 compiler, the SDK, CMake and Ninja on the path of the Command Prompt you run it in.
You do not need a Developer Command Prompt. For another installation, set these before running it:

| Variable | Meaning | Default |
|---|---|---|
| `VCT` | MSVC tools folder | `C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\VC\Tools\MSVC\14.44.35207` |
| `WSDK` | Windows Kits root | `C:\Program Files (x86)\Windows Kits\10` |
| `WV` | SDK version | `10.0.26100.0` |
| `VSCMAKE` | folder with the Build Tools' `cmake.exe` | under `...\BuildTools\Common7\IDE\CommonExtensions\Microsoft\CMake\CMake\bin` |
| `VSNINJA` | folder with the Build Tools' `ninja.exe` | under `...\BuildTools\Common7\IDE\CommonExtensions\Microsoft\CMake\Ninja` |

## Building

In a Command Prompt, from the repository root:

```text
tools\vc14env.cmd
cmake --preset win32-release
cmake --build --preset win32-release
```

The first line sets up the prompt; run it once per prompt. The second configures the build (preset `win32-release`,
Ninja), the third builds `kingpin.exe` and `ref_gl.dll`. After a change, the third line alone is enough: it recompiles
what changed (a changed header rebuilds the objects that include it), and configures again by itself when a
`CMakeLists.txt` changed.

In PowerShell, run them as one line through `cmd`, which keeps the settings for the commands after it:

```text
cmd /c "tools\vc14env.cmd && cmake --preset win32-release && cmake --build --preset win32-release"
```

To build one of the two, add a target: `cmake --build --preset win32-release --target kingpin` or `--target ref_gl`.
The renderer is a target of the same build (`ref_gl\CMakeLists.txt` is part of the top-level `CMakeLists.txt`); there
is no separate renderer build.

Options go to the configure step: `cmake --preset win32-release -DNAME=VALUE`. To start over, delete the build tree
(`build\win32-release`) and configure again.

## Where the files go

Each preset has its own build tree, `build\<preset>`. For `win32-release`:

| File | Where |
|---|---|
| `kingpin.exe` and `ref_gl.dll`, each with its `.pdb` (symbols) and `.map` | `build\win32-release\` |
| the build identity headers, `kp_build.h` and `ref_build.h` | `build\win32-release\gen\` and `build\win32-release\ref_gl\gen\` |
| objects, the renderer's import library, CMake's and Ninja's own files | elsewhere in `build\win32-release\` |

The engine and the renderer sit side by side, as in the game folder. Nothing is written to a `main` folder: the game
library (`gamex86.dll`) is not part of this build.

## Installing into a game folder

```text
cmake --install build\win32-release --prefix "C:\Games\Kingpin"
```

This copies what a player needs into the Kingpin folder you name: `kingpin.exe`, `ref_gl.dll` and `main\retail.cfg`.
The symbols, the map files and everything else stay in the build tree. It does not build, so build first. It replaces
the `kingpin.exe` and `ref_gl.dll` already there: keep a copy of the originals.

## Build identity

Each build records the commit it was built from, with a `+` after it when tracked files have uncommitted changes. The
exe's version resource, the start-up log and problem reports show it (`1.22.0-rc.2+<commit>`). The same commit with the
same compiler gives the same file, and a matching PDB. `-DKP_BUILDID_OVERRIDE=<text>` on the configure step replaces the
commit with your text, to compare two builds file for file. It holds for that configure only: the next configure goes
back to the commit.

## Warnings

A build is expected to add no warnings. The engine's existing warnings (59 at this writing, mostly in `client\cl_tent.c`)
are not new; the renderer builds without any.

## If the build stops

- **`vc14env: no compiler under ...`**: the MSVC folder is not where the script looks. Install MSVC 14.44 x86 or set `VCT`.
- **Cannot find `cmake` or `ninja`**: install the "C++ CMake tools for Windows" component of the Build Tools, or set
  `VSCMAKE` and `VSNINJA`.
- **`cmake` is not recognized, or CMake finds no C compiler**: the prompt was not set up. Run `tools\vc14env.cmd` in it first (in
  PowerShell, use the `cmd /c` line above).
- **`windows.h` or a library is not found**: install Windows SDK 10.0.26100 or set `WSDK` and `WV`.
- **The build behaves oddly after a compiler update**: delete `build\win32-release` and build again.
