---
title: "Changelog"
---

What changed for players, modders and server hosts, newest first. A line links to the page with the details where there is one.

## 1.23.1 (31 December 2026)

A bug-fix release. The `version` cvar still reads `1.23` and the renderer is version 1.4.1. The network protocol is
still 32, so the original game, its servers and its demos keep working.

### Added

- Movement lines in the log: on a level whose server runs a movement module, the server and the clients that move with it
  write when a player is stuck in something solid, held by a failed call or blocked (`move.stuck`, `move.free`), and
  each failed call (`move.fail`); the server writes one `move.level` line at the start of every level. With
  `log_level "info,move=debug"` they also write the path before such a moment (`move.trail`), big losses of speed
  (`move.crash`), jumps in position (`move.set`), a sample of each player every second (`move.sample`), and the client's
  prediction misses (`pred.miss`, `pred.settled`, `pred.reset`). They are in a new log area, `move`, which the console
  does not show (`con_loglevel` is now `info,perf=warn,move=warn` by default). See
  [Movement lines](/players/problem-reports/#movement-lines).
- `mark`: a console command that puts a line in your log and, in a game, in the server's log, and passes it to the game
  library, to mark the moment something went wrong (`mark stuck on the box`). See [Marks](/players/problem-reports/#marks).
- `log_max_mb` (default 1, up to 1024): the size after which the log file keeps only warnings and errors. `run_id`
  (command line only): a name for the session, written at the top of the log. The `log.start` line also has the
  computer's clock (`wall_ms`) and the size limit, `log.full` the limit, and `log.end` the lines the limit kept out
  (`dropped`). See [Settings](/players/settings/#logs) and [Logs of a test session](/players/problem-reports/#test-session).
- With `log_level` at `debug` for the `perf` area, a frame of `perf_hitch_ms` (50) milliseconds or more writes a
  `frame.hitch` line with the parts of the frame.
- For game libraries: the read-only cvar `sv_lev`, the level's number on the server (one more at every map load), and
  `mark` as a client command in one fixed form, so a game's own test log can be joined to the engine's. See
  [Writing a game DLL](/modding/game-dll/#test-logs).

### Changed

- With `hudsize -1` (classic), the scoreboard, the other layouts a game shows and the inventory grow with the screen above
  600 pixels of height, as at the default HUD size (5), instead of keeping their 640x480 size on a large screen. The status
  bar keeps the 1999 game's look. See [Settings](/players/settings/).
- A server keeps each message a mod sends a player unreliably (a print, a sound, an effect, a layout) apart: when there is
  no room for all of them beside the player's update, only the ones with no room are left out, and the others go in the
  order sent. Before, they were all dropped together, and an update that a reliable message left too little room for was
  lost with them without a word. The console's `WARNING: datagram overflowed` line is gone; the server's `client.closed`
  log event counts the messages left out (`units_left_out`). See
  [Crowded scenes](/server-hosts/hosting/#frame-overflow).
- KPNP uses libkpnp 0.4.3. Snapshots from a busy server are a little smaller: an animation's next frame costs one byte,
  and the fields are sent in the order busy servers change them. A client on a long round trip no longer sends an
  acknowledgement of its own for nearly every snapshot. An entity that comes back into your view on a slow connection is
  drawn as it is now, not as it was when you last saw it, and one that was removed no longer shows again for a moment.
- Over KPNP, a server sends the angles of entities in 16 bits instead of the original protocol's 8, so another player's
  vehicle that turns or leans at speed is drawn smoothly instead of in steps of 1.4 degrees. A client needs no change, and
  a KPNP demo recorded before plays as it did. The original network protocol is unchanged.
- The three movement extensions for game libraries (`KP_DRAFT_MOVE_STATE_1`, `KP_DRAFT_MOVE_VALUES_1` and
  `KP_DRAFT_MOVE_WIDE_1`) work as in 1.23.0. Community Kingpin 1.24 replaces them with `KP_DRAFT_MOVE_1`, a single
  extension for movement that later releases add to. Wait for it before you start new work with them. 1.24 no longer
  offers the three old names. A game library built for 1.23 asks for them and gets NULL. It still loads and runs, but it
  has no movement values, no state record and no wide levels. Rebuild it with `KP_DRAFT_MOVE_1` to get them back. See
  [Writing a game DLL](/modding/game-dll/).
- A dedicated server's wait for its next frame no longer counts as a hitch in `perf.window`'s `hitches`.
- The `move.module` log event is in the log's `move` area (it was in `server` and `client`), so the default
  `con_loglevel` no longer shows it on the console; the console's own line about the module stays.

### Fixed

- Text a server sends can no longer run the diagnostics that end the game or write report folders, screenshots, frame
  captures and traces (`r_crashtest`, `r_bugreport`, `r_shot`, `r_framecap`, `r_sample`, `r_frametrace`, `r_lagdump`,
  `cl_lagtrace`, `cl_lagdump`, `gl_selftest`), nor turn on the frame statistics file (`log_stats`, which writes
  `stats.log`), nor change the log's settings (`log_private`, `log_level`, `log_flush`, `log_keep`). The console says
  `NAME can only be used locally: COMMAND`. Your console, config files and the command line use them as before. See
  [Commands a server sends](/modding/getting-started/#commands-a-server-sends).
- Text a server sends runs aliases at most 15 times in one pass of the command buffer: the 16th run and every later one
  is refused with `ALIAS_LOOP_COUNT`. Before, an alias that called itself ran 1,023 times. Your own text keeps its limit
  (the 1,024th run is refused). See [Commands a server sends](/modding/getting-started/#commands-a-server-sends).
- A public dedicated server whose `hostname`, map name or game name is longer than 189 characters (which only a game
  library can set) cuts it to 189 characters in its answers to GameSpy queries, instead of writing past the end of the
  space the answer is built in.
- A protocol 32 server or demo that sends a frame of more than 2,048 entity states is disconnected with the error
  `CL_FrameState: more than 2048 entity states in a frame`. Before, the client wrote past the end of its list of
  looping sounds and could crash. The original game's servers never send such a frame.
- A game library that allows more than 2,048 entities (`maxentities` above 2048) is refused when it loads, with an error
  that names both numbers (see [Troubleshooting](/modding/troubleshooting/#start-up)). Before, a level that started with
  more than 2,048 entities in use overwrote other data in the server's memory. Text a server sends can no longer set
  `maxentities`. See [Commands a server sends](/modding/getting-started/#commands-a-server-sends).
- The original's room echo (`s_reverb 1`) counts an `s_reverb_count` above 16 as 16, an `s_reverb_delay` above 22,050
  (one second) as 22,050, and a negative value of either as 0. Before, a negative value, which text a server sends can
  set, froze the game for good when the echo played, and a very large count slowed it down.
- A server's scoreboard, status bar or other layout that gives a number out of range in one of its `leader`, `client`,
  `ctf`, `anum` or `stat_string` entries no longer disconnects you: that entry is left out and the rest is drawn.
- With the status bar turned off (`scr_hud 0`) on a screen more than 600 pixels high, an error that ends a game while a
  scoreboard or other layout is being drawn no longer leaves the console and the menus laid out for a smaller screen.
- Chat stays on screen when the game centre-prints a message (a countdown, the message of the day, a pause or vote
  notice). Before, every centre print removed the chat lines at once.
- Keys pressed during a hitch no longer drive the vehicle or get lost from the chat. When the game catches up on several
  key presses at once, the chat key now opens the chat line before the keys after it are read, so what you typed goes into
  the line instead of moving you (with W and S bound to forward and back), and Enter says it instead of an empty line.
- On Windows, a copy of the game running in the background no longer slows the keyboard of the game you are playing (or
  of other programs) while it loads or is busy: the game watches the keyboard for the Windows key and Alt+Tab only while
  it is the active window.
- Lag compensation (`sv_antilag`) covers the players who joined over KPNP too. Before, their shots were checked against
  where the other players were when the shot reached the server, so a player far from it had to aim ahead of his target.
  See [Lag compensation](/server-hosts/hosting/#antilag).
- A player, or a vehicle of a movement module, sliding along a wall or floor with a slight drift into it no longer ends a
  move just inside it, where the next move could not start and the player stuck. Particles and other point traces keep
  Kingpin 1.21's behaviour, so sparks and explosions look as before.
- A player falling faster than 4,096 units a second is no longer thrown upwards.
- `s_volume` above 1 no longer turns loud sounds into clicks. Above 1 it is a boost, and a value above 4 counts as 4. See
  [Audio](/modding/audio/).
- A demo recording that cannot be written (the disk is full, or the folder is not writable) ends with the console line
  `The recording ended: FILE could not be written`, and the file holds what was written before. A KPNP recording whose
  file cannot be closed says `KPNP: the recording ended: the file could not be written`. See
  [Watching demos](/players/demos/#kpnp-demos).
- Pausing a single-player game no longer makes casings jump or vanish when it resumes. See [Casings](/modding/casings/).
- The tommy gun's muzzle flash varies from flash to flash among its three images. Before, once a flash picked one of the
  other two, every later flash of every gun using that model showed it until the model was loaded again.
- A model whose skin's alpha the game asks to be drawn as transparency (such as the Crash mod's `misc_model` with
  spawnflag 16: stacks of pallets, tree tops) no longer shows its far faces over its near ones: where the skin is at least
  half opaque, the model looks solid, and only its see-through parts show what is behind them. See
  [Alpha rules](/modding/lookup/#alpha-rules).
- An animated fence whose texture is transparent at its edges animates, on doors and other brush models and in the
  world, as with the community patch. Since 1.22.0 it was drawn with the first picture of its animation (the teleporter
  glow of the Crash maps `bom_sneak_b7` and `bom_sneak_b11`, for example). Translucent surfaces still keep their first
  picture, as in the original game. See [Notes](/modding/textures/#world).
- A door, lift or other brush model with a warped (water) face draws all its other faces with their texture, and a
  translucent one keeps them translucent. The faces that came after the warped face in the model were drawn with their
  lightmap alone, a grey light gradient, or opaque on a translucent model, as in Quake II.
- `r_fullbright 1` and `gl_saturatelighting 1` now work with multitexturing on, which is the default: the world, doors
  and other brush models are drawn fully bright, or with their light added to the textures. Before, they had an effect
  only with `gl_ext_multitexture 0`, as in Quake II. Like `gl_saturatelighting`, `r_fullbright` now switches the world
  to the older drawing path, so a map overlay is not drawn while it is set. Both are cheats in a multiplayer game. See
  [Settings](/players/settings/#lighting).
- A map overlay piece with a lightmap file of its own keeps its light, with the dynamic lights added, when more than
  four dynamic lights reach it. It was drawn black but for a few small patches. See
  [Environment](/modding/environment/).
- Lighting at a very large `gl_modulate`, past the renderer's range, draws fully bright on every platform. Before, it drew
  black on Windows. See [Settings](/players/settings/#lighting).

## 1.23.0 (26 December 2026)

The `version` cvar reads `1.23` and the renderer is version 1.4.0. The network protocol is still 32, so the original game,
its servers and its demos keep working.

### Added

- Maps in the QBSP layout: the same file as the original layout with seven records widened to 32 bits, so a map is no longer
  held to 16-bit counts. There is no limit of the engine's own on the records of a lump, on areas, clusters, edges per face or
  the depth of the node tree: they come from the map. On a map of more than 2,040 areas, the local client treats the areas
  past the first 2,040 as connected through doors. BSPX directories are read and logged; the light grid and the fine lightmaps
  are read from them (see below), and every other BSPX lump is ignored. See
  [Maps (QBSP)](/modding/maps/).
- Maps that can't be played over the network: a map the original game cannot load (a QBSP map, more than 256 areas, or a
  map beyond the original counts) refuses clients that connect with Kingpin's original network protocol and drops those already in when the server
  changes to it. The local client is always admitted. Maps that can't be played over the network are played on the machine
  that runs them and, in builds made with KPNP, by Community Kingpin clients that join over KPNP (see below). See [Hosting a server](/server-hosts/hosting/#network-play) and
  [Playing online](/players/online/#network-play).
- KPNP (KP-RFC 0003), the new network protocol being tested, in builds made with it: `cl_kpnp 1`, the default, offers it when
  connecting and `sv_kpnp 1` lets a server take it, beside clients of the original protocol. See
  [Settings](/players/settings/#network-and-frame-rate) and [Hosting a server](/server-hosts/hosting/#settings).
- With KPNP on both sides (`sv_kpnp 1`, `cl_kpnp 1`, builds made with KPNP), Community Kingpin can join a map that can't
  be played over the original network protocol, and follows the server from map to map without connecting again (`map` and
  a change of game folder make it connect again). The refusal of a client that connects with the original protocol, on a
  server with KPNP on, ends with ` (kpnp=1)`, and the server's console says that only KPNP clients (and on a listen server
  the local client) can join. On a server that runs faster than 10 frames a second (`sv_fps`), a KPNP client is sent an
  update in every frame, whatever its `rate`. A map the client lacks is fetched from the server when the server sends it (see
  [Playing online](/players/online/#kpnp-downloads)); when it does not (`allow_download_maps 0`, a map kept in a PAK file, a
  map whose name cannot be listed) the game leaves the server and says why, for example `the map maps/NAME.bsp is not installed`. The scoreboard shows a KPNP client's measured ping, no longer 0. A client whose
  packets are too small for a level is disconnected at its first update with `the snapshot needs more than the client's
  limits: record bytes N, part bytes M`. There is no check of the client's map format in this release. See
  [Playing online](/players/online/#network-play) and [Hosting a server](/server-hosts/hosting/#network-play).
- Over KPNP the game asks the server for 40000 bytes a second while `rate` is at its default, 25000, which it still asks of
  servers of the original network protocol; any other `rate` is asked for as it is (from 2500), and a change during a game
  reaches a KPNP server at once. After fetching a level's files it asks for that rate again. See
  [Frame rate and network rate](/players/online/#async).
- Files over KPNP, in builds made with it: a server that takes KPNP lists the files of each level (the map, models, skins,
  sounds, images, sky, textures and its download list) and a Community Kingpin client fetches the ones it lacks in the same
  connection, so a map the client does not have no longer stops the game when the server sends it. As over the original
  protocol, files go into the game folder being played and stay there, are fetched only when you have no file of that name
  and never replace one, and carry on after an interruption. A file of your own with the same name and other content (a
  texture, a sound) is kept and used; a map of your own that differs from the server's makes the game leave with a line
  that says to type `redownload`, which keeps yours as a backup and fetches the server's (from a server that does not send
  the map, the game leaves with `needed file not held: maps/NAME.bsp` and no such line). A server lists its loose files only (a mod kept in PAK files offers nothing but its
  map); PAK files, player models and skins are not downloaded over KPNP, nor are demos. A name with a space, or of 64 bytes
  or more, is left out of the list. The files fetched from the servers at one IP address add up to at most 1 GiB while the
  game runs; a file fetched again counts against the total again. A file of no bytes is not listed, and the client does not fetch `.pak` entries. See [Playing online](/players/online/#kpnp-downloads),
  [Hosting a server](/server-hosts/hosting/#kpnp-downloads) and [Mods and online play](/modding/online/#kpnp-downloads).
- New-format models (a glTF `.glb`, an `.md3`) can be downloaded when a player does not have the model: over KPNP and over
  Kingpin's original network protocol, a `.glb`, `.md3`, `.frames` or `.eject` file is offered and downloaded only for a model
  with no `.mdx` or `.md2` original anywhere, such as a glTF-only model, and `r_gltf` (for a `.glb`) or `r_md3` (for an `.md3`) still
  decide whether it is drawn. A server never sends a replacement for a model the player has: if it has both `X.mdx` and `X.glb`,
  players get the `.mdx` only, and a player's own replacements are the player's own. `.props` is never sent. A multi-file `.gltf` is
  packed into one `.glb` with the new [`gltf2glb.py`](/modding/tools/#gltf2glb) entry. See
  [Shipping models for online play](/modding/online/#shipping-models).
- Demos of a KPNP game, in builds made with KPNP: `record NAME` in a game played over KPNP writes `demos/NAME.kpnp`, `stop` ends it,
  and `demomap NAME.kpnp` (or `map NAME.kpnp`, or a full path) plays it on your own game with the picture, the sounds and the
  level the game had, with the mouse wheel's speed, stop and step. At its end `nextserver` runs, as for a `.dm2`. A demo holds
  what the server showed you, not the files that were fetched nor your own keys, and plays with the files you have installed or
  fetched from that server's game. A game over the original network protocol records a `.dm2` as before; the original Kingpin
  1.21 cannot play a `.kpnp` demo. See [Watching demos](/players/demos/#kpnp-demos). The `kpnp.closed` lines gain `stepbacks`,
  `gaps` and `cut_entities`, the client logs a `kpnp.rate` line each time it asks for another rate, the server logs a
  `kpnp.server` line, and a demo leaves a `demo.record` or `demo.play` line (see
  [Connection lines](/players/problem-reports/#connection-lines)). What testers of KPNP send is on
  [Play-testing KPNP](/players/problem-reports/#kpnp-play-test).
- [Connection lines](/players/problem-reports/#connection-lines) in the log: the counts of a connection that ended on
  both sides (`client.disconnect`, the server's `client.closed`, KPNP's `kpnp.open`, `kpnp.level` and `kpnp.closed`), the files
  of a KPNP level (the client's `kpnp.files`, the server's `kpnp.manifest`),
  and in `perf.window` the server's time sending to each protocol's clients and the time of its KPNP tick
  (`kpnp_tick_sum_ms`, a total over the window). The client's `kpnp.closed` adds `snaps_gone`, `rows_read` and `read_us`, the server's `signon_ignored`,
  and `log_level "info,net=debug"` logs a `kpnp.decl` line for each declared class.
- Light grids: on a map compiled with a light grid (kp-compilers' `kpc-light -lightgrid`), models are lit by the light
  the compiler baked where they stand, blended between the grid's points, instead of by the floor under them. Props
  models take the grid too, so light paint on the floor no longer changes them on such a map. Maps without a grid are
  lit as before. See [Light grids](/modding/map-lighting/#light-grids).
- Fine lightmaps: on a map compiled with fine lightmaps (kp-compilers' `kpc-light -world_units_per_luxel N`, or the key
  `_world_units_per_luxel`), each face is drawn with its more detailed lightmap, dynamic lights and light paint
  included, and a model on the floor takes its light from it. A face whose fine lightmap does not fit, and every face
  of a map with a map overlay, keeps its ordinary lightmap. The new setting `r_finelightmaps 0` draws the ordinary
  lightmaps from the next map, which can also load a map whose fine lightmap pages need more memory than there is. See
  [Fine lightmaps](/modding/map-lighting/#fine-lightmaps).
- Movement modules: a mod can bring its player movement as one WebAssembly file. A server runs it in place of the engine's
  movement (`sv_movement`, latched; empty is the engine's own movement), and a client that joined over KPNP downloads it,
  keeps it in `kpmove/` in the game folder and predicts with it, so a movement mod no longer makes its players rubber-band.
  `cl_movecode` (default 1) is the player's switch: 0 fetches no module. A server that runs a module lets in only clients
  that run it: it refuses the original game, clients of the original protocol and KPNP clients without movement modules,
  with a line that says what to use, and lets the player of a listen server in. A client that cannot get or run the module
  leaves the server, saying why; a demo never stops for its movement. A
  module runs in a sandbox, sees only the world's traces and point contents, and has a memory of at most 4 pages and a file
  of at most 1 MiB. See [Movement modules](/modding/movement-modules/), [Hosting a server](/server-hosts/hosting/#movement-modules)
  and [Playing online](/players/online/#movement-modules).
- Movement values (draft): a game library can give its movement module 16 signed 32-bit values for each player (the
  extension `KP_DRAFT_MOVE_VALUES_1`), which the module reads in every step of that player, on the server and in the
  client's prediction: whether a jetpack may thrust and how hard, how many jumps a double jump allows. The library sets them
  on events and keeps what a movement uses up, such as fuel, itself. Values are zero for a new connection, kept across
  levels and not saved. See [Movement values](/modding/move-values/).
- Movement modes and state (draft): a movement module may declare the movement types it runs (the engine's 0 to 9, or its
  own from 16 to 255) and leave every other type to the engine's movement, declare how many movement values it reads
  (only those are sent), and keep a state record of up to 64 words from one command to the next, which the player's client
  predicts with, so a vehicle's heading, spin or gear is predicted as its position is. A game library reads and sets a
  player's record through the game extension `KP_DRAFT_MOVE_STATE_1`. A client too old for a server's declaring module is
  refused when it connects, before anything is downloaded, with
  `This server's movement module needs a newer Community Kingpin client.` See
  [Movement modules](/modding/movement-modules/#declaration) and
  [Troubleshooting](/players/troubleshooting/#newer-client).
- Wide levels (draft): a game library can ask the server for wide movement (the extension `KP_DRAFT_MOVE_WIDE_1`) and play
  levels whose players go past the original 4,096 units from the centre. Such a level is played over KPNP only: protocol 32
  clients are refused, remote players need `sv_kpnp 1`, and a dedicated server with `sv_kpnp 0` cannot run one. The host of a
  listen server and a single-player game always play it, and are connected again when the game changes from an ordinary level
  to a wide one. `serverrecord` is refused on a wide level. A server that runs a movement module (`sv_movement`) runs it on
  wide levels too, with the 32-bit position and velocity.
  See [Wide levels](/modding/wide-movement/),
  [Hosting a server](/server-hosts/hosting/#wide-levels) and [Troubleshooting](/players/troubleshooting/#wide-level).
- Servers compensate instant-hit shots for the shooter's lag, on by default: a player's bullets are checked against the
  other players where he saw them. `sv_antilag` sets how far back it reaches (500 ms by default, at most 1500), and
  `sv_antilag 0` plays as Kingpin 1.21. See [Lag compensation](/server-hosts/hosting/#antilag).
- Servers can run the game at 20, 40, 50 or 100 frames a second (`sv_fps`, kpded2's variable server frame rate), with a
  game DLL that supports it; with any other, the original one included, they run at 10. See
  [Frame rate](/server-hosts/hosting/#frame-rate).
- On such a server, Community Kingpin and the community patch 1.21p11 and later are sent up to as many updates a second
  as the server runs frames (with a `rate` of 15000 or more, as the default is); the original game's client and older
  community patches stay at 10. `sinfo` shows the rates. See
  [Servers above 10 frames a second](/players/online/#kpded2).
- Game DLLs: kpded2's variable frame rate, feature bit 2048 (`sv_features` now reads 2825), with the `gclient_s` field
  `framerate`. See [Game DLLs written for kpded2](/modding/game-dll/#game-features).
- Servers: `sv_maxrate` caps every player's `rate` (0, the default, caps nothing), over KPNP too; a change takes effect
  at once. See [Players' rate](/server-hosts/hosting/#rate).
- For modders: a game library can look up extensions by name. It exports `SetGameExtensions` next to `GetGameAPI`, and the server calls it once before the library's `Init` with its lookup function, `GetExtension` (KP-RFC 0002, header `game/kp_ext.h`, MIT licence). A library without the export, such as the original game's, is called as before. This release offers six draft extensions: a sweep through one entity (`KP_DRAFT_COLLISION_1`), reading files as the server does (`KP_DRAFT_FILE_1`), the frame count of the object bounds (`KP_DRAFT_OBJECT_BOUNDS_1`), and wide levels, movement values and the movement state record (see their entries above). See [Extensions by name](/modding/game-dll/#extensions).

### Changed

- Over Kingpin's original network protocol, the game now downloads a `.glb` or `.md3` model, with its `.frames` and `.eject`
  files and an `.md3`'s skins, when a configstring or the game's download list names it, and only for a model with no `.mdx` or
  `.md2` original on the player's machine. A model the player has is never replaced. From a PAK file downloaded over the original protocol, those files are used only while no original of that name exists.
  A stock game library has no download list, so it offers no such model by itself. See
  [Mods and online play](/modding/online/#what-the-client-downloads).
- A model that exists only in a new format is not sent to a player on the original Kingpin 1.21. That game cannot draw it: the player
  does not see the model and stays in the game.
- A face's lightmap is no longer limited to 867 luxels and a page of 128 by 128: the light block and the lightmap pages are
  sized from the map's largest face lightmap, so a map compiled with a larger `-subdivide`, or with `-nosubdivide`, loads.
  Such a map can't be played over the original network protocol: the network test also reads each face's lightmap size. A lightmap
  larger than the graphics card's largest texture is refused with a message. See [Maps (QBSP)](/modding/maps/#limits).
- A map whose lightmaps do not fit in the graphics card's memory is refused with
  `not enough video memory for map maps/NAME.bsp`, and the next map loads as usual. See
  [Console messages](/modding/troubleshooting/).
- The renderer's far plane and sky box grow with the map's diagonal, so large maps, including those in the original layout, now
  draw further than before. Depth precision is lower at great distances.
- On a server that sends more than 10 snapshots a second (kpded2's update rate), a model's change of frame is blended
  over the time the frame before it was held, up to 100 ms, instead of over one snapshot: a game that animates at 10
  frames a second no longer moves in a short snap followed by a hold. At 10 snapshots a second nothing changes. See
  [Sound events](/modding/animation/#sound-events).
- The game checks up to 64 skins of a model for download, as many as the renderer loads (it was 32). See
  [Limits](/modding/models/#limits).
- The video mode (`gl_mode`) is no longer sent to servers with the player's other settings. No server or game library read it, and it took up part of the room a Kingpin 1.21 server reads when a player connects.

### Fixed

- A glTF model whose image file is not found is no longer refused: that texture is drawn as if the material named none, and the console says so once. Before, a replacement was dropped back to the original, and a glTF-only model ended the connection. See [Models: .glb or .gltf](/modding/models/#gltf-files).
- A glTF-only or MD3-only model draws its own images by default (`skin = embedded`), also when a game names part skins for it, as the original game does for weapons and items. Before, it showed the missing-texture image unless its `.props` said `skin = embedded`. See [Models: which skin is shown](/modding/models/#which-skin-is-shown).
- The game and the dedicated server take any number of command-line arguments. Before, more than 49 (a long list of `+set` settings, for example) ended the game at start-up with the error `argc > MAX_NUM_ARGVS`.
- A config file of any size runs to its end with `exec`, and a command line with any number of `+set` settings is read
  whole. Before, text beyond the 16 KB the command buffer held was left out with `Cbuf_AddText: overflow` or
  `Cbuf_InsertText: overflow`. Text a server sends is no longer cut off at that size either.
- A server that stays up for days without being started again with `map` (a rotation that changes levels with `gamemap`
  never does) no longer goes wrong once it has sent about two thousand million entity updates: some three and a half days
  with 12 players in a busy game, sooner with more. From then on it read and wrote outside its table of entity updates.
  The original game does the same.
- After changing the game folder (starting another mod) or using `link`, a map with the same name as the one last played
  is read again from the new files. Before, the game kept the walls and floors of the map it had loaded before.
- Starting a map from the console, with `developer 1` or by `reconnect` after the start-up logo or another timed still
  image has faded no longer brings the main menu back up over the map as it starts.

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
