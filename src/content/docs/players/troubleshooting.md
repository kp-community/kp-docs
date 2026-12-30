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
textures as they load, so type `vid_restart` after changing them. `gl_modulate` changes the brightness of lighting; a
value so large that the light passes the renderer's range draws fully bright.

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

## A server refuses me with "This client can't play the map NAME over the network."

The server runs a map the original game cannot load (the QBSP layout, more than 256 areas, or more than the original
game's counts). Such a map can't be joined over Kingpin's original network protocol, whichever game you use. The message
names the map.

- If the message ends with ` (kpnp=1)`, the server also accepts KPNP, the new network protocol being tested: in a build of
  Community Kingpin made with KPNP, `cl_kpnp` is 1 by default: if you set it to 0, type `cl_kpnp 1` and connect again.
- Over KPNP a map you lack is fetched when the server sends it. If the game leaves the server and says `the map
  maps/NAME.bsp is not installed`, see [The game leaves a server over a file](#kpnp-file-leave).
- If you are disconnected with `the snapshot needs more than the client's limits: ...`, the map is too large for your
  connection's packets. There is nothing to change on your side: tell the server's administrator.
- Otherwise choose another server, or wait until the server changes map.

See [Maps that can't be played over the network](/players/online/#network-play).

## The game still downloads files after `allow_download 0`

`allow_download` and its relatives are settings for a server. The only download switch you have is "download skins" in
player setup (`allow_download_players`). See [Downloads](/players/online/#downloads).

## The game leaves a server over a file { #kpnp-file-leave }

Over KPNP the game leaves a server when a file the level needs cannot be had. The console says which:

- `the map maps/NAME.bsp is not installed`: the server did not send the map (it has map downloads off, keeps the map in a PAK
  file, or the map's name cannot be listed) and you do not have it. Put the map's file in the `maps` folder of the game (or
  of the mod) and connect again, or ask the server's host to allow map downloads.
- `Local maps/NAME.bsp differs from the server's: redownload keeps yours as a backup and fetches the server's`: you have a
  map of that name, and it is not the server's. Type `redownload`: your map becomes `maps/NAME.bsp.bak` and the game
  connects again and fetches the server's. When your map is inside a PAK file, `redownload` cannot replace it and says so.
  See [`redownload`](/players/online/#redownload).
- `needed file not held: maps/NAME.bsp`: the server needs a file you have under that name with other content, and does
  not send it (it has map downloads off, for example), so `redownload` could not fetch it and the game does not offer it.
  Get the server's file from its host and put it in place of yours (keep yours under another name), or play elsewhere.
- `a file the level needs could not be written`: the game folder could not be written, usually because the disk is full or
  the folder is not writable. Make room, or fix the folder's permissions, and connect again.
- The server listed a file the level needs and did not send it: the console names it, after a `Download of FILE failed: WHY`
  line. Connect again; if it happens each time, tell the server's host.

See [Downloads over KPNP](/players/online/#kpnp-downloads).

## A server's file or model is not used

Over KPNP, as over the original protocol, the files a server sends go into your game folder, and a file you already have
is never replaced: if yours has the same name and other content (a texture, a sound), yours is used. A server sends a
`.glb` or `.md3` model only for a model you have no `.mdx` or `.md2` of; it never replaces a model you have. The files
fetched count against 1 GiB for each server IP address while the game runs. See [Downloads](/players/online/#kpnp-downloads).

## A recording ends with "could not be written" { #recording-not-written }

`The recording ended: PATH could not be written` (or, over KPNP, `KPNP: the recording ended: the file could not be
written`) means the demo file could not be written: the disk is full, or the `demos` folder is not writable. The
recording stops there. The file holds what was written before and plays up to that point. Free some space or check the
folder's permissions, then `record` again. See [Watching demos](/players/demos/#kpnp-demos).

## A KPNP demo does not play { #kpnp-demos }

`demomap NAME.kpnp` says why in the console. See [Demos of a KPNP game](/players/demos/#kpnp-demos).

- `KPNP demos need a build with the KPNP library`: this build was made without KPNP and cannot play or record a `.kpnp` demo.
- `KPNP demos are played by the client: not on a dedicated server`: play it on a game window, not a dedicated server.
- `PATH could not be read`: the file cannot be opened. `The file is not a KPNP demo`: the file is not one (a `.dm2` is
  played with `demomap NAME.dm2`) or was cut short before it began.
- `the demo needs maps/NAME.bsp, which is not held here`, or `the map maps/NAME.bsp is not installed`: the demo needs a map
  you do not have installed as that server had it and did not fetch from it
  (a demo holds none of the server's files). Put the map in the `maps` folder and play it again. `the map maps/NAME.bsp
  differs from the server's`: your map of that name is not the one the demo was recorded on.
- The demo stops before its end and the console gives a reason: the file was cut short or damaged, or it was recorded with
  something this game lacks. What plays up to there is still shown, and `nextserver` runs as at any end.
- `record` refuses while a demo plays (`A demo's play is not recorded.`). A recording that does not begin says
  `KPNP: PATH could not be opened for writing`, or `KPNP: the recording could not start (N)` with the library's code.

## "This level needs movement-module support" { #movement-support }

The server runs its own movement as a module (see [Movement modules](/players/online/#movement-modules)), and lets in only
players whose game runs it. You see

`This level needs movement-module support: use a Community Kingpin client over KPNP with cl_movecode 1.`

when you join it with the original game, over the original protocol (`cl_kpnp 0`), or with `cl_movecode 0`. Use Community
Kingpin with `cl_kpnp 1` and `cl_movecode 1` (both the defaults) and join again.

## "This server's movement module needs a newer Community Kingpin client" { #newer-client }

The server runs a movement module that declares its own movement types or keeps a state record (a vehicle mod, say), and
your game is a Community Kingpin build from before such modules existed. The server refuses you when you join, before
anything is downloaded, with

`This server's movement module needs a newer Community Kingpin client. (extension KP_DRAFT_MOVE_MODES_1)`

Update the client: install the latest Community Kingpin release, then join again. Your settings need no change.

## "this client cannot run the level's movement module ..." { #no-prediction }

Your game joined a server that runs a movement module but could not get the module or could not run it, so it left the
server: it cannot play there without it. The console says `No movement prediction for this level:` with the reason, and the
connection closes with `this client cannot run the level's movement module kpmove/<name>.wasm:` and the same reason.

- The module could not be fetched (the connection dropped or the server stopped sending it), or its checksum is not the one
  the server named: reconnect. If it happens again the server's file may be damaged: tell the server's operator.
- A file of the same name in `kpmove` has other content, or is too large: delete it and reconnect.
- The module failed the game's checks, or the runtime refused it: the line names the reason. Tell the server's operator,
  and send the line.

## "fullscreen unavailable in this mode" or "invalid mode"

The game fell back to a window or to the previous
mode. Pick another size in the video menu (or set `vid_size`), or use `vid_nativefs 1`.

## Alt-Tab minimises the game, or another window cannot go on top

Fullscreen is kept on top and minimises when it loses focus. If you prefer a
window that stays put, use `vid_fullscreen 0` (a framed window).

## "This level needs KPNP" or "only the host can join" { #wide-level }

A wide level is larger than the original game's 4,096-unit range and can only be played over KPNP, Community Kingpin's own
network protocol. The original game, and Community Kingpin with `cl_kpnp 0`, cannot join it.

- `This level needs KPNP: set cl_kpnp 1 and connect again.`: you run the level yourself (a single-player game, or as the host
  of a listen server) with `cl_kpnp 0`. Type `cl_kpnp 1`, in a Community Kingpin build made with KPNP, and connect again.
- `This client can't play the map NAME over the network.` when you join someone else's server: you joined with `cl_kpnp 0`
  or with the original game, or the server has `sv_kpnp 0`. On a listen server with `sv_kpnp 0` the host's console says
  `This level uses wide movement: only the host can join (KPNP is off for other machines).`, and only the person who runs
  it plays the level: ask the server's operator to set `sv_kpnp 1`.
- In a single-player game or as the host, the level starts without any setting; when it changes from an ordinary level to a wide
  one the game connects you again, and a mod's inventory or health may start over.
