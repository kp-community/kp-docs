---
title: "Getting started"
---

This page covers installing the engine, where your files go, when the game reads them again, and the console messages
that tell you whether a file was accepted.

## Install

You need your own copy of *Kingpin: Life of Crime*, patched to version 1.21. Community Kingpin does not include any game data.
These steps use the Windows x86 package, which plays the original game's `gamex86.dll`; the Windows x64 and Linux x86-64
packages need a 64-bit game library (see [Which package](/players/install/#which-package)).

1. Make a backup copy of the original `kingpin.exe` and `ref_gl.dll` in your Kingpin folder: the release zip replaces both.
2. Extract the release zip into the Kingpin folder. It contains:

    | File | Purpose |
    |---|---|
    | `kingpin.exe`, `kingpin.pdb` | the engine and its symbols. Crash reports name functions and lines when the `.pdb` sits beside the exe. |
    | `ref_gl.dll`, `ref_gl.pdb` | the renderer and its symbols. It provides the glTF, MD3, PBR, bloom and overlay features described in this guide. |
    | `SDL3.dll`, `SDL3-LICENSE.txt` | the SDL3 library the engine makes its window, reads its input and plays its sound with, and its licence. |
    | `main\retail.cfg` | `exec retail.cfg` restores the original 1.21 settings and look. |
    | `README.md`, `LICENSE`, `CREDITS.md`, `ref_gl-CREDITS.md`, `SOURCE.txt` | licence, credits, and where the source code is published |

3. Start `kingpin.exe`. The release number is at the bottom left of the menus, and in the output of the `version`
   command.

The engine plays the original game's files, its `gamex86.dll`, savegames, demos and servers. It needs the `ref_gl.dll`
of the same release: the original 1.21 `ref_gl.dll` cannot draw in its SDL3 window. Do not use the community `wsock32.dll` patch with
this engine. That patch modifies the original executable, and its features are built into Community Kingpin.

To build the game yourself, see [Building Community Kingpin](https://github.com/kp-community/Kingpin#build). The changes since 1.21 are listed
in the [Changelog](/changelog/).

## Game directories

The game reads files from game directories. The stock one is `main`. A mod has its own directory, started with
`+set game <mod>`. A mod directory has higher priority than `main`.

### Changing the game while it runs

`game <mod>` in the console changes the game directory at once, or, while you host a game, when the next map starts.
`game main` or an empty name goes back to `main`. Joining a server that runs a mod changes it too, and so does a server
that sends `game` (kpded2 does, to load a PAK file it has just sent). As in MonkeyHarris's
community patch, the window and the sound device are not restarted, and:

- the binds go back to those saved in `main`'s `config.cfg` (the console prints `Reloaded binds`), so the binds of one
  mod do not carry over to another. They are applied after the commands already waiting, and the new directory's
  `autoexec.cfg` runs after them, so a mod can still bind its keys there;
- the sounds that play stop. Every sound, picture and texture loads again from the new directory when it is next used
  or the next map loads, so a mod's console background shows at once and its textures and sounds replace the stock ones.
  The four fonts (`pics/conchars*.tga`) stay until `vid_restart`. Models load again with the next map;
- the settings are saved first, to the `config.cfg` the game started with, and after that they are not saved at all, not
  even when you quit. The Options, Customize Controls, Video and Player Setup menus say so at the bottom left, above the
  version. A mod's `config.cfg` is read and saved only when the game starts with `+set game <mod>` and the file already
  exists.

With a renderer that lacks the `FreeImages` export, pictures and textures keep their
old look until `vid_restart`.

```text
Kingpin/
  main/                      the stock game (pak files and loose files)
    hires/                   optional overlay, see "Hi-res packs" in How files are found
    textures/                loose files go in the same tree as the originals
    models/
    sprites/
  mymod/                     your mod: +set game mymod
    textures/
    models/
    sprites/effects.props
```

Put your files in your own mod directory when you can. A mod directory is searched first, and it keeps `main` clean.
The [rank rule](/modding/lookup/#the-game-directory-rank-rule) explains what happens when `main` and a mod both have a file.
[How files are found](/modding/lookup/) gives the full search order for images, models, music and sounds.

## Where each kind of file goes

Paths are relative to a game directory, and they mirror the original file's path.

| You make | File | Goes next to |
|---|---|---|
| Replacement texture | `textures/a/b.png` or `b.jpg` | the original `textures/a/b.tga` |
| Replacement skin or pic | `.png` or `.jpg` | the original `.tga` or `.pcx` |
| Hi-res pack | `hires/textures/a/b.tga` (or `.png`, `.jpg`) | the `hires/` folder of the game directory |
| Replacement model | `models/x/y.glb`, `y.gltf` or `y.md3` | the original `models/x/y.mdx` or `y.md2` |
| Animation states | `models/x/y.frames` | the original model |
| Casing numbers | `models/x/y.eject` | the `.frames` file it belongs to |
| Model properties | `models/x/y.mdx.props` | the original model |
| Texture properties | `textures/a/b.tga.props` | the image `b.tga` (or its replacement) |
| Effect properties | `sprites/effects.props` | the `sprites` folder |
| Sound replacement | `sound/x/y.ogg` | the original `sound/x/y.wav` |
| Map overlay | `maps/NAME.overlay.glb` | the map `maps/NAME.bsp` |

See [Models](/modding/models/), [Animation](/modding/animation/), [Casings](/modding/casings/), [Properties](/modding/props/),
[Effects](/modding/effects/), [Audio](/modding/audio/) and [Map overlays](/modding/environment/) for the formats.

:::caution[Use lower-case names]
The engine lower-cases a requested image name before it looks for files. Name your files in lower case so that
they are found on every file system.
:::
## Reloading

Most files are read when something loads, not every frame.

| What changed | When it is read again |
|---|---|
| A texture, skin or hi-res image | when the image loads: a new map, or `vid_restart` |
| A model (`.glb`, `.frames`, `.props`) | when the model loads: a new map, or `vid_restart` |
| `sprites/effects.props` | at every registration, which means every map load |
| Menu, HUD and console pictures | when next drawn after a [game change](#changing-the-game-while-it-runs), or `vid_restart`; the fonts and `pics/colormap.pcx` at `vid_restart` |
| `r_gltf`, `r_md3`, `r_dewobble`, `r_pbr`, `r_hires`, `gl_pow2` | the next load, or `vid_restart` |
| `r_async` | the next image that is asked for |
| `s_reverb` | at once |

When in doubt, type `vid_restart`. It reloads every image and model; the sounds that are playing go on. If a map still looks unchanged, check the console
(next section).

## Command line and scripts

Each word that starts with `+` on the command line is a console command, and the words after it are its arguments, up to the
next word that starts with `+`: `kingpin.exe +set game mymod +map base1`. A `-`, or a `+` inside a word, does not end a
command, so `+connect my-server.example`, `+m_pitch -0.022` and `+name a+b` arrive whole (as in MonkeyHarris's community
patch). Put a value with spaces in quotes: `+demomap "C:\My Demos\a-b.dm2"`. A word that starts with `-` is
no longer dropped; after a `+` command it is one more argument of that command, so put any `-` option before the first `+`
word.

`exec` runs the last line of a `.cfg` file even when the file does not end with a line break. It used to run it together
with the next command.

A line of 1024 characters or more is discarded with `Line exceeded 1024 chars, discarded.` A quoted word is at most 127
characters, and a quote that is never closed ends the line.

`exec`, `record`, `serverrecord`, `condump`, `dir`, `play` and `s_setplay` take names inside the game folders only: a
name with `..`, a `:` or a leading slash is refused with `<name>: a name with "..", ":" or a leading slash is not allowed`.
`demomap` (and `map` or `gamemap` with a `.dm2`) still plays a demo from a full path.

### Commands a server sends { #commands-a-server-sends }

A server can put commands in your console (the game uses this to set up a level, for example). The engine keeps track of
which lines came from the server, also through `exec` and through the aliases a server defines. These lines cannot use
what only the player may use. The console says what was refused, with the command as the server sent it (control
characters left out, at most 256 characters of its arguments), for example
`unbindall can only be used locally: unbindall`, and the log has a `cmd.refused` line with the command and its
arguments (`cmd=unbindall args=""`). These lines are refused:

- removing key bindings: `unbind`, `unbindall`;
- a local game or demo: `map`, `gamemap`, `demomap`;
- the libraries the engine loads: `gl_driver`, `vid_ref`;
- files the game writes under a name it is given: `log_file`, `cl_animlog`, `cl_casinglog`, `s_capture`,
  `r_lightlevel_log`, `r_fxdigest`, `r_modeldigest`, `r_modeltest`, `r_fxtest` and `r_pbrtest`;
- `link` and `nextserver`.

A server may bind keys (`bind`). The binding is marked as the server's: when the player presses the key, its command
runs as the server's text, so it can only do what a server is allowed to. The player's own binding of the key is kept
aside: it comes back when the player leaves the server (or connects to another one), and `config.cfg` always holds the
player's own bindings. The console prints `Server bound <key> to "<command>"`, and `bindlist` shows `(server)` after
it. The player binding or unbinding the key replaces both. A `bind` in the server's text that runs after the player has
left (a `disconnect` followed by a `bind` in the same text) is ignored.

Your console, your config files and the command line use them as before. So do the commands the game makes from your own
files when the server changes the game directory: the binds of `main`'s `config.cfg` and the new directory's
`autoexec.cfg` (see [Changing the game while it runs](#changing-the-game-while-it-runs)).

## Console messages to watch

Open the console with the key you have bound to it (the tilde key by default).

Problems are always printed. Successes are printed only in developer mode, so turn it on while you work:

```text
developer 1
vid_restart
```

What you see when it works:

| Message | Meaning |
|---|---|
| `GL_FindImage: X replaces Y (decoded WxH, reported WxH)` | a replacement image was taken (developer mode). A second form ends `(uploaded at WxH, reported WxH)`. |
| `GL_FindImage: X uploaded at WxH, has_alpha N` | the size the image was uploaded at (developer mode) |
| `Mod_ForName: X replaced by its glTF file` | a `.glb` or `.gltf` was accepted (developer mode). `its MD3 file` for an MD3. |
| `... ignored, ... comes from a higher-priority game directory` | the rank rule skipped your file (developer mode) |
| `textures/x.tga: material from its .props (differs N)` | a map texture has a `.props` that changes a value. Printed at map load. |
| `effect NAME: K .props line(s) apply (differs N)` | an effect has `.props` lines. Printed at map load. When more than 12 effects differ, one summary line is printed instead. |
| `Game features: ...` | the server runs a game DLL that uses kpded2's game-feature extensions; the line names them. `Game features not supported by this server: N` lists requested bits the server lacks. See [Writing a game DLL](/modding/game-dll/#game-features). |

Messages about a file that was refused (a bad image, model, `.props` or `.frames` file) are always printed and are listed on [Console messages](/modding/troubleshooting/). To check your files before you start the game, use
[the validator](/modding/validate/).

## A first replacement

1. Copy `textures/a/b.tga` out of the game and edit it, or paint a new image of any size.
2. Save it as `b.png` in your mod directory, in `textures/a/`.
3. Start the game with `+set game mymod +set developer 1` and load a map that uses the texture.
4. Look for `GL_FindImage: textures/a/b.png replaces textures/a/b.tga` in the console.

The texture keeps the **logical size** of the original, so a 1024 by 1024 replacement of a 256 by 256 texture lines up
on the wall the same way, only sharper. See [How files are found](/modding/lookup/#the-logical-size-rule).
