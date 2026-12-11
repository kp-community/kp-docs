---
title: "Online play and compatibility"
---

**Works with:** Community Kingpin. Replacement files are client-side with either setup.

:::note[Online compatibility]
Community Kingpin does not change the network protocol (32), the demo format or the game API. It plays on 1999 servers and on
community servers such as kpded2, and 1999 clients play on its servers. For what players see on a kpded2 server, see
[Playing online](/players/online/).
:::
## What stays client-side

All replacement content is local to the player who installed it: PNG and JPEG textures, `hires/` files, `.glb` models,
`.props`, `.frames`, `.eject` ([casings](/modding/casings/): your own weapon only), `effects.props`, [sound sets](/modding/audio/#sound-sets)
and animation sound events. Other players do not see or hear it, and the server does not know about it.

What a replacement must keep, so that online play stays fair and consistent:

- **Frame counts.** A replacement model must have the original's frame count. The server sends frame numbers, and the renderer
  rejects a replacement with a different count.
- **Hit boxes.** They come from the original files on the server. A bigger or smaller replacement mesh does not change who gets hit.
- **Skin names.** The server and the player-setup menu choose skins by name.

## What the client downloads

The client asks a server for files it is missing, using the stock `download` request. Nothing new is sent on the wire. It asks for:

- **PAK files** named in the server's configstrings, before any other file (see [PAK files](#pak-files));
- **the map and the models** the server lists (`*` and `#` entries are skipped);
- **the skins named inside every model** of the map (`.md2` and `.mdx` files);
- **sounds**, under `sound/`. A name starting with `#` is a full path and is requested as it is. Per-model player sounds (names
  starting `*`) are skipped;
- **images** the server lists (a mod can add other files to this list, see [the download list](#download-list));
- **player models** the client lacks: the three body parts (`head`, `legs`, `body`), the eight weapon models and the three
  skins (head, body and legs, found through the model's `skinfolder.txt`). For a model whose parts had to be downloaded, the
  model's `skinfolder.txt` and `extras.txt` are asked for as well, and so are the extras models that the player's variant selects;
- **the sky**: the six `env/<sky>` faces (`rt`, `bk`, `lf`, `ft`, `up`, `dn`) and the `winrefl` image, all `.tga`;
- **the map's textures**, as `textures/<name>.tga`.

Also:

- Names with spaces are sent in quotes, so models such as `w_grenade launcher.mdx` are found. The 1999 client sent them
  unquoted, and the server read only the first word.
- A file the server says it does not have is not asked for again in the same connection.
- No directory is made until data arrives.
- Downloads are not written into a recorded demo.
- `download_main 1` (the default): `maps/` downloads go to `main`. Files under `players` always go to `main`.
- `skinfolder.txt` and `extras.txt` are read through the file system, so player models inside a pak work. The extras parser
  keeps the 1999 grammar and drops groups above 4.
- With `allow_download_players` set to 0, the client does not download `players/` files or `.tga` files under `actors/`.

A client **never requests** `.png`, `.jpg`, `.glb`, `.props`, `.frames` or `.ogg` files, nor anything under `music/`. Servers
do not distribute replacements.

## Async render and network

With `cl_async 1` (the default) the frame rate is limited by `r_maxfps` (default 120, 0 = no limit), and the command rate is
`cl_maxfps` (default 90). A command is also sent at once when you press fire. While nothing is pressed,
moved or turned, about 20 commands a second are sent: one as soon as each server update arrives, so that the server measures
your ping correctly, and one in between. The server sees the same movement as with `cl_async 0` at the same `cl_maxfps`. Timedemos, and every state
before the game is running (including connecting), use the synchronous path: one command per frame, at `cl_maxfps`.

## Entity limits

| Limit | 1999 | Now |
|---|---|---|
| Entities per frame the client can show (`MAX_ENTITIES`) | 128 | 256 |
| History of entity states for delta frames (`MAX_PARSE_ENTITIES`) | 1024 | 2048 |
| Default `rate` | 4000 | 25000 |

More history means fewer "Delta parse_entities too old" errors on busy servers.

## Fairness { #fairness }

Replacement content is client-side, so a few properties can give a player a visual advantage.

:::caution[Be careful with these]
These properties can change visibility. The engine does not switch them off online: the property code has no such check.
Use them in single-player, in demos, or on servers that allow them.

- `alpha = blend` or `mask` on world textures and models (see-through walls or props)
- `lighting rgb`, `lighting min`, `lighting fullbright`, `lighting dim` (brighter models in the dark)
- effect `alpha`, `size`, `lifetime`, `fade near`, `fade far` (thinner smoke, less fire)
- `dlight` on world surfaces
:::
Sound sets cannot extend hearing: every layer keeps the original sound's distance attenuation, so a set is never audible
further away than the 1999 sound. A `fade in` or `fade out` only shapes the sound inside that range. Louder files were always
possible by replacing a WAV, and are no different now. A `mute sound` line silences only a sound from your own player, and
only while your own view weapon declares events that replace it.

## Public server list (servers.txt) { #servers-txt }

The Join Server menu also lists the servers named in `servers.txt`, a text file in the game's base directory (next to
`kingpin.exe`). The cvar `cl_serverlist` names another file, as a path relative to the base directory or an absolute path. An
empty value turns the list off. If the default `servers.txt` is missing, nothing is said. If you set another name and the file is
missing, the console says so.

**The addresses in `servers.txt` are GameSpy query ports, not game ports.** These servers ignore the Quake II `info` and
`status` packets. They answer a plain UDP datagram `\status\` (no `0xffffffff` header) with a key/value string. The client sends
that to each address and lists the server at its **game** address: the reply's `hostport`, or, only when `hostport` is missing,
the query port plus 10. A reply may come in several datagrams (`queryid` N.M; the last one ends with `\final\`) and may carry
player lists. The client merges the parts and shows the server from the first datagram on.

```text
// public servers (query ports)
203.0.113.7:31500      # a comment after the address is fine
play.example.com:31500
198.51.100.2           # no port: 31510 is queried
```

- One `host[:port]` per line: an IPv4 address or a host name. Blank lines, whole-line `//` and `#` comments, comments after an
  address and spaces around an entry are ignored.
- A line that is not an address is reported on the console once, with its line number (`servers.txt:12: ...`), and skipped. The
  same line is not reported again until the file changes. A repeated entry is reported and ignored. Up to 256 entries are used;
  more are reported. A file larger than 1 MB is not read.
- An address listed twice is queried once. A server reached by two routes (broadcast or address book, and `servers.txt`)
  appears once, by its game address. The file is read again at every refresh, so you can edit it while the game runs and press
  "refresh server list".
- The menu keeps up to 128 servers and shows as many rows as fit the screen (up to 40). A row shows the name, the map, the
  players, the game type (GameSpy replies only) and the ping. Servers are ordered by ping; one without a measured ping comes
  last, in arrival order. Servers that do not answer are not listed. The ping is the time from sending the query to the first
  reply datagram of that address. Up, down, Page Up, Page Down and the mouse wheel scroll; Enter connects.
- The address book menu is unchanged.

## Faster downloads { #fast-downloads }

The 1999 client was slow for three reasons, all in the client:

1. It asked for **one** 1 KB chunk per rendered frame. At 60 frames per second (vertical sync) that is 60 KB/s at best.
2. Its frame rate during a download was limited by `rate` and `cl_maxfps`.
3. It allowed only a number of chunks in flight proportional to `rate` (`rate * 0.00125`), so on a link with a long round trip
   the window was the limit.

Now a download is served on **every pass of the main loop**, before any frame limit: the client reads the server's packets as
soon as they arrive. It **sends** at most `download_pps` packets a second (60 by default). kpded2 servers kick a client that
persistently sends more than their `sv_maxpps` (kpded2's readme suggests 120). Every packet of the client goes through the
download loop while a download runs (requests, queued commands and the keep-alive), so that number is the whole client's rate.
Each packet carries up to four `nextdl2 N` requests (1 KB chunks), or on a kpded2 server one `nextdl2 a b c` (three chunks of
1366 bytes): a batch of about 4 KB.

How often a batch goes is paced in KB/s. The pace starts at 100 KB/s. It is held to the server's cap (250 KB/s unless a kpded2
server says otherwise) and to `max_download_rate`. It follows the loss (requests asked for again, divided by requests): it grows
while the loss is low, faster until the first loss. At a loss of 10% or more it is cut by that share, by up to a fifth, and never
goes below 60 KB/s. A chunk that has not arrived after the last measured round trip plus 50 ms (2 s before the first
measurement) is asked for again. A late or repeated packet that carries a download chunk is used instead of thrown away.

While a download runs, the main loop is not paced to `cl_maxfps` or vertical sync, and the screen is drawn every 50 ms (for the
progress display). The receive buffer of the UDP socket is 256 KB, so a slow frame does not drop packets. The `rate` cvar does
not limit the download.

| Cvar | Default | Saved | Meaning |
|---|---|---|---|
| `max_download_rate` | 0 | yes | Bytes per second the client may request. 0 = no limit of its own (the pacing above still applies). It limits only download traffic. |
| `download_pps` | 60 | yes | Packets per second the client sends while downloading, 10 to 250. A value of 0 or less means 60; other values outside the range are clamped, and the console says so. Keep it well under the server's `sv_maxpps`. |
| `net_compress` | 1 | no | 1 = tell kpded2 servers that this client takes compressed packets and the kpded2 download form (`cmp=1`, see below). 0 = do not, so the server sends the 1999 forms. The name and default match the community patch. |

How fast a real download is also depends on the server (kpded2's `sv_bandwidth`).

Servers that use the old one-block-at-a-time `download` / `nextdl` protocol (not Kingpin 1.21) are served as fast as each block
arrives. `max_download_rate` applies there too.

### kpded2: larger and compressed downloads, compressed packets { #kpded2 }

**What kpded2 sends differently** when `net_compress` is not 0:

- **svc_xdownload (26)** instead of `svc_pushdownload` (24): `[short len] [long id] [long blk]`, and in the first packet of a
  file (`blk <= 0`) also `[long size] [long usize]`, then `len` bytes. `id` is the `download5` id. The file goes in chunks of
  **1366 bytes** (1024 before). The first packet carries chunk 0, and `-blk` is the resume point in KB. With `usize != 0` the
  chunks are a **raw DEFLATE stream** (RFC 1951, no zlib header; the server's `sv_compress_downloads` level) of `size` bytes whose
  output is the file from the resume point on, `usize` being the whole file's size. With `usize == 0` they are the file's bytes.
  The client asks for chunks with `nextdl2 a b c` (three per packet), keeps them in order, decodes the stream as it arrives and
  writes the file as it goes, so an interrupted download resumes from what was written.
- **svc_cpacket (25)**: `[short len]` and `len` bytes of raw DEFLATE. The output (up to 64 KB) is a run of ordinary server
  messages, parsed as if they had come in the packet (the gamestate, `sv_compress`). A demo recorded on such a server keeps these
  packets as they came. The 1999 client cannot play such a demo. This engine and the community patch's client can.

**The in-game check.** On a kpded2 server with `net_compress 1` the console shows, when a file starts:
`kpded2 download: maps/xyz.bsp, 1234 KB, compressed to 567 KB` (or `uncompressed` when the server's `sv_compress_downloads` is 0),
and when it ends: `kpded2 download: maps/xyz.bsp complete, 1234 KB in 6.1 s (567 KB sent, 93 KB/s)`. When the server compresses
the gamestate: `kpded2: the server sends compressed packets (net_compress)`. A 1999 server or `net_compress 0` gives none of these
lines (the download then runs in 1 KB chunks). `developer 1` adds `kpded2: download rate cap ...` when the server sends its cap.

**Errors are reported.** A chunk of the wrong size, a stream that does not decode or decodes to another size, or a file that
cannot be written stops that file with `Download of <file> failed: <why>`. Its partial file is removed, as it may be wrong, and
the next file is asked for. A compressed packet that does not decode drops the connection with `Packet decompression error (...).
Set net_compress 0 and connect again to play without compression.`

**Other behaviour:**

- A partial download file whose length is not a whole number of KB is cut back to the last whole KB before it is resumed,
  because the server resumes by KB.
- A 1 KB chunk is taken even when its request time was cleared.
- A failed temp-file open does not lose the parser's place in the packet.
- A send error (such as WSAENOBUFS) is reported on the console and does not drop the connection.


## Hosting: game DLLs written for kpded2 { #game-features }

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
one code path serves both. Do not test the `version` cvar for this: this server's `version` stays `1.21`. Monkey Mod 2.0 as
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
- **Coloured text.** On kpded2 a mod can add colour bits to the print level. The line prints normally and chat still plays its
  sound, but the colour is not drawn.

This server always runs at 10 frames a second.

### The download list { #download-list }

For a game that set `g_features`, `gi.imageindex` works as on kpded2:

- Only a name that starts with `/pics/` becomes an image configstring. For any other name the call returns 0.
- Every name given while the level loads (leading slash removed) is offered for download, when `allow_download` is on. Not
  offered: a file in a PAK, a name without a directory (the call returns 0 and nothing is printed), a name with `..`, and
  `.dll`, `.so` or `.exe` files. The last two print `WARNING: <file> will not be offered for download`. Up to 256 names; beyond that the console prints
  `WARNING: no room to offer <file> for download`.
- Every client downloads these files when it connects, the 1999 one too.
- The files are downloaded under the usual `allow_download` rules (`allow_download_players`, `allow_download_models`,
  `allow_download_sounds`, `allow_download_maps`).

With `g_features` 0, `imageindex` is unchanged.

## PAK files and `redownload` { #pak-files }

**Which PAK files.** At the start of the precache the client looks at every configstring of the server. Each name ending in
`.pak` (up to 16, repeats in any case dropped) is downloaded **before** any other file, so files that are inside the PAK are not
requested one by one. The 1999 protocol has no PAK offer of its own, so the client takes the names from the configstrings of any
slot. How a server should announce PAK files is not settled.

**Where the client looks.** Only the mod's directory is checked for an existing PAK, and for any other file in the root of the
mod directory (a name without a `/`). A copy of `pak1.pak` in `main` does not stop the mod's `pak1.pak` from being downloaded.
Files with a path (`maps/...`) are found as before, anywhere in the search path.

**`redownload`** is for use after being kicked for a different map version or for old files. It reconnects to the last server
and downloads again.

- `redownload` alone: the map whose version differed (the engine remembers its name when it raises that error) is moved to a
  backup, and **every PAK the server offers** is downloaded again.
- `redownload <file>`: also moves `<file>` (a path below the game directory, such as `maps/kpdm2.bsp`) to a backup first. The
  command looks for the file in the mod directory and in `main`. It refuses a path with `..`, a leading slash or a drive letter.
- **Nothing is deleted and nothing is silent.** A stale file becomes `<file>.bak` (`.bak1`, `.bak2` ... up to `.bak99` when that
  is taken), and the console says so. A map that is inside a PAK cannot be replaced by a download, and the console says that.
- A PAK that is **in use** cannot be moved while the game runs. The new one is downloaded as `pakN.pak.new`. The next start of
  the game moves the old one to `pakN.pak.bak` and puts the new one in place, and says so on the console. Restart Kingpin to use it.
- The client does not read the server's wording of the kick, so `redownload` cannot tell which PAK was old. It refreshes all the
  PAK files the server offers.

## Server list from the master server { #master }

The Join Server menu can ask a master server for a live list. The default master is `master.kingpin.info`. The protocol is the
public GameSpy list protocol:

1. The client connects by TCP to **port 28900**.
2. The master speaks first: `\basic\\secure\XXXXXX` (6 letters, a new challenge each time).
3. The client answers `\gamename\kingpin\gamever\1.21\location\0\validate\<8 characters>\final\` and
   `\list\\gamename\kingpin\final\`.
4. **The validate string is required.** With a wrong one, or none, the master closes the connection without a word. It is the
   GameSpy "secure" answer: the challenge encrypted with the game's key, using the public algorithm (the "gsmsalg" / `gsseckey`
   function with enctype 0, as published by Luigi Auriemma). The game key for `kingpin` is `QFWxY2`, from the public list
   `gslist.cfg` on aluigi.org. For the challenge `TXKOAT` the answer is `wwke+FSs`.
5. The reply is `\ip\a.b.c.d:port\ip\...\final\`: plain text, one entry per server. Then the master closes the connection. The
   addresses are the servers' **query ports**, the same kind as in `servers.txt`: a `\status\` query to them answers with
   `hostport`, the game port.

What the game does when you press "refresh server list", and when the Join Server menu opens:

1. The servers of `servers.txt` are queried **at once**, so the menu fills while the master is asked.
2. The master is asked in a background thread, so the game does not wait. The limits are 6 s to connect, 6 s for the greeting and
   12 s in all. When the list arrives, the servers not queried yet are queried. A refresh that comes less than 5 seconds after
   the last one does not ask the master again.
3. A complete list (one that ended with `\final\`) is saved to the file named by `cl_serverlist`: it is written to
   `servers.txt.tmp`, the old file is moved to **`servers.txt.bak`** (the one before it is dropped), and the new one is renamed in
   place. An unchanged list is not written again. A cut-off list is used for this refresh but **not saved**, so a bad answer never
   replaces a good file.
4. When the master cannot be reached (no connection, no answer, an empty or refused reply), the console says why, and
   `servers.txt` stays as it is and is used.

`servers.txt` is rewritten by the game. Put servers you want to keep in a second file and point `cl_serverlist` at it, or keep a
copy of your own. The previous version is in `servers.txt.bak` only until the next change.

| Cvar | Default | Saved | Meaning |
|---|---|---|---|
| `cl_master` | `master.kingpin.info` | yes | The master server, `host` or `host:port` (default port 28900). Empty = no master; only `servers.txt` is used. |

## Builds and the 1999 modules

The engine and the renderer each have two interfaces: the 1999 one and an extended one. The engine loads a renderer through the
extended interface when the renderer has it. Otherwise it uses the 1999 interface and every extension is off, so the 1999
`ref_gl.dll` runs in the modern engine with the original features only. The modern `ref_gl.dll` also runs in the 1999
`kingpin.exe`, again without the extensions. Features that need both sides, such as the animation layer and coloured console
text, work only with the modern engine and the modern renderer together.
