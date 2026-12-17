---
title: "Settings"
description: "Every console variable and command that the renderer adds, with defaults and what each does."
---

:::note[Defaults]
A few of these settings are created by the engine, which sets them differently from the defaults in the tables below: `vid_gamma` (0.5), `vid_nativefs` (1) and `gl_maxtexsize` (4096). The full list for Community Kingpin is on [Console variables](/modding/cvars/).
:::

Type a setting's name in the console to see its value, or `name value` to change it. Settings marked **saved** have the
`CVAR_ARCHIVE` flag: the game writes them to your config and they survive a restart. The others go back to their
default each time unless you set them in `autoexec.cfg`.

Some settings that were saved before are not saved any more, as in the community patch: `gl_mode`, `gl_modulate`, `gl_finish`, `gl_texturemode`, `gl_maxtexsize` and the `gl_ext_*` and `gl_3dlabs_broken` settings. A `config.cfg` that already holds them still applies them at the next start, and the game does not write them back; set one in `autoexec.cfg` to keep it.

Some settings only apply to things loaded after the change. Where the table says **vid_restart**, type `vid_restart`
in the console (or restart the game) to see the change. Where it says **next map**, load a map again.

## Video mode

Changing any of `gl_mode`, `vid_fullscreen`, `vid_size`, `vid_nativefs` or `gl_multisample` makes
the renderer restart the video system by itself at the next frame.

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `vid_fullscreen` | `0` | saved | 1 = fullscreen, 0 = a window. Fullscreen is a topmost window at the top left corner, the size of the chosen mode. When it loses focus (Alt-Tab) it minimises, and it comes back to the front when you return. If fullscreen is not possible in the chosen mode, the renderer falls back to a window. |
| `gl_mode` | `3` | no | The video mode number from the game's mode list. An invalid mode is refused and the previous one is kept. Not saved: to keep a size, use `vid_size` (the video menu writes it). |
| `vid_size` | (empty) | saved | A window size written as `WxH`, in place of the `gl_mode` size. Only an engine with the extended interface reads it; the retail `kingpin.exe` 1.21 ignores it. The video menu writes the size you choose here. With `vid_nativefs 1` the renderer writes the window's size here when you resize the window. |
| `vid_nativefs` | `0` | saved | With `vid_fullscreen 1`: `1` ("desktop") = fullscreen at the desktop's own resolution; the Windows display mode is never changed or touched. `0` ("same") = the `vid_size` / `gl_mode` size, with a display mode change; this is the only case where the Windows resolution changes, and it is restored when the game exits or loses focus. In a window: with `0` the window has a title bar with a minimize button and a close button; with `1` it also gets a normal frame and can be resized by dragging (with the original `kingpin.exe` 1.21 the title bar has no buttons, as 1.21 does not quit when its window is closed); the picture follows the window size (at least 320x240). |
| `vid_xpos`, `vid_ypos` | `0`, `0` | no | The window's position on the desktop, in windowed mode. |
| `gl_bitdepth` | `0` | no | Colour depth for a fullscreen mode change; 0 = the desktop's. |
| `gl_multisample` | `0` | saved | Multisample anti-aliasing: 0 = off, 2 or more = that many samples (at most 16), if the driver offers them. |
| `gl_swapinterval` | `0` | saved | Vertical sync: 1 = wait for the display's refresh, 0 = do not, -1 = adaptive (the video menu's "adaptive"; needs `WGL_EXT_swap_control_tear`, otherwise 1 is used and the console says so). Applies at once. |
| `vid_gamma` | `1.0` | saved | Brightness curve applied to textures, menu and HUD pictures as they load. Lower values are brighter, down to 0.5 (a lower value is set to 0.5). The console fonts and background are not affected. The sky takes the curve with its exponent plus 0.4, so it is darker than the world (as in the community patch). **vid_restart** |
| `vid_ref` | `gl` | saved | Which renderer the game loads. Leave it at `gl`. |
| `gl_driver` | `opengl32` | saved | The OpenGL library to load. Leave it at `opengl32`. Only you can set it: a server cannot. |
| `gl_drawbuffer` | `GL_BACK` | no | Draw into `GL_BACK` (normal) or `GL_FRONT`. |
| `cl_gunalpha` | `1` | no | Opacity of the weapon in your hands: 1 = solid, between 0 and 1 = see-through (the muzzle flash too), 0 = not drawn. |
| `cl_stereo` | `0` | no | Stereo rendering, on drivers with a stereo pixel format. Turned off if the driver has none. |

## Textures

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `gl_texturemode` | `GL_LINEAR_MIPMAP_NEAREST` | no | Texture filtering. One of `GL_NEAREST`, `GL_LINEAR`, `GL_NEAREST_MIPMAP_NEAREST`, `GL_LINEAR_MIPMAP_NEAREST`, `GL_NEAREST_MIPMAP_LINEAR`, `GL_LINEAR_MIPMAP_LINEAR`. The three `GL_NEAREST` modes give sharp, blocky texels on every graphics driver: they get no anisotropic filtering. Applies at once. |
| `gl_anisotropy` | `16` | saved | Anisotropic filtering level for world and model textures. 1 = off; higher values (a value above what the driver allows is lowered to that maximum) keep textures sharp at grazing angles. Only textures filtered smoothly get it: not those drawn with a nearest filter (the `GL_NEAREST` modes of `gl_texturemode`, see-through world textures such as fences and grates, and glTF textures that ask for `NEAREST`), as in the original game. Applies at once. |
| `r_hires` | `1` | saved | 1 = use images from the `hires/` folder when they exist; 0 = skip it. **vid_restart** |
| `r_async` | `1` | saved | 1 = load skins and other textures in the background, so a joining player or a menu model does not stall the game; a model shows the missing-texture picture for a moment until its images are ready. 0 = load them at once, as the original game does. |
| `gl_pow2` | `0` | saved | 0 = upload images at their own size, as the 1.2 community patch does (the game's own 2D pictures are still rescaled to a power of two, as in the original). 1 = rescale every image to a power of two, as the original renderer did. **vid_restart** |
| `gl_maxtexsize` | `256` | no | Largest side, in pixels, of a mipmapped texture loaded from an original TGA or PCX file. The aspect ratio is kept. 256 is what the original game used. Larger values (512 up to 4096) let large original textures load at more of their own size. PNG/JPEG replacements and `hires/` images are not limited by it. **vid_restart** |
| `gl_picmip` | `0` | no | Halve texture sizes this many times (saves memory, looks blurrier). |
| `gl_round_down` | `0` | no | When an image must be rescaled to a power of two, round its size down (1) or up (0). The original game used 1; this default matches the 1.2 community patch. |
| `intensity` | `2` | no | Multiplies texture colours as they load. Kept between 1 and 2 (a value outside is set to the nearest). Higher is brighter. **vid_restart** |
| `gl_tex_clarity` | `0` | saved | Texture clarity: stronger local contrast (stains, mortar, grime) and a light sharpen on the original world textures, applied once when they load. 0 = off, up to 4. A texture's own `.props` file can also ask for it. **vid_restart** |
| `gl_tex_clarity_radius` | `2` | saved | Clarity blur radius, in 1/32 of the texture size (0.5 to 8). **vid_restart** |
| `gl_tex_sharpen` | `0.5` | saved | Strength of the light sharpen that comes with clarity (0 to 4). **vid_restart** |
| `gl_tex_clarity_limit` | `0.06` | saved | Local contrast above which the clarity boost is reduced (0.01 to 1). **vid_restart** |

The four clarity settings refuse values outside their range: the console prints a line and keeps the last good value.

**Where replacement images come from.** When the game asks for `X.tga` or `X.pcx`, the renderer looks, in this order,
for `X.png` and `X.jpg` beside it, then `hires/X.tga`, `hires/X.png`, `hires/X.jpg`, then the original. A replacement
is only used when it comes from the same or a higher-priority game directory than the original, so a mod's own
texture wins over a replacement in `main`. This directory check needs an engine with the extended interface; the
retail `kingpin.exe` 1.21 gives every existing file the same rank, so there a replacement is used wherever it is. A JPEG never replaces an original that has transparency. A replacement
keeps the original's logical size, so texture alignment and HUD layout do not change.

## Lighting

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `gl_modulate` | `1` | no | Scales lightmap brightness on the world and on models. |
| `gl_dynamic` | `1` | no | 1 = dynamic lights (muzzle flashes, explosions) light the world. |
| `gl_flashblend` | `0` | no | 1 = draw dynamic lights as glowing balls instead of lighting surfaces. |
| `r_worldshader` | `0` | saved | 1 = light the world per pixel in a shader (light styles and dynamic lights computed per pixel instead of in the lightmap): smoother dynamic lights, a different look from the original. A map with its own overlay uses the shader whatever this says, because the overlay is drawn only there. Needs `gl_dynamic 1`, `gl_lightmap 0`, `gl_saturatelighting 0`, `gl_monolightmap 0`. |
| `r_directional_lighting` | `2` | saved | Directional lighting on models that ask for it: lit from the side the light comes from, rather than evenly. 0 = off, 1 = directional only (the original game's look), 2 = directional plus an ambient floor: a model is never darker than a share of the world light under it (faces pointing sideways or down at least 0.6 of it, faces pointing up at least 1.1 of it). Full-bright models get a stronger floor. Set to `1` for the original look. |
| `r_gunflashlight` | `1` | saved | 1 = dynamic lights at a model's own position (and the player's muzzle flash close to the view weapon) light the whole model. Set to `0` for the original look. |
| `r_lightkeephue` | `1` | saved | 1 = a model lit brighter than full keeps the colour of its light (all channels scaled down together). 0 = each channel is cut off at full separately, as in the original game; set to `0` for the original look. |
| `r_glowpulse` | `1` | saved | 1 = items that glow (bonus items) pulse in brightness under directional lighting. Set to `0` for the original look. |
| `r_alphalightmaps` | `1` | saved | 1 = the map's lightmap pass runs after every brush entity (doors, bars, grates), also those marked masked or translucent, which the original game skipped. 0 = the original behaviour. Set to `0` for the original look. |
| `r_picblend` | `1` | saved | 1 = pictures (HUD, menus) are drawn blended, so see-through edges are smooth. 0 = hard alpha-tested edges, as in the original game. Set to `0` for the original look. |
| `gl_shadows` | `2` | saved | Model shadows on the ground. 0 = off, 1 = always, 2 = only while the frame rate allows (they switch on above 40 fps and off at 20 fps or below). |
| `gl_shadowstyle` | `1` | saved | 1 = the shadow is see-through, fades out as the model rises from the floor, leans away from the strongest light and is cast by translucent models too, as with the 1.2 community patch; where shadows overlap, the floor is darkened once (needs a graphics driver that gives the window a stencil buffer; without one, overlaps are darker). 0 = the original game's opaque black shadow. Set to `0` for the original look. |
| `gl_specular` | `1` | no | 1 = dynamic lights do not light surfaces flagged as shiny (unless the texture's `.props` file says otherwise). |
| `gl_saturatelighting` | `0` | no | 1 = draw lightmaps fully bright. Switches the world to the older drawing path. |
| `gl_monolightmap` | `0` | no | Grey lightmaps for very old cards. Anything other than `0` switches the world to the older drawing path. |
| `r_fullbright` | `0` | no | 1 = no lightmaps: the world is drawn fully bright. |
| `gl_lightmap` | `0` | no | 1 = draw only the lightmaps (no textures). |

When the world is drawn through the older path (`gl_lightmap`, `gl_saturatelighting`, `gl_monolightmap` or
`gl_dynamic 0`), map overlays are not drawn and the map looks as it did in 1999.

## World and effects

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `gl_fog` | `1` | saved | Map fog. A map overlay can also turn fog off for its map. |
| `gl_reflections` | `1` | no | Surfaces flagged as reflective get their extra reflection pass. |
| `gl_polyblend` | `1` | no | Full-screen colour tints (damage flash, underwater). |
| `gl_ext_pointparameters` | `1` | no | Size particles by distance using `GL_EXT_point_parameters`. |
| `gl_particle_min_size` | `2` | no | Smallest particle size, in pixels, with point parameters. |
| `gl_particle_max_size` | `40` | no | Largest particle size, in pixels, with point parameters. |
| `gl_particle_att_a`, `gl_particle_att_b`, `gl_particle_att_c` | `0.01`, `0.0`, `0.01` | no | Particle distance attenuation (constant, linear, quadratic terms). |
| `r_sfx_pause` | `0` | no | 1 = freeze sprite effects and model emitters (smoke, sparks). Flames (the player's flamethrower and flame shooters in maps) keep going. |
| `r_sfx_gametime` | `0` | no | Clock for effects: 0 = the wall clock, 1 = the game's time (useful for timedemos). |
| `r_overlay_relief` | `1` | no | Map overlays: 0 = do not draw the relief (surface detail lighting). |
| `r_overlay_detail` | `1` | no | Map overlays: 0 = do not draw the detail tiles (relief stays). |
| `r_overlay_reliefmax` | `2048` | no | Map overlays: largest side of a relief normal map when it loads. **next map** |

**Map overlays** are optional files named `maps/NAME.overlay.glb` that add or replace geometry and lighting for a
map. If one is broken it is refused as a whole with one console line, and the map draws as in 1999.

## Models

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `r_gltf` | `1` | no | 1 = when the game loads `X.mdx` or `X.md2`, use `X.glb` (or `X.gltf`) instead if it exists. **next map** |
| `r_md3` | `1` | no | 1 = when the game loads `X.mdx` or `X.md2`, use `X.md3` (a Quake III model) instead if it exists. **next map** |
| `r_pbr` | `1` | saved | 1 = PBR materials on replacement models, when the driver can do them. 0 = draw them with the classic shading. **next map** |
| `r_painskins` | `1` | saved | Damage skins on characters: 0 = never, 1 = only the heavier one, 2 = both. A damage skin that is missing is replaced by the character's plain skin. |
| `r_lerpmodels` | `1` | no | 1 = smooth animation between model frames. |
| `r_dewobble` | `1` | saved | 1 = take the step-by-step jitter out of slowly moving model parts, and the shading seams out of player models. 0 = the models exactly as stored. **vid_restart** |
| `hand` | `0` | saved | Weapon hand: 0 = right, 1 = left, 2 = hide the view weapon. Also sent to the server. |
| `r_gunnear` | `4` | saved | Near clipping distance of the view weapon, from 0.1 to 4 units. 4 is what the original game used. Lower values (for example 1) keep parts of the weapon that come close to the eye from being cut off. Other values are refused. |

## Post-processing

These settings check their values: a value outside the range is refused with a console line and the last good value
is kept. They apply at once.

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `r_post` | `0` | no | 0 = never use the post-processing frame; 1 = only when an effect needs it; 2 = always (a test: the picture should not change). |
| `r_post_frame` | `0` | no | 0 = draw the view into the window and add the bloom onto it; 1 = draw it into an offscreen frame and composite it. |
| `r_post_resolve` | `1` | no | With multisampling: 0 = average the samples as stored; 1 = average them in linear light (gamma-correct). |
| `r_bloom` | `0` | saved | 0 = off; 1 = only on maps whose overlay asks for bloom (with the overlay's values); 2 = on every map, with the `r_bloom_*` values below. |
| `r_bloom_strength` | `1` | saved | Share of the bright light spread as glow (0 to 4). |
| `r_bloom_threshold` | `0.65` | saved | Brightness above which a pixel glows (0 to 1). |
| `r_bloom_radius` | `4` | saved | Reach of the glow, in percent of the view height (0.5 to 25). |
| `r_bloom_emissive` | `1` | saved | Glow of a map overlay's emissive surfaces (lamps, bulbs) per unit of emission (0 to 16). |

Post-processing is off while `gl_ztrick` is set and in stereo mode.

## Kingpin colour picker

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `burn_enabled` | `0` | no | 1 = draw a colour swatch in the top-left corner, in the colour `burn_r`, `burn_g`, `burn_b`. |
| `burn_r`, `burn_g`, `burn_b` | `1.0` | no | The swatch colour (0 to 1). Set by the `burn_pickcolor` command. |

## Screenshots

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `screenshot_format` | `png` | saved | `png` or `tga`. |
| `screenshot_quality` | `95` | saved | Above 0: save JPEG at this quality (1 to 100), whatever `screenshot_format` says. 0 = no JPEG: PNG, or TGA with `screenshot_format tga`. |
| `screenshot_name` | `0` | saved | 0 = files are named `kingpinNNN`; 1 = named after the current map. |

## Diagnostics (for testing; leave at their defaults)

These are for finding problems and comparing builds. They can change the picture, slow the game down or write files.

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `r_speeds` | `0` | no | 1 = print polygon, texture, lightmap, effect sprite and fps counts every frame (only while `r_detail_alpha` is above 0). The effect sprite count (`sprt`) is shown by this renderer only. |
| `r_norefresh` | `0` | no | 1 = do not draw the 3D view. |
| `r_drawworld` | `1` | no | 0 = do not draw the world. |
| `r_drawentities` | `1` | no | 0 = do not draw entities. |
| `r_novis` | `0` | no | 1 = ignore the map's visibility data. |
| `r_nocull` | `0` | no | 1 = do not cull hidden surfaces. |
| `gl_lockpvs` | `0` | no | 1 = freeze the visible set where you are. |
| `gl_cull` | `1` | no | 0 = do not cull back faces. |
| `gl_showtris` | `0` | no | 1 = draw polygon outlines. |
| `gl_clear` | `0` | no | 1 = clear the screen every frame. |
| `gl_ztrick` | `0` | no | Old depth-buffer trick that avoids clearing it. Turns post-processing off and draws soft effects hard. |
| `gl_nobind` | `0` | no | 1 = do not bind textures (performance test). |
| `gl_debug` | `0` | no | 1 = write the graphics driver's own error and warning messages to the log; 2 = all its messages. Read when the renderer starts (`vid_restart`). See [Problem reports](/players/problem-reports/). |
| `r_showbbox` | `0` | no | 1 = draw model bounding boxes. |
| `r_debug_lighting` | `0` | no | 1 = draw models without textures, to show their lighting. |
| `gl_test_specular` | `0` | no | Marks textures as shiny for testing (1, 2 or 3 pick different sets). |
| `r_hidefaces` | (empty) | no | A list of world face numbers to hide. |
| `r_overlay_diag` | `0` | no | Map overlay checks (1, 2 or 5). |
| `r_profile` | `0` | no | 1 = time the renderer's stages; `r_profreport` prints the report. |
| `r_sample` | `0` | no | 1 = sampling profiler; writes `kpsample.txt` in the game directory with each `r_profile` report. |
| `r_frametrace` | `0` | no | N = record N frames of timings and write `kplag_ref.csv` and `kplag_ref_events.csv` in the game directory; clears itself. |
| `r_shot` | (empty) | no | Frame numbers (e.g. `100,200,300-310`) counted from the map load; writes `kpshot_N.tga` in the game directory for each. |
| `r_framecap` | `0` | no | N = capture the next N frames into `framecap/` in the game directory; clears itself. |
| `r_framecap_pics`, `r_framecap_gap`, `r_framecap_from` | `1`, `0`, `0` | no | Options of `r_framecap` (pictures or log only; start time). |
| `r_fxdigest`, `r_fxdigest_range` | (empty) | no | A file name: write a per-frame digest of the effect draws to it. |
| `r_dripstats` | `0` | no | Count drip effects drawn and culled. |
| `r_animdebug` | `0` | no | 1 = log animation requests of entities. |
| `r_pbrlightalt` | `0` | no | Alternative PBR light sum, for comparison. |
| `r_lightlevel_log` | (empty) | no | A file name: append the view weapon's light level on each draw. |
| `r_testdl`, `r_testdl2`, `r_testlp` | (empty) | no | Place test lights in front of the view. |
| `r_lightlevel` | `0` | no | Not a setting: the renderer writes the light level at the view here: the map's own light, without dynamic lights. The client sends it to the game, limited to 0..255. |

## Console history, chat and `condump`

- Chat lines stay on screen when a map finishes loading and when you open or close the console, and fade out on their
  own (as in MonkeyHarris's community patch). The other console lines in the notify area are cleared as before.
- The notify area (recent console lines and chat) is also drawn while the console is open, so chat stays visible below a
  partly open console and behind the menus. A full-screen console covers it.
- `con_history 1` keeps the last 31 lines you typed in `conhist.txt`, in the folder the game is started from (normally
  the Kingpin folder), and loads them when the game starts.
  See [Console variables](/modding/cvars/).
- `condump <name>` writes plain ASCII: chat and coloured text no longer come out as accented or box-drawing characters.
- Centre prints (such as mission messages) are shown on screen only; they are no longer also written to the console.

## Kept for old configs

These are registered so that existing configs load cleanly, but this renderer does not use them: `gl_vertex_arrays`,
`gl_ext_swapinterval`, `gl_ext_compiled_vertex_array`, `gl_ext_palettedtexture`, `gl_finish`, `gl_3dlabs_broken`,
`gl_allow_software`, `gl_nosubimage`, `gl_playermip`, `gl_skymip`, `gl_particle_size`, `r_detail_scale`, `r_detail_dist`. `r_detail_alpha` (default `0.2`) only gates the `r_speeds`
output. `gl_ext_multitexture` (default `1`) should stay at 1: at 0, map overlays, per-pixel world lighting,
bloom and some replacement-model images are not available (see [Requirements](/players/requirements/#what-is-optional)).

## Console commands

| Command | What it does |
|---|---|
| `screenshot` | Save a screenshot (see [Problem reports](/players/problem-reports/#screenshots)). |
| `r_bugreport` | Write a problem report folder now, with an optional note (see [Problem reports](/players/problem-reports/#reporting-a-problem)). |
| `r_crashtest` | End the game on purpose to check that problem reports work (see [Problem reports](/players/problem-reports/#reporting-a-problem)). |
| `gl_strings` | Print the driver's vendor, renderer, version and extension list. |
| `imagelist` | List the loaded textures: a type letter, `H` for an image that comes from the `hires/` folder, the size and the name. |
| `modellist` | List the loaded models: `H` for a model whose file has HD frames (sub-unit vertex positions), `D` for one whose positions `r_dewobble` smoothed, the size in memory and the name. |
| `burn_pickcolor` | Take the light colour of the surface you are looking at into `burn_r`, `burn_g`, `burn_b`: the map's own colour, without earlier burn marks. |
| `gl_selftest` | Run a quick check of the OpenGL buffer and shader layer and print PASS / FAIL per step. |
| `r_profreport` | Print the `r_profile` report. |
| `r_lagdump` | Write the `r_frametrace` recording now. |
| `r_fxtest`, `r_modeltest`, `r_pbrtest`, `r_modeldigest` | Development tests that draw or hash effects and models and write files for comparing builds. |

## Typing in the console and in chat

The console line and the chat line (`messagemode`, `messagemode2`) are edited with a cursor, as in MonkeyHarris's community patch.

| Key | What it does |
|---|---|
| Left, Right | Move the cursor one character. With Ctrl, move it to the start of the previous or next word. |
| Home, End | Move the cursor to the start or the end of the line. In the console, with Ctrl held or an empty line, they scroll to the oldest or the newest text instead. |
| Backspace, Ctrl+H | Remove the character before the cursor. |
| Delete | Remove the character at the cursor. |
| Ctrl+V, Shift+Insert | Paste the first line of the clipboard at the cursor. |
| Characters typed (from your keyboard layout) | Inserted at the cursor; see below. |

The console line and the chat line type the characters your keyboard layout makes. A QWERTZ or AZERTY keyboard types its
own letters, and AltGr combinations such as `@` and `{` on a German layout work.

- The console takes typing when it is open, and also when it is shown because no game is running. In chat, a typed `"` is
  stored as `~`, so it cannot end the quoted text of the `say` command.
- Only printable ASCII characters are typed. Characters outside ASCII, such as accented letters, are not typed.
- The console key (left of 1) opens and closes the console and types nothing, whatever your layout puts on it; backquote
  and `~` are not typed in the console or chat.
- Ctrl or Alt with a letter types nothing (Ctrl+V pastes, Ctrl+L clears the console).
- The keypad's number keys and its dot type their digit only with NumLock on. With NumLock off they act as the cursor
  keys (Home, End, Left, Right, Up, Down, PgUp, PgDn, Insert, Delete). The keypad's `/`, `*`, `-` and `+` always type.
- Typed characters repeat while a key is held.
- Key binds still use the key itself, not the character, so a bind on a key works whatever the layout types for it.
  Menu text fields (player name, server name, address book) are not changed.

A chat line can be 130 characters long. In the console, PgUp and PgDn scroll three lines, and so does the mouse wheel
(while the console is open, and also while it is shown because no game is running). Enter does not add a line to the
history (Up and Down) when the history already holds it: the older copy is dropped, so each line appears once.
