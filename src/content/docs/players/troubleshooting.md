---
title: "Troubleshooting"
description: "Common problems with kp-refgl and how to fix them."
---

Problems with your own mod files print a console line that says what is wrong: see [Console messages](/modding/troubleshooting/). For a crash or a picture that looks wrong, send a [problem report](/players/problem-reports/).

## The game quits at startup with "OpenGL 2.1 with GLSL 1.20 is required"

The driver is too old or is the Windows
fallback driver. Install your graphics card maker's driver. If you cannot, put the original `ref_gl.dll` back (see [Install](/players/install/#uninstall)).

## The game starts in a window

`vid_fullscreen` defaults to `0`. Set `vid_fullscreen 1`.

## Fullscreen covers the whole desktop at desktop resolution, ignoring the video mode

That is `vid_nativefs 1`. For a display mode change at the menu's resolution, set `vid_nativefs 0`.

## Alt-Tab is awkward or another window cannot go on top

Fullscreen is kept on top and minimises when it loses focus. If you prefer a
window that stays put, use `vid_fullscreen 0` (a framed window).

## "fullscreen unavailable in this mode" or "invalid mode"

The renderer fell back to a window or to the previous
mode. Pick another `gl_mode`, or use `vid_nativefs 1`.

## Black or wrong picture after changing settings

Try `vid_restart`. If bloom is the cause, set `r_post 0`. Make
sure `gl_ztrick` is 0 and the diagnostics settings are at their defaults.

## Too dark or too bright

`vid_gamma` (lower is brighter) and `intensity` (higher is brighter, at least 1) change the
textures as they load, so type `vid_restart` after changing them. `gl_modulate` changes the brightness of lighting.

## Hi-res textures do not show

Check that `r_hires` is `1`, that the files are in `hires/` with the same path and name
as the original (for example `hires/textures/.../name.png`), then `vid_restart`. With an engine that has the extended
interface, a replacement in `main` does not override an original that a mod ships in its own directory. A JPEG cannot replace an image with transparency. With
`developer 1` the console says why a replacement was skipped.

## Replacement models or PBR materials do not show

Check `r_gltf 1` (glTF models), `r_md3 1` (MD3 models) and
`r_pbr 1`, then load the map again. A rejected replacement prints one console line with the reason, and the original
model is drawn. If the driver lacks what PBR needs, those models are drawn with classic shading; `developer 1` shows the
reason.

## The game says `ref_gl.dll` is unrecognised and closes

The community patch's `wsock32.dll` is in the game folder,
and it only accepts the original renderer. Remove or rename the patch's `wsock32.dll` to use this renderer (the patch's own features are then gone), or keep the patch and put the original `ref_gl.dll` back (see [Install](/players/install/#uninstall)). Support for
this renderer in the patch depends on the patch's author. kp-engine has the patch's features built in and does not need it. 
