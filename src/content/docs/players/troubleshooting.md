---
title: "Troubleshooting"
description: "Common problems with Community Kingpin and how to fix them."
---

Problems with your own mod files print a console line that says what is wrong: see [Console messages](/modding/troubleshooting/). For a crash or a picture that looks wrong, send a [problem report](/players/problem-reports/).

## The game crashed, stopped with an error or misbehaved

Send `last-run.log` with your report: the game writes it on every run, in the Kingpin folder (in `~/.kingpin` on Linux).
If you have started the game again since, send `last-run.prev.log` too. See
[The game's log](/players/problem-reports/#last-run-log).

## The game quits at startup with "OpenGL 2.1 with GLSL 1.20 is required"

The driver is too old or is the Windows fallback driver. Install your graphics card maker's driver. If you cannot,
play with the original `kingpin.exe`, which is still in the Kingpin folder (see [Install](/players/install/)).

## The game stops with "SDL3_kpc.dll is missing"

`kingpin_kpc.exe` needs `SDL3_kpc.dll` in the same folder (`kingpin_kpc64.exe` needs `SDL3_kpc64.dll`). Run the
installer again, or extract the whole release zip into the Kingpin folder (see [Install](/players/install/)).

## The game stops with "This engine needs the renderer it was shipped with"

The `ref_kpc.dll` in the game folder is not the one from the same Community Kingpin release as `kingpin_kpc.exe`
(`ref_kpc64.dll` and `kingpin_kpc64.exe` for x64). Run the installer again, or extract the whole release zip again: the
two files belong together.

## The game stops with "SDL3 video could not start"

SDL3 found no display it can use; the text after the colon is its reason.

## No sound

The console says why at startup, in a line that begins with `SDL audio:`. Check that Windows has a working playback
device and that no other program holds it exclusively, then type `snd_restart`. To use DirectSound instead of the
Windows audio system, set the Windows environment variable `SDL_AUDIO_DRIVER` to `directsound` before starting the game.

## The community patch's `wsock32.dll` is in the game folder

That is fine: Community Kingpin has the patch's features built in and never loads its `wsock32.dll`, which stays there
for the original `kingpin.exe`.

## The game starts in a window

`vid_fullscreen` defaults to `0`. Set `vid_fullscreen 1`.

## Fullscreen covers the whole desktop at desktop resolution, ignoring the video mode

That is `vid_nativefs 1`, the default of Community Kingpin. For a display mode change at the menu's resolution, set `vid_nativefs 0`.

## Too dark or too bright

`vid_gamma` (lower is brighter) and `intensity` (higher is brighter, 1 to 2) change the
textures as they load, so type `vid_restart` after changing them. `gl_modulate` changes the brightness of lighting.

## Black or wrong picture after changing settings

Try `vid_restart`. If you turned on bloom, set `r_post 0`. Make sure `gl_ztrick` is 0.

## Hi-res textures do not show

Check that `r_hires` is `1`, that the files are in `hires/` with the same path and name
as the original (for example `hires/textures/.../name.png`), then `vid_restart`. A replacement in `main` does not override
an original that a mod ships in its own directory (the [rank rule](/modding/lookup/#the-game-directory-rank-rule)). A JPEG cannot replace an image with transparency. With
`developer 1` the console says why a replacement was skipped.

## Replacement models or PBR materials do not show

Check `r_gltf 1` (glTF models), `r_md3 1` (MD3 models) and
`r_pbr 1`, then load the map again. A rejected replacement prints one console line with the reason, and the original
model is drawn. If the driver lacks what PBR needs, those models are drawn with classic shading; `developer 1` shows the
reason.

## A map is refused when it loads

A damaged map stops with a message that names it, and the game returns to the console or the menu. Get the map again,
or leave it out. The messages are listed on [Console messages](/modding/troubleshooting/#damaged-files).

## The game still downloads files after `allow_download 0`

`allow_download` and its relatives are settings for a server. The only download switch you have is "download skins" in
player setup (`allow_download_players`). See [Downloads](/players/online/#downloads).

## "fullscreen unavailable in this mode" or "invalid mode"

The game fell back to a window or to the previous
mode. Pick another size in the video menu (or set `vid_size`), or use `vid_nativefs 1`.

## Alt-Tab minimises the game, or another window cannot go on top

Fullscreen is kept on top and minimises when it loses focus. If you prefer a
window that stays put, use `vid_fullscreen 0` (a framed window).
