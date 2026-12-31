---
title: "Writing a game DLL"
description: "What a game DLL can send that Community Kingpin understands: kpded2's extensions, extensions looked up by name, the railgun's colour, layout tokens, lag compensation, the level number and marks for test logs, and who owns saved games."
---

A game DLL (a server mod) can send a few things that Community Kingpin understands and the 1999 client does not: the extensions
kpded2 offers, the railgun's colour and new layout tokens. None of them changes the network protocol, which stays 32. The 1999
client ignores them, so the same server plays for both clients. A library that wants players beyond 4,096 units from the centre
asks for [wide movement](/modding/wide-movement/), which a level plays over KPNP only. A library whose server runs a movement module can give
that module values for each player through [movement values](/modding/move-values/), and read and set each player's
[movement state record](/modding/movement-modules/#state-library). For what players download from a server, see [Mods and online play](/modding/online/); for running a server, see
[Hosting a server](/server-hosts/hosting/).

## Game DLLs written for kpded2 { #game-features }

kpded2 offers game DLLs a set of extensions, which a game switches on with the cvar `g_features`. This engine's server
(`kingpin_kpc.exe` as a dedicated or listen server) has some of them. With `g_features` 0, as the original game DLL leaves it, none
of this section applies and the server does what the 1.21 server did.

| Cvar | Default | Who sets it | Meaning |
|---|---|---|---|
| `sv_features` | 2825 | read only | The extensions this server has, as a bit mask (the bits below). |
| `g_features` | 0 | the game DLL, in its `Init` | The extensions the game uses. Read only from the console. It is reset to 0 before the game's `Init` and when the game is unloaded. |
| `g_idle` | 0 | the game DLL | 1 suspends the game while the server is empty. Read only from the console. |
| `sv_uptime` | 0 | the server admin | 1 adds the key `uptime` to the server info sent to server browsers. |

| Bit | Name | What the server does |
|---|---|---|
| 1 | pov | The player a client looks through (`pov`, a client number, -1 none) is sent to that client without a model and not solid, so it does not block the view and its name is not shown under the crosshair. Its sounds and effects stay. |
| 8 | all disconnects | `ClientDisconnect` is called also for a client that never entered the game or was between levels. A client that connects again from the same address has its old connection ended first, with `ping` set to -1 ("reconnecting"). |
| 256 | team | The player's `team` is sent in the GameSpy player list, as `team_N`. |
| 512 | no entities | A client with `noents` set gets no entities, and no positioned effects or sounds. |
| 2048 | variable frame rate | The server may run the game at `sv_fps` frames a second (10, 20, 40, 50 or 100; see [Frame rate](/server-hosts/hosting/#frame-rate)). Read `sv_fps` in `Init` (`gi.cvar ("sv_fps", "10", 0)`) for the length of a frame, 1000 / `sv_fps` ms. The server writes `framerate`, the frames a second that client is sent (10 until the client asks for more), before `ClientBegin` and whenever it changes. |

kpded2's other bit, country, is not offered. The bits a game asks for are AND-ed with `sv_features`.
The server console shows the ones in use, `Game features: pov all-disconnects team no-entities variable-fps`, and
`Game features not supported by this server: N` for requested bits it lacks.

**The `gclient_s` fields.** A game keeps the fields of the bits it sets directly after `ping` in its `gclient_s`, at
kpded2's offsets, in this order: `int pov; int team; qboolean noents; int framerate;`. Each field has its fixed place, so a
game that sets 2048 has all four; one that sets only pov, team or no entities may end after `noents`, as games written before
kpded2 added `framerate` do. The server reads `pov`, `team` and `noents` only while their bit is set, and writes `framerate`
only while 2048 is set. The engine's `game.h` defines the bits and the four fields (`gclient_features_t`, to put straight
after `ping`), and says how `sv_fps` and bit 2048 set the frame rate. They start at offset 772 in 32-bit builds and 844
in 64-bit builds.

**A game without the variable frame rate** (bit 2048 not set, the original game DLL included) runs at 10 frames a second,
as on the 1.21 server, whatever `sv_fps` says; when `sv_fps` is not 10 the console says `sv_fps N: the game does not
support it; the server runs at 10`. A game that sets the bit in `g_features` runs at `sv_fps`. The server checks `sv_fps`
before the game's `Init` (a value it does not run at, or one refused for memory, reads 10 by then), and decides from
`g_features` after it.

**Detecting support.** In `Init`, read `sv_features` (`gi.cvar ("sv_features", "0", 0)`). Non-zero means a server with these
extensions; then set `g_features` with `gi.cvar_forceset` to the bits you use AND-ed with it. The same test works on kpded2, so
one code path serves both. Do not test the `version` cvar for this: this server's `version` reads `1.23`. Monkey Mod 2.0 as
released looks for a `version` that starts with `kpded`, so on this server it keeps the extensions off and runs as on the 1.21
server.

**Also for any game DLL:**

- **`rejmsg`.** When `ClientConnect` refuses a player and has put a reason in the userinfo key `rejmsg`, the player sees that
  reason, then `Connection refused.`
- **`g_idle`.** A game that sets it to 1 on an empty server is suspended: no game frames run, while the server keeps answering
  queries and sending heartbeats. The console shows `Game suspended until a client connects (g_idle)`. The server clears it when
  a client connects, when any player slot is in use, and when the game is unloaded.
- **`uptime`.** With `sv_uptime 1`, status replies and GameSpy rules carry `uptime` in kpded2's form: `3d 4h 12m`, `4h 12m`,
  `12m` or `45s`.
- **Position rounding.** With `sv_snap_nearest 1`, players whose client asks for it, as Community Kingpin does, have their
  position rounded to the nearest eighth of a unit, as on kpded2. The default is 0, which keeps Kingpin 1.21's movement exactly.

**What your mod sees from a Community Kingpin client:**

- **`ver`.** The userinfo key is 122 (the 1999 client sends 121, the community patch `121p12`). Test it for at least a value, not
  for an exact one.
- **Coloured text.** On kpded2 a mod can add a colour code (1 to 7) above the print level in the byte of a print. Chat still
  plays its sound, and the line is drawn in that colour in the console, in the lines at the top of the screen and in the chat
  lines, as in the community patch. See [Console line colours](/players/settings/#console-colours).

### The download list { #download-list }

For a game that set `g_features`, `gi.imageindex` works as on kpded2:

- Only a name that starts with `/pics/` becomes an image configstring. For any other name the call returns 0.
- Every name given while the level loads (leading slash removed) is offered for download, when `allow_download` is on. Not
  offered: a file in a PAK, a name without a directory, and a file the client does not download (see
  [which files](/modding/online/#what-the-client-downloads)). The last two print `WARNING: <file> will not be offered for download`. Up to 256 names; beyond that the console prints
  `WARNING: no room to offer <file> for download`.
- Every client downloads these files when it connects, the 1999 one too.
- A name in the list may be a model in a new format (`.glb` or `.md3`), or its `.frames` or `.eject` file. The Community Kingpin
  client, joining over the original network protocol (protocol 32), asks for it only when the player has no original of that model
  installed. To KPNP clients the server lists the files of its game folders: names in the download list are listed as well
  (see [Over KPNP](/modding/online/#kpnp-downloads)).
- The server offers them under the usual `allow_download` rules, which are server settings (`allow_download_players`,
  `allow_download_models`, `allow_download_sounds`, `allow_download_maps`; see [Hosting a server](/server-hosts/hosting/#downloads)).

With `g_features` 0, `imageindex` is unchanged.

## Extensions by name { #extensions }

A game library can ask the server for services beyond the 1.21 game interface, each by a name such as
`KP_DRAFT_COLLISION_1`. The interface is specified by
[KP-RFC 0002](https://github.com/kp-community/Kingpin/blob/main/rfc/kp-rfc-0002-extension-interface.txt), and the header
`game/kp_ext.h` of the engine's source declares it. The header is under the MIT licence (the engine is GPL), so you can copy
it into your game's sources unchanged.

**The entry point.** Export a second function next to `GetGameAPI`, under this exact name:

```c
void KP_EXT_CALL SetGameExtensions (const void *(KP_EXT_CALL *GetExtension) (const char *name));
```

The header names the two types `kp_set_game_extensions_t` and `kp_get_extension_t`. On Windows, list the function in your
`.def` file beside `GetGameAPI`; on Linux, give it default visibility. A library that does not export it is called exactly
as the 1.21 server calls it.

**The call.** Each time the server loads your library, it calls `SetGameExtensions` once, after `GetGameAPI` and before
your `Init`, with its `GetExtension`. Keep that pointer. There is nothing to check and nothing to return. Inside
`SetGameExtensions` do not call `gi.error` or any other import of the game interface.

**Looking an extension up.** Call `GetExtension ("NAME")` inside `SetGameExtensions`, in `Init` or later, until the server
begins to call your `Shutdown`. It gives the extension's table, the same pointer each time, or NULL when the server does not
have it. For each extension you use, keep a fallback for NULL: the 1.21 server and kpded2 never call `SetGameExtensions`, so
there your library runs as a 1.21 library.

**The extensions of this release.** All six are drafts: a draft's details can still change, and a change takes a new draft
number, so keep the fallback for NULL. Each has a header in the `game` folder of the engine's source, under the MIT licence
and written to be copied into your sources unchanged beside `kp_ext.h`; the header's comments are the extension's rules.

| Name | Header | What it gives |
|---|---|---|
| `KP_DRAFT_COLLISION_1` | `game/kp_collision.h` | `TraceEntity` sweeps a box through one entity and nothing else (a checkpoint's trigger, the racer ahead), where `gi.trace` gives the nearest thing on the way and passes through triggers. |
| `KP_DRAFT_FILE_1` | `game/kp_file.h` | `Load` reads a whole file as the server's own reads find it (its game folders and PAK files, in the order it searches them), `Free` gives the buffer back, and `Source` says where the file is. |
| `KP_DRAFT_OBJECT_BOUNDS_1` | `game/kp_object_bounds.h` | `FrameCount` says how many boxes a block that `gi.GetObjectBounds` filled holds. |
| `KP_DRAFT_MOVE_WIDE_1` | `game/kp_move_wide.h` | Levels whose players go past 4,096 units from the centre. See [Wide levels](/modding/wide-movement/). |
| `KP_DRAFT_MOVE_VALUES_1` | `game/kp_move_values.h` | Sixteen values for each player that the server's movement module reads. See [Movement values](/modding/move-values/). |
| `KP_DRAFT_MOVE_STATE_1` | `game/kp_move_state.h` | Reads and sets a player's movement state record. See [Movement modules](/modding/movement-modules/#state-library). |

Community Kingpin 1.24 replaces the three movement extensions (`KP_DRAFT_MOVE_STATE_1`, `KP_DRAFT_MOVE_VALUES_1` and
`KP_DRAFT_MOVE_WIDE_1`) with `KP_DRAFT_MOVE_1`, a single extension for movement that later releases add to. Wait for it
before you start new work with them. 1.24 does not offer the three old names. A game library built for 1.23 asks for them
and gets NULL. It still loads and runs, but it has no movement values, no state record and no wide levels. Rebuild it
with `KP_DRAFT_MOVE_1` to get them back.

## The railgun's colour { #rail-colour }

The railgun's shot is drawn in a colour that a game can choose for each shot. The colour is three decimal digits, red, green
and blue, each 0 to 9: `922` is red (the default), `292` green, `229` blue, `990` yellow, `999` white. To set it, a game
sends `svc_muzzleflash3` (3) in the same frame as the shot, before the shot's muzzle flash and `TE_RAILTRAIL`, with the entity
number set to the colour plus 1, and the flash number 2:

```
svc_muzzleflash3, short (colour + 1), byte 2
```

The colour applies to that frame only, so a game sends it with every shot that is not red. It colours the beam, the flare, the
light and the railgun's muzzle flash (`MZ_RAILGUN`) of that frame. The 1999 client ignores the message, and a server that does
not send it gives red shots. The protocol is unchanged (32). Community Kingpin reads it as the 1.2 community patch does.

## Layout strings: new tokens { #layout-tokens }

The status bar and the scoreboard are drawn from layout strings, which the game DLL sends. Community Kingpin reads four tokens that
the 1999 client does not, as the community patch does (credit: MonkeyHarris). A game DLL written for the 1999 client does not
send them, and a layout that does not use them is drawn as before. The 1999 client ignores them, and then reads their arguments
as tokens it does not know.

| Token | Arguments | What it does |
|---|---|---|
| `dt` | `rgb client text` | Draws a line of text at the current x and y, like `ds`: `rgb` is three digits, one each for red, green and blue (`0` to `9`, a tenth each). `client` is a client number: the line starts with that player's name, padded or cut to 13 characters, then `text`. A number outside 0 to 255, or a client with no name, gives `(unknown)`. |
| `yi` | `n` | After each `ds`, `dmstr` and `dt` line the current y moves down by `n` pixels, so a column of lines needs no `yt` before each line. 0 at the start of every layout. |
| `pica` | `percent` | The alpha of `picn` and `pic` pictures: 100 is solid. 75 at the start of every layout, which is the 1999 value. |
| `pic` | `stat` | Draws the picture the stat `stat` (8 to 31) holds, at the current x and y, at the `pica` alpha. Nothing is drawn if the stat holds no picture. The 1999 client ignores `pic`. |

The stats and the positions are those of the 1999 layouts: x and y come from `xl`, `xr`, `xv`, `xm` and `yt`, `yb`, `yv`.

The status bar string (`gi.configstring (CS_STATUSBAR, ...)`) goes to every client in one message, so it can be at most 1357
characters. A longer one is refused with a console line, `WARNING: configstring 7 of N characters not set`, and the string
the game set before stays (none at the start of a level, so no status bar is drawn). The status bars of the original game are well under the limit.

## Lag compensation { #antilag }

With `sv_antilag` on (the default; see [Lag compensation](/server-hosts/hosting/#antilag) for the settings) the server
compensates some of the game's traces for the shooter's lag. Nothing in `game.h` changes, and a game DLL that knows
nothing of it, the original one included, works as before.

**Which traces.** A `gi.trace` is compensated when all of these hold:

- `mins` and `maxs` are both zero or NULL (a point trace);
- the content mask has every bit of `MASK_SHOT` (`MASK_SHOT | MASK_WATER` too, so every trace of one shot sees the same
  players);
- `passent` is a player's entity (1 to `maxclients`) without `SVF_DEADMONSTER`;
- the shooter's client has told the server which update it shows. A client with `cl_nodelta 1` and a bot without a
  network client never do, so their shots are not compensated.

Player movement (`Pmove`, a box with `MASK_PLAYERSOLID`), volume traces and the traces of monsters are not compensated.

**What the trace sees.** For that one trace, every other player entity that is in use, solid and linked is where the
shooter saw it: its origin, `mins` and `maxs` of then (so a player who was ducking is hit as ducking). A player who was not
there then (not yet joined, or since respawned or teleported) is left out of the trace. A player whose box of then
would contain the trace's start stays where he is now for that trace. Monsters and other entities are never moved.
So the trace can pass through the place where a player is now, and stop where he was.

**What the game gets back.** Before `gi.trace` returns, every player is back where he is now, linked again. When the
trace hit a moved player (`ent` is that player):

- `endpos` is moved by how far that player has moved since, so the hit point lies on his body where he is now: blood,
  sparks and hit location match the body that takes the damage. `plane` is unchanged: for an entity hit, `plane.dist`
  is relative to the entity's origin, as in Quake II, so it holds for his body now as well.
- `fraction` is still that of the hit along the shot as it was clipped. Do not work out the hit point again from
  `start + fraction * (end - start)`; use `endpos`.
- A player's `linkcount` rises by up to two for each compensated trace: by two when he was moved, by one when he was
  left out, by none when his box did not change. A game that compares `linkcount` (to keep a `groundentity`, for
  example) can see a player change for a frame.
- Each player moved or left out is linked again at the end of the server's list for his part of the map, so
  `gi.BoxEdicts` can list the players in a different order than with `sv_antilag 0`.

**A game with its own compensation.** A game DLL that compensates lag itself registers the cvar `antilag` and sets it
to a non-zero value while its own is on; the server's then stays off for the game's traces, and the console says
`The game's own antilag is on: sv_antilag does nothing while it stays on`.
The server looks the cvar up at the first trace of each level that would be compensated, so register it in `Init`
or `SpawnEntities`. The server never changes `sv_antilag` for it.

## Test logs: `sv_lev`, `run_id` and `mark` { #test-logs }

A game library that writes a log of its own for a test session can tie its lines to the engine's
[log](/players/problem-reports/#last-run-log) through two cvars and one command. They are a convention between this
engine and game libraries, not an [extension](#extensions): a library uses them through the 1.21 game interface. On a
server without them (the 1.21 server, kpded2) the cvars read 0 and empty, and `mark` comes as the player's game sent it.

**`sv_lev`, the level's number.** A read-only cvar the server sets before it calls `SpawnEntities`: 1 for the first level
a server process runs, one more at every map load after it (`map`, `gamemap`, a loaded game). It never starts again from
1 while the process runs. Read it in `SpawnEntities`: `gi.cvar ("sv_lev", "0", 0)->value` (0: a server without it). Do
not count levels yourself: `map` loads the game library again, so a count of its own would start again. The engine's
lines of that level carry the same number as `lev`.

**`run_id`, the session's name.** `gi.cvar ("run_id", "", 0)`; empty means none. The command line sets it (`+set
run_id NAME`), or the player's `autoexec.cfg`; the console cannot change it. The engine accepts 1 to 64 characters of `A-Z`, `a-z`, `0-9`, `.`, `_` and
`-`, and logs `run=-` for any other value; apply the same rule before you use it in a file name.

**Frames.** The server's lines carry the server frame, `sv_frame`. The server calls `RunFrame` a few times before server
frame 1 (two frames to let the level settle, and those a loaded game needs); the `move.level` line of each level says how
many, as `game_frame_offset`. A game that counts its frames from 0 at `SpawnEntities`, one for each `RunFrame`, is at
frame `sv_frame + game_frame_offset` (a single-player game that was paused drifts from it). Lines written during
`SpawnEntities`, before the first `RunFrame`, are at frame 0. The offset counts the calls of this load only: a level
restored from a save (single player) whose game restores its own frame count is that many frames further on.

**`mark`.** When a player types [`mark`](/players/problem-reports/#marks), or presses a key bound to it, the server
passes it to `ClientCommand` as a plain client command, always in this one form, whatever the client sent:

- `gi.argv (0)` is `mark` and `gi.argc ()` is 3;
- `gi.argv (1)` is `n`, the player's mark number, in decimal: 1, 2, 3 and so on for each run of the player's game. A
  client that sends none (an older client) gives 0, unless its first word is a number that fits an int, which is then
  taken as `n` (`mark 5 apples` from Kingpin 1.21 gives 5 and `apples`);
- `gi.argv (2)` is the text: 0 to 120 printable ASCII characters, with no `"`; it may be empty;
- `gi.args ()` is `<n> "<text>"`.

Every mark a player sends during a game reaches the game library; only the engine's own log keeps fewer (four a second
for each player). A game library that does not handle `mark` does what it does with any command it does not know (the
original game says it as chat).

To join the logs, write in your mark's line the `run_id`, the `sv_lev`, your frame, the player's slot, `n` and the text.
The server's `mark` line has `slot`, `conn`, `lev`, `sv_frame`, `n`, `text`, `cut` and `pos`, the player's own has `n`,
`text`, `srv_frame` and `ack`: `run`, `lev`, the slot and `n` match the three logs, and the server's `sv_frame` against your frame
checks `game_frame_offset`.

- Do not answer a mark by making the client run `mark` (`stuffcmd`).
- Bind the key in the config your mod ships, such as `bind F8 "mark"` (Kingpin 1.21's `default.cfg` leaves F7 and F8
  free, and the engine binds neither). A `bind` the server sends does not reach a player who plays over KPNP, whose game
  runs only `play`, `cmd` and `disconnect` from the server's text; on a level with a
  [movement module](/server-hosts/hosting/#movement-modules) every player but the listen server's own plays over KPNP.

## Saved games { #saved-games }

A saved game is a folder under `save` in the game directory: `save\current` while playing, and a copy for each named
save. The engine writes two of its files; the game library writes the rest:

| File | Written by | Holds |
|---|---|---|
| `server.ssv` | the engine | a comment, the map command, and the latched settings (`deathmatch`, `skill`, `maxclients` and the like) |
| `<map>.sv2` | the engine | the map's configuration strings and which area portals are open |
| `game.ssv` | the game library (`WriteGame`, `ReadGame`) | the state kept between levels: the players' health, inventory and other persistent data |
| `<map>.sav` | the game library (`WriteLevel`, `ReadLevel`) | the entities of one level and the level's own state |

The engine gives the library a file name, and the library reads or writes that file itself. **A save belongs to the game
library that wrote it:** the engine does not open `game.ssv` or `<map>.sav`, and adds no version check, refusal or
conversion of its own. If you change your library in a way that changes its files, deal with the old files yourself:

- Put a stamp at the start of each file you write: a format version of your own, and what the layout depends on (the
  size of a pointer and of the structures written, for a library that writes its structures as they are in memory).
- When you read a file, compare the stamp. Convert a file you can convert. Refuse any other with an error message that
  says what is wrong (`gi.error`), before changing any game state.

A 64-bit library that writes the game's structures as they are in memory writes different files from the 32-bit
library, because pointers and many structures differ in size. For what players see, see
[Saved games](/players/saved-games/).
