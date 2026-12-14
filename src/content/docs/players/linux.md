---
title: "Linux"
description: "Build and run the engine on x86-64 Linux: what it needs, where your files go, and dedicated servers."
---

The engine and the renderer also run on x86-64 Linux, through SDL3. There is no ready-made Linux package yet: build
them from the source, as the `README.md` of the [Kingpin repository](https://github.com/kp-community/Kingpin) describes
(section "Linux"). The install step lays out what goes into the game folder.

## What you need

- **x86-64 Linux** with SDL3 3.2.12 or later and an OpenGL 2.1 driver (Mesa or the graphics card maker's), as on
  Windows (see [Requirements](/players/requirements/)).
- **The game's data**: a copy of your Kingpin 1.21 folder (`main/` with its pak files, maps and so on). File and folder
  names are matched without regard to case, so the Windows names work as they are.
- **A 64-bit Linux game library**, `main/gamex86_64.so` (or `<mod>/gamex86_64.so` for a mod). The original game's
  `gamex86.dll` is a Windows DLL and does not load on Linux, and no game library is part of this project.

## Install and start

The game folder holds `kingpin`, `ref_gl.so` and `libSDL3.so.0` side by side, `main/retail.cfg`, and the game's data.
Start `./kingpin` from that folder. The engine does not run as root, a dedicated server included.

## Where your files go

Everything the game writes goes to `~/.kingpin`, with one folder per game directory, as `main` is in the Kingpin
folder on Windows: `config.cfg`, saves, downloads, screenshots and logs. Files there are read before the install's own.
The game library is never loaded from `~/.kingpin`: that is where downloads from servers go.

A crash or a fatal error writes a report to `~/.kingpin/crash/`, one file per run, named after the date and time the
game started (`kingpin-20261213-201500.log`). It holds what happened, the build, for a crash the registers and the call
stack, and the game's recent log. Each line of the call stack is `module(+offset) [address]`; `addr2line -f -e
<module> <offset>` names the function. Attach the file to a bug report. There is no minidump as on Windows: where core
files are enabled, the system writes one as well.

## Dedicated servers

```sh
./kingpin +set dedicated 1 +set ip <address> +exec server.cfg +map kpdm1
```

The server's console reads commands typed on its standard input, from a terminal or a pipe, and writes its text to
standard output; `nostdout 1` silences that output. SIGTERM, SIGINT (Ctrl+C) and SIGHUP stop the server as the `quit`
command does; a second one ends it at once.

## What differs from Windows

- `win_allowalttab` and the options menu's Alt+Tab entry do nothing.
- `gl_driver`: the default `opengl32` (as saved by Windows) means the system's OpenGL library; any other value is the
  file name of an OpenGL library to load instead.
- `gl_swapinterval -1` (adaptive sync) needs the driver's `GLX_EXT_swap_control_tear`.
- The renderer writes no problem report folders: the engine's crash report above covers the renderer too.
