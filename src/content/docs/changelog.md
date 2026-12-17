---
title: "Changelog"
---

Changes for players and modders, newest first. Each item links to the page with the details where there is one.

## Community Kingpin

### 1.22 (upcoming)

Changes are listed against the original Kingpin 1.21 engine. The `version` cvar reads `1.22`; the network protocol is
still 32, so the original game, its servers and its demos keep working. The release number appears at the bottom left of
the menus, in the output of the `version` command and in the start-up log. It ships in three packages: Windows x86, for
the original game's `gamex86.dll`; Windows x64 and Linux x86-64, which need a 64-bit game library (`gamex86_64.dll`,
`gamex86_64.so`) that is not part of the release. See [Install](/players/install/).

#### Security

Twenty-one security advisories are fixed in this release; each link has the details.

- [GHSA-whw7-wr7f-gr4g](https://github.com/kp-community/Kingpin/security/advisories/GHSA-whw7-wr7f-gr4g): Client exits with a fatal error on an empty sound name or a short cinematic file from a server.
- [GHSA-3xwx-vx22-rqqp](https://github.com/kp-community/Kingpin/security/advisories/GHSA-3xwx-vx22-rqqp): Client downloads program libraries from a server, which the engine later loads as game code.
- [GHSA-8p82-w4f4-583p](https://github.com/kp-community/Kingpin/security/advisories/GHSA-8p82-w4f4-583p): Dedicated server: a client's +activate command reads client settings that a dedicated server never creates.
- [GHSA-4g42-f9rf-x25c](https://github.com/kp-community/Kingpin/security/advisories/GHSA-4g42-f9rf-x25c): Engine: connectionless packets overflow a static buffer on servers and clients; client commands read server memory.
- [GHSA-6mgq-9grq-m62q](https://github.com/kp-community/Kingpin/security/advisories/GHSA-6mgq-9grq-m62q): Demo, cinematic, .frames and patch commands copy file data into fixed buffers, and a server can place those files.
- [GHSA-2292-x5cm-q86c](https://github.com/kp-community/Kingpin/security/advisories/GHSA-2292-x5cm-q86c): Downloaded game files: image, map, sprite and pak readers trust sizes and indices from the file.
- [GHSA-3cm9-w9m7-xq3x](https://github.com/kp-community/Kingpin/security/advisories/GHSA-3cm9-w9m7-xq3x): Client exits with a fatal error when a server sends an overlong game directory.
- [GHSA-2r2g-939r-9v9r](https://github.com/kp-community/Kingpin/security/advisories/GHSA-2r2g-939r-9v9r): MDX loader: effect entry count sizes an allocation unchecked (32-bit heap overflow).
- [GHSA-379q-6v8j-v36p](https://github.com/kp-community/Kingpin/security/advisories/GHSA-379q-6v8j-v36p): COM_Parse writes one byte past com_token for a quoted token of 128 characters.
- [GHSA-h5gv-rhp5-3w7v](https://github.com/kp-community/Kingpin/security/advisories/GHSA-h5gv-rhp5-3w7v): Server expands cvars in client commands, which can reveal rcon_password.
- [GHSA-444m-73fc-vw3r](https://github.com/kp-community/Kingpin/security/advisories/GHSA-444m-73fc-vw3r): Client: unchecked values from the server and from files.
- [GHSA-5mr3-j447-533q](https://github.com/kp-community/Kingpin/security/advisories/GHSA-5mr3-j447-533q): CL_Setenv_f copies its arguments without a length check.
- [GHSA-7xv4-cm5r-92qv](https://github.com/kp-community/Kingpin/security/advisories/GHSA-7xv4-cm5r-92qv): Unbounded formatting into fixed buffers in print and error functions.
- [GHSA-2hgx-3v29-x857](https://github.com/kp-community/Kingpin/security/advisories/GHSA-2hgx-3v29-x857): Client: values from a server or a demo (areabits length, sound entity number, alias loop, menu stack).
- [GHSA-8c77-445c-66xh](https://github.com/kp-community/Kingpin/security/advisories/GHSA-8c77-445c-66xh): Renderer: damaged maps (inline model head node, fatal map errors).
- [GHSA-3mpj-76qf-h534](https://github.com/kp-community/Kingpin/security/advisories/GHSA-3mpj-76qf-h534): Client: the player setup menu (extras list, folder names).
- [GHSA-x65v-jff7-65p2](https://github.com/kp-community/Kingpin/security/advisories/GHSA-x65v-jff7-65p2): Windows server: a reply to a closed port ends a listen server.
- [GHSA-46wv-qwc3-h9cj](https://github.com/kp-community/Kingpin/security/advisories/GHSA-46wv-qwc3-h9cj): Server: loading a saved game while a game is running.
- [GHSA-hp2h-8h7p-c443](https://github.com/kp-community/Kingpin/security/advisories/GHSA-hp2h-8h7p-c443): Renderer: damaged maps (warped and sky face edges, leaf contents, warped face bounds, a face drawn twice in one frame).
- [GHSA-69hr-cmx7-qmwp](https://github.com/kp-community/Kingpin/security/advisories/GHSA-69hr-cmx7-qmwp): Client: values from a server or a demo (negative frame number, download chunk size).
- [GHSA-v822-rmvf-6cvg](https://github.com/kp-community/Kingpin/security/advisories/GHSA-v822-rmvf-6cvg): Engine: a file of 2 GB or more is read into a block sized from a wrong length.
- On Windows the game window, the keyboard, the mouse and the sound come from SDL3, as on Linux. `SDL3.dll` and its
  licence are in the release zip and go beside `kingpin.exe`. The original 1.21 `ref_gl.dll` no longer runs in
  Community Kingpin's engine: use the `ref_gl.dll` of the same release. The renderer still runs in the original
  `kingpin.exe`. See [Install](/players/install/) and [Troubleshooting](/players/troubleshooting/#no-sound).
- The version that servers see (`ver`) is 122, not 121. The `version` cvar still reads `1.21`.

#### Removed

- `s_wavonly` and `s_primary`, the settings of the old Windows sound code. SDL3 chooses the sound system; the
  environment variable `SDL_AUDIO_DRIVER` (for example `directsound`) picks another.

#### Fixed

- A crash (heap corruption) when the original game's `spawn` command is used, such as `spawn cast_punk`.
- After a respawn or a teleport the view no longer faces the ceiling or the floor.
- A player with a coloured shell who carries the money bag no longer fills the console with `no such frame` messages from the renderer.
- Connecting to a kpded2 server no longer waits up to a second between steps.
- Coloured chat from a kpded2 mod plays the chat sound. The colour is not drawn.
- A crash on some maps, such as `bom_dust_cz_b7`, while a model was drawn on the HUD or in a menu.
- With `cl_async 1`, the server measured a ping up to 100 ms too high for a player standing still. The client now answers
  each server update at once. See [Online play](/modding/online/).

### 1.22.0-rc.1 (2026-12-07)

The first release candidate. Changes are listed against the original Kingpin 1.21 engine. The `version` cvar still reads
`1.21`, because servers and server browsers depend on it. The release number appears at the bottom left of the menus, in
the output of the `version` command and in the start-up log.

#### Added

**Models**

- glTF 2.0 models (`.glb`, `.gltf`) beside the original `.mdx` and `.md2` models. Supported: material factors, double-sided
  materials, samplers, emissive materials, texture transforms, shape-key animation and every mesh node. Models can also
  be glTF-only. See [Models](/modding/models/) and [New models](/modding/models/#new-models).
- PBR materials: normal maps and metallic-roughness, enabled per material with `shading = pbr`. See
  [Models](/modding/models/#pbr).
- Quake III MD3 models, used in place of an original model or on their own. Frames can be remapped to game frames
  (`range` lines in `.frames`) and tags serve as emitter points, such as the muzzle flash. `r_md3 0` turns them off. See
  [Models](/modding/models/#md3), [MD3 frames](/modding/models/#md3-range) and [Tags as emitter points](/modding/models/#md3-tags).
- Properties files (`.props`): one property model for models, textures and world surfaces, each file named after what it
  describes (`X.mdx.props`, `X.tga.props`). See [Properties](/modding/props/).
- HD `.md2` and `.mdx` models: frames that carry the fraction of each step (frame size `40 + 7 × num_xyz`) are drawn at
  that precision. Such files still load in the original game, at byte precision. See
  [HD frames and smoothing](/modding/models/#hd-frames).
- `r_dewobble` (default 1): when a standard `.md2` or `.mdx` model loads, the positions of its vertices are smoothed in
  time. This takes out the step-by-step wobble of slowly moving parts, and the normals at the seams of player models are
  averaged. `r_dewobble 0` gives the models exactly as stored. Based on hypov8's de-wobble of the player models, with MH's
  sequence smoothing. See [Settings](/players/settings/#models).

**View weapons and animation**

- An animation layer for view weapons: states, loops, cross-fades and a `.frames` sidecar file with sound and eject
  events. See [Animation](/modding/animation/).
- Shell casings thrown from the view weapon (`.eject` files), with bounces and impact sounds by surface. A casing leaves
  the gun at the gun's scale and blends into the world (`cl_casinghandoff`). See [Casings](/modding/casings/).
- A separate near clipping plane for the view weapon (`r_gunnear`), so arms and gun close to the eye are not cut open,
  and a separate field of view for it (`cl_gunfov`). See [Console variables](/modding/cvars/).

**Textures and effects**

- Images load on a second thread (`r_async`, on by default, as in MonkeyHarris's community patch): the `.tga` images of skins,
  model materials, sprites, effects and the sky are decoded in the background from the first frame, so a joining player or a
  new model no longer stalls the game while a large `hires/` image loads. A model whose image is still loading is drawn with
  the missing-texture picture until it is ready. `r_async 0` loads each image in the frame that asks for it, as the original
  game does. See [Loading images in the background](/modding/textures/#r-async).
- PNG and JPEG textures beside the originals, uploaded at their own size, up to 4096 pixels a side (`gl_maxtexsize`),
  as the community patch does (`gl_pow2 1` rescales to a power of two as the original); and the `hires/` folder. Very large maps can run out of memory in the 32-bit engine; 4096 or smaller is recommended. See
  [Textures](/modding/textures/) and [Texture sizes](/modding/textures/#sizes).
- Texture clarity (`gl_tex_clarity`, off by default): local contrast and light sharpening of the stock world textures,
  applied once when they load. See [Textures](/modding/textures/#clarity).
- A world lighting shader with per-pixel dynamic lights, off by default (`r_worldshader 1`).
- Bloom around bright lamps, water glints and bright metal, off by default (`r_bloom` with `r_post`). Dark areas and the
  HUD are left unchanged. See [Console variables](/modding/cvars/#bloom).
- A single renderer path for sprites, particles, beams and the muzzle flash, configured in `effects.props`. See
  [Effects](/modding/effects/).
- `cl_gunalpha` (default 1) sets the opacity of the weapon in your hands, and of its muzzle flash; 0 hides the weapon (as in MonkeyHarris's community patch). See [Console variables](/modding/cvars/).

**Map overlays (draft format)**

- glTF overlays that redraw a map's look while the BSP keeps collision and gameplay, with relief from normal maps, detail
  maps, drip emitters and bloom. The format is a draft and may still change. See [Map overlays](/modding/environment/).

**Audio**

- CD music from `music/NN.ogg` or `music/TrackNN.ogg`; Ogg Vorbis sounds beside `.wav`; stereo, 24-bit, float and 48 kHz
  WAV. See [Audio](/modding/audio/).
- Sound sets: variations, layers, pitch and volume ranges and distance fades. See [Audio](/modding/audio/#sound-sets).
- Per-model player sounds (`s_models`, on by default): a model's own sounds in `sound/actors/player/<model>/` are played
  for that model, and any it lacks come from `male/` or `female/`. See [Console variables](/modding/cvars/).
- `s_reverb 2` (or more) is a room reverb that follows the room you are in: stronger and longer in a small closed room, almost none in the open
  (as in MonkeyHarris's community patch), and it is on by default (`s_reverb 2`). `s_reverb 1` is the original's echo, which `exec retail.cfg` sets; `s_reverb 0` is no reverb. See
  [Audio: room reverb](/modding/audio/#reverb).
- Sounds load on a separate thread (`s_async`, on by default, as in MonkeyHarris's community patch): a sound that has not
  been used yet no longer stalls the game the first time it plays. `s_async 0` loads each sound in the game
  frame when it first plays. The setting is not saved to `config.cfg`. See [Audio](/modding/audio/#s-async).

**Online**

- The Join Server menu lists public servers from `servers.txt` and from the master server (`cl_master`). See
  [Online play](/modding/online/#master).
- Faster downloads: not limited by `rate`, `cl_maxfps` or vertical sync (`max_download_rate` sets a limit), PAK files
  first, and missing files can be downloaded again. From kpded2 community servers, larger and compressed download packets
  (`net_compress`), paced to follow packet loss. See [Online play](/modding/online/#fast-downloads).
- Downloads of sounds, sky, skins and player extras over the original protocol, larger client limits, and asynchronous
  rendering and networking (`cl_async`, `r_maxfps`). See [Online play](/modding/online/).
- With `cl_async 1` the view moves every rendered frame, the client clock counts below a millisecond and the mouse is read
  once a frame, so motion does not stutter on 120 to 165 Hz screens. `cl_async_smooth 0` moves the view only with the
  network frames, for comparison.
- Smoother play on kpded2 servers that send more than 10 updates a second. It is automatic; `cl_updaterate` sets a lower
  rate. See [Playing online](/players/online/#kpded2).
- Movement prediction matches kpded2's way of rounding positions.
- `nocurse 1` asks kpded2 servers for no cursing sounds, in mods that have them.
- For mod authors: the server supports several of kpded2's extensions for game DLLs, such as hiding the viewed player from a
  chase camera, giving a reason for a refused connection, and offering extra files for download. See
  [Writing a game DLL: game DLLs written for kpded2](/modding/game-dll/#game-features).
- The Join Server menu asks the servers that have not answered again while it is open, and a new search (clearing the list and asking the master
  server) happens at most once every 60 seconds, as in MonkeyHarris's community patch. See
  [Online play](/modding/online/#servers-txt).
- A search also queries the address book cvars `adr16` to `adr126` (the original game stopped at `adr15`), and asks an address
  set twice only once, as in MonkeyHarris's community patch.
- A server's per-gender player sounds (the `*` sounds, such as `*death1.wav`) are downloaded from its `sound/actors/player/male/`
  and `female/` folders when you lack them (as in MonkeyHarris's community patch).
- The client also asks the server for a fixed list of 77 files that every game uses, such as the armour and health pictures and
  the grenade launcher, heavy machine gun, rocket launcher and Tommy gun sounds and parts, when you lack them (as in
  MonkeyHarris's community patch). See [What the client downloads](/modding/online/#what-the-client-downloads).
- The view's kick angles (weapon recoil, pain) and field of view (zoom) ease from one server update to the next, instead
  of stepping at each update, as in MonkeyHarris's community patch. This removes the jitter at high frame rates. It
  applies in live play with `cl_async 1` and `cl_async_smooth 1` (the defaults); demos and `cl_async 0` are as before. See
  [Online play](/modding/online/#async).
- The network graph (`netgraph 1`) no longer counts idle packets as lag with `cl_async 1`; the new `net_noidle` plots them
  again (as in MonkeyHarris's community patch). Its bars are in steps of 15 ms. See [Cvars](/modding/cvars/#network-and-frame-rate).
- The graph keeps 4096 samples, is as wide as the screen, and has a translucent background set by the new `graphalpha`; a bar
  taller than `graphheight` is cut off instead of wrapping around (as in MonkeyHarris's community patch).

**Demos**

- While a demo plays, holding the left mouse button turns the view by hand, as in MonkeyHarris's community patch. Let go
  and the view returns to the recording. See [Watching demos](/players/demos/#demos).
- A playing demo can be sped up, slowed down, stopped, stepped a frame at a time and wound back, with the mouse wheel (as in
  MonkeyHarris's community patch). A demo stays on its last frame when it ends (`cl_demowait`, 1 by default; 0 ends it as before), where it can be wound back. `cl_demowait` and `cl_async` are not saved to `config.cfg`, as in MonkeyHarris's community patch: a value left in an old `config.cfg` is used for that session, and the setting is 1 again after the next save and restart. The speed and the
  time into the demo show on the screen. See [Watching demos](/players/demos/).
- A stopped demo names the player under the crosshair, and its scorch marks no longer darken while it stands still (as in
  MonkeyHarris's community patch). A demo plays at the speed you pick at any frame rate, normal speed included: 16 times is
  16 times, however few frames a second the screen draws.

**Console and interface**

- Menus organised like the community patch's, including crosshair colour, flares, per-model sounds and
  a three-way directional lighting setting.
- Mouse buttons 4 and 5 and the horizontal wheel.
- Demos can be played at another field of view (`cl_demofov`).
- The console opens anywhere, also in the menus and in single player, without `developer 1`.
- `con_start 1` starts the game in the console instead of at the logo.
- `kingpin.exe` and the game window have an icon, with artwork by lordrius.
- Console lines have colours, as in the community patch (MonkeyHarris): chat is yellow (`>`), grey (`:name: text`) or light blue, every
  line of a print that starts with the byte 1 or 2 is grey, and a kpded2 mod's coloured text is drawn in its colour. Other
  lines keep the colour of their level (errors red, warnings yellow). See [Console line
  colours](/modding/cvars/#console-colours).
- The third person camera keeps its look-up angle in range. Sound panning and the name under the crosshair follow the
  camera's direction instead of the player's aim, as in MonkeyHarris's community patch.
- The console and chat lines have a cursor (as in MonkeyHarris's community patch): Left, Right, Ctrl+Left, Ctrl+Right, Home,
  End, Delete, and typing and pasting at the cursor. See [Typing in the console and in chat](/players/settings/#typing-in-the-console-and-in-chat).
- The mouse wheel scrolls the console (as in MonkeyHarris's community patch).
- `con_history 1` keeps the lines typed at the console in `conhist.txt` between sessions (as in MonkeyHarris's community patch).
  See [Console variables](/modding/cvars/).
- The console and chat lines type the characters your keyboard layout makes (as in MonkeyHarris's community patch), so
  non-US layouts and AltGr work. Ctrl or Alt with a letter types nothing, and the keypad's number keys type only with
  NumLock on; with it off they move the cursor and scroll like the cursor keys. The console key types nothing on any
  layout. Typed characters repeat while a key is held. See
  [Typing in the console and in chat](/players/settings/#typing-in-the-console-and-in-chat).
- `cl_stats 1` also counts the weather particles and shows the entities in the server frame (`fent`); `r_speeds` shows the
  live effect sprites (`sprt`). `host_speeds` prints no frames-per-second figure and only for a frame that took time (as in
  MonkeyHarris's community patch).
- `imagelist` marks the images that come from the `hires/` folder with an `H`; `modellist` marks HD models with `H` and models
  smoothed by `r_dewobble` with `D` (as in MonkeyHarris's community patch). See
  [Settings](/players/settings/).

**Logs and testing**

- The game writes a log of every run to `last-run.log`, beside `kingpin.exe` (in `~/.kingpin` on Linux), and keeps the
  run before as `last-run.prev.log`. Send it with a problem report. Private details are taken out (`log_private`); a
  mod change during the game is logged and does not move the file. `+set log_file ""` turns it off. See
  [The game's log](/players/problem-reports/#last-run-log).
- `in_script 1` (command line only) for scripted plays that are the same on every run: the keyboard, mouse and joystick
  are ignored, and with `fixedtime` the held keys of a console script are timed by the frames. See
  [Console variables](/modding/cvars/).
- `gl_debug 1` writes the graphics driver's own error and warning messages to the log (`gl_debug 2`: all of them), with repeats counted instead of repeated. It needs a driver with `KHR_debug` or `ARB_debug_output`. See [Problem reports](/players/problem-reports/).
- `sv_seed` fixes the seed of the server's own random numbers (such as the spawn count), so test runs repeat. See
  [Console variables](/modding/cvars/#server).
- `sys_testcrash 1` (command line only) adds the console command `crash`, which crashes the game on purpose, so the
  crash reports can be tested. Off by default; a server cannot run it. See [Console variables](/modding/cvars/).

**Platforms**

- Community Kingpin on x86-64 Linux (`kingpin` and `ref_gl.so`, through SDL3), with dedicated servers, in a
  package of their own (`kingpin-<version>-linux-x86_64.tar.gz`, with SDL3; glibc 2.31 or later) or built from the
  source. Player files go to `~/.kingpin`, crash reports to `~/.kingpin/crash`; the game library is `gamex86_64.so`.
  See [Linux](/players/linux/).

**For engine authors**

- For engine authors: the renderer makes its window with SDL3 when the engine offers it (`REFEX_HOST_SDL`, answered with
  `REFEX_REF_SDL`). Through `GetRefAPI`, as in the original `kingpin.exe`, nothing changes. See
  [Renderer interface: SDL3 window](/engine-authors/renderer-interface/#sdl3-window).

**Tools**

- `kpvalidate`, a validator for the formats above. See [The validator](/modding/validate/).
- Model conversion and other modding tools in [kp-tools](https://github.com/kp-community/kp-tools). See
  [Tools](/modding/tools/).

#### Changed

- The release builds turn on the compiler and linker defences against buffer overflows: stack checks on Windows and
  Linux, the exception handler check (SafeSEH) on 32-bit Windows, and on Linux checked string and memory functions and
  a read-only import table. More overflows in code that reads server messages, demos and downloads now stop the game
  instead of being exploitable.
- A server whose game sets a download list (a game DLL written for kpded2, [Game DLL](/modding/game-dll/#download-list))
  sends the image names to a client that is entering the game in full packets, each as soon as the last was received, not
  half a packet at a time with a round trip each. On a slow or lossy link the client enters sooner. The original game's
  client gets the same messages as before; a client that asks for compressed packets (the community patch's and this
  project's) gets them compressed.
- IPX networking is removed (the `noipx` variable with it): the game uses UDP over IP only. Servers and clients see no difference on the network.
- Audio-CD playback is removed, with the `cd` command: the CD tracks a map asks for play from the Ogg files in `music/` (and only from them). The `ogg` command, `ogg_enable`, `cd_nocd` and the loop settings stay. See [Audio](/modding/audio/#music).
- The `gl_log` variable and its `gl.log` file are removed (the log of every OpenGL call made the game very slow). `gl_debug` replaces it for driver messages; a tool such as apitrace gives a trace of the calls. See [Problem reports](/players/problem-reports/).
- Joining a server is faster: the server sends a joining player the map's settings and entities in full packets
  instead of half packets, each as soon as the player's game has received the last, so a join takes about half as many
  round trips. The original game's client joins faster too.
- The renderer and the engine say Community Kingpin where they said kp-refgl or kp-engine: the start-up line (`ref_gl: Community Kingpin <version> (...)`), the build line and headings of the problem reports, the text of `GetRefVersion` and the product name in the files' properties. The problem report folders are named `community-kingpin-reports` in the game directory and `%LOCALAPPDATA%\community-kingpin\reports` (they were `kp-refgl-reports` and `%LOCALAPPDATA%\kp-refgl\reports`). Reports already written stay where they are, and a game that crashed in the old build is not reported once by the new one. See [Problem reports](/players/problem-reports/).
- A dedicated server no longer sleeps a millisecond before each frame: it reads a packet or a console line as soon as
  it arrives and otherwise waits for its next frame, and without a socket (`noudp 1`, or before a map is loaded) it
  waits instead of spinning, so it uses less CPU. See [Console variables](/modding/cvars/).
- Defaults follow the community patch: frame rate limit 120 (`r_maxfps`), vertical sync off (`gl_swapinterval 0`), 16x
  anisotropic filtering (`gl_anisotropy 16`), JPEG screenshots at 95% (`screenshot_quality 95`; 0 gives PNG) and
  crosshair names below the crosshair (`crosshairnames 1`). See [Console variables](/modding/cvars/).
- `exec retail.cfg` restores the original 1.21 settings and look.
- `timescale` is exact at any frame rate. Previously, values below about 0.12 played too fast at 120 fps.
- Chat lines are no longer cleared when a map finishes loading or when you open the console, and the notify area (chat
  included) is drawn under a partly open console too (as in MonkeyHarris's community patch).
- `condump` writes plain ASCII: chat and coloured text lose their high bit (as in MonkeyHarris's community patch).
- Centre prints are no longer echoed to the console (as in MonkeyHarris's community patch).
- `demomap` (and `map`, `gamemap`) play a `.dm2` given by its full path, from any folder on a local drive (as in MonkeyHarris's community patch).
  See [Playing a demo](/players/demos/#demos).
- `.dm2`, `.cin`, `.pcx` and `.tga` are recognised in any case, so `DEMO1.DM2` plays (as in MonkeyHarris's community patch).
- Cinematics, demos and pictures run without the game library, and the server restarts when going between them and a map (as
  in MonkeyHarris's community patch). `gamemap` writes its autosave only when a game is running.
- While a demo plays, the server ignores a late `begin` from the previous map, and connection requests, queries and `rcon`
  from the network (as in MonkeyHarris's community patch).
- Layout strings can use the tokens `dt` (a line of text with a player's name), `yi` (line spacing), `pica` (picture alpha) and
  `pic` (a picture from a stat), as in MonkeyHarris's community patch. See [Layout strings](/modding/game-dll/#layout-tokens).
- The team scores on the HUD are 19 pixels further from the right edge, so they no longer overlap their pictures
  (as in MonkeyHarris's community patch). `hudsize -1` (classic) keeps the 1999 place.
- The weapon icon on the HUD is drawn at its own size, centred, and the cash pickup number is drawn next to it, at the same
  fade (as in MonkeyHarris's community patch). `hudsize -1` (classic) keeps the 1999 icon and number.
- The model of the money bag on the HUD is half see-through. The leader model on the scoreboard is sized to the screen and drawn
  at a vertical field of view of 45 (as in MonkeyHarris's community patch); `hudsize -1` (classic) keeps the 1999 models. Both keep
  their place and size when the HUD is scaled.
- The 3D view fills the exact share of the screen that `viewsize` asks for, with no rounding to a multiple of 8 pixels wide and
  2 high, so there is no border at some resolutions (as in MonkeyHarris's community patch).
- Holding a key repeats it in the menus, the console and the chat prompt, as in MonkeyHarris's community patch. In the game a held key is still sent once.
- During the demo loop at the start, a key no longer opens the menu by itself; Esc does (as in MonkeyHarris's community patch).
- Esc opens the menu while the scoreboard is shown; it only puts away the inventory or the help computer (as in MonkeyHarris's community patch).
- The arrow keys send their commands (`cmd leftarrow` and so on) to the game only when the new cvar `cl_sendarrows` is 1 or a server runs in the same process, as in MonkeyHarris's community patch. The default is 0.
- A key without a binding prints "is unbound, hit F4 to set" on the first press only, not on every repeat (as in MonkeyHarris's community patch).
- More crosshairs (as in MonkeyHarris's community patch): `crosshair` is no longer limited to 1 to 3. The options menu lists
  every picture `pics/ch1`, `ch2` and so on, up to 30, as `.pcx` or `.tga`. See
  [Crosshair pictures](/modding/textures/#crosshairs).
- `crosshaircolor` also takes a colour written as three digits, such as `090` (red, green, blue, 0 to 9 each), or two colours
  joined by a dash, such as `090-900`, that blend with the player's health (as in MonkeyHarris's community patch). The whole
  numbers 0 to 6 work as before. The new `crosshairalpha` sets the crosshair's opacity. The options menu's colour list has the
  community patch's entries, including two health blends, and "custom" for any other value, and shows the crosshair beside the
  list. See [Console variables](/modding/cvars/).
- In the keys menu, binding a command to a new key removes its old key or keys (as in MonkeyHarris's community patch).
  Before, the new key was added, and the old one only went when the command had two. Pressing Esc keeps the keys.
- Closing a menu in a way other than Esc (the console key, joining or starting a game, loading or saving, disconnecting)
  now applies the open menu as Esc does, so the player setup, options, address book and server menus keep what was
  entered, and the menu sounds play (as in MonkeyHarris's community patch).
- Text fields in menus start with the cursor at the end of their text, and a list takes a value inside its names (as in
  MonkeyHarris's community patch).
- The Multiplayer menu no longer has "play on heat.net", as in MonkeyHarris's community patch; the service is gone.
- The options menu names the crosshairs by number ("none", 1, 2, 3, ...) instead of "cross", "dot" and "angle".
- The join-server list is ordered by the players, most first, then by name, instead of by ping, and the status line shows the
  address of the selected server. When the list is full (128 servers), a new server with players pushes out the last one; a new
  empty one is not listed (both as in MonkeyHarris's community patch). See
  [Hosting: the server list](/modding/online/#servers-txt).
- The version that servers see (`ver`) is 122, not 121.
- The `version` cvar, the server list's game version and the server's wrong-protocol reply say 1.22 (they said 1.21). The
  network protocol is still 32.
- `r_modeldigest` and `r_modeltest` draw models with `r_dewobble` as it is set: use `r_dewobble 0` to compare with
  records made before it existed.
- A sound effect that would be longer than 67,108,864 sample frames at the mixer rate is refused when it loads, with one
  console line, as other refused sounds are. See [Sound effects](/modding/audio/#sound-files).
- The special cases for 1990s graphics cards and drivers are gone: 3dfx's MiniGL (`3dfxgl`) and Voodoo cards, 3Dlabs,
  PowerVR, Rendition, Riva 128 and Intergraph cards, 8-bit paletted textures and SGIS multitexturing. None of them has the
  OpenGL 2.1 driver that the renderer needs, so every supported card draws as before. `gl_finish`,
  `gl_ext_palettedtexture`, `gl_3dlabs_broken` and `gl_allow_software` no longer do anything; they stay so that old
  configs load cleanly (see [Settings](/players/settings/#kept-for-old-configs)).
- The video menu has no "driver" row: Kingpin has only the OpenGL renderer, so its "software" choice could not be used.
- `gl_monolightmap` keeps the value you give it; the renderer no longer sets it back to 0 when it starts.
- With Windows' own OpenGL ("GDI Generic") the game stops with the message that names the OpenGL 2.1 requirement. See
  [Requirements](/players/requirements/).
- `imagelist` no longer prints a PAL / RGB column.
- The player's flamethrower flame is reworked as in MonkeyHarris's community patch:
  - The flame starts at the player's eye line. In your own view the ring of fire at the muzzle shows even right at a
    wall, and the flame keeps coming with the muzzle at the surface of water.
  - In third person the flame's gun is lower for a player who ducks.
  - The flame is half as wide where it starts, is stopped only by solid surfaces, windows and liquids, and no longer by
    the player who fires it, other players, monsters or player clip. It passes through models and moving brush models
    drawn see-through (alpha), and through narrower gaps, and it bounces a little off walls. Doors, lifts and other
    moving brush models that are not see-through stop it. As in Kingpin 1.21, it still passes through the map's own
    see-through brushes (fences, grates).
  - A burn mark is left on the wall only while the flame is on.
  - A flame whose player was out of view for half a second is not drawn again, stale, when the player comes back.
- PgUp and PgDn scroll the console three lines, not two (as in MonkeyHarris's community patch).
- Pressing Enter on a line the console history already holds drops the older copy, so each line appears once in the
  history (as in MonkeyHarris's community patch).
- In the console, Home scrolls to the oldest line that has text, not to a blank part of the buffer.
- A chat line is at most 130 characters (as in MonkeyHarris's community patch).
- The muzzle flash light is 12 units above and 4 to the right of the player and 18 units ahead, and stops at a wall in front
  of the player (it was 18 ahead and 16 to the right, and could be behind a wall). It also lasts 11 ms longer, so it is not
  lost between two frames. As in MonkeyHarris's community patch.
- Rocket trails under water, in lava and in slime are thin, not as dense as in the air (as in MonkeyHarris's community patch).
- The particles of the login, logout and respawn flashes spread 72 units high, not 56 (as in MonkeyHarris's community patch).
- The railgun's shot is a beam that fades out in a third of a second, with a flare where it hit a surface, that lasts a little
  under a second, and a light there for a quarter of a second. It replaces the eight sprites and the sparks. The beam is red
  unless the server sends another colour, and the flare and the light take it. The railgun's muzzle flash has the same colour,
  where it was bluish. There is no setting for the old look. For the server's side, see
  [Writing a game DLL: the railgun's colour](/modding/game-dll/#rail-colour) (as in MonkeyHarris's community patch).
- Beams that are not opaque, such as the beams of lasers, are drawn after the glass, the water and the sprite effects, and add to what is behind them.
  A beam that is behind glass or water is hidden by it, as the sprite effects and the particles are, where it was seen through
  it. See [Effects: blend under `blend = auto`](/modding/effects/#blend-under-blend-auto)
  (as in MonkeyHarris's community patch).
- `cvarlist` and the `config.cfg` the game saves list the cvars alphabetically, newest no longer first (as in MonkeyHarris's community patch). Typing the start of a cvar name and pressing Tab completes to the first match in that order.
- Large maps are no longer cut off in the distance: the view reaches 57344 units instead of 4096, and the sky box is drawn
  33100 units away instead of 2300, so far geometry and the sky are no longer clipped, and walls more than 2300 units away
  no longer show sky in their place (as in MonkeyHarris's community patch).
- `showfps` reads "FPS: n | m" (frames in the last second and the longest frame in milliseconds), in larger characters that
  grow with the screen height (as in MonkeyHarris's community patch). The speed line of a demo is drawn the same way.
- Text and pictures are drawn with smooth edges, as in MonkeyHarris's community patch: the console, notes and scoreboard characters are blended instead of cut at the alpha test, which is now off in 2D drawing. There is no cvar for the old look of the characters; `r_picblend 0` still gives pictures their hard edges.
- The console, the notes at the top of the screen and the HUD's text are drawn with the scoreboard font, as in MonkeyHarris's community patch, on an 8 pixel advance and with no alternate font. Console and notify lines have a glyph of 16 pixels on rows of 13 and keep lowercase letters; the HUD's text is in capitals, with a glyph of 13 pixels. The download progress in the console is a line of text (file, kilobytes and percent) instead of a bar. Messages in the middle of the screen use the same font in grey, 10 pixels a character on lines of 18, ending a third of the way down the screen. The layout strings `cstring` and `cstring2` keep the original font, as in the community patch. The text is tinted, and the console colours a line by its level: errors red, warnings yellow, debug and trace messages grey. The 1999 font cannot be restored (see [The original look](/players/original-look/)). The console size (`con_scale`) scales the font too.
- Some cvars are no longer saved to `config.cfg` (as in MonkeyHarris's community patch): `cam_zofs`, `cam_speed`, `cam_dist`,
  `rate`, `msg`, `cl_vwep`, `s_loadas8bit`, `s_khz`, `s_primary`, `gl_mode`, `gl_modulate`, `gl_finish`,
  `gl_texturemode`, `gl_vertex_arrays`, `gl_maxtexsize` and the `gl_ext_swapinterval`, `gl_ext_palettedtexture`,
  `gl_ext_multitexture`, `gl_ext_pointparameters`, `gl_ext_compiled_vertex_array` and `gl_3dlabs_broken` settings.
  An old `config.cfg` that sets them still applies them once, and the game does not write them back; set one in
  `autoexec.cfg` to keep it. The video menu writes every size it offers to `vid_size`, which is saved, so a size
  chosen there is kept; a size from an old config's `gl_mode` lasts one start. `msg` now defaults to 0. The `soundlistout` command is removed. See
  [Console variables](/modding/cvars/).
- Model shadows (`gl_shadowstyle 1`, the new default) are see-through (at most half dark) and fade out as the model rises from the floor, translucent models cast a shadow, and each shadow leans away from the strongest light near the model, as in MonkeyHarris's community patch. Where shadows overlap, the floor is darkened once. `gl_shadowstyle 0` gives the original game's opaque shadow, and `retail.cfg` sets it. The game window now asks for a 24-bit depth buffer and an 8-bit stencil buffer; a driver that gives no stencil buffer still works, and overlapping shadows are then darker. See [Settings](/players/settings/) and [Cvars](/modding/cvars/).
- `intensity` is kept between 1 and 2, and `vid_gamma` is at least 0.5, when textures load (as in MonkeyHarris's community patch).
- The muzzle flash of the view weapon is drawn in the front part of the depth range, as the weapon is, so a wall does not hide it (as in MonkeyHarris's community patch).
- Sky images take the `vid_gamma` curve with its exponent raised by 0.4, at any size (as in MonkeyHarris's community patch). The explosion and smoke sheets and the fire screen overlay, which load the same way, take it too. Before, a sky image at a power-of-two size was not changed by `vid_gamma` at all: now it is a little brighter at the default `vid_gamma` 0.5, the same at 0.6 (`retail.cfg`) and darker above. See [Textures](/modding/textures/#colour).
- Menu and HUD pictures follow `vid_gamma` at any size: before, a picture that was already a power of two was not changed by it. At the default `vid_gamma` 0.5 they are brighter than before (as in MonkeyHarris's community patch). The console fonts and the console background (`pics/conchars.tga`, `conchars3.tga`, `conchars_high_11x11.tga`, `conback.tga`) are not changed by `vid_gamma` or `intensity`. See [Textures](/modding/textures/#colour).
- Lightmaps are uploaded in the layout graphics drivers keep textures in. The picture does not change (as in MonkeyHarris's community patch).
- The console's text size and line width match the community patch (as in MonkeyHarris's community patch). With
  `con_scale 0` each character is screen height / 111 pixels wide, so 9 instead of 18 pixels at 1080, and `con_maxwidth`
  is 126 characters by default (0 is the full width). A config saved by an earlier version keeps `con_maxwidth 0`.
  `exec retail.cfg` sets it back to the original. See [Cvars](/modding/cvars/).
- An explicit `con_scale` is no longer held to a 640x480 virtual screen, so `con_scale 2` or `3` is bigger at 1280x720 (as in
  MonkeyHarris's community patch). The menus keep that limit.
- Chat lines wrap at a number of characters that follows the shape of the screen (62 at 16:9), not one that grew with the
  resolution, with the rows after the first indented, and are drawn brighter and in the community patch's colours (as in
  MonkeyHarris's community patch). `hudsize -1` keeps the 1999 game's chat.
- The options menu's console font size offers 100% to 200% in eighths (113%, 125%, 138% and so on), and the `say:`
  prompt is drawn at the console's size, its characters the console's width + 2 pixels apart (as in MonkeyHarris's
  community patch).
- `con_notifylines` and `cl_chatlines` are limited to 4 to 32, as in MonkeyHarris's community patch: `con_notifylines` no
  longer allows 0 to 3, and `cl_chatlines` no longer allows 1 to 3. A smaller or larger value is set to the limit.
- `log_file` starts a new file each time it is opened instead of adding to it, and keeps the one before (`.prev`). It
  takes a file name ending in `.log`, without a folder, and the file is beside `kingpin.exe` (in `~/.kingpin` on Linux),
  not in the game directory.
- Crash reports (in the `crash` folder beside the log) leave out the same private details as the log.
- The pitch variation the game asks for now plays on 8-bit sounds too (also with `s_loadas8bit 1`), as in MonkeyHarris's community patch.
- A sound a little to one side of you is no longer made louder in that ear: the left and right levels follow the direction smoothly, as in
  MonkeyHarris's community patch.
- `vid_restart` no longer stops the sounds that are playing, as in MonkeyHarris's community patch.
- With `s_focus 1` (the default) the sound is muted, not stopped, while the window is not active, so it is in step when you come back. As in
  MonkeyHarris's community patch.

- Text a server sends to your console can no longer remove your key bindings (`unbind`, `unbindall`), start a local game
  or demo (`map`, `gamemap`, `demomap`), choose the renderer library (`gl_driver`, `vid_ref`), name a file the game
  writes (`log_file` and the other log and test file cvars and commands), or use `link` or `nextserver`. The console
  says what was refused, such as `unbindall can only be used locally: unbindall`, and the log has a `cmd.refused` line.
  An alias the server defines counts as the server's text when it runs. Your console, config files and command line use
  all of them as before. See [Commands a server sends](/modding/getting-started/#commands-a-server-sends).
- A server can still bind keys, as mods do for their own commands (a CTF mod binds `9` to `use harpoon`). The console
  says `Server bound 9 to "use harpoon"`. When you press the key, the command runs as the server's text, so it can only
  do what a server is allowed to. A server's bindings last only while you are on that server: your own binding of the key
  is kept aside and comes back when you leave, and `config.cfg` always holds your own bindings. `bindlist` marks a
  server's binding `(server)`. Bind the key yourself to replace it. See
  [Commands a server sends](/modding/getting-started/#commands-a-server-sends).
- `exec`, `record`, `serverrecord`, `condump`, `dir`, `play` and `s_setplay` refuse a name with `..`, a `:` or a leading
  slash, so they read and write only inside the game folders. `savegame` and `loadgame` stop at `Bad savedir.` instead
  of carrying on.
- The client downloads only the types of file the game uses, each in its own folders: maps (`.bsp`) in `maps/`; models
  (`.md2`, `.mdx`, `.sp2`) in `models/`, `players/` and `sprites/`; pictures (`.tga`, `.pcx`, `.png`, `.jpg`) in
  `textures/`, `env/`, `pics/`, `models/`, `players/` and `sprites/`; sounds (`.wav`, `.ogg`) in `sound/`; `.pak` files in
  the game folder itself; and `skinfolder.txt` and `extras.txt` in `players/`. Any other file is refused with a console
  line, and a server answers that it does not have it. A downloaded `.pak` only provides files of those types; a `.pak`
  you put in the folder yourself is used whole. See [What the client downloads](/modding/online/#what-the-client-downloads).
- A server whose game directory cannot be a folder name (too long, a path, a leading dot, a trailing dot or space, or a
  Windows device name such as `CON`) is refused with `The server's game directory is not usable: ...`, instead of
  ending the game. Setting `game` to such a name prints `Not a usable game directory: ...` and keeps the current one.
- A model, sound, picture, sky, player model or skin name a server sends that leads out of the game folders is ignored,
  with `WARNING: configstring N ignored`.
- While connecting, the client takes the connection replies only from the server it is connecting to.
- A server no longer replaces `$name` in a client's commands with the value of its own cvars. Players' own clients
  already replace `$name` before they send, so nothing changes for them.
- A quoted word longer than 127 characters is cut to 127, and a quote that is never closed ends the text.
- A console or config line of 1024 characters or more is discarded with `Line exceeded 1024 chars, discarded.`, and
  `setenv` refuses a value of 1000 characters or more.
- A long text printed by the engine, the server or the game library is cut at the end of its buffer.
- For mod authors: a configstring the game library sets that is longer than its slot is cut, with
  `WARNING: configstring N cut to 63 characters` (the status bar may still run on through the following slots). A model,
  sound or picture name of 64 characters or more gets no index, with `WARNING: name too long, no index: ...`.
- `rcon` refuses a command too long for the server's buffer, with `Rcon command too long.`
- An empty sound name, or one of 64 characters or more, is ignored with a warning instead of ending the game. A long
  sound that the server asks to play at a very low pitch plays at its own pitch instead of taking hundreds of MB.
- A damaged map, picture (TGA, PCX, WAL, PNG), sprite, `.mdx`, MD3 or glTF model, or `.frames` file is refused with a
  message, as other damaged files are, instead of crashing the game. A damaged `.pak` is reported on the console and
  skipped, instead of stopping the game at every start. A model that was refused is loaded again the next time it is
  asked for, instead of being taken as loaded. See [Console messages](/modding/troubleshooting/#damaged-files).
- A damaged or cut-short cinematic (`.cin`) or demo ends with an error message instead of a fatal error.
- A map may have more than 256 area portals, up to the map format's limit; such a map was refused as having too many
  areas.
- While a demo plays, only the demo's `play` commands and the `precache` that starts it run. Any other command in a demo (a bind, a cvar, `exec`, `connect`, `demomap`) is dropped, as in MonkeyHarris's community patch: a demo file can come from anyone. Live play is as before.

#### Removed

- The developer commands `patch_snapshot` and `patch_create` and their cvar `patch_snapshotfile`, which listed the files
  of the `main` folder and wrote the new, changed and missing ones to `patch.txt` and `deleted.bat`. Version control or
  any folder comparison tool does the same job.
- A server sends the spawn data of a joining client compressed when the client announced `cmp=1` (our client and the community
  patch's do), so joining takes about half the packets and time; the original game's client gets it as before. `sv_compress 0`
  turns it off. See [Console variables](/modding/cvars/).
- When a packet of the data a joining client is sent is lost, the server sends it again after the client's round trip and a
  short margin instead of after a full second, so the original game's client joins sooner over a lossy connection. Nothing
  changes when no packet is lost.

#### Fixed

- A game DLL that sets a status bar (`gi.configstring (CS_STATUSBAR, ...)`) of more than 1357 characters no longer ends the
  server with a `SZ_GetSpace` error: the string is refused with a console line, and the server keeps running. See
  [Game DLL](/modding/game-dll/#layout-tokens).
- A download (a map, model, sound or pak) no longer waits for ever when the datagram with the file's last piece is lost on the way to you. The server freed the file as soon as it had sent that piece, so it could not send it again when asked; it now keeps the file until you start another download, enter the game or leave.
- With `+set in_initmouse 0` (no mouse), losing the window's focus no longer marks the mouse as in use. On Windows the cursor was pulled to the top-left corner of the screen while the window was in the background.
- The Join Server menu no longer stops while the game looks up host names from the master server's list. The list is addresses with query ports: only IPv4 addresses with a port are used, and any other entry is skipped with a line in the console. See [Online play](/modding/online/#master).
- A master server greeting that arrives in two parts is answered correctly, and a slow greeting is given 6 seconds in all (it was 6 seconds for each part).
- An address of 64 to 71 characters in the master server's list is skipped; it was written past the end of its entry.
- A zero byte in the master server's list no longer makes the game wait for the rest of its 12 seconds.
- The console lines about the master server and the saved `servers.txt` name the master that was asked.
- A skinned glTF model with a triangle that uses more joints than one draw holds (a GPU with few vertex uniforms,
  where a draw holds 8 to 11 joints and a triangle can use 12) is refused with a message that names the primitive, the
  triangle and both numbers;
  before, the triangle drew wrongly. See [Animation](/modding/animation/).
- A `.props` line with the wrong number of values now says how many its key takes: `expected two numbers` for `frames`, `expected ten numbers` for `ramp` (it said "three" for both).
- The `.frames` message for a bad `volume` now says what is wrong and quotes the value, instead of naming the word `volume`; a `while` list with an unknown state now says `unknown state 'NAME'`, as a `hold` list does.
- A mono 8 or 16 bit WAV whose RIFF size is 0x80000000 or more is refused once, with a line that names the file and the reason, instead of two lines without the name ("Missing RIFF/WAVE chunks", "is a stereo sample") on every play.
- `patch_snapshot` and `patch_create` work on Linux too, and write the same files as on Windows. Before, they only said
  that they were available on Windows.

#### Fixed

- `patch_snapshot` writes the checksum 0 for a file it cannot read; it wrote the previous file's checksum. On Windows it
  no longer leaves a search handle open for each file it lists.
- A key a server binds no longer takes your own binding of it for good: your binding comes back when you leave the server
  or connect to another one, and `config.cfg` is written with your own bindings even when you quit while connected.
- The start-server menu draws a map list entry (`maps.lst`) whose name or title is 100 characters or more cut to fit, where it could write past the end of its buffer.
- A map compiled without lighting (an empty lighting lump) loads again; its faces draw without lightmaps, as in Kingpin 1.21.
- The Start Server menu offers every map of `maps.lst` and `teammaps.lst`: a list saved with Unix line endings no longer shows only its first map, and a line written all in capital letters is no longer left out.
- A sky name with `..` that stays inside the game folders (such as `../textures/sky/cloudy_`) is accepted again, as in Kingpin 1.21; so is a sound name. A name that climbs out of the game folders is still refused.
- A model over 2 MB, such as the community patch's hi-res player bodies, loads when its file holds all of it; before, it was refused with "Hunk_Alloc overflow".
- On servers that send a new PAK file and reconnect you (kpded2), the binds were not reloaded (`unbindall can only be used
  locally`), and after that the commands you typed, such as `bind`, were refused as if the server had sent them. See
  [Commands a server sends](/modding/getting-started/#commands-a-server-sends).
- A dedicated server with a very long base directory crashed at map start; it now stops with a clear error.
- A public server no longer crashes when the GameSpy master server cannot be reached, and long player lists no longer
  overflow the query reply.
- Parsing an unterminated quoted string at the end of a text could read past its end.
- Frames shorter than 1 ms are no longer counted as 1 ms: above 1000 frames a second the game, the clock and the commands
  could run up to three times too fast.
- Alt+Tab works in fullscreen. Windows' compatibility entry for the original game kept it from working; the engine now
  ends that compatibility thread, as the community patch does. Focus problems are recorded in the log.
- Demo playback no longer runs movement prediction over the recorded player: the view follows the recorded positions
  and angles (as in MonkeyHarris's community patch).
- `record` also writes the baseline of an entity that has no model yet, so a demo starts such an entity (one that gets its
  model later, or has only a sound or effect) from the right state (as in MonkeyHarris's community patch).
- Downloads go to `main` by folder: `players/` and `models/actors/` always, and with `download_main 1` (the default) also
  `maps/`, `textures/`, `env/` and `sound/`. A `hires/` prefix on a file name is ignored when the folder is chosen (as in
  MonkeyHarris's community patch).
- Picture names that a server sends as configstrings are used only when they start with `/` (a full path); any other name is
  dropped (as in MonkeyHarris's community patch).
- A download answer with any negative size (not only -1) ends the download, like "File not found" (as in MonkeyHarris's
  community patch).
- Changing the game while it runs (`game mymod`, or joining a server that runs a mod) works as in MonkeyHarris's community
  patch: the window and the sound device are not restarted; the binds go back to those of `main` (`Reloaded binds`); the
  playing sounds stop, and sounds, pictures and textures load again from the new directory, so a mod's console background
  and textures show at once. Your settings are saved first, to the `config.cfg` the game started with, and not after the
  change; see [Changing the game while it runs](/modding/getting-started/#changing-the-game-while-it-runs).
- After a game change, the Options, Customize Controls, Video and Player Setup menus show a note that changes made now are
  lost the next time Kingpin is run (as in MonkeyHarris's community patch).
- The game's `.pak` files are opened so that other programs can read them while the game runs (as in MonkeyHarris's
  community patch).
- The `path` command no longer prints the empty "Links:" list at the end (as in MonkeyHarris's community patch).
- On Windows, a file search (for example the lists of maps, demos and saved games, or a search for a folder) could stop at the
  first entry that did not fit instead of going on to the next one (as in MonkeyHarris's community patch).
- Setting `game` to an empty name uses the `main` folder.
- With `vid_nativefs 0` the game window has a minimize button and a window menu (as in MonkeyHarris's community patch). The original 1.21 window keeps a plain title bar, also with `vid_nativefs 1`: 1.21 does not quit when its window is closed.
- Closing the window with its close button or Alt+F4 quits the game, as `quit` does (as in MonkeyHarris's community patch). Before, it did nothing during a game, and in the menus it stopped the game with the error `GLimp_EndFrame() - SwapBuffers() failed!`.
- A demo recorded at more than 10 updates a second plays at the speed it was recorded at, not slower (as in MonkeyHarris's
  community patch).
- The original's room echo (`s_reverb_test`) is on the sounds of your own player, not on those of entity 1 whoever that is, in multiplayer and
  demos (as in MonkeyHarris's community patch). It is for 16-bit sounds only.
- Glass and other translucent surfaces (`trans33`, `trans66`) are lit: dynamic lights and light paint reach them, as in MonkeyHarris's
  community patch. They start at the brightness they always had, so a map looks the same until a light is near. Water and translucent
  faces without light data stay flat and unlit. A translucent face with the surface flag `0x10000` keeps the light the map baked on it. A surface a `.props`
  file makes translucent (`alpha = blend`) keeps its lightmap too. See [World surface keys](/modding/textures/#world).
- Wire fences (`alpha`) are drawn as in MonkeyHarris's community patch: lit by the map's baked light, most of them with the opaque
  surfaces and alpha-tested above 0.6 (above 0.03, with the translucent surfaces, for a texture whose edges are transparent all round),
  and clamped to the texture's edge when the face is no taller than one tile, so the wire of the opposite edge no longer shows along
  its border. An `alpha` key in the texture's `.props` still replaces the test.
- Light paint skipped the rest of a node's surfaces after the first water, sky or translucent one it met, so some surfaces missed their
  paint.
- Textures with transparency (sprites, fences, some skins) are drawn the same whatever `gl_driver` names, including a
  library given by its path, and in the SDL build.
- A crash (heap corruption) when the original game's `spawn` command is used, such as `spawn cast_punk`.
- The view is no longer corrected for a prediction miss measured against a frame that was not predicted (as in MonkeyHarris's community patch).
- `cl_showmiss 1` prints the x, y and z prediction misses separately instead of their sum (as in MonkeyHarris's community patch).
- `skins` lists the players' skins; it no longer reloads them (as in MonkeyHarris's community patch).
- A grenade that moves into solid is raised half a unit, so it is no longer drawn inside the floor (as in MonkeyHarris's community patch).
- An entity keeps moving smoothly when server updates were dropped (as in MonkeyHarris's community patch).
- A sound that has no name is not played (as in MonkeyHarris's community patch).
- Sounds from doors, lifts and other moving brush models, looping sounds included, are heard from the nearest point of the model and move with it, and the looping sound of your own entity is heard from where you are (as in MonkeyHarris's community patch).
- Closing the game window from outside the game (Task Manager's End task, `taskkill`) quits normally instead of ending
  in a "SwapBuffers() failed" error.
- The first start without a `config.cfg` no longer prints `The parameter is incorrect.` and `could not load ""` in the
  console, and no longer loads the renderer twice.
- After a respawn or a teleport the view no longer faces the ceiling or the floor.
- A player with a coloured shell who carries the money bag no longer fills the console with `no such frame` messages from the renderer.
- Connecting to a kpded2 server no longer waits up to a second between steps.
- The `no such frame` messages of the renderer name the model (as in MonkeyHarris's community patch).
- A character whose damage skin (`p1`, `p2`) is missing gets its plain skin, not none (as in MonkeyHarris's community patch).
- Dark fringes at the edge of cut-out textures: a fully transparent texel takes the colour of a neighbour. The community patch does this only below 256 x 256; here every size is treated, so large `hires/` textures lose their fringes too. See
  [Textures](/modding/textures/).
- Coloured chat from a kpded2 mod plays the chat sound.
- A crash on some maps, such as `bom_dust_cz_b7`, while a model was drawn on the HUD or in a menu.
- Dynamic lights (muzzle flashes, explosions) on a door, lift or train that has moved or turned now land on its surfaces; they were
  drawn offset or missed (as in MonkeyHarris's community patch). On textures that are scaled, a dynamic light and a burn mark now
  have their true radius instead of a size that depended on the scale.
- A dynamic light no longer shines through a thin wall onto its far side, on the world and on doors, lifts and trains: a surface
  takes a light only from the side it faces, and only when the light reaches the surface's own area. Translucent surfaces take it from
  both sides (as in MonkeyHarris's community patch).
- Burn marks (light paint) darken a wall to no less than a quarter of its own light, instead of to black, and a wall is rebuilt only
  when a mark changed it (as in MonkeyHarris's community patch).
- The light that lights a model, and the view's light level (`r_lightlevel`), are the map's own light: burn marks painted into the
  walls no longer change them, except for models under `models/props/`, which are lit by the marked walls as before. The view's
  light level also leaves out dynamic lights, which it counted from whichever model was drawn last (as in MonkeyHarris's community
  patch). `burn_pickcolor` also picks the map's colour, without earlier burn marks.
- Dynamic lights on a model under directional lighting (`r_directional_lighting 1` or `2`) fall off as (intensity - distance) / 255,
  so they reach farther, and are taken 30 units higher for the weapon model. Each light shades the model from its own direction, not
  from that of the last static light, with its own colour and strength (several lights no longer brighten each other), and a light
  exactly at the model's origin (the muzzle flash, which `r_gunflashlight` adds on its own) is not counted twice (as in MonkeyHarris's
  community patch).
- `gl_swapinterval` works with drivers that list `WGL_EXT_swap_control` only among their Windows (WGL) extensions, such
  as Mesa's OpenGL for Windows. Vertical sync used to stay at the driver's own setting there.
- When a map uses more different skins of one model than fit in its skin list, the extra ones get the model's first
  skin, with a warning, and an empty skin name is ignored. See
  [Troubleshooting](/modding/troubleshooting/#models).
- A server checks a model's hit boxes against the `.mdx` file and uses simple collision, with a console line, for a damaged
  file or a file name that is too long. The line for a damaged or missing file is printed once per level. See
  [Troubleshooting](/modding/troubleshooting/#models).
- A soft effect (the `soft` key) now fades out over the distance it is given. It faded over half of it, so `soft 32` faded over 16 units; effects tuned by eye may now look softer. See [Soft effects](/modding/effects/#soft-effects).
- Adaptive vertical sync (`gl_swapinterval -1`, "adaptive" in the video menu) did nothing on drivers without the
  `WGL_EXT_swap_control_tear` extension. Ordinary vertical sync (1) is used there, and the console says so. See
  [Settings](/players/settings/).
- The light level the client sends to the game (`r_lightlevel`) no longer wraps around above 255: a brightly lit
  player (for example with a raised `gl_modulate`, or next to a muzzle flash) is reported as 255, not as nearly dark.
- For engine authors: the renderer no longer crashes on a `refdef_t` whose `lightstyles` is NULL; it draws every light
  style at full. See [refdef_t](/engine-authors/renderer-interface/#refdef_t). The
  [renderer interface](/engine-authors/renderer-interface/) now also says that the renderer must be called with the
  floating-point exceptions masked.
- A player whose skin setting is shorter than the three skin numbers no longer makes other clients ask the server for
  files with garbled names; they ask for the default skins instead.
- With `s_loadas8bit 1`, a crash or a burst of noise when one of your own sounds, such as the flamethrower, played while
  the room echo was on (`s_khz 22`, under a ceiling). 8-bit sounds have no echo.
- With `s_loadas8bit 1`, an 8-bit sound no longer starts a moment early with a short gap after its first part, and a
  looping 8-bit sound no longer stutters where it loops.
- With `gl_ztrick 1`, soft effects (the `soft` key) are drawn hard instead of almost or wholly vanishing. See
  [Soft effects](/modding/effects/#soft-effects).
- A flamethrower flame (another player's, or a flame-shooting entity's) no longer freezes and vanishes when it stops firing: it keeps moving and burns
  out, as the local player's flame already did.
- A crash at start-up when `kpintro.exe` is present and `kingpin.ini` cannot be created in the game folder (a read-only
  folder, for example). The intro then plays at each start.
- Windows sound: when no sound device can be opened, the console says `*** No sound device initialized ***`. After many
  hours of sound (about 13 at 22 kHz, 6 at 48 kHz), the sound clock reset no longer unlocks the sound buffer while it is
  being mixed into, which could stop sound or crash the game. When writing to the wave output fails, or the sound buffer
  cannot be made again when the window becomes active, sound stops cleanly (`snd_restart` brings it back) instead of
  mixing into a freed buffer every frame.
- `autoexec.cfg` is run, and `config.cfg` and `qconsole.log` are written under their full names, when the game is installed
  in a folder with a long path (more than about 50 characters). Before, `qconsole.log` in such a folder could crash the game.
- The flamethrower's flame is put out by water, slime and lava: where it first meets a liquid it nearly stops and burns
  out smaller (as in MonkeyHarris's community patch, which does this for the player's flamethrower; this project does it
  for the flame shooters in maps too).
- The flamethrower's flame no longer freezes with `r_sfx_pause 1`: it keeps moving with its sprites (as in MonkeyHarris's
  community patch, which does this for the player's flamethrower; this project does it for the flame shooters in maps
  too). See [Settings](/players/settings/).
- A player who dies while firing the flamethrower no longer has the flame cut off in their view: the burst already fired
  burns out (as in MonkeyHarris's community patch).
- `+connect my-server.example`, `+m_pitch -0.022` or a demo path with a `-` on the command line arrive whole: a command on
  the command line ends only at a `+` that starts a word (as in MonkeyHarris's community patch). Words after a `+` command
  that start with `-` are now part of that command. See [Command line and scripts](/modding/getting-started/#command-line-and-scripts).
- `exec` runs the last line of a `.cfg` file that does not end with a line break, instead of running it together with the
  next command (as in MonkeyHarris's community patch).
- Translucent models and sprites are drawn far to near and between the translucent windows and water by depth: a model in
  front of a window is no longer painted over by the glass behind it, and overlapping translucent models blend in the right
  order (as in MonkeyHarris's community patch).
- The translucent faces of moving brush models, such as a glass door, are drawn where the model is and not at its starting position
  (as in MonkeyHarris's community patch).
- If no sound device worked when the game started (it was missing or busy, or you chose Cancel on the "sound hardware is
  in use" box), `snd_restart` now tries DirectSound and wave output again instead of only printing "No sound device
  initialized". After `s_wavonly 0` and `snd_restart`, sound that was last started with `s_wavonly 1` tries DirectSound;
  after `s_wavonly 1` and `snd_restart`, sound that was using DirectSound switches to wave output.
- When DirectSound cannot report the device's capabilities, the start-up no longer reads an unset value that could make it
  give up on DirectSound. With `s_primary 1`, a failure to read the primary buffer's capabilities no longer keeps the
  device busy.
- On a crowded scene, a frame that was too big for one packet was thrown away whole, so the player got no update. The server
  now sends it with fewer entities (the ones with the highest numbers are left out) and drops the sounds and effects of that
  frame first if they still do not fit, as in MonkeyHarris's community patch. See [Online play](/modding/online/#frame-overflow).
- A client that is connecting gets the server's answer at once, not with the next server update, so joining a server is
  quicker (as in MonkeyHarris's community patch).
- `gl_texturemode GL_NEAREST` (and the other `GL_NEAREST` modes) gives sharp texels on every graphics driver again, as in
  Kingpin 1.21: anisotropic filtering (`gl_anisotropy`) is no longer applied to textures with a nearest filter, which some
  drivers then drew smoothed. This also covers see-through world textures (fences, grates) and glTF textures that ask for
  `NEAREST`. See [Settings](/players/settings/#textures).
- Larger maps load: a map may take 24 MB of the renderer's memory (it was 16 MB), as in MonkeyHarris's community patch.
- The renderer no longer stops with `mod_numknown == MAX_MOD_KNOWN` when more than 512 models are loaded at once: it has no
  limit on the number of models. (The community patch frees every model when its table is full; here the limit is gone
  instead.)
- A damaged map whose leaf face or visibility numbers are out of range is refused with a message
  (`Mod_LoadLeafs: bad firstleafface number` or `bad cluster number`, see [Console messages](/modding/troubleshooting/#maps))
  instead of crashing the renderer; the leaf face
  numbers of a map with more than 32767 leaf faces are read correctly (the community patch refuses such a map).
- Changing `gl_texturemode` to a mode with mipmaps no longer makes textures with transparency (sprites, some skins and wall
  textures) draw without their texture until the next map or `vid_restart`.
- Typing a character with AltGr in the console, in chat or in a menu text field no longer also runs a Ctrl shortcut. On the
  Hungarian layout, for example, AltGr+V types `@` and no longer pastes the clipboard as well.
- On Windows, a dedicated server shuts down properly on Ctrl+C, Ctrl+Break, closing its console window, logging off and
  shutting Windows down or restarting, as with the `quit` command: connected players are told the server has gone, the
  game library shuts down and the log files are closed. Before, the process ended at once and players waited for a
  timeout. The game itself also quits properly when Windows logs off or shuts down.
- The deathmatch flags menu shows each box's own setting when it opens. "Force respawn" used to show the model teams flag and
  "teamplay by model & skin" always showed "no", so `dmflags 128` opened as "force respawn: yes" and "teamplay: no". The
  `dmflags` value itself was always right.
- Rotating items and lights no longer stop turning after many hours on one map.
- For engine authors: a refdef with more than 32 dynamic lights no longer lights the wrong surfaces; the renderer uses the
  first 32 (`MAX_DLIGHTS`). See [The renderer interface](/engine-authors/renderer-interface/#refdef_t).
- A brush side that the map compiler left without a texture counts as having no surface, as in the original game. Player
  movement that touched one read a surface from outside the map's list.
- A point inside a wall or outside the map is outside every visibility set. The server read a byte before the visibility
  data for it, so a sound or effect there could be sent to players by chance.
- Beams, such as lasers, are sent to the players who can see them. A beam in no visibility cluster could be sent to the
  wrong players, or not sent to the right ones.
- A fatal error very early at start-up (for example more than 50 command line arguments) shows its message instead of
  crashing.
- The renderer forgets the graphics driver's name and version strings when it shuts down, so a renderer kept loaded
  across `vid_restart` (as some frame-capture tools do) no longer reads freed memory.
- Each `vid_restart` no longer leaks about 640 KB of the renderer's memory.
- A damaged glTF model whose animation is extremely long or endless is refused instead of getting a frame count out of
  range.
- A glTF model is refused, with a message that names the problem, when a texture coordinate is not finite, when two
  skeletal animations have the same name in their first 31 characters (or a morph file's frame mapping line matches
  two), or when a joint, static mesh node or emitter node has more than 64 nodes above it. Before, the coordinate was
  set to 0, the first animation won, a static mesh node stayed where it was and a too-deep emitter was counted for the
  model. See [Models](/modding/models/).
- A skeletal glTF model with a normal map and no tangents of its own, and with vertices that no triangle uses, no longer
  overruns a buffer when it loads.
- At shutdown, the renderer no longer reports its effect buffers as `GL buffers still allocated` after effects were drawn.
- A `vid_restart` while a demo plays, or a demo recorded on a server, no longer stops with `CM_InlineModel: bad number`.
- The scoreboard's leader model, whose view is taller than the screen, is drawn in the right part of the screen.
- In a frame where no model is drawn after the world, the light level sent to the game and the direction of weather
  particles no longer come from leftover memory.
- A map overlay whose lightmap coordinates lie past the edge of its lightmap page no longer gets a lightmap from outside
  the page.
- A map with an overlay whose faces, texinfo or models lump is not inside the file is refused with the usual "funny lump
  size" message, as without an overlay; before, the overlay read from outside the file while the map loaded and the game
  could crash.
- The sound device (SDL) no longer lets the mixer and the audio thread use the sound buffer at the same time (the original
  game's DirectSound device locked its buffer too); before, a map change or a long frame could leave a short click.
- After a map change that came while a player was still joining, the server no longer waits too long before sending a
  lost packet of that player's joining data again.
- Sprites drawn in the near depth range (light flares, for example) are drawn hard when they have a soft effect, sprite
  by sprite, instead of by whichever sprite was drawn first.
- The antialiasing (multisample) check accepts only the extension's whole name, not a longer name that starts the same.
- After a map change, surfaces lit through `.props` materials no longer take the old map's lights for a frame.
- In a demo, your own flamethrower flame and the hovercar and bike wobble follow the recording, and the bike leans as it
  turns.
- Servers no longer send the model parts or the model lighting of an entity, or the parts of the view weapon, when
  nothing that is sent for them changed. This saves a little of each update.
- A map without fog no longer gets a random fog and background colour (seen with `gl_clear 1`).
- Quitting shuts the client down once on every path, and the console no longer shows a recursive shutdown line.
- When the renderer stops with a fatal error (a bad palette or colour), it no longer carries on and reads missing data
  first.
- A map that uses all 128 light flare slots draws its flares; it drew none, as in Kingpin 1.21.
- Above 1000 frames a second, light flares that last one frame expire instead of piling up on top of each other: the
  effect clock reads the performance counter.
- Fences, grates and other alpha walls are uploaded once at their own size: they were resampled and lit again for mip
  levels that were never smaller and never used.
- An `rcon quit`, or an `rcon` command that ends in an error, sends its output instead of losing it with the reply.
- A network packet too short to hold a header is dropped; it could be read with bytes left from an earlier packet.
- A model file shorter than four bytes is refused as an unknown format (`Mod_NumForName: unknown fileid`) instead of being
  read past its end.
- The Player Setup and Start Server menus no longer keep file lists and files open each time they are used.
- The separator lines of `path`, `dumpuser` and `imagelist` show in the console and in `qconsole.log` again.
- `soundlist` also lists the sounds loaded before the first map, such as the menu sounds.
- A model that is not in the game folders is looked up once, not at every frame: a demo with such models in view made
  thousands of failed file searches a second, and their log lines pushed older lines out of the log.
- A packet far ahead of the others no longer stalls the client while the network graph counts the packets in between.
- A light flare or model light configstring with fewer values than it should have leaves the missing values at 0
  instead of those of an earlier one.
- A fatal error is recorded in the log file before the log closes.
- `allow_download_maps 0` refuses map downloads on a server; it had no effect.
- A HUD picture a server names (`/pics/...`) that you lack is looked for in your paks and downloaded under its own name.
- On a listen server, another player's `+activate` no longer presses the host's activate button, and a player's
  `+activate` no longer crashes a dedicated server.
- In a game that is not deathmatch on a listen server, players on other machines get the configstrings one by one, as in
  deathmatch.
- A server that sends an empty game directory no longer undoes a game change the host made for the next map.
- A map with a warped face of more than 60 edges or a sky face of more than 62, a leaf of contents -1, a warped face with a vertex
  more than 16384 units from the origin (or not a number), or a face that two nodes hold is refused when it loads, with a message
  that names the map (GHSA-hp2h-8h7p-c443); before, the client could crash with a stack overflow or write a pointer out of bounds, or
  stop answering for good. Two entities that use the same inline model no longer freeze the drawing of its translucent faces.
- A negative or very large frame number from a server or a demo no longer freezes or crashes the client when a brush model has an
  animated texture (GHSA-69hr-cmx7-qmwp). The client also leaves the server with `CL_ParseFrame: server frame N` when its frame
  count is negative or too large for a clock in milliseconds (after about 24.8 days on one map), instead of running with a wrong clock.
- A download chunk that is longer than the rest of its message ends the connection; before, the client wrote the memory past the message
  into the download's file (GHSA-69hr-cmx7-qmwp).
- A file of 2 GB or more under a name the game loads is not used, and the console says so: `WARNING: <path> is 2 GB or more, or
  its length cannot be told: it is not used`. A pak file that large is refused (`is too large and is not used`), and the start
  server menu stops with an error on a map list of that size (GHSA-v822-rmvf-6cvg).
- A frame message with an area-bits length that does not fit, a sound message for an entity number outside the table, an alias that
  calls itself and a ninth menu opened in a row no longer write past a buffer, read before a table, freeze the client or end the game
  (GHSA-2hgx-3v29-x857): the connection ends with an error, an alias is expanded at most 1024 times in one pass, and the ninth menu is not
  opened.
- A map whose inline model has a head node that names no node or leaf, that has no vertexes, or whose lightmap cannot be placed is refused
  when it loads (GHSA-8c77-445c-66xh); before, the renderer read memory at an address computed from the number, or the game ended with a
  fatal error.
- The Player Setup menu no longer reads past the list of extras when a model has a group of eight names, keeps the stored choice of an extra
  in range and leaves out a model whose folder names do not fit (GHSA-3mpj-76qf-h534).
- A Windows listen server no longer stops when it replies to a port that has been closed (GHSA-x65v-jff7-65p2).
- Loading a saved game while a game is running shuts the running server down first, ends the names and values it reads from the save and
  sets only the settings a save holds, so a save made with more clients than the running server has no longer reads past its client
  table (GHSA-46wv-qwc3-h9cj).
- Joining the next map after a map change no longer waits up to a second: on about half of all map changes the client
  acknowledged the server's `changing` message only with its one-second keep-alive, and the server waited for that.
- A server that is asked for a challenge again by an address that already has one counts the entry as used just now.
  When the challenge table was full, an address that kept asking (for example one of several players behind one router)
  could still be dropped as if it had been idle, and its connection then failed.
- On Linux, listing a folder whose path has 128 characters or more (with `dir` and a long folder name, or the player
  model and skin lists with a long model folder name) wrote past the end of a buffer. Such a folder is refused and lists
  no files, as on Windows.
- A `.frames` file of exactly 65,536 bytes was refused for a morph or MD3 model, and an over-long
  `extras.kingpin.frames` text was ignored without a message. Every model reads up to 65,536 bytes, as documented, and
  refuses more.
- The server no longer ends with `MOVETYPE_PUSH with a non bsp model` when a game library makes an entity solid with a
  model that is not a brush model of the map. The entity is left out of the collision test, and the console names it once
  on that map.
- An image that fails to load (a damaged TGA, a texture that is too big) no longer leaks the memory of its `.props` and
  of its decoded pixels, which added up when a game asked for the same damaged file again and again.
- With the test cvar `gl_test_specular` on, a map texture that failed to load no longer leaves the specular alpha
  channel switched on for the images that load after it.
- A crash report on Linux can no longer hang or be lost when the crash is inside the C library, or while another thread
  is in it. The part of the game that writes the report no longer calls the C library's text formatting, character tests
  or mutex functions, which are not safe to call from a crash handler. The report and the log have the same text as
  before.
- A map whose lumps do not start on 4-byte boundaries, as in some community maps, is read through an aligned copy of those
  lumps instead of through misaligned pointers; such maps load as before.
- The player setup menu reads a player model's `extras.txt` without a last pass on a character it did not read.
- On a Windows dedicated server, a console line of 254 characters no longer writes one byte past a buffer when something is
  printed while it is being typed.
- A damaged map with a face whose lightmap is wider than a lightmap page and has no height is refused when it loads, with a message that names it; before, the game wrote past the lightmap allocation table and drew some lightmap pixels wrong.
- An image that failed to load (a damaged TGA, a texture that is too big) with a `.props` that sets `texture scale` or
  `texture max size` no longer gives those settings to the next image that loads without a `.props`.
- The error for a bad direction byte in a server message names the right function:
  "MSG_ReadDir: out of range", not "MSF_ReadDir".
- A skin that is not installed (a player skin, an MDX model's skin, or a pain skin such as `<skin>p1.tga`) made the next
  texture or model skin that loaded about half as bright, for as long as the game kept it. It loads at its full brightness
  now.

## Earlier renderer releases { #renderer }

These versions of `ref_gl.dll` were published on their own before 1.22, newest first. Earlier versions are not listed.

### 1.2.0

- Problem reports: when the game crashes in the renderer or the graphics driver, or the renderer stops with an error, it writes a report folder (`report.txt`, and a minidump for a crash) in `main\kp-refgl-reports\`. `r_bugreport` makes one on demand, with an optional note. Nothing is sent anywhere: to report a problem, zip the folder and attach it. See [Problem reports](/players/problem-reports/).
- Images are uploaded at their own size by default (`gl_pow2 0`), as with the 1.2 community patch; the game's own 2D pictures are still rescaled as before. `gl_pow2 1` gives the original behaviour. A `config.cfg` saved by an earlier version keeps `gl_pow2 1`: type `set gl_pow2 0` and then `vid_restart` to get the new default.
- Every build names its version and commit in the start-up line, its version resource and its reports, and ships with its symbols. The same commit built with the same compiler gives the same DLL.
- Fixes: paletted textures with an odd width upload correctly; the glTF colour note names the `intensity` cvar; the replacement-alpha warning no longer loses its last word. The [Settings](/players/settings/) and [original look](/players/original-look/) pages list the picture settings that are on by default, with their original values; the MD3 normals and the `lighting` key are corrected in the modding pages.

### 1.1.2

- Model lighting as the 1.2 community patch: `r_directional_lighting 2` (the new default) adds an ambient floor from the world's light, so models no longer go black on their shadow side; the view weapon is lit by its own muzzle flash (`r_gunflashlight`), over-bright light keeps its colour (`r_lightkeephue`), glowing items pulse (`r_glowpulse`). `r_directional_lighting 1` and the others at 0 give the original look.
- Fullscreen as the community patch: an on-top window that minimises on Alt+Tab; at the desktop resolution (`vid_nativefs 1`) the display mode is never changed. The borderless mode is gone.
- Defaults as the community patch: vertical sync off, anisotropic filtering 16x, screenshots as JPEG at 95% (`screenshot_quality 0` for PNG / TGA), `gl_round_down 0`, `gl_finish 0`. Brush entities get their lightmap pass (`r_alphalightmaps`), pictures are drawn blended (`r_picblend`).
- Out of memory now stops the game with the size and the place that asked, instead of crashing later; hardened loaders (glTF, overlays, file lists, TGA) and several smaller fixes.
- Extended interface: new export `DrawPicColor` (slot 38) for tinted HUD pictures such as a coloured crosshair; the original interface is unchanged. See [The renderer interface](/engine-authors/renderer-interface/).
