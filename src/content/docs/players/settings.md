---
title: "Settings"
description: "The console variables and commands a player uses, with their defaults and what each does."
---

Type a setting's name in the console to see its value, or `name value` to change it. Settings with **yes** under "Saved"
are written to `config.cfg` and survive a restart; a saved value overrides a changed default. The others go back to
their default each time unless you set them in `autoexec.cfg`.

Where the original 1.21 game and the community patch differ, the default follows the patch. `exec retail.cfg` sets the
original 1999 look back: see [The original look](/players/original-look/).

Some settings that the original game saved are not saved any more, as in the community patch: `cam_zofs`, `cam_speed`,
`cam_dist`, `rate`, `msg` (default 0), `cl_vwep`, `s_loadas8bit`, `s_khz`, `gl_mode`, `gl_modulate`, `gl_finish`,
`gl_texturemode`, `gl_maxtexsize` and the `gl_ext_*`, `gl_vertex_arrays` and `gl_3dlabs_broken` settings. A `config.cfg`
that already holds them still applies them at the next start, and the game does not write them back; set one in
`autoexec.cfg` to keep it.

Some settings only apply to things loaded after the change. Where the table says **vid_restart**, type `vid_restart`
in the console (or restart the game) to see the change. Where it says **next map**, load a map again.

The cvars and commands for checking a mod and for debugging are on
[Development cvars and commands](/modding/cvars/); a server's settings are on
[Hosting a server](/server-hosts/hosting/#settings).

## Video mode

Changing any of `gl_mode`, `vid_fullscreen`, `vid_size`, `vid_nativefs` or `gl_multisample` restarts the video system
by itself at the next frame.

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `vid_fullscreen` | 0 | yes | 1 = fullscreen, 0 = a window. Fullscreen is a topmost window at the top left corner, the size of the chosen mode. When it loses focus (Alt-Tab) it minimises, and it comes back to the front when you return. If fullscreen is not possible in the chosen mode, the game falls back to a window. |
| `gl_mode` | 3 | no | The video mode number from the game's mode list. An invalid mode is refused and the previous one is kept. Not saved: to keep a size, use `vid_size` (the video menu writes it). |
| `vid_size` | (empty) | yes | A window size written as `WxH`, in place of the `gl_mode` size. The video menu writes the size you choose here. With `vid_nativefs 1` the game writes the window's size here when you resize the window. |
| `vid_nativefs` | 1 | yes | With `vid_fullscreen 1`: `1` ("desktop") = fullscreen at the desktop's own resolution; the Windows display mode is never changed or touched. `0` ("same") = the `vid_size` / `gl_mode` size, with a display mode change; this is the only case where the Windows resolution changes, and it is restored when the game exits or loses focus. In a window: with `0` the window has a title bar with a minimize button and a close button; with `1` it also gets a normal frame and can be resized by dragging; the picture follows the window size (at least 320x240). |
| `vid_xpos`, `vid_ypos` | 0, 0 | no | The window's position on the desktop, in windowed mode. |
| `gl_bitdepth` | 0 | no | Colour depth for a fullscreen mode change; 0 = the desktop's. |
| `gl_multisample` | 0 | yes | Multisample anti-aliasing: 0 = off, 2 or more = that many samples (at most 16), if the driver offers them. |
| `gl_swapinterval` | 0 | yes | Vertical sync: 1 = wait for the display's refresh, 0 = do not, -1 = adaptive (the video menu's "adaptive"; where the driver cannot do it, 1 is used and the console says so). Applies at once. |
| `vid_gamma` | 0.5 | yes | Brightness curve applied to textures, menu and HUD pictures as they load. Lower values are brighter, down to 0.5 (a lower value is set to 0.5). 0.5 is the community patch's value; the original game used 0.6 (`retail.cfg`). The console fonts and background are not affected. The sky takes the curve with its exponent plus 0.4, so it is darker than the world (as in the community patch). **vid_restart** |
| `win_allowalttab` | 1 | yes | 1: Alt+Tab and Alt+Enter work, as in the community patch. 0: the game swallows them while it has the focus, as the original did. The console command `minimize` minimises the game. On [Linux](/players/linux/) it does nothing. |
| `vid_ref` | `gl` | yes | Which renderer the game loads. Leave it at `gl`. |
| `gl_driver` | `opengl32` | yes | The OpenGL library to load. Leave it at `opengl32`. Only you can set it: a server cannot. |
| `gl_drawbuffer` | `GL_BACK` | no | Draw into `GL_BACK` (normal) or `GL_FRONT`. |
| `cl_stereo` | 0 | no | Stereo rendering, on drivers with a stereo pixel format. Turned off if the driver has none. |

## Display and interface

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `hudsize` | 5 | yes | HUD size, with the same values and default as the community patch. 0 is the original size and 10 is the largest (screen height / 600 times the original). Values in between grow in equal steps of the HUD's virtual screen height. Values above 10 act as 10. It has an effect only above 600 pixels of screen height. Items keep their distance from the screen edges. -1 is classic: the status bar is laid out as in the 1999 game, with positions stretched with the screen and pictures at their own size; the panels a game sends (the scoreboard and other layouts, and the inventory) grow with the screen as at the default size, 5, above 600 pixels of screen height. |
| `menusize` | 0 | yes | Menu scale. 0 is automatic, as in the community patch: screen height / 600, never below 1. 1 or more is that factor (console only). `retail.cfg` sets 1, the original size. |
| `con_start` | 0 | yes | 1 starts the game in the console instead of at the logo. |
| `con_scale` | 0 | yes | Console text scale, as in the community patch. 0 is automatic: each character is screen height / 111 pixels wide (whole pixels, at least 8), which is 9 at 1080 and 12 at 1440 pixels high. Anything else is that factor of the original 8 pixels (2 is 16), at least 1. A size too large for 78 characters to fit across the screen is made smaller until they do. Unlike the menus, the console is not limited to a 640x480 virtual screen. The options menu's "console font size" offers auto and 100% to 200% in eighths (113%, 125%, 138% and so on: 1, 1.125, 1.25 ... 2), as in the community patch. The `say:` prompt follows the console size too: its characters are the console's width + 2 pixels apart (at least 11). |
| `con_brightness` | 1 | yes | Console background brightness, 0 to 1, as in the community patch. 1 is the original. |
| `con_alpha` | 1 | yes | Console background opacity in a running game, 0 to 1, as in the community patch. 1 is the original. |
| `con_maxwidth` | 126 | yes | Console line width in characters (38 or more), as in the community patch, which also defaults to 126. 0 is the full width, as in the original (`retail.cfg` sets it). |
| `con_notifylines` | 4 | yes | Console lines shown at the top of the screen in game, 4 to 32, as in the community patch (a value outside the range is set to the nearest limit). 4 is the original. |
| `con_history` | 0 | no | 1 keeps the last 31 lines typed at the console in `conhist.txt` (newest first, one per line) in the folder the game is started from (normally the Kingpin folder), and loads them at start-up (the Up and Down keys then reach lines from earlier sessions), as in the community patch. It is written with the configuration. A `conhist.txt` found at start-up sets it to 1; setting it to 0 deletes the file the next time the configuration is written. 0 is the original. |
| `cl_chatlines` | 8 | yes | Chat lines shown at once (wrapped lines counted), 4 to 32, as in the community patch (a value outside the range is set to the nearest limit). 8 is the original. Chat is wrapped at a number of characters that follows the shape of the screen (62 at 16:9, 46 at 4:3), whatever its size, with the rows after the first indented one character. |
| `crosshair` | 0 | yes | The crosshair: 0 is none, a number picks the picture `pics/ch<n>.pcx` (or `pics/ch<n>.tga`); the menu lists up to 30. The original game has 1 to 3; any value without a picture shows no crosshair. The options menu lists "none", then the numbers of the pictures there are. See [Crosshair pictures](/modding/textures/#crosshairs). |
| `crosshairsize` | 1 | yes | Size of the crosshair picture as a multiple of its own size, 0.5 to 8, as in the community patch's "crosshair size". 1 is the original. |
| `crosshairnames` | 1 | yes | Where the name of the player under the crosshair shows in multiplayer. 0: above the crosshair. 1: below it. 2: at the bottom centre, as in the original (`retail.cfg`). The value order is the community patch's. |
| `crosshaircolor` | 0 | yes | Crosshair colour, as in the community patch's "crosshair color". The original is no tint (`0`, or empty). A fixed colour is three digits, red, green and blue, 0 to 9 each: `999` white, `900` red, `090` green, `009` blue, `990` yellow. Two colours joined by a dash, such as `090-900`, blend with the player's health: the first alone at 100 health, the second alone at 0, and both added in full at 50. While a menu is open the health is replaced by a sweep that repeats every four seconds, so the blend can be seen in the options menu. The whole numbers of earlier versions still work: 1 white, 2 green, 3 blue, 4 yellow, 5 magenta, 6 cyan. The options menu lists the original, white, red, green, blue, yellow, magenta, cyan and two health blends (`090-900` and `999-900`), then "custom" for any other value, and shows the crosshair beside the list. The picture is recoloured by its brightness, so every colour shows on every crosshair picture. With `crosshairsize` below 1 the crosshair is drawn untinted. |
| `crosshairalpha` | 1 | yes | Crosshair opacity, 0 (invisible) to 1 (solid), as in the community patch. It works with or without `crosshaircolor`. 1 is the original. |
| `showfps` | 0 | yes | 1 shows "FPS: n \| m" near the bottom centre: the frames of the last second and the longest frame in it, in milliseconds. The characters are a 96th of the screen height tall (at least 8 pixels), as in the community patch. A demo that does not play at normal speed shows its speed, time and position instead (also with 0). |
| `cl_adjustfov` | 1 | yes | Wide screens widen the horizontal angle (Hor+). `fov` is the angle at 4:3. Menu label "fov scaling". `retail.cfg` sets 0. |
| `fov` | 90 | yes | The horizontal angle of a 4:3 screen. With `cl_adjustfov 1` at 16:9, 90 gives 106 x 74 degrees. The game library clamps the value. The game still forces 90 with the deathmatch flag "fixed FOV", at the intermission and after a single player cut scene, until `fov` is set again. |
| `cl_demofov` | 0 | yes | Demo playback. 0 plays the fov the demo was recorded with. 1 to 179 plays demos at this fov; a zoom in the demo keeps its ratio. Live play is not affected. Any other value is refused with a console line. |
| `cl_demofov_base` | 90 | no | The recording player's own `fov`, which `cl_demofov` replaces (1 to 179). |
| `cl_demowait` | 1 | no | Demo playback. 1 keeps a demo that reaches its end on its last frame, where it can be wound back, instead of ending it (a `timedemo` still ends). 0 ends it, as in the original game. Not saved, as in MonkeyHarris's community patch. The mouse wheel controls the speed of a playing demo: see [Watching demos](/players/demos/). |

### Console line colours { #console-colours }

A console line keeps the colour it was printed with, in the console and in the lines at the top of the screen, as in the
community patch (MonkeyHarris): a colour that the server sent with the print (a kpded2 mod's coloured text: red, green,
yellow, blue, magenta, cyan or grey); chat, by the first character of the message, for all its lines (`>`: yellow; `:name: text`:
grey; any other chat: light blue); every line of a print that starts with the byte 1 or 2: grey. Any other line has the
colour of its level, which the community patch does not do: errors are red, warnings yellow, detail grey, and the rest the
usual beige text. The colour stays when the console is laid out again, after a change of `con_maxwidth` or `con_loglevel`.

## Textures

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `gl_texturemode` | `GL_LINEAR_MIPMAP_NEAREST` | no | Texture filtering. One of `GL_NEAREST`, `GL_LINEAR`, `GL_NEAREST_MIPMAP_NEAREST`, `GL_LINEAR_MIPMAP_NEAREST`, `GL_NEAREST_MIPMAP_LINEAR`, `GL_LINEAR_MIPMAP_LINEAR`. The three `GL_NEAREST` modes give sharp, blocky texels on every graphics driver: they get no anisotropic filtering. Applies at once. |
| `gl_anisotropy` | 16 | yes | Anisotropic filtering level for world and model textures. 1 = off; higher values (a value above what the driver allows is lowered to that maximum) keep textures sharp at grazing angles. Only textures filtered smoothly get it: not those drawn with a nearest filter (the `GL_NEAREST` modes of `gl_texturemode`, see-through world textures such as fences and grates, and glTF textures that ask for `NEAREST`), as in the original game. Applies at once. |
| `r_hires` | 1 | yes | 1 = use images from the `hires/` folder when they exist; 0 = skip it. **vid_restart** |
| `r_async` | 1 | yes | 1 = load skins and other textures in the background, so a joining player or a menu model does not stall the game; a model shows the missing-texture picture for a moment until its images are ready. 0 = load them at once, as the original game does. |
| `gl_pow2` | 0 | yes | 0 = upload images at their own size, as the 1.2 community patch does (the game's own 2D pictures are still rescaled to a power of two, as in the original). 1 = rescale every image to a power of two, as the original renderer did. **vid_restart** |
| `gl_maxtexsize` | 4096 | no | Largest side, in pixels, of a texture loaded from an original TGA or PCX file. The aspect ratio is kept. The original game used 256 (`retail.cfg`). PNG/JPEG replacements and `hires/` images are not limited by it. **vid_restart** |
| `gl_picmip` | 0 | no | Halve texture sizes this many times (saves memory, looks blurrier). |
| `gl_round_down` | 0 | no | When an image must be rescaled to a power of two, round its size down (1) or up (0). The original game used 1; this default matches the 1.2 community patch. |
| `intensity` | 2 | no | Multiplies texture colours as they load. Kept between 1 and 2 (a value outside is set to the nearest). Higher is brighter. **vid_restart** |
| `gl_tex_clarity` | 0 | yes | Texture clarity: stronger local contrast (stains, mortar, grime) and a light sharpen on the original world textures, applied once when they load. 0 = off, up to 4. A texture's own `.props` file can also ask for it. **vid_restart** |
| `gl_tex_clarity_radius` | 2 | yes | Clarity blur radius, in 1/32 of the texture size (0.5 to 8). **vid_restart** |
| `gl_tex_sharpen` | 0.5 | yes | Strength of the light sharpen that comes with clarity (0 to 4). **vid_restart** |
| `gl_tex_clarity_limit` | 0.06 | yes | Local contrast above which the clarity boost is reduced (0.01 to 1). **vid_restart** |

The four clarity settings refuse values outside their range: the console prints a line and keeps the last good value.

**Where replacement images come from.** When the game asks for `X.tga` or `X.pcx`, it looks, in this order, for `X.png`
and `X.jpg` beside it, then `hires/X.tga`, `hires/X.png`, `hires/X.jpg`, then the original. A replacement is only used
when it comes from the same or a higher-priority game directory than the original, so a mod's own texture wins over a
replacement in `main`. See [How files are found](/modding/lookup/).

## Lighting

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `gl_modulate` | 1 | no | Scales lightmap brightness on the world and on models. A value so large that the light passes the renderer's range draws fully bright. |
| `gl_dynamic` | 1 | no | 1 = dynamic lights (muzzle flashes, explosions) light the world. |
| `gl_flashblend` | 0 | no | 1 = draw dynamic lights as glowing balls instead of lighting surfaces. |
| `r_worldshader` | 0 | yes | 1 = light the world per pixel in a shader (light styles and dynamic lights computed per pixel instead of in the lightmap): smoother dynamic lights, a different look from the original. A map with its own overlay uses the shader whatever this says, because the overlay is drawn only there. Needs `gl_dynamic 1`, `gl_lightmap 0`, `gl_saturatelighting 0`, `r_fullbright 0`, `gl_monolightmap 0`. |
| `r_directional_lighting` | 2 | yes | Directional lighting on models that ask for it: lit from the side the light comes from, rather than evenly. 0 = off, 1 = directional only (the original game's look), 2 = directional plus an ambient floor: a model is never darker than a share of the world light under it (faces pointing sideways or down at least 0.6 of it, faces pointing up at least 1.1 of it). Full-bright models get a stronger floor. Set to `1` for the original look. |
| `r_gunflashlight` | 1 | yes | 1 = dynamic lights at a model's own position (and the player's muzzle flash close to the view weapon) light the whole model. Set to `0` for the original look. |
| `r_lightkeephue` | 1 | yes | 1 = a model lit brighter than full keeps the colour of its light (all channels scaled down together). 0 = each channel is cut off at full separately, as in the original game; set to `0` for the original look. |
| `r_glowpulse` | 1 | yes | 1 = items that glow (bonus items) pulse in brightness under directional lighting. Set to `0` for the original look. |
| `r_alphalightmaps` | 1 | yes | 1 = the map's lightmap pass runs after every brush entity (doors, bars, grates), also those marked masked or translucent, which the original game skipped. 0 = the original behaviour. Set to `0` for the original look. |
| `r_picblend` | 1 | yes | 1 = pictures (HUD, menus) are drawn blended, so see-through edges are smooth. 0 = hard alpha-tested edges, as in the original game. Set to `0` for the original look. |
| `gl_shadows` | 2 | yes | Model shadows on the ground. 0 = off, 1 = always, 2 = only while the frame rate allows (they switch on above 40 fps and off at 20 fps or below). |
| `gl_shadowstyle` | 1 | yes | 1 = the shadow is see-through, fades out as the model rises from the floor, leans away from the strongest light and is cast by translucent models too, as with the 1.2 community patch; where shadows overlap, the floor is darkened once (needs a graphics driver that gives the window a stencil buffer; without one, overlaps are darker). 0 = the original game's opaque black shadow. Set to `0` for the original look. |
| `gl_specular` | 1 | no | 1 = dynamic lights do not light surfaces flagged as shiny (unless the texture's `.props` file says otherwise). |
| `gl_saturatelighting` | 0 | no | 1 = the map's light is added to the textures instead of multiplying them, so the world is much brighter. Switches the world to the older drawing path. A cheat in a multiplayer game (reset to 0). |
| `gl_monolightmap` | 0 | no | Grey lightmaps for very old cards. Anything other than `0` switches the world to the older drawing path. |
| `r_fullbright` | 0 | no | 1 = no lightmaps: the world is drawn fully bright, without the map's lighting or dynamic lights. Switches the world to the older drawing path. A cheat in a multiplayer game (reset to 0). |
| `gl_lightmap` | 0 | no | 1 = draw only the lightmaps (no textures). |
| `r_finelightmaps` | 1 | no | 1 = draw a map's [fine lightmaps](/modding/map-lighting/#fine-lightmaps) where it has them: more detailed lightmaps the map compiler baked beside the ordinary ones. 0 = the ordinary lightmaps, as the original game draws the map; this can also load a map whose fine lightmaps need more lightmap textures than the game or the video card has room for. **next map** |

When the world is drawn through the older path (`gl_lightmap`, `gl_saturatelighting`, `r_fullbright`, `gl_monolightmap`
or `gl_dynamic 0`), map overlays are not drawn and the map looks as it did in 1999.

## World and effects

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `gl_fog` | 1 | yes | Map fog. A map overlay can also turn fog off for its map. |
| `r_lightflares` | 1 | yes | The maps' light flares (coronas). Menu entry "flares" (Video), as in the community patch. |
| `gl_reflections` | 1 | no | Surfaces flagged as reflective get their extra reflection pass. |
| `gl_polyblend` | 1 | no | Full-screen colour tints (damage flash, underwater). |
| `gl_ext_pointparameters` | 1 | no | Size particles by distance using `GL_EXT_point_parameters`. |
| `gl_particle_min_size` | 2 | no | Smallest particle size, in pixels, with point parameters. |
| `gl_particle_max_size` | 40 | no | Largest particle size, in pixels, with point parameters. |
| `gl_particle_att_a`, `gl_particle_att_b`, `gl_particle_att_c` | 0.01, 0.0, 0.01 | no | Particle distance attenuation (constant, linear, quadratic terms). |
| `r_sfx_pause` | 0 | no | 1 = freeze sprite effects and model emitters (smoke, sparks). Flames (the player's flamethrower and flame shooters in maps) keep going. |

**Map overlays** are optional files named `maps/NAME.overlay.glb` that add or replace geometry and lighting for a
map. If one is broken it is refused as a whole with one console line, and the map draws as in 1999.

## Models and the view weapon { #models }

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `r_gltf` | 1 | no | 1 = when the game loads `X.mdx` or `X.md2`, use `X.glb` (or `X.gltf`) instead if it exists. **next map** |
| `r_md3` | 1 | no | 1 = when the game loads `X.mdx` or `X.md2`, use `X.md3` (a Quake III model) instead if it exists. **next map** |
| `r_pbr` | 1 | yes | 1 = PBR materials on replacement models, when the driver can do them. 0 = draw them with the classic shading. **next map** |
| `r_painskins` | 1 | yes | Damage skins on characters: 0 = never, 1 = only the heavier one, 2 = both. A damage skin that is missing is replaced by the character's plain skin. |
| `r_lerpmodels` | 1 | no | 1 = smooth animation between model frames. |
| `r_dewobble` | 1 | yes | 1 = take the step-by-step jitter out of slowly moving model parts, and the shading seams out of player models. 0 = the models exactly as stored. **vid_restart** |
| `hand` | 0 | yes | Weapon hand: 0 = right, 1 = left, 2 = hide the view weapon. Also sent to the server. |
| `r_gunnear` | 4 | yes | Near clipping distance of the view weapon, from 0.1 to 4 units. 4 is what the original game used. Lower values (for example 1) keep parts of the weapon that come close to the eye from being cut off. Other values are refused. |
| `cl_gunanyfov` | 1 | yes | The view weapon keeps its own projection (`cl_gunfov`) at any `fov`. 0 draws it with the world's projection, as in 1999, which hides it above `fov` 90. |
| `cl_gunfov` | 90 | yes | The view weapon's own field of view (4:3 basis, like `fov`). The weapon looks the same at any `fov`. Range 1 to 179; any other value is refused with a console line. |
| `cl_gunalpha` | 1 | no | Opacity of the weapon in your hands: 1 = solid, between 0 and 1 = see-through (the muzzle flash too), 0 = not drawn. |

## Bloom and post-processing { #bloom }

Bloom is the glow round bright lights: lamp bulbs, glints on water and metal, muzzle flashes. It adds light only where something is bright. The HUD and console are never bloomed. Each value is checked: a bad one is refused with a console line and the last good value is kept. All of them apply at once. Background and the overlay key: [Map overlays, Bloom](/modding/environment/#bloom).

Bloom is off by default. It needs the post-processing frame, which `r_post` switches on, and it needs OpenGL 3.0 framebuffer objects. Without them the console says so once and the picture is drawn without bloom. To use it:

- `r_post 1` and `r_bloom 1`: bloom on the maps whose [overlay asks for it](/modding/environment/#bloom), with the overlay's values.
- `r_post 1` and `r_bloom 2`: bloom on every map, with the `r_bloom_*` values below.

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `r_post` | 0 | no | 0: never use the post-processing frame, so there is no bloom. 1: use it when an effect needs it (bloom). 2: always use it; with no effect the picture does not change (a test). Post-processing is also off in stereo mode and while `gl_ztrick` is set. |
| `r_bloom` | 0 | yes | 0: off. 1: on the maps whose overlay asks for it, with the overlay's values. 2: on every map, with the `r_bloom_*` values below. Works only with `r_post` 1 or 2. Use 2 to tune a look (then write the numbers into the overlay). |
| `r_bloom_strength` | 1 | yes | 0 to 4: how much of the bright light is spread as glow. |
| `r_bloom_threshold` | 0.65 | yes | 0 to 1: the screen value (largest of red, green, blue) above which a pixel feeds the glow. |
| `r_bloom_radius` | 4 | yes | 0.5 to 25: how far the glow reaches, in % of the view's height (the same at any resolution). A wider glow is fainter at the same strength. |
| `r_bloom_emissive` | 1 | yes | 0 to 16: the glow of an overlay's emissive surfaces (bulbs), per unit of their emission (`emissiveFactor` x `KHR_materials_emissive_strength`). A bulb seen through fog can be darker on screen than the threshold, so its glow comes from its emission, not from its pixels. |
| `r_post_frame` | 0 | no | 0: the view is drawn into the window and the glow is added on top. 1: the view is drawn into an offscreen frame and composited. Results can differ slightly on edges and filtered textures. |
| `r_post_resolve` | 1 | no | With multisampling: 1 averages the samples in linear light (as gamma-correct antialiasing does); 0 averages them as stored. |

## Sound { #sound }

The sound settings are described on the [Audio](/modding/audio/) page: [music](/modding/audio/#music-console), [mixer rate](/modding/audio/#mixer-rate), [player sounds](/modding/audio/#player-sounds) and [sound sets](/modding/audio/#sound-sets).

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `s_volume` | 0.7 | yes | Sound effect volume, 0 to 1. Above 1 is a boost; a value above 4 counts as 4. |
| `ogg_enable` | 1 | yes | Play CD tracks from `music/TrackNN.ogg` or `music/NN.ogg`. 0 plays no music. |
| `ogg_volume` | 0.7 | yes | Music volume, 0 to 1. Separate from `s_volume`. |
| `ogg_pausewithgame` | 0 | yes | 1 pauses the music while the game is paused. |
| `s_reverb` | 2 | yes | 0: no reverb. 1: the original's room echo (`s_khz 22` only). 2 or more (the default): the [room reverb](/modding/audio/#reverb), as in the community patch. Takes effect at once. |
| `s_async` | 1 | no | Loads sounds on a thread. See [Loading sounds](/modding/audio/#s-async). |
| `s_khz` | 22 | no | Mixer rate: 11, 22, 44 or 48. Room echo works only at 22. See [Mixer rate](/modding/audio/#mixer-rate). |
| `s_focus` | 1 | yes | 1: silent while the window is not active, as in the original. 0: the sound keeps playing in the background. Menu entry "mute when inactive", as in the community patch. |
| `s_models` | 1 | yes | Custom model sounds. See [Player sounds](/modding/audio/#player-sounds). |
| `s_sets` | 1 | yes | Read [sound sets](/modding/audio/#sound-sets). 0 reads none. Takes effect at the next map or `snd_restart`. |

The command `ogg play N | loop N | stop | pause | resume | info` controls the music. The original `cd` command is removed. The names follow Yamagi Quake II.

## Network and frame rate

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `cl_async` | 1 | no | Render and network rates run apart. 0 is the 1999 loop: one command per frame. |
| `cl_async_smooth` | 1 | no | With `cl_async 1`, the view follows the server updates smoothly: the clock, the movement, the kick angles and the field of view. 0 is the old stepping, for comparison. Not saved. Demos are never eased. See [Frame rate and network rate](/players/online/#async). |
| `r_maxfps` | 120 | yes | Frame rate limit with `cl_async 1` (menu "fps limit"). 0 is no limit (vertical sync still applies). 120 is the community patch's value; `retail.cfg` sets 0. With `cl_async 0` the frame rate is `cl_maxfps`. |
| `cl_maxfps` | 90 | no | Command rate. With `cl_async 0` it is also the frame rate. |
| `netgraph` | 0 | no | 1 draws the network graph along the bottom of the screen: one column for each packet, drawn as a bar of its ping in steps of 15 ms (the bar for a ping of 480 ms or more fills the height). Dropped packets and packets the server held back for the rate limit show as columns of their own colours, 30 pixels tall at `graphscale 1`. A packet that answered a command with no movement counts as zero, so an idle player does not look laggy with `cl_async 1`; `net_noidle 1` plots them too. The graph keeps the last 4096 packets and is as wide as the screen, as in the community patch. |
| `net_noidle` | 0 | no | 1 plots the ping of every packet in the `netgraph`, also those that answered a command with no movement. 0 plots them as zero. With a server of your own running on the same machine all packets are plotted, whatever this says. |
| `debuggraph`, `timegraph` | 0 | no | `debuggraph` 1 draws the graph for mods that fill it; `timegraph` 1 draws the length of each frame in it (in a different colour from the network graph). |
| `graphheight` | 32 | no | Height of the graph in pixels. A bar taller than this is cut at the top. |
| `graphscale`, `graphshift` | 1, 0 | no | A graph value is drawn as value times `graphscale` plus `graphshift` pixels. |
| `graphalpha` | 0.5 | no | Opacity of the graph's black background, 0 to 1. 0 draws no background. The original game drew an opaque grey one. |
| `rate` | 25000 | no | Network rate: the most bytes a second you ask a server to send you. The original default was 4000. Over KPNP the game asks for 40000 while `rate` is at its default, and for your value when you set another (from 2500: a lower one counts as 2500), so you can lower it for a slow connection; a change during a game reaches the server at once. See [Frame rate and network rate](/players/online/#async). |
| `download_main` | 1 | yes | `maps/`, `textures/`, `env/` and `sound/` downloads go to `main`, not to the mod directory (`players/` and `models/actors/` always do). |
| `sys_precisetiming` | 1 | yes | The frame loop is paced with the performance counter. |
| `cpusleep` | 0 | yes | 1: the frame loop waits asleep and never spins. CPU use is lower and frames may start up to about 1 ms late. Menu entry "lower cpu usage", as in the community patch. |
| `cl_serverlist` | `servers.txt` | no | File in the base directory whose servers the Join Server menu queries and lists. See [Playing online](/players/online/#server-list). Empty is off. |
| `cl_master` | `master.kingpin.info` | yes | Master server (`host` or `host:port`, port 28900) the Join Server menu asks for the live list. See [Playing online](/players/online/#server-list). Empty is none. |
| `allow_download_players` | 1 | yes | 0 stops the game asking a server for `players/` files and `.tga` files under `actors/` ("download skins" in player setup). It is the only download switch you have: see [Downloads](/players/online/#downloads). |
| `max_download_rate` | 0 | yes | The most bytes per second to download. 0 is no limit of your own. See [Playing online](/players/online/#downloads). |
| `download_pps` | 60 | yes | Packets per second the client sends while downloading (10 to 250). Keep it under kpded2's `sv_maxpps`, which kicks clients above it. |
| `net_compress` | 1 | no | 1 uses kpded2's faster, compressed downloads and accepts the spawn data of a joining game compressed. 0 uses the original kind. See [Playing online](/players/online/#downloads). |
| `cl_updaterate` | 0 | yes | Updates a second to ask a server above 10 frames a second for (kpded2, or a Community Kingpin server with `sv_fps` above 10). 0 is as many as it offers. See [Playing online](/players/online/#kpded2). |
| `cl_movecode` | 1 | yes | 1 lets the game download a server's movement module over KPNP and predict with it. 0 never fetches one, and a server that runs one does not let you join. See [Playing online](/players/online/#movement-modules). |
| `nocurse` | 0 | yes | 1 asks kpded2 servers for no cursing sounds, in mods that have them. |
| `cl_kpnp` | 1 | no | 1 offers KPNP, the new network protocol being tested (KP-RFC 0003), when you connect: a server that takes it is played over KPNP, any other over Kingpin's original network protocol as before. 0 always connects with the original protocol. Read at each connect. Only in builds made with KPNP. Each connection leaves [lines in the log](/players/problem-reports/#connection-lines). It does not decide whether a `.kpnp` [demo](/players/demos/#kpnp-demos) plays, nor what `record` writes (that follows the connection's protocol). |

## Keys and mouse

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `win_f12quit` | 0 | yes | 1: F12 quits the game, whatever it is bound to. Menu entry "allow f12 to quit", as in the community patch. |
| `cl_sendarrows` | 0 | no | 1: the arrow keys send `cmd leftarrow`, `cmd rightarrow`, `cmd uparrow` and `cmd downarrow` to the game, for game DLLs that read them. With 0 they are sent only while a server runs in the same process (a local game, a listen server, a demo). As in the community patch. |
| `m_interpolate` | 1 | no | Averages float mouse deltas. Every raw mouse count is kept. |

The keys `MOUSE4`, `MOUSE5`, `MWHEEL_L` and `MWHEEL_R` can be bound.

## Screenshots

The `screenshot` command and its settings (`screenshot_quality`, `screenshot_format`, `screenshot_name`) are on
[Screenshots](/players/screenshots/).

## Logs { #logs }

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `log_file` | `last-run.log` | no | The [log of the run](/players/problem-reports/#last-run-log): a file name ending in `.log`, without a folder, in the Kingpin folder (in `~/.kingpin` on Linux) whatever the game directory. Any other value prints a warning and writes no log. The file starts empty each time it is opened; the one before is kept with `.prev` before its extension (`last-run.prev.log`). Empty: no log file (`+set log_file ""` on the command line turns it off from the start). A server cannot set it. |
| `log_level` | `info` | no | What goes into the log file: a level (`off`, `error`, `warn`, `info`, `debug`, `trace`), optionally per area, such as `info,render=debug`. The areas are `core`, `fs`, `net`, `server`, `client`, `game`, `sound`, `input`, `video`, `render`, `model`, `map`, `perf` and `move` (the [movement lines](/players/problem-reports/#movement-lines) of both sides). A server cannot set it. |
| `con_loglevel` | `info,perf=warn,move=warn` | no | What the console shows, written as `log_level` is. The default shows everything at `info` but the frame-time and connection lines (`perf`) and the movement lines (`move`), which go to the log file only. `con_loglevel info` shows them on the console too. |
| `log_max_mb` | 1 | no | The size, in megabytes (1 to 1024), after which the log file keeps only warnings and errors; warnings stop 3 MB later, errors are always written. A `log.full` line marks the point. Takes effect at once: raising it above what has been written lets the log go on. Any other value prints a warning (`WARNING: log_max_mb N: expected a whole number from 1 to 1024; using 1`) and 1 is used. A server cannot set it. |
| `run_id` | (empty) | no | A name for this run, written in the `log.start` line at the top of the log (`run=NAME`), so the logs of a server, its players and its game library from one session can be matched. 1 to 64 letters, digits, `.`, `_` and `-`; any other value prints a warning (`WARNING: run_id "NAME": expected 1 to 64 letters, digits, '.', '_' or '-'; the log writes run=-`) and the log says `run=-`. Set it on the command line (`+set run_id NAME`) or in `autoexec.cfg`; the console cannot change it. A game library can read it too (see [Writing a game DLL](/modding/game-dll/#test-logs)). |
| `log_private` | 1 | no | 1: the log file and crash reports have the home folder as `~`, the user name as `<user>`, password values (and the word after a password's name) as `***`, internet addresses without their last number, typed `rcon`, `say` and `say_team` commands without their arguments, and no chat. 0: the text as printed. A server cannot set it. |
| `log_flush` | 0 | no | 1: write each line at once instead of at the end of the frame (warnings and errors are always written at once). A server cannot set it. |
| `logfile` | 0 | no | Quake II's console log, `qconsole.log` in the game directory: 1 buffered, 2 written at once. |

## Console history, chat and `condump`

- Chat lines stay on screen when a map finishes loading and when you open or close the console, and fade out on their
  own (as in MonkeyHarris's community patch). The other console lines in the notify area are cleared as before.
- The notify area (recent console lines and chat) is also drawn while the console is open, so chat stays visible below a
  partly open console and behind the menus. A full-screen console covers it.
- `con_history 1` keeps the last 31 lines you typed in `conhist.txt`, in the folder the game is started from (normally
  the Kingpin folder), and loads them when the game starts.
- `condump <name>` writes plain ASCII: chat and coloured text no longer come out as accented or box-drawing characters.
- Centre prints (such as mission messages) are shown on screen only; they are no longer also written to the console.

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

## Console commands

| Command | What it does |
|---|---|
| `screenshot` | Save a screenshot (see [Screenshots](/players/screenshots/)). |
| `r_bugreport` | Write a problem report folder now, with an optional note (see [Problem reports](/players/problem-reports/#reporting-a-problem)). A server cannot run it. |
| `r_crashtest` | End the game on purpose to check that problem reports work (see [Problem reports](/players/problem-reports/#reporting-a-problem)). A server cannot run it. |
| `gl_strings` | Print the driver's vendor, renderer, version and extension list. |
| `imagelist` | List the loaded textures: a type letter, `H` for an image that comes from the `hires/` folder, the size and the name. |
| `modellist` | List the loaded models: `H` for a model whose file has HD frames (sub-unit vertex positions), `D` for one whose positions `r_dewobble` smoothed, the size in memory and the name. |

## Kept for old configs { #kept-for-old-configs }

These are registered so that existing configs load cleanly, but the game does not use them: `gl_vertex_arrays`,
`gl_ext_swapinterval`, `gl_ext_compiled_vertex_array`, `gl_ext_palettedtexture`, `gl_finish`, `gl_3dlabs_broken`,
`gl_allow_software`, `gl_nosubimage`, `gl_playermip`, `gl_skymip`, `gl_particle_size`, `r_detail_scale`, `r_detail_dist`.
`gl_ext_multitexture` (default 1) should stay at 1: at 0, map overlays, per-pixel world lighting, bloom and some
replacement-model images are not available (see [Requirements](/players/requirements/#what-is-optional)).

`cfg_version` records a one-time check of an old `config.cfg`: a `gl_maxtexsize` of 128 or 256 (the old defaults) saved
there is ignored once, with a console message. Do not change it.

## Renamed settings

| Old | New |
|---|---|
| `cl_showfps` | `showfps` |
| `fov_auto` | `cl_adjustfov` |

There are no aliases. A config line that sets an old name creates an unused plain cvar, and the new name keeps its default.
