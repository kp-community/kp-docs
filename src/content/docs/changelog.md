---
title: "Changelog"
---

What changed for players, modders and server hosts, newest first. A line links to the page with the details where there is one.

## Next release

### Changed

- The video mode (`gl_mode`) is no longer sent to servers with the player's other settings. No server or game library read it, and it took up part of the room a Kingpin 1.21 server reads when a player connects.

## 1.22.1 (18 December 2026)

### Security

Two security advisories are fixed in this release; each link has the details.

- [GHSA-cwjm-7f4x-jpj9](https://github.com/kp-community/Kingpin/security/advisories/GHSA-cwjm-7f4x-jpj9): Client: a server can make a menu write past its text fields (name, address book, host name).
- [GHSA-mcv2-r742-64hw](https://github.com/kp-community/Kingpin/security/advisories/GHSA-mcv2-r742-64hw): `exec` runs a file a server supplied as the player's own text.

### Changed

- Community Kingpin installs beside the original game instead of replacing it: the engine is `kingpin_kpc.exe` with
  `ref_kpc.dll` and `SDL3_kpc.dll` (`kingpin_kpc64.exe`, `ref_kpc64.dll` and `SDL3_kpc64.dll` for x64), and the original
  `kingpin.exe` and `ref_gl.dll` stay as they are. Both use the same settings, saved games and demos. See
  [Install](/players/install/). On Linux the engine is now `kingpin_kpc64` with `ref_kpc64.so`, the names of the Windows
  x64 build: start `./kingpin_kpc64` (see [Linux](/players/linux/)).
- A Windows installer, `community-kingpin.msi`, finds the Kingpin folder, adds both the x86 and the x64 engine with
  optional desktop and Start menu shortcuts (*Kingpin – Community Edition*), and removes only its own files when
  uninstalled. See [Install](/players/install/#windows-the-installer).
- The community patch's `wsock32.dll` can stay in the Kingpin folder for the original game: Community Kingpin never
  loads it. See [Troubleshooting](/players/troubleshooting/#the-community-patchs-wsock32dll-is-in-the-game-folder).

### Fixed

- More different sound names than the sound table holds (1536 until the next map) no longer end the game with
  `S_FindName: out of sfx_t`: a name that does not fit is not loaded, with `WARNING: the sound table is full (1536 sounds),
  NAME is not loaded`, and the game goes on. A new map that finds the table full frees the earlier map's sounds first. See
  [Console messages](/modding/troubleshooting/#sound).
- A sound whose loop holds no samples plays once; before, the game stopped answering when it played. A sound that the
  original sound loader shortens to nothing no longer ends the game as an entity's looping sound.
- Snow, rain, steam and burn effects from a server or a demo can no longer end or hold up the game: snow and rain with
  no spread fall on their line, a burn effect beyond the 32 lights of a frame is left out, and the drops and puffs of
  one effect are capped at the most the original game sends (1000 drops; 100 steps of 10 puffs).
- With multitexturing off (`gl_ext_multitexture 0`), a map whose door, lift or other brush model has a sky face no longer
  stops the game with `Consecutive calls to LM_AllocBlock(W,H) failed (dynamic)` or returns to the console with
  `R_BuildLightMap called for non-lit surface`: the sky face is drawn with its texture.

## 1.22.0 (17 December 2026)

Changes are listed against the original Kingpin 1.21. The `version` cvar reads `1.22`; the network protocol is still 32, so
the original game, its servers and its demos keep working. The release comes in three packages: Windows x86, for the
original game's `gamex86.dll`, and Windows x64 and Linux x86-64, which need a 64-bit game library that is not part of the
release. See [Install](/players/install/).

### Security

Twenty-three security advisories are fixed in this release; each link has the details. The last two are published together with the release.

- [GHSA-whw7-wr7f-gr4g](https://github.com/kp-community/Kingpin/security/advisories/GHSA-whw7-wr7f-gr4g): Client: an empty sound name or a short cinematic file from a server ends the game.
- [GHSA-3xwx-vx22-rqqp](https://github.com/kp-community/Kingpin/security/advisories/GHSA-3xwx-vx22-rqqp): Client: program libraries downloaded from a server are later loaded as game code.
- [GHSA-8p82-w4f4-583p](https://github.com/kp-community/Kingpin/security/advisories/GHSA-8p82-w4f4-583p): Dedicated server: a client's `+activate` command.
- [GHSA-4g42-f9rf-x25c](https://github.com/kp-community/Kingpin/security/advisories/GHSA-4g42-f9rf-x25c): Servers and clients: connectionless packets, and client commands that read server memory.
- [GHSA-6mgq-9grq-m62q](https://github.com/kp-community/Kingpin/security/advisories/GHSA-6mgq-9grq-m62q): Demo, cinematic, `.frames` and patch files that a server can place.
- [GHSA-2292-x5cm-q86c](https://github.com/kp-community/Kingpin/security/advisories/GHSA-2292-x5cm-q86c): Downloaded game files: images, maps, sprites and paks.
- [GHSA-3cm9-w9m7-xq3x](https://github.com/kp-community/Kingpin/security/advisories/GHSA-3cm9-w9m7-xq3x): Client: an overlong game directory from a server ends the game.
- [GHSA-2r2g-939r-9v9r](https://github.com/kp-community/Kingpin/security/advisories/GHSA-2r2g-939r-9v9r): MDX models: the effect entry count.
- [GHSA-379q-6v8j-v36p](https://github.com/kp-community/Kingpin/security/advisories/GHSA-379q-6v8j-v36p): Config and command text: a quoted word of 128 characters.
- [GHSA-h5gv-rhp5-3w7v](https://github.com/kp-community/Kingpin/security/advisories/GHSA-h5gv-rhp5-3w7v): Server: cvars in client commands can reveal `rcon_password`.
- [GHSA-444m-73fc-vw3r](https://github.com/kp-community/Kingpin/security/advisories/GHSA-444m-73fc-vw3r): Client: unchecked values from the server and from files.
- [GHSA-5mr3-j447-533q](https://github.com/kp-community/Kingpin/security/advisories/GHSA-5mr3-j447-533q): The `setenv` command.
- [GHSA-7xv4-cm5r-92qv](https://github.com/kp-community/Kingpin/security/advisories/GHSA-7xv4-cm5r-92qv): Print and error messages.
- [GHSA-2hgx-3v29-x857](https://github.com/kp-community/Kingpin/security/advisories/GHSA-2hgx-3v29-x857): Client: values from a server or a demo.
- [GHSA-8c77-445c-66xh](https://github.com/kp-community/Kingpin/security/advisories/GHSA-8c77-445c-66xh): Damaged maps.
- [GHSA-3mpj-76qf-h534](https://github.com/kp-community/Kingpin/security/advisories/GHSA-3mpj-76qf-h534): Client: the player setup menu.
- [GHSA-x65v-jff7-65p2](https://github.com/kp-community/Kingpin/security/advisories/GHSA-x65v-jff7-65p2): Windows server: a reply to a closed port ends a listen server.
- [GHSA-46wv-qwc3-h9cj](https://github.com/kp-community/Kingpin/security/advisories/GHSA-46wv-qwc3-h9cj): Server: loading a saved game while a game is running.
- [GHSA-hp2h-8h7p-c443](https://github.com/kp-community/Kingpin/security/advisories/GHSA-hp2h-8h7p-c443): Damaged maps.
- [GHSA-69hr-cmx7-qmwp](https://github.com/kp-community/Kingpin/security/advisories/GHSA-69hr-cmx7-qmwp): Client: values from a server or a demo.
- [GHSA-v822-rmvf-6cvg](https://github.com/kp-community/Kingpin/security/advisories/GHSA-v822-rmvf-6cvg): A file of 2 GB or more.
- [GHSA-x46c-5mvp-wv47](https://github.com/kp-community/Kingpin/security/advisories/GHSA-x46c-5mvp-wv47): Client: a layout or status bar from a server.
- [GHSA-99gp-9p4v-jvpf](https://github.com/kp-community/Kingpin/security/advisories/GHSA-99gp-9p4v-jvpf): Client: text from a server changes protected settings and files.

### Added

**Models**

- glTF 2.0 models (`.glb`, `.gltf`), in place of an original `.mdx` or `.md2` model or on their own. See [Models](/modding/models/).
- PBR materials: normal maps and metallic-roughness, per material. See [PBR materials](/modding/models/#pbr).
- Quake III MD3 models, in place of an original model or on their own. See [MD3 models](/modding/models/#md3).
- Properties files (`.props`) set how a model, a texture or a world surface is drawn. See [Properties](/modding/props/).
- HD `.md2` and `.mdx` models are drawn at their finer precision; they still load in the original game. See [HD frames and smoothing](/modding/models/#hd-frames).
- `r_dewobble` (on by default) takes the wobble out of slowly moving model parts and the seams out of player models. Based on hypov8's de-wobble of the player models, with MH's sequence smoothing. See [Settings](/players/settings/#models).
- Models are lit as in the community patch: they no longer go black on their shadow side, the view weapon is lit by its own muzzle flash, and glowing items pulse. See [Settings](/players/settings/#lighting).

**View weapons and animation**

- An animation layer for view weapons: states, loops, cross-fades, and sounds at points of the animation (`.frames` files). See [Animation](/modding/animation/).
- Shell casings thrown from the view weapon (`.eject` files), with bounces and impact sounds by surface. See [Casings](/modding/casings/).
- The view weapon has its own field of view (`cl_gunfov`) and near clipping distance (`r_gunnear`), so it looks the same at any `fov` and is not cut open close to the eye. See [Settings](/players/settings/#models).
- `cl_gunalpha` sets the opacity of the weapon in your hands; 0 hides it (as in MonkeyHarris's community patch).

**Textures and effects**

- PNG and JPEG textures beside the originals, at their own size up to 4096 pixels a side, and the community patch's `hires/` folder. See [Textures](/modding/textures/).
- Skins and other images load in the background (`r_async`, on by default, as in MonkeyHarris's community patch), so a joining player or a new model no longer stalls the game. See [Loading images in the background](/modding/textures/#r-async).
- Texture clarity (`gl_tex_clarity`, off by default) sharpens the stock world textures. See [Clarity](/modding/textures/#clarity).
- A world lighting shader with per-pixel dynamic lights (`r_worldshader`, off by default).
- Bloom around bright lamps, water glints and bright metal (`r_bloom` with `r_post`, off by default). See [Settings](/players/settings/#bloom).
- Sprites, particles, beams and the muzzle flash can be changed in `sprites/effects.props`. See [Effects](/modding/effects/).

**Map overlays (draft format)**

- glTF overlays redraw a map's look while the BSP keeps collision and gameplay. The format is a draft and may still change. See [Map overlays](/modding/environment/).

**Audio**

- Music plays from Ogg Vorbis files, `music/TrackNN.ogg` or `music/NN.ogg`. See [Music](/modding/audio/#music).
- Ogg Vorbis sounds beside `.wav`, and WAV files in stereo, 24-bit, float and 48 kHz. See [Sound effects](/modding/audio/#sounds).
- Sound sets give one original sound variations, layers, pitch and volume ranges and distance fades. See [Sound sets](/modding/audio/#sound-sets).
- A player model can have its own sounds, in `sound/actors/player/<model>/` (`s_models`, on by default). See [Player sounds](/modding/audio/#player-sounds).
- A room reverb that follows the room you are in (`s_reverb 2`, the default, as in MonkeyHarris's community patch); `s_reverb 1` is the original's echo. See [Room reverb](/modding/audio/#reverb).
- Sounds load in the background (`s_async`, on by default, as in MonkeyHarris's community patch), so a sound no longer stalls the game the first time it plays. See [Loading sounds](/modding/audio/#s-async).

**Online**

- The Join Server menu lists the public servers of the master server (`cl_master`) and of `servers.txt`, those with the most players first (as in MonkeyHarris's community patch). See [The server list](/players/online/#server-list).
- A server search also asks the address book cvars `adr16` to `adr126` (as in MonkeyHarris's community patch).
- Downloads are much faster, PAK files come first, and an interrupted download carries on; `max_download_rate` sets a limit. See [Downloads](/players/online/#downloads).
- The game also downloads sounds, the sky, map textures, player models and skins, and the pictures and sounds every game uses, when you lack them (as in MonkeyHarris's community patch).
- `redownload` fetches a map or a PAK file again after a server refused your old copy. See [`redownload`](/players/online/#redownload).
- The frame rate no longer depends on the network rate (`cl_async`, `r_maxfps`), and the view moves every drawn frame, so motion is smooth on 120 to 165 Hz screens. See [Frame rate and network rate](/players/online/#async).
- Recoil, pain kicks and zoom ease from one server update to the next instead of stepping (as in MonkeyHarris's community patch).
- Smoother play on kpded2 servers that send more than 10 updates a second; `cl_updaterate` sets a lower rate. See [kpded2 servers](/players/online/#kpded2).
- `nocurse 1` asks kpded2 servers for no cursing sounds, in mods that have them.
- The network graph (`netgraph 1`) is as wide as the screen, has a translucent background (`graphalpha`) and no longer counts idle packets as lag (as in MonkeyHarris's community patch). See [Settings](/players/settings/#network-and-frame-rate).
- The game shows up to 256 entities at once (the original 128), and the default `rate` is 25000.

**Servers and game DLLs**

- Several of kpded2's extensions for game DLLs, such as hiding the viewed player from a chase camera, a reason for a refused connection, and extra files for download. See [Writing a game DLL](/modding/game-dll/#game-features).
- Layout strings can use the tokens `dt`, `yi`, `pica` and `pic` (as in MonkeyHarris's community patch). See [Layout strings](/modding/game-dll/#layout-tokens).
- A game DLL can choose the colour of each railgun shot (as in MonkeyHarris's community patch). See [The railgun's colour](/modding/game-dll/#rail-colour).

**Demos**

- A playing demo can be sped up, slowed down, stopped, stepped a frame at a time and wound back with the mouse wheel (as in MonkeyHarris's community patch). See [Watching demos](/players/demos/).
- In a stopped demo, holding the left mouse button turns the view by hand, and the player under the crosshair is named (as in MonkeyHarris's community patch).
- A demo stays on its last frame when it ends, where it can be wound back (`cl_demowait`, on by default, as in MonkeyHarris's community patch).
- `demomap` plays a `.dm2` from any folder on a local drive, given by its full path (as in MonkeyHarris's community patch).
- Demos can be played at another field of view (`cl_demofov`).

**Console and interface**

- The menus are organised like the community patch's, with entries for the new settings.
- The HUD, the menus and the console scale with the screen (`hudsize`, `menusize`, `con_scale`), as in the community patch. See [Settings](/players/settings/#display-and-interface).
- Fullscreen runs at the desktop resolution without a display mode change (`vid_nativefs 1`, the default, as in the community patch).
- The console opens anywhere, also in the menus and in single player, without `developer 1`; `con_start 1` starts the game in it.
- Console lines have colours (as in MonkeyHarris's community patch): chat, errors, warnings and a kpded2 mod's coloured text. See [Console line colours](/players/settings/#console-colours).
- The console and chat lines have a cursor, type the characters of your keyboard layout and repeat a held key (as in MonkeyHarris's community patch). See [Typing in the console and in chat](/players/settings/#typing-in-the-console-and-in-chat).
- The mouse wheel scrolls the console, and `con_history 1` keeps the lines typed there between sessions (as in MonkeyHarris's community patch).
- Mouse buttons 4 and 5 and the horizontal wheel can be bound.
- More crosshairs: every picture `pics/ch1`, `ch2` and so on, up to 30 (as in MonkeyHarris's community patch). See [Crosshair pictures](/modding/textures/#crosshairs).
- Crosshair colours, health blends and opacity (`crosshaircolor`, `crosshairalpha`), as in MonkeyHarris's community patch.
- `kingpin.exe` and the game window have an icon, with artwork by lordrius.

**Problem reports**

- The game writes a log of every run to `last-run.log`, beside `kingpin.exe`, with private details taken out. Send it with a problem report. See [The game's log](/players/problem-reports/#last-run-log).
- A crash or a fatal error writes a report folder, and `r_bugreport` makes one on demand; nothing is sent anywhere. See [Problem reports](/players/problem-reports/).
- `gl_debug 1` writes the graphics driver's own error and warning messages to the log.

**Platforms**

- x86-64 Linux, with dedicated servers. See [Linux](/players/linux/).

**Tools**

- `kpvalidate` checks mod files without starting the game. See [The validator](/modding/validate/).
- Model converters and other modding tools in [kp-tools](https://github.com/kp-community/kp-tools). See [Tools](/modding/tools/).

### Changed

**Defaults and settings**

- Defaults follow the community patch: frame rate limit 120 (`r_maxfps`), vertical sync off, 16x anisotropic filtering, images at their own size, JPEG screenshots at 95% and crosshair names below the crosshair. See [Settings](/players/settings/).
- `exec retail.cfg` restores the original 1.21 settings and look. See [The original look](/players/original-look/).
- The console, the notes and the HUD's text are drawn with the scoreboard font (as in MonkeyHarris's community patch); the 1999 font cannot be restored.
- Some settings are no longer saved to `config.cfg` (as in MonkeyHarris's community patch), among them `gl_mode`, `gl_modulate`, `gl_texturemode`, `rate` and `s_khz`; set one in `autoexec.cfg` to keep it. See [Settings](/players/settings/).
- `cvarlist` and the saved `config.cfg` list the cvars alphabetically (as in MonkeyHarris's community patch).
- The `version` cvar and the server list's game version read 1.22, and the version servers see (`ver`) is 122.
- The Windows packages come with `SDL3.dll`, which must sit beside `kingpin.exe`: the window, the keyboard, the mouse and the sound come from SDL3, as on Linux. See [Install](/players/install/).
- The game needs a graphics driver with OpenGL 2.1, and says so at start-up when there is none. See [Requirements](/players/requirements/).
- `timescale` is exact at any frame rate.

**Picture and lighting**

- Model shadows are see-through, fade with height and lean away from the strongest light (`gl_shadowstyle 1`, the new default, as in MonkeyHarris's community patch). See [Settings](/players/settings/#lighting).
- Large maps are no longer cut off in the distance, and far walls no longer show sky in their place (as in MonkeyHarris's community patch).
- Larger maps and models load (as in MonkeyHarris's community patch), such as the community patch's hi-res player bodies, and there is no limit on the number of models loaded at once.
- Glass and other translucent surfaces are lit by dynamic lights and burn marks (as in MonkeyHarris's community patch). See [World surface keys](/modding/textures/#world).
- Wire fences and grates are lit by the map's light, and the wire of the opposite edge no longer shows along their border (as in MonkeyHarris's community patch).
- Text and pictures are drawn with smooth edges (as in MonkeyHarris's community patch); `r_picblend 0` gives pictures their hard edges back.
- Menu and HUD pictures and the sky follow `vid_gamma` at any size (as in MonkeyHarris's community patch). See [Colour handling](/modding/textures/#colour).
- `intensity` is kept between 1 and 2, and `vid_gamma` is at least 0.5 (as in MonkeyHarris's community patch).
- The 3D view fills exactly the share of the screen that `viewsize` asks for, so there is no border at some resolutions (as in MonkeyHarris's community patch).
- `showfps` reads "FPS: n | m": the frames of the last second and the longest frame in milliseconds (as in MonkeyHarris's community patch).

**Weapons and effects**

- The railgun's shot is a beam that fades out, with a flare where it hits (as in MonkeyHarris's community patch).
- The player's flamethrower flame starts at the eye line, is stopped only by solid surfaces, windows and liquids, and bounces a little off walls (as in MonkeyHarris's community patch).
- Water, slime and lava put a flamethrower flame out (as in MonkeyHarris's community patch), the flames of a map's flame shooters too.
- The muzzle flash light sits nearer the gun and stops at a wall in front of the player, and a wall no longer hides the view weapon's muzzle flash (as in MonkeyHarris's community patch).
- Beams that are not opaque, such as lasers, add to what is behind them and are hidden by glass and water in front of them (as in MonkeyHarris's community patch). See [Effects](/modding/effects/#blend-under-blend-auto).
- Rocket trails are thin under water, in lava and in slime, and the login, logout and respawn flashes are taller (as in MonkeyHarris's community patch).

**HUD, chat and menus**

- The HUD's team scores, weapon icon, cash number and money bag, and the scoreboard's leader model, are placed and sized as in MonkeyHarris's community patch; `hudsize -1` keeps the 1999 HUD.
- Chat lines wrap by the shape of the screen and have the community patch's colours (as in MonkeyHarris's community patch); `hudsize -1` keeps the 1999 chat.
- Chat lines are no longer cleared when a map finishes loading or when the console opens (as in MonkeyHarris's community patch).
- A chat line is at most 130 characters (as in MonkeyHarris's community patch).
- `con_notifylines` and `cl_chatlines` are limited to 4 to 32 (as in MonkeyHarris's community patch).
- Centre prints are no longer echoed to the console (as in MonkeyHarris's community patch).
- In the keys menu, binding a command to a new key removes its old keys (as in MonkeyHarris's community patch).
- Closing a menu in a way other than Esc keeps what was entered, as Esc does (as in MonkeyHarris's community patch).
- Only Esc opens the menu during the demo loop at the start, and Esc opens it while the scoreboard is shown (as in MonkeyHarris's community patch).
- The options menu names the crosshairs by number.
- After a game change, the settings menus say that changes made now are not saved (as in MonkeyHarris's community patch).

**Console**

- The console's text is smaller and its lines are 126 characters wide by default, as in the community patch (`con_scale`, `con_maxwidth`). See [Settings](/players/settings/#display-and-interface).
- PgUp and PgDn scroll three lines, Home scrolls to the oldest line that has text, and a line entered twice appears once in the history (as in MonkeyHarris's community patch).
- `condump` writes plain ASCII (as in MonkeyHarris's community patch).
- The download progress is a line of text instead of a bar.

**Keys and window**

- Holding a key repeats it in the menus, the console and the chat prompt (as in MonkeyHarris's community patch).
- The arrow keys send their commands to the game only with `cl_sendarrows 1` or in a local game (as in MonkeyHarris's community patch).
- A key without a binding says so on the first press only (as in MonkeyHarris's community patch).
- The window's close button and Alt+F4 quit the game, and a window has a minimize button (as in MonkeyHarris's community patch).

**Sound**

- A sound a little to one side of you is no longer made louder in that ear (as in MonkeyHarris's community patch).
- In third person, sound panning and the name under the crosshair follow the camera (as in MonkeyHarris's community patch).
- The pitch variation the game asks for plays on 8-bit sounds too (as in MonkeyHarris's community patch).
- `vid_restart` no longer stops the playing sounds, and with `s_focus 1` the sound is muted, not stopped, while the window is not active (as in MonkeyHarris's community patch).

**Demos and cinematics**

- Cinematics, demos and pictures run without the game library, so they start faster (as in MonkeyHarris's community patch).
- `.dm2`, `.cin`, `.pcx` and `.tga` are recognised in any case, so `DEMO1.DM2` plays (as in MonkeyHarris's community patch).
- A playing demo runs only its `play` commands; any other command in a demo file is dropped (as in MonkeyHarris's community patch).
- While a demo plays, the game ignores connection requests, queries and `rcon` from the network (as in MonkeyHarris's community patch).

**Online**

- Joining a server is faster, most of all on a slow or lossy connection; the original game's client joins a Community Kingpin server faster too.
- Text a server sends to your console can no longer remove your key bindings, start a local game or demo, choose the renderer library or name a file the game writes; the console says what was refused. See [Commands a server sends](/modding/getting-started/#commands-a-server-sends).
- A key a server binds lasts only while you are on that server: your own binding comes back when you leave, and `config.cfg` keeps yours.
- The game downloads only the types of file it uses, each into its own folders, and a downloaded `.pak` provides only those types. See [What players download](/modding/online/#what-the-client-downloads).
- Downloads go to `main` by folder: `players/` and `models/actors/` always, and with `download_main 1` (the default) also `maps/`, `textures/`, `env/` and `sound/` (as in MonkeyHarris's community patch).
- A server whose game directory cannot be a folder name is refused with a message instead of ending the game.
- A model, sound, picture, sky or skin name from a server that leads out of the game folders is ignored, with `WARNING: configstring N ignored`.
- A picture name a server sends is used only when it starts with `/` (as in MonkeyHarris's community patch).

**Servers**

- A dedicated server uses less CPU, and answers a packet or a console line as soon as it arrives.
- A joining client that asks for it gets its join data compressed; `sv_compress 0` turns that off. See [Hosting a server](/server-hosts/hosting/#settings).
- On a crowded scene, an update too big for one packet is sent with fewer entities instead of not at all (as in MonkeyHarris's community patch). See [Crowded scenes](/server-hosts/hosting/#frame-overflow).
- A server no longer replaces `$name` in a client's commands with the value of its own cvars.
- `rcon` refuses a command that is too long, with `Rcon command too long.`
- A configstring the game library sets that is too long for its slot is cut, and a model, sound or picture name of 64 characters or more gets no index; the console says so.

**Files and commands**

- Changing the game while it runs (`game mymod`, or joining a server that runs a mod) no longer restarts the window and the sound, and the mod's pictures, textures and sounds show at once (as in MonkeyHarris's community patch). See [Changing the game while it runs](/modding/getting-started/#changing-the-game-while-it-runs).
- A command on the command line ends only at a `+` that starts a word, so `+connect my-server.example` and `+m_pitch -0.022` arrive whole (as in MonkeyHarris's community patch). See [Command line and scripts](/modding/getting-started/#command-line-and-scripts).
- `exec` runs the last line of a `.cfg` file that does not end with a line break (as in MonkeyHarris's community patch).
- `exec`, `record`, `serverrecord`, `condump`, `dir`, `play` and `s_setplay` refuse a name with `..`, a `:` or a leading slash.
- A console or config line of 1024 characters or more is discarded, with `Line exceeded 1024 chars, discarded.`
- Setting `game` to a name that cannot be a folder keeps the current game directory, with `Not a usable game directory: ...`
- A damaged map, picture, model, sprite, cinematic, demo or `.pak` is refused with a message instead of crashing or stopping the game. See [Console messages](/modding/troubleshooting/#damaged-files).
- An empty sound name, or one of 64 characters or more, is ignored with a warning instead of ending the game.
- A map may have more than 256 area portals.
- Other programs can read the game's `.pak` files while the game runs (as in MonkeyHarris's community patch).

### Removed

- Audio-CD playback and the `cd` command: music plays from the Ogg files in `music/` only. See [Music](/modding/audio/#music).
- IPX networking and the `noipx` cvar.
- The special cases for 1990s graphics cards and drivers (3dfx's MiniGL, PowerVR, 8-bit paletted textures and others). Their cvars stay, so that old configs load. See [Kept for old configs](/players/settings/#kept-for-old-configs).
- The video menu's "driver" row and the Multiplayer menu's "play on heat.net".
- `gl_log` and its `gl.log` file; `gl_debug` replaces it for driver messages.
- `s_wavonly` and `s_primary`: SDL3 chooses the sound system. See [No sound](/players/troubleshooting/#no-sound).
- The developer commands `patch_snapshot`, `patch_create` and `soundlistout`, and the cvar `patch_snapshotfile`.

### Fixed

**Crashes and errors**

- A crash with the original game's `spawn` command, such as `spawn cast_punk`.
- A crash on some maps, such as `bom_dust_cz_b7`, while a model was drawn on the HUD or in a menu.
- A crash at start-up when `kpintro.exe` is present and the game folder cannot be written to.
- A crash, or `autoexec.cfg` not being run, when the game is installed in a folder with a long path.
- With `s_loadas8bit 1`, a crash or a burst of noise from your own sounds, and a stutter where an 8-bit sound loops.
- A `vid_restart` while a demo plays no longer stops the game with an error.
- A player with a coloured shell who carries the money bag no longer fills the console with `no such frame` messages.
- A public server no longer crashes when the master server cannot be reached.
- A server no longer ends when a game DLL sets a status bar of more than 1357 characters: the string is refused with a console line. See [Layout strings](/modding/game-dll/#layout-tokens).
- A server no longer ends when a game DLL makes an entity solid with a model that is not a brush model of the map.

**Timing**

- Above 1000 frames a second the game no longer runs too fast, and light flares no longer pile up.
- Rotating items and lights no longer stop turning after many hours on one map.
- A demo recorded at more than 10 updates a second plays at the speed it was recorded at (as in MonkeyHarris's community patch).

**Picture**

- Alt+Tab works in fullscreen.
- After a respawn or a teleport the view no longer faces the ceiling or the floor.
- Translucent models and sprites are drawn in the right order with each other, with windows and with water (as in MonkeyHarris's community patch).
- The translucent faces of moving brush models, such as a glass door, are drawn where the model is (as in MonkeyHarris's community patch).
- Dynamic lights land on doors, lifts and trains that have moved, and no longer shine through a thin wall (as in MonkeyHarris's community patch).
- Dynamic lights on a model under directional lighting reach farther, and each shades the model from its own direction (as in MonkeyHarris's community patch).
- Burn marks no longer darken a wall to black, miss some surfaces or change the light on models (as in MonkeyHarris's community patch).
- Dark fringes at the edge of cut-out textures are gone, at every texture size. See [Textures](/modding/textures/).
- Changing `gl_texturemode` no longer makes textures with transparency draw without their texture until the next map.
- A map without fog no longer gets a random fog and background colour.
- A map that uses all 128 light flare slots draws its flares.
- A character whose damage skin is missing gets its plain skin (as in MonkeyHarris's community patch).
- A skin that is not installed no longer makes the next texture or skin that loads half as bright.
- A grenade that lands in solid is no longer drawn inside the floor (as in MonkeyHarris's community patch).
- When a map uses more skins of one model than fit in its skin list, the extra ones get the model's first skin, with a warning. See [Console messages](/modding/troubleshooting/#models).
- A flamethrower flame burns out instead of freezing or vanishing when its player stops firing or dies, and with `r_sfx_pause 1`; a stale flame is no longer drawn when its player comes back into view (as in MonkeyHarris's community patch).

**Sound**

- The original's room echo is on the sounds of your own player in multiplayer and demos (as in MonkeyHarris's community patch).
- Sounds from doors, lifts and other moving brush models come from the nearest point of the model and move with it (as in MonkeyHarris's community patch).
- Coloured chat from a kpded2 mod plays the chat sound.

**Demos**

- Demo playback follows the recorded view, flame and vehicle movement instead of predicting them (as in MonkeyHarris's community patch).
- A recorded demo starts every entity from the right state, also one that had no model yet (as in MonkeyHarris's community patch).

**Online**

- A download no longer waits for ever when its last piece is lost on the way.
- Joining the next map after a map change, and connecting to a kpded2 server, no longer wait up to a second between steps.
- The view is no longer corrected for a prediction miss that was none, and other players keep moving smoothly when server updates are dropped (as in MonkeyHarris's community patch).
- A HUD picture a server names that you lack is downloaded.
- On a listen server, another player's `+activate` no longer presses the host's activate button.

**Servers**

- On Windows, a dedicated server shuts down properly on Ctrl+C, when its console window is closed and when Windows shuts down: players are told the server has gone.
- A busy server no longer drops the connection request of an address that keeps asking, such as one of several players behind one router.
- `allow_download_maps 0` refuses map downloads; it had no effect.
- An `rcon quit`, or an `rcon` command that ends in an error, sends its output.

**Menus and console**

- The Start Server menu offers every map of `maps.lst` and `teammaps.lst`, also from a list saved with Unix line endings or written in capital letters.
- The deathmatch flags menu shows each flag's own setting when it opens.
- The first start without a `config.cfg` no longer prints error lines in the console.
- Ending the game from outside (Task Manager's End task, a Windows log-off) quits it normally.
- The `no such frame` messages name the model, `skins` lists the players' skins instead of reloading them, and `cl_showmiss 1` prints the x, y and z misses separately (as in MonkeyHarris's community patch).
