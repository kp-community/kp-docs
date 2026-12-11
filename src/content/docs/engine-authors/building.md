---
title: "Building kingpin.exe and ref_gl.dll"
description: "What you need to build the engine and the renderer from source on Windows, the build.cmd scripts and where the files go."
---

This page is for people who build Community Kingpin, the engine and the renderer, from the [Kingpin repository](https://github.com/kp-community/Kingpin).
The build is CMake, driven by two scripts, `build.cmd` (the engine) and `ref_gl\build.cmd` (the renderer). The makefiles
(`engine.mak`, `refgl.mak`) are gone; CMake gives the same `kingpin.exe` and `ref_gl.dll`,
byte for byte, for the same commit and compiler.

## What you need

- Windows, 64-bit. The scripts use the x64-hosted x86 compiler.
- Visual Studio 2022 Build Tools with the C++ x86 compiler, MSVC 14.44 (14.44.35207 is what the scripts expect), and the
  CMake tools. The CMake and Ninja that come with the Build Tools do the build, so you install nothing else.
- Windows SDK 10.0.26100.
- Git, if you want the commit in the build's name (see [Build identity](#build-identity)).

The scripts find the compiler through `tools\vc14env.cmd`, which puts the x86 compiler, the SDK, CMake and Ninja on the
path for that one command. You do not need a Developer Command Prompt. For another installation, set these before
running a script:

| Variable | Meaning | Default |
|---|---|---|
| `VCT` | MSVC tools folder | `C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\VC\Tools\MSVC\14.44.35207` |
| `WSDK` | Windows Kits root | `C:\Program Files (x86)\Windows Kits\10` |
| `WV` | SDK version | `10.0.26100.0` |
| `VSCMAKE` | folder with the Build Tools' `cmake.exe` | under `...\BuildTools\Common7\IDE\CommonExtensions\Microsoft\CMake\CMake\bin` |
| `VSNINJA` | folder with the Build Tools' `ninja.exe` | under `...\BuildTools\Common7\IDE\CommonExtensions\Microsoft\CMake\Ninja` |

## The engine

From the repository root:

```text
build.cmd
```

In PowerShell, run `.\build.cmd` (and `.\ref_gl\build.cmd`): PowerShell does not run a script from the current folder
by name alone.

This configures CMake (preset `win32-release`, Ninja) and builds `kingpin.exe`. The files are:

| File | Where |
|---|---|
| `kingpin.exe`, `kingpin.pdb`, `kingpin.map` | `build\` |
| the build identity header, `kp_build.h` | `build\gen\` |
| CMake's own build tree | `build\cmake-win32\` |

Anything after the script name goes to CMake, for example `build.cmd -DKP_BUILDID_OVERRIDE=test`. `build.cmd clean` deletes
the `build` folder. The first build compiles everything; later builds recompile what changed (a changed header rebuilds
the objects that include it).

## The renderer

```text
ref_gl\build.cmd
```

The renderer is a target of the same CMake build: `ref_gl\CMakeLists.txt` is part of the top-level
`CMakeLists.txt`, and there is no separate renderer build. `ref_gl\build.cmd` configures the top-level build (preset
`win32-release`, the engine's build tree `build\cmake-win32\`) and builds just the `ref_gl` target; `build.cmd` builds
just the engine, and `cmake --build --preset win32-release` builds both.

The result is copied to `ref_gl\build\ref_gl\ref_gl.dll`, with `ref_gl.pdb`, `ref_gl.map`, the import library and the
export file beside it, and the build identity header to `ref_gl\build\ref_gl\gen\`. Options go to CMake as for the
engine. `ref_gl\build.cmd clean` deletes `ref_gl\build`; `build.cmd clean` deletes the shared build tree.

## Build identity

Each build records the commit it was built from, with a `+` after it when tracked files have uncommitted changes. The
exe's version resource, the start-up log and problem reports show it (`1.22.0-rc.2+<commit>`). The same commit with the
same compiler gives the same file, and a matching PDB. `-DKP_BUILDID_OVERRIDE=<text>` replaces the commit with your text,
to compare two builds file for file.

## Warnings

A build is expected to add no warnings. The engine's existing warnings (59 at this writing, mostly in `client\cl_tent.c`)
are not new; the renderer builds without any.

## If the build stops

- **`vc14env: no compiler under ...`**: the MSVC folder is not where the script looks. Install MSVC 14.44 x86 or set `VCT`.
- **Cannot find `cmake` or `ninja`**: install the "C++ CMake tools for Windows" component of the Build Tools, or set
  `VSCMAKE` and `VSNINJA`.
- **`windows.h` or a library is not found**: install Windows SDK 10.0.26100 or set `WSDK` and `WV`.
- **The build behaves oddly after a compiler update**: run `build.cmd clean` and build again.
