---
title: "Hosting a server"
description: "Running a Community Kingpin server: starting it, its settings, frame rate, lag compensation, players' rate, what it offers for download, crowded scenes and maps that can't be played over the network."
---

`kingpin_kpc.exe` is also the server: a dedicated server, or a listen server started from the Start Server menu. It speaks
the original network protocol (32), so the original game's clients and Community Kingpin's play on it together. The
Windows x86 package runs the original game's `gamex86.dll` and its mods; the Windows x64 and Linux packages need a 64-bit
game library (see [Which package](/players/install/#which-package)).

## Starting a dedicated server { #starting }

```text
kingpin_kpc.exe +set dedicated 1 +set ip <address> +exec server.cfg +map kpdm1
```

- `ip` is the address the server listens on. Without it the server listens on every address of the machine.
- On Windows a dedicated server needs `SDL3_kpc.dll` beside `kingpin_kpc.exe` (`SDL3_kpc64.dll` beside
  `kingpin_kpc64.exe`), though it opens no window.
- On Linux the program is `./kingpin_kpc64`, and the console reads standard input: see
  [Linux](/players/linux/#dedicated-servers).
- `quit` stops the server and tells the players that it has gone. On Windows so do Ctrl+C, Ctrl+Break, closing the
  console window, logging off and shutting Windows down.
- The server runs at `sv_fps` frames a second, 10 by default, the original's rate (see [Frame rate](#frame-rate)).
  Between frames it waits for a packet or a console line, so it uses little CPU.

## Settings { #settings }

| Setting | Default | What it does |
|---|---|---|
| `sv_compress` | 1 | 1 sends a joining client the game's data compressed when the client asks for it, as Community Kingpin's and the community patch's do; joining then takes about half the packets. The original game's client always gets it as before. 0 sends it to every client as the original game does. |
| `sv_uptime` | 0 | 1 adds `uptime` to the server info sent to server browsers. |
| `sv_snap_nearest` | 0 | 1 rounds player positions to the nearest eighth of a unit for clients that support it, as kpded2 does. 0 keeps Kingpin 1.21's movement exactly. |
| `sv_fps` | 10 | The game's frame rate: 10, 20, 40, 50 or 100 frames a second. Needs a game DLL that supports it; with any other the server runs at 10 and the console says so. Takes effect at the next `map`. Shown to server browsers while the game runs above 10. See [Frame rate](#frame-rate). |
| `sv_antilag` | 1 | Lag compensation for instant-hit shots: 0 off, 1 on with a reach of 500 ms, 2 and above on with that reach in milliseconds, at most 1500 (less above 40 frames a second). Shown to server browsers. 0 plays exactly as Kingpin 1.21. See [Lag compensation](#antilag). |
| `sv_maxrate` | 0 | Above 0, no player's `rate` counts as more than this, in bytes a second. 0 leaves each player's own `rate` (100 to 15000). See [Players' rate](#rate). |
| `sv_movement` | empty | A movement module the server runs in place of the engine's own movement. Latched: read when the game starts. See [Movement modules](#movement-modules). |
| `allow_download` and the others | 1 | See [Downloads](#downloads). |
| `nostdout` | 0 | Linux only: 1 stops the console's text from going to standard output. |
| `sv_features`, `g_features`, `g_idle` | | For game DLLs written for kpded2; the game DLL sets the last two. See [Writing a game DLL](/modding/game-dll/#game-features). |
| `sv_kpnp` | 0 | 1 lets clients that offer KPNP (`cl_kpnp 1`), the new network protocol being tested (KP-RFC 0003), play over it beside the clients of the original network protocol (protocol 32). Multiplayer servers only (`maxclients` above 1); it takes effect at the next map. Only in builds made with KPNP, and for tests: a map change keeps each KPNP client connected and sends it the new level (`map` and a change of game folder restart the server; the KPNP clients are closed and connect again by themselves), and the scoreboard shows a KPNP client's ping as its connection's measured round trip. |

None of these is saved to `config.cfg`: put them in your server's config file.

The server's log ([`last-run.log`](/players/problem-reports/#last-run-log)) has a line for each connection that ends,
with its counts, and the time spent sending to each protocol's clients: see
[Connection lines](/players/problem-reports/#connection-lines).

## Frame rate { #frame-rate }

With `sv_fps` above 10 the game runs more frames a second: at 40, one every 25 ms instead of every 100. The game DLL does
its own frame work (projectiles, doors, think functions, damage over time) in smaller steps, and lag compensation keeps
the players' positions at every frame, so it has a finer history. Player movement does not change: it already follows
each client's own movement commands.

- **The game DLL decides.** Only a game DLL that says it supports it (kpded2's variable frame rate, see
  [Writing a game DLL](/modding/game-dll/#game-features)) runs above 10. The original game's `gamex86.dll` does not:
  with it the server runs at 10, `sv_fps` keeps your value, and at each `map` the console says `sv_fps 40: the game
  does not support it; the server runs at 10`. Cinematics run at 10 too.
- **The values.** 10, 20, 40, 50 or 100. Any other value is set to 10 at the next `map`, and the console says
  `sv_fps 30 is not a rate this server runs at (10, 20, 40, 50 or 100): it runs at 10`.
- **When.** A change takes effect at the next `map`, which restarts the game and reconnects every player. A saved game
  keeps the `sv_fps` it was saved with, as it keeps `maxclients`: loading it sets `sv_fps` to that value.
- **Which players get more updates.** Each player is sent updates at a rate of his own, and every player starts at 10 a
  second. Community Kingpin and the community patch 1.21p11 and later are told the server's rate and ask for more; they
  get the highest rate up to what they ask for that divides the server's (at 40: 10, 20 or 40). A player whose
  connection keeps losing updates is moved down a step until he asks again (a new `cl_updaterate`) or connects again. The original game's client and the community patch before
  1.21p11 stay at 10, and are told so once when they join: `This server runs at 40 frames a second: a client that
  supports it (Community Kingpin, the community patch) is sent more than 10 updates a second.`
- **`rate`.** A player whose `rate` is below 15000 stays at 10 updates a second; raising it during play
  does not undo that until he asks again or connects again. This server counts a `rate` above
  15000 as 15000, so the default (25000) qualifies. A player at N updates a second may use up to N/10 times that, as on
  kpded2: at 40 updates, up to 60000 bytes a second. Make sure the server's upload can carry that for every player.
- **`sinfo`.** A player's console command `sinfo` shows the server's rate and his own, each with its interval:
  `Server: 40 frames a second (25 ms)` and `You: 40 updates a second (25 ms)`.
- **Lag compensation.** The most `sv_antilag` reaches is 1500 ms. The server keeps 60 frames of positions, which is
  less above 40 frames a second: 1200 ms at 50 and 600 ms at 100. The default reach, 500 ms, works at every rate.
- **Memory.** The server keeps the recent updates of every player long enough for the slowest one, so a higher rate
  takes more memory for each player slot (`maxclients`): about 0.8 MB at 10, 3.3 MB at 40 and 8.3 MB at 100 (a tenth
  more on a 64-bit server). A game that does not support the rate takes only what 10 needs. A rate that would need
  more than 256 MB is refused: `sv_fps` is set to 10, so set it again after lowering `maxclients`, and the console says
  so, for example `sv_fps 100 needs 265 MB for the frames of 32 clients: it runs at 10`. At 40 that is above 77 slots
  (70 on a 64-bit server), at 100 above 30 (28).
- **Server demos.** `serverrecord` records every frame of the game. Above 10 it writes the server's rate first, as
  Community Kingpin's own demos do. The rate is there for the tools that merge such demos: a `serverrecord` file does
  not play as it is, at any rate.

## Lag compensation { #antilag }

A player sees the other players a little in the past, and his shot takes time to reach the server. By the time it
arrives the target has moved on for a round trip plus up to one update (100 ms at 10 updates a second): with a ping of
150 ms, some 150 to 250 ms. A shot aimed at what the player saw misses by that distance. With `sv_antilag` on (the default) the server checks each instant-hit shot, such as a bullet, against
the other players where the shooter saw them, and then puts them back. The game DLL needs nothing for it, and every
client gets it: Community Kingpin's, the community patch's and the original game's, and in builds made with KPNP
the players who joined over it.

- Only players are put back, bots in player slots included. Monsters and other entities stay where they are, and
  rockets, grenades and other projectiles are not compensated.
- `sv_antilag 1` reaches back at most 500 ms; a larger number is the reach in milliseconds. The most is 1500 (1200
  when the game runs at 50 frames a second, 600 at 100: see [Frame rate](#frame-rate)): a larger value works as the
  most, and at the first shot after you set it the console says so, for example `sv_antilag 2000 is above the maximum:
  it works as 1500`. A player whose lag is above the reach is compensated for the reach only.
- A player who fakes lag gains at most the reach, so a lower value limits that, at the cost of less help for players far
  from the server. The other side of compensation: a player who has just stepped behind cover can still be hit by a
  shot from a lagged player who saw him in the open.
- A player who has just joined, respawned or teleported is not hit by a shot aimed at where he was before.
- A client with `cl_nodelta 1` gets no compensation for its shots.
- A mod with its own lag compensation turns it on with its cvar `antilag`. While that is on, the server's stays off
  and the console says so once a level, at the first shot: `The game's own antilag is on: sv_antilag does nothing while
  it stays on`. `sv_antilag` keeps your value.
- `sv_antilag` is in the server info, so server browsers show whether a server compensates; the key is there with 0 too.
- It takes effect at once, so it can be changed during a game. A listen server compensates its players in the same way.

## Players' rate { #rate }

Each player's `rate` setting says how many bytes a second the server may send him; when the last updates were more
than that, the server skips updates until they fit. The server counts a `rate` below 100 as 100 and one above 15000 as
15000. `sv_maxrate` caps it for every player:

- `sv_maxrate 8000` sends no player more than 8000 bytes a second, whatever his own `rate`. A player whose `rate` is
  lower keeps his. Values above 15000 change nothing; values below 100 work as 100. `sv_maxrate 0` (the default) caps
  nothing.
- A change takes effect at once, for the players already in the game too.
- A game DLL that sets its own limit on `rate` keeps it: the server applies `sv_maxrate` to the `rate` the game DLL
  leaves.
- A listen server's own player is not capped.
- On a server above 10 frames a second (`sv_fps`), a player whose `rate` is below 15000 is sent 10 updates a second,
  so a cap below 15000 also holds every player to 10 updates a second. Lifting the cap does not give a player more
  updates until he asks for them again (a new `cl_updaterate`) or connects again.
- File downloads are not paced by `rate`, so the cap does not slow them.
- In builds made with KPNP, a player who joined over KPNP is capped too, by the number of updates he is sent a second.
  His game states its own rate to the server (40000 while his `rate` is at its default). Each second the server
  counts what it sent him; when that was more than `sv_maxrate` (here a value below 2500 counts as 2500), it sends him
  fewer updates, down to one a second, and more again once they fit. With a cap below 15000 he gets at most 10 updates
  a second, as above. The messages he must get, and his downloads, still go. A listen server's own player is not
  capped.

## Downloads { #downloads }

A server sends a joining player the files the player lacks. These settings decide what it offers; a listen server is a
server too, and the same settings decide what it offers to the players who join it.

| Setting | Default | Saved | What it does on a server |
|---|---|---|---|
| `allow_download` | 1 | no | 0 offers nothing to anyone, and no [download list](/modding/game-dll/#download-list) |
| `allow_download_players` | 1 | yes | 0 refuses `players/` files |
| `allow_download_models` | 1 | no | 0 refuses `models/` files |
| `allow_download_sounds` | 1 | no | 0 refuses `sound/` files |
| `allow_download_maps` | 1 | no | 0 refuses `maps/` files |

- A server offers and sends only the types of file the game uses, each from its own folder: see
  [What players download](/modding/online/#what-the-client-downloads). It answers that it does not have any other file.
- Models in a new format (`.glb`, `.md3`) and their `.frames` and `.eject` files are offered like any model file. `.props`, `.gltf`,
  `.png`, `.jpg` and `.ogg` files are not offered by themselves. A game DLL written for kpded2 can offer extra files: see
  [the download list](/modding/game-dll/#download-list).
- **Over the original network protocol (protocol 32)**, a `.glb` or `.md3` is downloaded by a player only for a model the player has no
  `.mdx` or `.md2` of, and only when a configstring or the game's download list names it. A stock game library has no download list,
  so a server that runs one offers no new-format model it does not name directly. A server never replaces a model a player has: with both
  `X.mdx` and `X.glb`, players get the `.mdx` only. A model that exists only in a new format is not sent to a player on the original
  Kingpin 1.21: that game cannot draw it, so the player does not see the model and stays in the game.

### Over KPNP { #kpnp-downloads }

In builds made with KPNP, a server with `sv_kpnp 1` lists the files of each level to the clients that join over KPNP, and sends
them in the same connection. The `allow_download` settings above decide what it lists and sends.

- **Loose files only.** It lists files in its game folders, never files inside PAK files and never `.pak` files. A mod kept in PAK
  files offers nothing but its map to KPNP players. The map is listed so that a client can check it, unless its name is one the
  protocol refuses (a name with a space, for example): then the level goes on without the map in the list, the server's console
  says `KPNP players need the map installed: its name cannot be listed`, and a client without the map leaves with
  `the map maps/NAME.bsp is not installed`.
- It lists the map, the models with their skins, sounds, images, sky, the map's textures, the 77 fixed files and the game's download list.
  A model that the server has only as a `.glb` or `.md3`, with no `.mdx` or `.md2`, is listed with its `.frames` and `.eject` files
  whenever the server has them, and players who lack the model fetch it like any file of the level. A model with an `.mdx` or `.md2`
  is listed with that original only; a `.glb` or `.md3` beside it is not listed.
- **A name that cannot be listed is left out.** A file whose name has a space (Kingpin's own files have them; the sound
  `sound/my file.wav` is an example), or one the protocol otherwise refuses, is left out and counted in `left_out_path` on the log's
  `kpnp.manifest` line. A name of 64 bytes or more, a file that cannot be read and a file past the list's limit of 4,096 are
  left out and counted in `left_out`; an empty file is left out and not counted. When a level leaves files out, players who
  lack them do not get them, and the server's console says `KPNP: N of the level's files are not in its list (developer 1 names them)`;
  with `developer 1` a line `KPNP: PATH is not in the level's file list: REASON` names each file and the reason.
- The files one client fetches from servers at one IP address add up to at most 1 GiB while its game runs.
- Player models and skins are not offered over KPNP in this release, and neither are `.pak` files, demos or HTTP downloads.
- The server reads and checks each file's content once and keeps the result, so the first level after a start can take longer to begin.

### PAK files { #pak-files }

When a player joins, the client looks at every configstring of the server. Each name ending in
`.pak` (up to 16, repeats in any case dropped) is downloaded **before** any other file, so files that are inside the PAK are not
requested one by one. The 1999 protocol has no PAK offer of its own, so the client takes the names from the configstrings of any
slot. How a server should announce PAK files is not settled.

Only the mod's directory is checked for an existing PAK, and for any other file in the root of the
mod directory (a name without a `/`). A copy of `pak1.pak` in `main` does not stop the mod's `pak1.pak` from being downloaded.
Files with a path (`maps/...`) are found as before, anywhere in the search path.

## Crowded scenes { #frame-overflow }

A server update has to fit in one packet. When the entities in view do not (a crowded scene), the server writes the update
again with fewer entities: the ones with the highest numbers are left out, and at least 64 stay. The next update takes the
missing entities up again as soon as they fit. The sounds, prints, effects and layouts a mod sends a player without
guarantee (unreliably) go after the entities, each in the order sent, when there is room for it in the packet beside the
update and any reliable messages; one that has no room is left out on its own, and the others still go. The entities come
first: the player still gets the update. How many messages were left out over a connection is `units_left_out` in the
server's `client.closed` log event (see [Problem reports](/players/problem-reports/)). Only when even 64 entities do not
fit is the whole update dropped, as in the original game.

## Maps that can't be played over the network { #network-play }

Network clients can play a map when the original game (Kingpin 1.21) can load it and the level stays within the original protocol's
limits: an IBSP map, at most 256 areas, every lump within the original counts, and every face's lightmap within what the
original renderer builds. A map in the QBSP layout, or one beyond those, can't be played over the network. The layouts and the counts are on
[Maps (QBSP)](/modding/maps/#network-limits). The server decides once per level, when the map has loaded, and a mod's game
library does not take part.

:::caution[Only KPNP clients can join such a map from the network]
A client that connects with the original network protocol (protocol 32), Community Kingpin with `cl_kpnp 0` included, is
refused on such a map. With `sv_kpnp 1` in a build
made with KPNP, a Community Kingpin client with `cl_kpnp 1` (its default) can join it (and a client that has no KPNP cannot), so the
server's players are those. Without `sv_kpnp 1`, such a map is played by the local client of a listen server only, and a
dedicated server on it has no players. Keep a public server's map rotation to maps network clients can play unless you
want only KPNP clients.
:::

On such a map:

- **Joining.** A client that connects with the original protocol is refused with `This client can't play the map NAME over the network.`;
  with `sv_kpnp 1`, a refused connect adds ` (kpnp=1)` after it. A KPNP client is admitted. The local client of a listen
  server is always admitted. A map the client lacks is fetched from the server when the server lists it (see [Over KPNP](#kpnp-downloads)); otherwise the client leaves with `the map maps/NAME.bsp is not installed`.
  When such a map starts, the server's console says `The map NAME can't be played over the original network protocol: only
  KPNP clients and the local client can join.` with `sv_kpnp 1` (`... only KPNP clients can join.` on a dedicated server), and
  otherwise `The map NAME can't be played by network clients: only the local client can join.` on a listen server and
  `The map NAME can't be played by network clients: no client can join.` on a dedicated server; with `developer 1` it also
  prints a line for each connect it refuses.
- **Changing the level.** When the server changes to such a map, every client connected with the original protocol except the local
  one gets the message, without the suffix, and is disconnected, whatever its message level. The original game's library is not told, as for a client
  that times out during a level change; a game library that asks to hear of every disconnect is told of each. KPNP clients
  stay connected and are sent the new level. Nobody is dropped at a change to a map network clients can play.
- **Saved games and demos.** A saved game of such a map is an ordinary saved game. A listen server's `.dm2` recording of one
  plays in Community Kingpin; the original game cannot load its map.
- **KPNP and the level's area bits.** In builds made with KPNP (the new network protocol, being tested): a KPNP client whose
  limits cannot hold the level's area bits is closed at its first update with `the snapshot needs more than the client's
  limits: record bytes N, part bytes M`. There is no check of the
  client's map format in this release: every KPNP client is Community Kingpin, which loads the QBSP layout. See
  [Maps (QBSP)](/modding/maps/#limits).

A map within the original counts that the original renderer still cannot load (more than 128 lightmap pages) is still played over the network by everyone, and
an original client that joins it stops with its renderer's error, as it does on a dedicated server of the original game.

## Movement modules { #movement-modules }

A mod can bring its own player movement as one WebAssembly file: a movement module (how to write one is on
[Movement modules](/modding/movement-modules/)). The server runs it in place of the engine's movement for every game library
that asks the engine to move a player.

| Setting | Default | What it does |
|---|---|---|
| `sv_movement` | empty | The path of the module, in the game folder (a folder of the search path works too). Empty runs the engine's own movement, exactly as without this feature. Latched: it is read once when the game starts, so set it in the server's config file or on the command line, and run the map again to change it. |

- The server reads the file once per game, checks it and opens it. It is let go when the game library is. A server that
  runs a module runs it whatever protocol its clients use, and in single player.
- The console prints the module's path, size and SHA-256 when it loads. A file that is missing, larger than 1 MiB, or
  refused by the checks leaves the server on the engine's movement; the console says which and why. Either way the server
  writes one log event, `move.module`, with the side, path, size, SHA-256 and the result
  (`loaded` or `refused` with the reason). It is in the log's `move` area, with the server's other
  [movement lines](/players/problem-reports/#movement-lines) (a player stuck, a failed call, one `move.level` line a
  level), which go to the log file and not to the console.
- Clients that join over KPNP and have the extension (`cl_movecode 1`, the default) download the module from the server,
  so they predict with it: the server lists it among a level's files. A client that cannot get the module or cannot run
  it leaves the server.
- **Only players who run the module can join.** While the game runs a module, the server refuses clients of the original
  protocol, the original Kingpin 1.21 game among them, and KPNP clients without movement modules (an older build, or
  `cl_movecode 0`), with the line `This level needs movement-module support: use a Community Kingpin client over KPNP with cl_movecode 1.` A client of the original protocol that was connected when the module's game
  started is dropped with it. The player of a listen server is always let in. With `sv_kpnp 0` nobody but that player can
  join. When the level starts, the console says
  `The game runs a movement module: a KPNP client can join only with movement modules on (cl_movecode 1).` See
  [Playing online](/players/online/#movement-modules).
- A module that declares its movement types or a state record (see
  [Movement modules](/modding/movement-modules/#declaration)) also needs clients recent enough to run such modules. The
  server refuses older Community Kingpin clients when they connect, before it sends a level or a file, with
  `This server's movement module needs a newer Community Kingpin client.` A module without a declaration lets them in.
- A call that fails or has an answer refused holds that player in place for that step, and the console prints a line with
  the reason: the first time, then each time the number of failures doubles.
- **A module that never returns hangs the server.** There is no instruction budget in version 1. Only install modules from
  authors you trust, as you would a game library.
- A mod's game library can give its module values for each player ([movement values](/modding/move-values/)): a jetpack's
  thrust, a double jump; and it can read and set each player's [movement state record](/modding/movement-modules/#state),
  a vehicle's heading or gear. There is nothing to set for them. Without a module the mod takes its own fallback, and those extras
  are off or done its own way.

## Clients and mods { #clients }

- The server no longer replaces `$name` in a client's commands with the value of its own cvars, so a client cannot read
  them (`rcon_password`, for example) through chat. Players' clients replace `$name` before they send, so this changes
  nothing for them.
- A Community Kingpin client shows up to 256 entities in a frame; the original client shows 128.
- A game DLL written for kpded2 finds some of kpded2's extensions here: see
  [Writing a game DLL](/modding/game-dll/#game-features).
- The console lines a server prints about a mod's files are marked "(server)" on
  [Console messages](/modding/troubleshooting/).

## Wide levels { #wide-levels }

A level whose game library uses wide movement (positions past 4,096 units from the centre) is played over KPNP, Community
Kingpin's own network protocol, and never over protocol 32. See [Wide levels](/modding/wide-movement/) for what the library does.

- Clients of protocol 32 are refused when the level starts, and those already in are dropped.
- Remote players need `sv_kpnp 1` and a client with `cl_kpnp 1`. A dedicated server with `sv_kpnp 0` cannot run a wide level.
- The host of a listen server, and a single-player game, always play it, over an in-memory connection to the server, whatever
  `sv_kpnp` and `maxclients` say. With `sv_kpnp 0` and `maxclients` above 1 a listen server prints
  `This level uses wide movement: only the host can join (KPNP is off for other machines).`
- When the game changes from an ordinary level to a wide one, the local player is disconnected and connects again.
- `serverrecord` is refused: `This level uses wide movement: a server demo, written in the original network protocol, can't
  hold it.` A server demo that is being recorded when a wide level starts ends there, with `This level uses wide movement:
  the server demo, written in the original network protocol, ends here.`
- A movement module (`sv_movement`) runs on a wide level too. Its players then need both `cl_kpnp 1` and `cl_movecode 1`.
