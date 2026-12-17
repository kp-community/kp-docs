---
title: "Console variables"
---

This page lists the console variables (cvars) and commands that matter to players and modders. "Archived" means the value is saved to `config.cfg`. An archived value in your `config.cfg` overrides a changed default. Some cvars that the original game saved are no longer archived, as in the community patch: `cam_zofs`, `cam_speed`, `cam_dist`, `rate`, `msg` (default 0), `cl_vwep`, `s_loadas8bit`, `s_khz`, `s_primary`, `gl_mode`, `gl_modulate`, `gl_finish`, `gl_texturemode`, `gl_maxtexsize` and the `gl_ext_*`, `gl_vertex_arrays` and `gl_3dlabs_broken` settings. An old `config.cfg` that sets them still applies them, and the game does not write them back.

Where the original 1.21 game and the community patch differ, the default here follows the patch. `exec retail.cfg` sets the original 1999 look back: the original brightness, texture size, view angle, HUD, menu and console size, the console line width, and every extra off. Put that line in `main\autoexec.cfg` to keep it. Some values it sets are not archived, so they need the line at every start.

Cvars that the renderer creates (`gl_*`, `r_*`, `screenshot_*`) have their defaults in the renderer. Where the engine creates a cvar first, the engine's default applies (`vid_gamma`, `vid_nativefs`, `gl_maxtexsize`). The renderer's settings are listed in [Players: Settings](/players/settings/).

## Display and interface

| Cvar | Default | Archived | Meaning |
|---|---|---|---|
| `vid_size` | empty | yes | `"WxH"`: a custom resolution. When valid it overrides `gl_mode`. Changing `gl_mode` clears it. The video menu writes the chosen size here, so the size is kept (`gl_mode` is not saved). In a resizable window the engine writes the window size into it. |
| `vid_nativefs` | 1 | yes | 1: fullscreen runs at the desktop resolution and the display mode is never changed (the community patch's "fullscreen resolution: desktop"). In a window it makes the window resizable. 0: fullscreen uses the size from `vid_size` or `gl_mode`, with a display mode change. |
| `win_allowalttab` | 1 | yes | 1: Alt+Tab and Alt+Enter work, as in the community patch. 0: the game swallows them while it has the focus, as the original did. The console command `minimize` minimises the game. On [Linux](/players/linux/) it does nothing. |
| `gl_swapinterval` | 0 | yes | Vertical sync: 0 off, 1 on. The value is passed to the driver's swap control extension, so -1 asks for adaptive sync; where the driver lacks `WGL_EXT_swap_control_tear` the renderer uses 1 instead and says so in the console. Applies at once. `retail.cfg` sets 1. |
| `gl_anisotropy` | 16 | yes | Anisotropic filtering level. 0 or 1 is off. Values above the driver's maximum are lowered to it. Not applied to textures with a nearest filter: the `GL_NEAREST`, `GL_NEAREST_MIPMAP_NEAREST` and `GL_NEAREST_MIPMAP_LINEAR` modes of `gl_texturemode`, see-through (alpha-tested) world textures, and glTF textures whose sampler asks for a `NEAREST` filter. Applies at once. `retail.cfg` sets 0. |
| `gl_multisample` | 0 | yes | 0 off, 2 or more: that many MSAA samples, if the driver offers them. Needs `vid_restart`. |
| `vid_gamma` | 0.5 | yes | Brightness of the textures. Lower is brighter; values below 0.5 are set to 0.5. Applied when textures load, so it needs `vid_restart`. Sky images use the curve with the exponent raised by 0.4. The console fonts and the console background (`pics/conchars.tga`, `conchars3.tga`, `conchars_high_11x11.tga`, `conback.tga`) are not changed by it, or by `intensity`. The engine's default is -1, which picks 0.5 on the first start. 0.5 is the community patch's value; the original game used 0.6 (`retail.cfg`). |
| `hudsize` | 5 | yes | HUD size, with the same values and default as the community patch. 0 is the original size and 10 is the largest (screen height / 600 times the original). Values in between grow in equal steps of the HUD's virtual screen height. Values above 10 act as 10. It has an effect only above 600 pixels of screen height. Items keep their distance from the screen edges. -1 is classic: laid out as in the 1999 game, with positions stretched with the screen and pictures at their own size. |
| `menusize` | 0 | yes | Menu scale. 0 is automatic, as in the community patch: screen height / 600, never below 1. 1 or more is that factor (console only). `retail.cfg` sets 1, the original size. |
| `con_start` | 0 | yes | 1 starts the game in the console instead of at the logo. |
| `con_scale` | 0 | yes | Console text scale, as in the community patch. 0 is automatic: each character is screen height / 111 pixels wide (whole pixels, at least 8), which is 9 at 1080 and 12 at 1440 pixels high. Anything else is that factor of the original 8 pixels (2 is 16), at least 1. A size too large for 78 characters to fit across the screen is made smaller until they do. Unlike the menus, the console is not limited to a 640x480 virtual screen. The options menu's "console font size" offers auto and 100% to 200% in eighths (113%, 125%, 138% and so on: 1, 1.125, 1.25 ... 2), as in the community patch. The `say:` prompt follows the console size too: its characters are the console's width + 2 pixels apart (at least 11). |
| `con_brightness` | 1 | yes | Console background brightness, 0 to 1, as in the community patch. 1 is the original. |
| `con_alpha` | 1 | yes | Console background opacity in a running game, 0 to 1, as in the community patch. 1 is the original. |
| `con_maxwidth` | 126 | yes | Console line width in characters (38 or more), as in the community patch, which also defaults to 126. 0 is the full width, as in the original (`retail.cfg` sets it). A config saved by an earlier version holds `0` and keeps it. |
| `con_notifylines` | 4 | yes | Console lines shown at the top of the screen in game, 4 to 32, as in the community patch (a value outside the range is set to the nearest limit). 4 is the original. |
| `con_history` | 0 | no | 1 keeps the last 31 lines typed at the console in `conhist.txt` (newest first, one per line) in the folder the game is started from (normally the Kingpin folder, beside `kingpin.exe`), and loads them at start-up (the Up and Down keys then reach lines from earlier sessions), as in the community patch. It is written with the configuration. A `conhist.txt` found at start-up sets it to 1; setting it to 0 deletes the file the next time the configuration is written. 0 is the original. |
| `cl_chatlines` | 8 | yes | Chat lines shown at once (wrapped lines counted), 4 to 32, as in the community patch (a value outside the range is set to the nearest limit). 8 is the original. Chat is wrapped at a number of characters that follows the shape of the screen (62 at 16:9, 46 at 4:3), whatever its size, with the rows after the first indented one character. |
| `crosshair` | 0 | yes | The crosshair: 0 is none, a number picks the picture `pics/ch<n>.pcx` (or `pics/ch<n>.tga`); the menu lists up to 30. The original game has 1 to 3; any value without a picture shows no crosshair. The options menu lists "none", then the numbers of the pictures there are. See [Crosshair pictures](/modding/textures/#crosshairs). |
| `crosshairsize` | 1 | yes | Size of the crosshair picture as a multiple of its own size, 0.5 to 8, as in the community patch's "crosshair size". 1 is the original. |
| `crosshairnames` | 1 | yes | Where the name of the player under the crosshair shows in multiplayer. 0: above the crosshair. 1: below it. 2: at the bottom centre, as in the original (`retail.cfg`). The value order is the community patch's. |
| `r_lightflares` | 1 | yes | The maps' light flares (coronas). Menu entry "flares" (Video), as in the community patch. |
| `crosshaircolor` | 0 | yes | Crosshair colour, as in the community patch's "crosshair color". The original is no tint (`0`, or empty). A fixed colour is three digits, red, green and blue, 0 to 9 each: `999` white, `900` red, `090` green, `009` blue, `990` yellow. Two colours joined by a dash, such as `090-900`, blend with the player's health: the first alone at 100 health, the second alone at 0, and both added in full at 50. While a menu is open the health is replaced by a sweep that repeats every four seconds, so the blend can be seen in the options menu. The whole numbers of earlier versions still work: 1 white, 2 green, 3 blue, 4 yellow, 5 magenta, 6 cyan. The options menu lists the original, white, red, green, blue, yellow, magenta, cyan and two health blends (`090-900` and `999-900`), then "custom" for any other value, and shows the crosshair beside the list. The picture is recoloured by its brightness, so every colour shows on every crosshair picture. It needs a renderer with `DrawPicColor` (the one shipped with this engine). With any other renderer, or with `crosshairsize` below 1, the crosshair is drawn untinted. |
| `crosshairalpha` | 1 | yes | Crosshair opacity, 0 (invisible) to 1 (solid), as in the community patch. It works with or without `crosshaircolor`, and with the original renderer. 1 is the original. |
| `showfps` | 0 | yes | 1 shows "FPS: n \| m" near the bottom centre: the frames of the last second and the longest frame in it, in milliseconds. The characters are a 96th of the screen height tall (at least 8 pixels), as in the community patch. A demo that does not play at normal speed shows its speed, time and position instead (also with 0). |
| `cl_adjustfov` | 1 | yes | Wide screens widen the horizontal angle (Hor+). `fov` is the angle at 4:3. Menu label "fov scaling". `retail.cfg` sets 0. |
| `fov` | 90 | yes | The horizontal angle of a 4:3 screen. With `cl_adjustfov 1` at 16:9, 90 gives 106 x 74 degrees. The game library clamps the value. The game still forces 90 with the deathmatch flag "fixed FOV", at the intermission and after a single player cut scene, until `fov` is set again. |
| `cl_gunanyfov` | 1 | yes | The view weapon keeps its own projection (`cl_gunfov`) at any `fov`. 0 draws it with the world's projection, as in 1999, which hides it above `fov` 90. |
| `cl_gunfov` | 90 | yes | The view weapon's own field of view (4:3 basis, like `fov`). The weapon looks the same at any `fov`. Range 1 to 179; any other value is refused with a console line. |
| `cl_gunalpha` | 1 | no | Opacity of the view weapon, as in the community patch. 1 or more draws it as before. Between 0 and 1 the weapon and its muzzle flash are see-through by that amount. 0 or less does not draw the weapon (casings and other effects carry on). |
| `cl_demofov` | 0 | yes | Demo playback. 0 plays the fov the demo was recorded with. 1 to 179 plays demos at this fov; a zoom in the demo keeps its ratio. Live play is not affected. Any other value is refused with a console line. |
| `cl_demofov_base` | 90 | no | The recording player's own `fov`, which `cl_demofov` replaces (1 to 179). |
| `cl_demowait` | 1 | no | Demo playback. 1 keeps a demo that reaches its end on its last frame, where it can be wound back, instead of ending it (a `timedemo` still ends). 0 ends it, as in the original game. Not saved, as in MonkeyHarris's community patch. The mouse wheel controls the speed of a playing demo: see [Watching demos](/players/demos/). |
| `r_gunnear` | 4 | yes | The view weapon's near clipping distance in units, 0.1 to 4. Arms and parts of a first-person model nearer than this to the eye are cut. 4 is the 1999 value. The world always uses 4. Lower values such as 1 keep a weapon that comes close to the eye from being cut open. Any other value is refused with a console line. |

### Console line colours { #console-colours }

A console line keeps the colour it was printed with, in the console and in the lines at the top of the screen, as in the
community patch (MonkeyHarris): a colour that the server sent with the print (a kpded2 mod's coloured text: red, green,
yellow, blue, magenta, cyan or grey); chat, by the first character of the message, for all its lines (`>`: yellow; `:name: text`:
grey; any other chat: light blue); every line of a print that starts with the byte 1 or 2: grey. Any other line has the
colour of its level, which the community patch does not do: errors are red, warnings yellow, detail grey, and the rest the
usual beige text. The colour stays when the console is laid out again, after a change of `con_maxwidth` or `con_loglevel`.

## Textures and files

| Cvar | Default | Archived | Meaning |
|---|---|---|---|
| `r_hires` | 1 | yes | Use the `hires/` overlay for images and models. Needs `vid_restart`. |
| `r_async` | 1 | yes | Decodes `.tga` images (skins, model, sprite, effect and sky images; not pictures) on a thread, from the first frame. 0 loads them in the frame that asks. See [Loading images in the background](/modding/textures/#r-async). |
| `r_gltf` | 1 | no | 0 ignores `.glb` replacement models. Read when a model loads. |
| `r_md3` | 1 | no | 0 ignores `.md3` replacement models ([MD3 models](/modding/models/#md3)). Read when a model loads. |
| `r_dewobble` | 1 | yes | 1 smooths the vertex positions of standard `.md2` / `.mdx` models with more than 20 frames in time, never more than half a step from the stored position, and averages the normals at the seams of player models. HD files are drawn as stored. 0 draws every model exactly as its file has it. Read when a model loads ([HD frames and smoothing](/modding/models/#hd-frames)). |
| `r_pbr` | 1 | yes | 0 draws [PBR materials](/modding/models/#pbr) with the 1999 shading, as if the files had no `shading = pbr`. Their normal and occlusion maps are not loaded. Read when a model loads. |
| `gl_maxtexsize` | 4096 | no | Size limit for original-format images (TGA, PCX). See [Textures](/modding/textures/#sizes). The original default was 256 (`retail.cfg`). On a machine with less than 128 MB of memory the game sets it to 128. |
| `gl_pow2` | 0 | yes | 0 uploads images at their own size, as the community patch (the game's own 2D pictures are still rescaled). 1 rescales every image to a power of two, as in 1999 (`retail.cfg`). A `config.cfg` saved before this default keeps 1. Needs `vid_restart`. |
| `gl_tex_clarity` | 0 | yes | 0 to 4: the [clarity filter](/modding/textures/#clarity) (local contrast at upload) for stock world textures. 0 is off; 1.4 is the preset. Needs `vid_restart`. |
| `gl_tex_clarity_radius` | 2 | yes | 0.5 to 8: the clarity blur radius, in 1/32 of the texture's smaller side. Needs `vid_restart`. |
| `gl_tex_sharpen` | 0.5 | yes | 0 to 4: the light sharpen that goes with clarity. Needs `vid_restart`. |
| `gl_tex_clarity_limit` | 0.06 | yes | 0.01 to 1: the local contrast above which the clarity boost fades. Needs `vid_restart`. |
| `cfg_version` | 0 | yes | Records the one-time check of a `gl_maxtexsize` of 128 or 256 (the old defaults) in an old `config.cfg`, which is ignored once with a console message. The engine sets it to 1. Do not change it. |
| `intensity` | 2 | no | The factor of the intensity table (a 1999 cvar), kept between 1 and 2 when textures load. See [colour handling](/modding/textures/#colour). |
| `gl_picmip` | 0 | no | 1999 cvar: halves texture sizes this many times. |
| `gl_round_down` | 0 | no | 1999 cvar: when an image must be rescaled to a power of two, 1 rounds the size down and 0 rounds it up. 0 is the community patch's value; the original used 1 (`retail.cfg`). |

## Bloom and the post-frame pipeline { #bloom }

Bloom is the glow round bright lights: lamp bulbs, glints on water and metal, muzzle flashes. It adds light only where something is bright. The HUD and console are never bloomed. Each value is checked: a bad one is refused with a console line and the last good value is kept. All of them apply at once. Background and the overlay key: [Map overlays, Bloom](/modding/environment/#bloom).

Bloom is off by default. It needs the post-processing frame, which `r_post` switches on, and it needs OpenGL 3.0 framebuffer objects. Without them the console says so once and the picture is drawn without bloom. To use it:

- `r_post 1` and `r_bloom 1`: bloom on the maps whose [overlay asks for it](/modding/environment/#bloom), with the overlay's values.
- `r_post 1` and `r_bloom 2`: bloom on every map, with the `r_bloom_*` values below.

| Cvar | Default | Archived | Meaning |
|---|---|---|---|
| `r_post` | 0 | no | 0: never use the post-processing frame, so there is no bloom. 1: use it when an effect needs it (bloom). 2: always use it; with no effect the picture does not change (a test). Post-processing is also off in stereo mode and while `gl_ztrick` is set. |
| `r_bloom` | 0 | yes | 0: off. 1: on the maps whose overlay asks for it, with the overlay's values. 2: on every map, with the `r_bloom_*` values below. Works only with `r_post` 1 or 2. Use 2 to tune a look (then write the numbers into the overlay). |
| `r_bloom_strength` | 1 | yes | 0 to 4: how much of the bright light is spread as glow. |
| `r_bloom_threshold` | 0.65 | yes | 0 to 1: the screen value (largest of red, green, blue) above which a pixel feeds the glow. |
| `r_bloom_radius` | 4 | yes | 0.5 to 25: how far the glow reaches, in % of the view's height (the same at any resolution). A wider glow is fainter at the same strength. |
| `r_bloom_emissive` | 1 | yes | 0 to 16: the glow of an overlay's emissive surfaces (bulbs), per unit of their emission (`emissiveFactor` x `KHR_materials_emissive_strength`). A bulb seen through fog can be darker on screen than the threshold, so its glow comes from its emission, not from its pixels. |
| `r_post_frame` | 0 | no | 0: the view is drawn into the window and the glow is added on top. 1: the view is drawn into an offscreen frame and composited. Results can differ slightly on edges and filtered textures. |
| `r_post_resolve` | 1 | no | With multisampling: 1 averages the samples in linear light (as gamma-correct antialiasing does); 0 averages them as stored. |

## Rendering (1999 cvars that still matter)

| Cvar | Default | Archived | Meaning |
|---|---|---|---|
| `gl_specular` | 1 | no | 1: dynamic lights do not light surfaces flagged as shiny, unless the texture's `.props` file says otherwise. |
| `gl_test_specular` | 0 | no | 1999 test cvar for the shiny-surface handling. |
| `gl_reflections` | 1 | no | Surfaces flagged as reflective get their extra reflection pass. |
| `gl_fog` | 1 | yes | Map fog. A map overlay can also turn fog off for its map. |
| `r_painskins` | 1 | yes | Damage skins on characters: 0 never, 1 only the heavier one, 2 both. A damage skin file (`..p1.tga`, `..p2.tga`) that is missing is replaced by the plain skin (`.tga` without the `p1` or `p2`). |
| `gl_dynamic` | 1 | no | 1: dynamic lights (muzzle flashes, explosions) light the world. |
| `gl_modulate` | 1 | no | Scales lightmap brightness on the world and on models. |
| `gl_shadows` | 2 | yes | Model shadows on the ground. 0 off, 1 always, 2 only while the frame rate allows (on above 40 fps, off at 20 fps or below). See `gl_shadowstyle` for how the shadow looks. |
| `gl_shadowstyle` | 1 | yes | The look of the model shadows. 1: as the community patch: see-through, at most half dark, fading out as the model rises from the floor (gone at about 175 units), also for a translucent model (as faint as the model is), leaning away from the strongest light near the model, and darkening the floor once where shadows overlap (this needs a stencil buffer, which the window asks for with 8 bits; without one, overlapping shadows darken twice). 0: as the original game: opaque black, no fade, none for a translucent model, leaning away from the nearest light of a directionally lit model. `retail.cfg` sets 0. |

Model lighting follows the community patch by default. `retail.cfg` sets the original back.

| Cvar | Default | Archived | Meaning |
|---|---|---|---|
| `r_directional_lighting` | 2 | yes | 0: flat Quake II lighting. 1: the original directional lighting (the lights near a model; faces turned away go dark). 2: as the community patch, directional plus an ambient floor taken from the world's light under the model (sideways and downward faces at least 0.6 of it, upward faces up to 1.1). The menu's "directional lighting" sets 0 or 2; 1 is console only. |
| `r_gunflashlight` | 1 | yes | The view weapon is lit by your own muzzle flash, and a dynamic light on a model lights it, as in the community patch. 0: as the original. |
| `r_lightkeephue` | 1 | yes | Model light brighter than full is scaled down keeping its colour, as in the community patch. 0: each channel is cut at full, as the original did. |
| `r_glowpulse` | 1 | yes | Glowing models (bonus items) pulse slightly, as in the community patch. 0: as the original. |
| `r_alphalightmaps` | 1 | yes | Brush entities with see-through parts (bars, grates) get the map's light like the walls around them, as in the community patch. 0: as the original, which draws them at full texture brightness. |
| `r_picblend` | 1 | yes | HUD and menu pictures are drawn blended (smooth edges), as in the community patch. 0: alpha-tested hard edges, as the original. |

## Audio

The audio cvars are described on the [Audio](/modding/audio/) page: [music](/modding/audio/#music-console), [mixer rate](/modding/audio/#mixer-rate), [player sounds](/modding/audio/#player-sounds) and [sound sets](/modding/audio/#sound-sets).

| Cvar | Default | Archived | Meaning |
|---|---|---|---|
| `ogg_enable` | 1 | yes | Play CD tracks from `music/TrackNN.ogg` or `music/NN.ogg`. 0 uses the CD only. |
| `ogg_volume` | 0.7 | yes | Music volume, 0 to 1. Separate from `s_volume`. |
| `ogg_pausewithgame` | 0 | yes | 1 pauses the music while the game is paused. |
| `s_khz` | 22 | no | Mixer rate: 11, 22, 44 or 48. Room echo works only at 22. See [Mixer rate](/modding/audio/#mixer-rate). |
| `s_focus` | 1 | yes | 1: silent while the window is not active, as in the original (muted, so sounds carry on; with `s_primary 1` the sound is stopped instead). 0: the sound keeps playing in the background (a DirectSound secondary buffer; not with `s_primary 1` or `s_wavonly 1`). Menu entry "mute when inactive", as in the community patch. |
| `s_reverb` | 2 | yes | 0: no reverb. 1: the original's room echo (`s_khz 22` only). 2 or more (the default): the [room reverb](/modding/audio/#reverb), as in the community patch. Takes effect at once. |
| `s_async` | 1 | no | Loads sounds on a thread. See [Loading sounds](/modding/audio/#s-async). |
| `s_models` | 1 | yes | Custom model sounds. See [Player sounds](/modding/audio/#player-sounds). |
| `s_sets` | 1 | yes | Read [sound sets](/modding/audio/#sound-sets). 0 reads none. Takes effect at the next map or `snd_restart`. |

The command `ogg play N | loop N | stop | pause | resume | info` controls the music. The original `cd` command is removed. The names follow Yamagi Quake II.

## Network and frame rate

| Cvar | Default | Archived | Meaning |
|---|---|---|---|
| `cl_async` | 1 | no | Render and network rates run apart. 0 is the 1999 loop: one command per frame. |
| `cl_async_smooth` | 1 | no | With `cl_async 1`, the view follows the server updates smoothly: the clock, the movement, the kick angles and the field of view. 0 is the old stepping, for comparison. Not saved. Demos are never eased. See [Async render and network](/modding/online/#async). |
| `r_maxfps` | 120 | yes | Frame rate limit with `cl_async 1` (menu "fps limit"). 0 is no limit (vertical sync still applies). 120 is the community patch's value; `retail.cfg` sets 0. With `cl_async 0` the frame rate is `cl_maxfps`. |
| `cl_maxfps` | 90 | no | Command rate. With `cl_async 0` it is also the frame rate. |
| `netgraph` | 0 | no | 1 draws the network graph along the bottom of the screen: one column for each packet, drawn as a bar of its ping in steps of 15 ms (the bar for a ping of 480 ms or more fills the height). Dropped packets and packets the server held back for the rate limit show as columns of their own colours, 30 pixels tall at `graphscale 1`. A packet that answered a command with no movement counts as zero, so an idle player does not look laggy with `cl_async 1`; `net_noidle 1` plots them too. The graph keeps the last 4096 packets and is as wide as the screen, as in the community patch. |
| `net_noidle` | 0 | no | 1 plots the ping of every packet in the `netgraph`, also those that answered a command with no movement. 0 plots them as zero. With a server of your own running on the same machine all packets are plotted, whatever this says. |
| `debuggraph`, `timegraph` | 0 | no | `debuggraph` 1 draws the graph for mods that fill it; `timegraph` 1 draws the length of each frame in it (in a different colour from the network graph). |
| `graphheight` | 32 | no | Height of the graph in pixels. A bar taller than this is cut at the top. |
| `graphscale`, `graphshift` | 1, 0 | no | A graph value is drawn as value times `graphscale` plus `graphshift` pixels. |
| `graphalpha` | 0.5 | no | Opacity of the graph's black background, 0 to 1. 0 draws no background. The original game drew an opaque grey one. |
| `cl_stats` | 0 | no | 1 prints a line each frame with the counts the client draws: `ent` entities, `lt` lights, `part` particles (the weather particles included, as in MonkeyHarris's community patch) and `fent`, the number of entities in the current server frame. The renderer's `r_speeds` line adds the live effect sprites (see [Settings](/players/settings/)). |
| `host_speeds` | 0 | no | 1 prints the time of each frame in milliseconds, as `all sv gm cl rf` (the whole frame, the server, the game, the client and the renderer). It prints only for a frame that took time, and without a frames-per-second figure; use `showfps` for that (as in MonkeyHarris's community patch). |
| `rate` | 25000 | no | Network rate. The original default was 4000. |
| `download_main` | 1 | yes | `maps/`, `textures/`, `env/` and `sound/` downloads go to `main`, not to the mod directory (`players/` and `models/actors/` always do). |
| `sys_precisetiming` | 1 | yes | The frame loop is paced with the performance counter. |
| `cpusleep` | 0 | yes | 1: the frame loop waits asleep and never spins. CPU use is lower and frames may start up to about 1 ms late. Menu entry "lower cpu usage", as in the community patch. A dedicated server does not use it: it waits for a packet, a console line or its next frame. |
| `cl_serverlist` | `servers.txt` | no | File in the base directory whose servers (GameSpy query ports) the Join Server menu queries and lists. See [Online play](/modding/online/#servers-txt). Empty is off. |
| `allow_download_players` | 1 | yes | On a client, 0 stops it asking for `players/` files and `.tga` files under `actors/` ("download skins" in player setup): its only download switch. On a server, 0 refuses `players/` files. |
| `allow_download`, `allow_download_models`, `allow_download_sounds`, `allow_download_maps` | 1 | no | **Server settings**: what a server offers (nothing, `models/`, `sound/`, `maps/`). A client does not look at them, so `allow_download 0` does not stop your client downloading. See [Online play](/modding/online/#download-switches). |
| `max_download_rate` | 0 | yes | The most bytes per second to download. 0 is no limit of your own. See [Online play](/modding/online/#fast-downloads). |
| `download_pps` | 60 | yes | Packets per second the client sends while downloading (10 to 250). Keep it under kpded2's `sv_maxpps`, which kicks clients above it. |
| `net_compress` | 1 | no | 1 uses kpded2's faster, compressed downloads and accepts the spawn data of a joining game compressed. 0 uses the original kind. See [Online play](/modding/online/#kpded2). |
| `cl_master` | `master.kingpin.info` | yes | Master server (`host` or `host:port`, port 28900) the Join Server menu asks for the live list, which is saved to `servers.txt`. See [Online play](/modding/online/#master). Empty is none. |
| `cl_updaterate` | 0 | yes | Updates a second to ask a kpded2 server for. 0 is as many as it offers. See [Playing online](/players/online/#kpded2). |
| `nocurse` | 0 | yes | 1 asks kpded2 servers for no cursing sounds, in mods that have them. |
| `ver` | 122 | no | The client's version, as servers and game DLLs see it. Set by the engine. See [Writing a game DLL](/modding/game-dll/#game-features). |
| `nostdout` | 0 | no | Linux only: 1 stops the console's text from going to standard output (a dedicated server's terminal or log). See [Linux](/players/linux/#dedicated-servers). |

## Server

For game DLLs written for kpded2. See [Writing a game DLL](/modding/game-dll/#game-features).

| Cvar | Default | Archived | Meaning |
|---|---|---|---|
| `sv_features` | 777 | no | Read only. The kpded2 game-feature extensions this server has, as a bit mask: 1 pov, 8 all disconnects, 256 team, 512 no entities. |
| `g_features` | 0 | no | Set by the game DLL in its `Init` to the extensions it uses; read only from the console. 0, as the original game DLL leaves it, turns all of them off. |
| `g_idle` | 0 | no | Set to 1 by the game DLL to suspend the game while the server is empty; read only from the console. Cleared when a client connects. |
| `sv_compress` | 1 | no | 1 sends the spawn data of a joining client compressed to clients that announced `cmp=1` (our client and the community patch's); 0 sends it as the original game does. The original game's client always gets it uncompressed. |
| `sv_uptime` | 0 | no | 1 adds `uptime` to the server info sent to server browsers. |
| `sv_snap_nearest` | 0 | no | 1 rounds player positions to the nearest eighth of a unit for clients that support it, as kpded2 does. 0 keeps Kingpin 1.21's movement exactly. See [Writing a game DLL](/modding/game-dll/#game-features). |
| `sv_seed` | 0 | no | Seed of the server's own random numbers, such as the spawn count. A fixed seed makes test runs repeat. Set it on the command line (`+set sv_seed N`); it is read once at start. 0 or unset takes the seed from the system's random source. |

## Screenshots and input

| Cvar | Default | Archived | Meaning |
|---|---|---|---|
| `screenshot_quality` | 95 | yes | 0 is lossless (`screenshot_format`); 1 to 100 is JPEG at that quality. 95 is the community patch's value (menu "jpeg (95% qual)"). |
| `screenshot_format` | `png` | yes | The lossless format: `png` or `tga`. |
| `screenshot_name` | 0 | yes | 1 uses the map's name instead of `kingpin` in file names. |
| `win_f12quit` | 0 | yes | 1: F12 quits the game, whatever it is bound to. Menu entry "allow f12 to quit", as in the community patch. |
| `cl_sendarrows` | 0 | no | 1: the arrow keys send `cmd leftarrow`, `cmd rightarrow`, `cmd uparrow` and `cmd downarrow` to the game, for game DLLs that read them. With 0 they are sent only while a server runs in the same process (a local game, a listen server, a demo). As in the community patch. |
| `m_interpolate` | 1 | no | Averages float mouse deltas. Every raw mouse count is kept. |

The keys `MOUSE4`, `MOUSE5`, `MWHEEL_L` and `MWHEEL_R` can be bound.

## Logs

| Cvar | Default | Archived | Meaning |
|---|---|---|---|
| `log_file` | `last-run.log` | no | The [log of the run](/players/problem-reports/#last-run-log): a file name ending in `.log`, without a folder, beside `kingpin.exe` (in `~/.kingpin` on Linux) whatever the game directory. Any other value prints a warning and writes no log. The file starts empty each time it is opened; the one before is kept with `.prev` before its extension (`last-run.prev.log`). Empty: no log file (`+set log_file ""` on the command line turns it off from the start). A server cannot set it. |
| `log_level` | `info` | no | What goes into the log file: a level (`off`, `error`, `warn`, `info`, `debug`, `trace`), optionally per area, such as `info,render=debug`. |
| `log_private` | 1 | no | 1: the log file and crash reports have the home folder as `~`, the user name as `<user>`, password values (and the word after a password's name) as `***`, internet addresses without their last number, typed `rcon`, `say` and `say_team` commands without their arguments, and no chat. 0: the text as printed. |
| `log_flush` | 0 | no | 1: write each line at once instead of at the end of the frame (warnings and errors are always written at once). |
| `logfile` | 0 | no | Quake II's console log, `qconsole.log` in the game directory: 1 buffered, 2 written at once. |

## Renamed cvars

| Old | New |
|---|---|
| `cl_showfps` | `showfps` |
| `fov_auto` | `cl_adjustfov` |

There are no aliases. A config line that sets an old name creates an unused plain cvar, and the new name keeps its default.

## Development cvars and commands

These are for people debugging the engine or checking a mod. They are not archived, and they may change.

| Name | Meaning |
|---|---|
| `developer` | 1 prints the replacement and rank messages. |
| `timescale` | Game speed (default 1): 0.05 plays a demo or the game at a twentieth of real time, 2 at double speed. It is exact at any frame rate. The game clock counts whole milliseconds, so the frame rate is at most 1000 x `timescale`: a frame that would advance the game by less than a millisecond is not drawn. Connecting and loading are slowed too. It is a cheat on a multiplayer server (reset to 1). A demo's playback speed (the mouse wheel, [Watching demos](/players/demos/)) multiplies it. |
| `r_sfx_gametime` | 1 takes the age of sprite effects from game time instead of the wall clock (deterministic timedemo shots). Default 0. |
| `r_profile`, `r_profreport` | Timings of each step of the renderer's frame: the cvar switches it on, the command prints the report. |
| `r_framecap N`, `r_framecap_pics`, `r_framecap_gap`, `r_framecap_from` | The next N frames (at most 32) as shown, copied on the GPU without slowing the game, then written to `framecap/RUN/` with a log of frame times, view and changed pixels. `r_framecap_pics` (default 1): -1 logs up to 20000 frames without pictures. `r_framecap_from T` starts at the game time T in seconds. |
| `r_frametrace`, `cl_lagtrace`, `r_lagdump`, `cl_lagdump` | Frame trace files. The `*dump` names are commands. |
| `cl_animdebug`, `cl_animlog`, `cl_animstats` | Animation tracker logs and counters. See [Animation](/modding/animation/). `cl_animstats` is a command. |
| `r_animdebug` | Renderer-side animation debug output. Default 0. |
| `cl_casings` | Default 1 (archived). Read `X.eject` files and eject casings; 0 is none, effective at the next map. See [Casings](/modding/casings/). |
| `cl_casingmax` | Default 64 (archived). Upper limit on live casings, 1 to 64, on top of each file's `max`. |
| `cl_casinghandoff` | Default 250 (archived). Milliseconds over which a casing goes from the gun's projection (`cl_gunfov`) to the world's (`fov`). 0 keeps it in the world's projection from the ejection. See [Casings](/modding/casings/). |
| `cl_casingseed`, `cl_casingdebug`, `cl_casinglog`, `cl_casingeject [N]`, `cl_casinglist` | A fixed seed for the generator; one console line per ejection and impact; the same lines into a file; N ejections now (command); the loaded ejectors with their values and counters (command). |
| `r_dripstats` | Default 0. 1: one console line per frame with the [drip emitters](/modding/environment/#drips) drawn, culled and over the cap. 2: also each emitter's lit colour. |
| `r_overlay_relief` | Default 1. Map overlay materials with a normal map draw their [relief](/modding/environment/#relief); 0 draws them without it (the lightmap alone), to compare. Takes effect at once. |
| `r_overlay_reliefmax` | Default 2048. The largest side, in texels, of an overlay relief normal map's upload (16 to 4096). A larger map is halved at load, because of the 32-bit engine's memory. Read when the map loads. |
| `r_overlay_detail` | Default 1. Map overlay materials with a detail map draw their [detail](/modding/environment/#detail); 0 draws them without it (their relief stays), to compare. Takes effect at once. |
| `r_testdl`, `r_testdl2`, `r_testlp` | Scripted dynamic light and lightpaint. When the frame already has 32 dynamic lights, the two test lights take the place of the last two. |
| `r_fxdigest`, `r_fxdigest_range`, `r_fxtest` | Effect digest and test tiles (`r_fxtest` is a command). |
| `r_modeldigest`, `r_modeltest` | Commands: a digest of every model, and model draw tests. |
| `in_statsframes`, `in_stats` | Raw mouse statistics (`in_stats` is a command). |
| `in_script` | Default 0, set on the command line only (`+set in_script 1`). For scripted plays that must be the same on every run: the keyboard, mouse, wheel and joystick are ignored and the game does not take the mouse pointer, while console commands such as `+forward` in a `.cfg` file still work. With `fixedtime` above 0, held keys are timed by a clock that gains `fixedtime` milliseconds per frame; with `fixedtime` 0 they follow the real time, as usual. |
| `sys_testcrash`, `crash` | A test aid for the crash reports; not for play. Default 0, set on the command line only (`+set sys_testcrash 1`). With 1 the console command `crash` exists: it writes through a null pointer and so ends the game with an access violation (SIGSEGV on Linux), which writes a [crash report](/players/problem-reports/). Without the cvar there is no `crash` command; a config file cannot set the cvar, and a server cannot run the command either way (it is refused as text from a server or a demo). |
| `gl_selftest` | Command: self test of the GL layer. |
| `s_setlist` | Command: the loaded [sound sets](/modding/audio/#sound-sets-console): layers, files, memory, triggers. |
| `s_setplay NAME [own\|other] [DISTANCE] [indoor\|outdoor]` | Command: plays a sound set without a firefight. See [Sound sets, Console](/modding/audio/#sound-sets-console). |
| `s_setenv` | Default -1. See [Sound sets, Console](/modding/audio/#sound-sets-console). |
| `s_capture` | `s_capture FILE` writes the mixer's output to `FILE` (a WAV file in the game directory) and the sounds started to `FILE.log`. The mixer clock then follows the frame time, so a timedemo with `fixedtime` gives the same file on every run. `s_capture ""` closes it. While your gun's `.frames` has events, the log also gets `event`, `evcancel` and `evanchor` lines and one `frame` line per frame (`cl.time`, `soundtime`), from which an event's timing can be measured. |
