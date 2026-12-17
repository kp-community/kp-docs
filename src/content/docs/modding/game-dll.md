---
title: "Writing a game DLL"
---

A game DLL (a server mod) can send a few things that Community Kingpin understands and the 1999 client does not: the extensions
kpded2 offers, the railgun's colour and new layout tokens. None of them changes the network protocol, which stays 32. The 1999
client ignores them, so the same server plays for both clients. For what players and server admins see, and what the client
downloads, see [Online play and compatibility](/modding/online/).

## Game DLLs written for kpded2 { #game-features }

kpded2 offers game DLLs a set of extensions, which a game switches on with the cvar `g_features`. This engine's server
(`kingpin.exe` as a dedicated or listen server) has some of them. With `g_features` 0, as the original game DLL leaves it, none
of this section applies and the server does what the 1.21 server did.

| Cvar | Default | Who sets it | Meaning |
|---|---|---|---|
| `sv_features` | 777 | read only | The extensions this server has, as a bit mask (the bits below). |
| `g_features` | 0 | the game DLL, in its `Init` | The extensions the game uses. Read only from the console. It is reset to 0 before the game's `Init` and when the game is unloaded. |
| `g_idle` | 0 | the game DLL | 1 suspends the game while the server is empty. Read only from the console. |
| `sv_uptime` | 0 | the server admin | 1 adds the key `uptime` to the server info sent to server browsers. |

| Bit | Name | What the server does |
|---|---|---|
| 1 | pov | The player a client looks through (`pov`, a client number, -1 none) is sent to that client without a model and not solid, so it does not block the view and its name is not shown under the crosshair. Its sounds and effects stay. |
| 8 | all disconnects | `ClientDisconnect` is called also for a client that never entered the game or was between levels. A client that connects again from the same address has its old connection ended first, with `ping` set to -1 ("reconnecting"). |
| 256 | team | The player's `team` is sent in the GameSpy player list, as `team_N`. |
| 512 | no entities | A client with `noents` set gets no entities, and no positioned effects or sounds. |

kpded2's other bits (country, variable frame rate) are not offered. The bits a game asks for are AND-ed with `sv_features`.
The server console shows the ones in use, `Game features: pov all-disconnects team no-entities`, and
`Game features not supported by this server: N` for requested bits it lacks.

**The `gclient_s` fields.** A game that sets pov, team or no entities keeps three fields directly after `ping` in its
`gclient_s`, in this order, as kpded2 expects: `int pov; int team; qboolean noents;`. The server reads a field only while its
bit is set. The engine's `game.h` does not list them, because the original game DLL does not have them.

**Detecting support.** In `Init`, read `sv_features` (`gi.cvar ("sv_features", "0", 0)`). Non-zero means a server with these
extensions; then set `g_features` with `gi.cvar_forceset` to the bits you use AND-ed with it. The same test works on kpded2, so
one code path serves both. Do not test the `version` cvar for this: this server's `version` reads `1.22`. Monkey Mod 2.0 as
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

This server always runs at 10 frames a second.

### The download list { #download-list }

For a game that set `g_features`, `gi.imageindex` works as on kpded2:

- Only a name that starts with `/pics/` becomes an image configstring. For any other name the call returns 0.
- Every name given while the level loads (leading slash removed) is offered for download, when `allow_download` is on. Not
  offered: a file in a PAK, a name without a directory, and a file the client does not download (see
  [which files](/modding/online/#what-the-client-downloads)). The last two print `WARNING: <file> will not be offered for download`. Up to 256 names; beyond that the console prints
  `WARNING: no room to offer <file> for download`.
- Every client downloads these files when it connects, the 1999 one too.
- The server offers them under the usual `allow_download` rules, which are server settings (`allow_download_players`,
  `allow_download_models`, `allow_download_sounds`, `allow_download_maps`; see [What turns downloads off](/modding/online/#download-switches)).
- The image names themselves reach the client when it enters the game, after the downloads: the server sends them in full
  packets, each as soon as the last was received, so a long list costs few round trips on a slow or lossy link.

With `g_features` 0, `imageindex` is unchanged.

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
the game set before stays (none at the start of a level, so no status bar is drawn); before, the server ended with a
`SZ_GetSpace` error. The status bars of the original game are well under the limit.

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
