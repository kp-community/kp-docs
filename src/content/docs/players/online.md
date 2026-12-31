---
title: "Playing online"
description: "The server list, servers above 10 frames a second, downloads, and the settings that go with them."
---

Community Kingpin plays on original Kingpin 1.21 servers and on kpded2, the community's dedicated server. You don't need to set
anything up.

## The server list { #server-list }

The Join Server menu lists public servers from two places:

- the master server, `master.kingpin.info`, which the game asks for the live list when the menu opens and when you press
  "refresh server list";
- `servers.txt`, a text file in the Kingpin folder. The game saves the master's last complete list there, so the menu
  fills at once, and still has servers when the master cannot be reached (the console then says why).

It also lists the servers of your address book and those on your own network, as the original game does. A server found
in more than one of these appears once.

- A row shows the players (`n/m`), the ping and the name. Servers are ordered by their players, most first, then by
  name; with a server selected, the status line shows its address. Up, Down, Page Up, Page Down and the mouse wheel
  scroll; Enter connects.
- Servers that do not answer are not listed. While the menu is open, the ones that have not answered are asked again, so
  one lost packet does not leave a server out.
- The menu keeps up to 128 servers. When it is full, servers with fewer players are not shown, and the console says so.
- A new search, which clears the list and asks the master server, happens at most once every 60 seconds. Before that,
  opening the menu again or pressing "refresh server list" keeps the servers listed and measures their pings again. The
  console command `pingservers` follows the same limit.

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `cl_master` | `master.kingpin.info` | yes | The master server, `host` or `host:port` (default port 28900). Empty = no master; only `servers.txt` is used. |
| `cl_serverlist` | `servers.txt` | no | The file of servers: a path relative to the Kingpin folder, or an absolute path. Empty turns the list off. |

### A list of your own { #servers-txt }

The game rewrites `servers.txt` each time the master sends a complete list, and keeps the version before as
`servers.txt.bak`. To keep servers of your own, put them in a second file and point `cl_serverlist` at it:

```text
// my servers (query ports)
203.0.113.7:31500      # a comment after the address is fine
play.example.com:31500
198.51.100.2           # no port: 31510 is queried
```

- One `host[:port]` per line: an IPv4 address or a host name. Blank lines and `//` and `#` comments are ignored. A line
  that is not an address is reported on the console once, with its line number, and skipped. Up to 256 entries are used.
- **The port is the server's GameSpy query port, not its game port.** The game asks that port, and lists the server at
  the game port the server answers with.
- The file is read again at every refresh, so you can edit it while the game runs.

The search also asks the address book: the cvars `adr0` to `adr126` (the original game used `adr0` to `adr15`). The
address book menu shows and edits nine of them; set the others in the console (`set adr20 203.0.113.7:31510`), and put
that line in `main\autoexec.cfg` to keep it.

## Servers above 10 frames a second { #kpded2 }

Some servers update the game more than 10 times a second, so other players move more smoothly: kpded2 servers, and
Community Kingpin servers with `sv_fps` above 10 (see [Frame rate](/server-hosts/hosting/#frame-rate)). This is
automatic. When you join one, the console says (with `kpded2:` on a Community Kingpin server too):

- `kpded2: the server runs at N frames a second`
- `kpded2: N updates a second`, which is what the server is sending you.

| Setting | Default | Meaning |
|---|---|---|
| `cl_updaterate` | 0 | Updates a second to ask for. 0 is as many as the server offers. Set a lower number, such as 20, if your connection can't keep up. |
| `nocurse` | 0 | 1 asks for no cursing sounds, in mods that have them. |

The server can send fewer updates than you asked for: a `rate` below 15000 keeps you at 10 a second (the default, 25000,
is enough), as does a server that holds every player's `rate` lower (see [Players' rate](/server-hosts/hosting/#rate)),
and a connection that keeps losing updates is moved down a step. This lasts until you change
`cl_updaterate` or connect again; raising `rate` alone does not undo it. At N updates a second the server lets you use
up to N/10 times your `rate`; a Community Kingpin server counts a `rate` above 15000 as 15000, so at 40 updates that is up
to 60000 bytes a second.

The console command `sinfo` shows the server's rate and yours, each with its interval. On a Community Kingpin server, for
example: `Server: 40 frames a second (25 ms)` and `You: 40 updates a second (25 ms)`.

A demo recorded at more than 10 updates a second plays correctly in Community Kingpin, but not in the original game.

## Lag compensation { #antilag }

Community Kingpin servers compensate for lag by default (`sv_antilag`, shown in the server's info): the server checks
your bullets against the other players where you saw them. On such a server, aim at the player you see, not ahead of
him. See [Lag compensation](/server-hosts/hosting/#antilag) for what the server does.

## Maps that can't be played over the network { #network-play }

A server can run a map that the original Kingpin 1.21 cannot load: a map in the QBSP layout, a map with more than 256
areas, or one beyond the original game's counts or lightmaps (see [Maps (QBSP)](/modding/maps/#network-limits)). Kingpin's original
network protocol cannot carry such a map, so the server refuses you when you ask to join: `This client can't play the map
NAME over the network.` The game asks again every three seconds, showing the message each time, until you type
`disconnect` or join another server.

If the message ends with ` (kpnp=1)`, the server also accepts KPNP, the new network protocol being tested, and Community
Kingpin joins it over KPNP (in a build made with KPNP) as long as `cl_kpnp` is 1, its default: if you set it to 0, type `cl_kpnp 1` and connect again. The map must already be
installed on your machine, or the server must send it: a map you lack is fetched in the same connection
(see [Downloads over KPNP](#kpnp-downloads)). When the server does not send it (it has map downloads off, keeps the map in a PAK
file, or the map's name cannot be listed), the game leaves the server and says why, for example `the map maps/NAME.bsp is not
installed`. See [the troubleshooting entry](/players/troubleshooting/#kpnp-file-leave).

If you are already playing when the server changes to such a map: connected over KPNP, you stay and load the new map;
otherwise you get the message and are disconnected. A map network clients can play joins as usual.

When you play a map of more than 2,040 areas on your own machine, closed doors hide the first 2,040 areas only; the rest
count as visible through doors, which can cost frame rate on such a map and never changes the picture. Over KPNP this
limit does not apply. The detail is on the mappers' page, [Maps (QBSP)](/modding/maps/#limits).

A game played over KPNP can be recorded with `record NAME` into a `.kpnp` demo and played back with `demomap NAME.kpnp`;
the original Kingpin 1.21 cannot play it. See [Demos of a KPNP game](/players/demos/#kpnp-demos).

## Frame rate and network rate { #async }

With `cl_async 1` (the default) the picture and the network run at their own rates: the frame rate is limited by
`r_maxfps` (default 120, 0 = no limit), and your movement is sent to the server `cl_maxfps` times a second (default 90),
and at once when you press fire. The server sees the same movement as with `cl_async 0`, the original game's loop, where
the frame rate is `cl_maxfps` too.

The view also follows the server's updates smoothly (`cl_async_smooth 1`, the default): recoil, pain kicks and zoom ease
from one update to the next instead of stepping. `cl_async_smooth 0` turns that off for comparison. Demos are not eased;
they follow the recording. The settings are on [Settings](/players/settings/#network-and-frame-rate).

`rate` is the most bytes a second you ask the server to send you. Over KPNP the game asks for 40000 while `rate` is at its
default (25000, which is what it asks of servers of Kingpin's original network protocol): a crowded fight needs more than
25000 to show every player and moving thing in each update. Set `rate` lower if your connection cannot take that much, for
example `rate 15000`; any value other than the default is asked for as it is. A change during a game reaches a KPNP server at
once. While the game fetches a level's files over KPNP it asks for more (`max_download_rate`, or as much as the server can
send when that is 0), and goes back to the rate when they are in.

Connected over KPNP to a server that runs faster than 10 frames a second (`sv_fps`), you are sent an update in every frame
the server runs, whatever your `rate`: KPNP keeps each update within your `rate` itself.

## Movement modules { #movement-modules }

Some servers run their own player movement, as a movement module (a small WebAssembly file; see
[Movement modules](/modding/movement-modules/) for modders). To play on such a server, your game has to move you with the
same module, so it downloads the module when it joins, over KPNP, Community Kingpin's new network protocol. Without the
module you cannot play there, as you could not fly a jetpack without the jetpack's code: the server lets in only players
whose game runs its module.

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `cl_movecode` | 1 | yes | 1 lets your game download a server's movement module and predict with it. 0 never asks for one: your game fetches no module, and a server that runs one does not let you join. |

- **Where modules are kept.** In the `kpmove` folder of the game folder you play in, under a name made from the file's
  checksum. A downloaded module stays there for good; deleting the file only makes your game fetch it again.
- **When one runs.** Never because it is there: your game runs a module only when the server's level names that exact file
  (by its SHA-256), the file's own checksum matches, and the file passes the game's checks. A file of the same name with
  other content is never replaced or run.
- **What a module can do.** Move you, in the world the game answers for it. It cannot read files, use the network, see other
  players or change your settings, and it runs in a sandbox. Set `cl_movecode 0` if you do not want to run a server's code
  at all; servers that run a module then turn you away.
- **Who can join.** A server that runs a module lets in KPNP clients with `cl_movecode 1`, and the player of a listen
  server on its own machine. It refuses the original game, any client that joins over the original protocol, and KPNP
  clients with `cl_movecode 0` or without movement modules, with the line
  `This level needs movement-module support: use a Community Kingpin client over KPNP with cl_movecode 1.`
  A server whose module declares its own movement types or a state record also refuses Community Kingpin clients too old
  to run it, with `This server's movement module needs a newer Community Kingpin client.`: update your game.
- **When your game cannot get or run the module.** It leaves the server with the line
  `this client cannot run the level's movement module kpmove/<name>.wasm:` and the reason.
- **Demos.** A demo is played without prediction, as before, and never stops for its movement.

What these lines mean, and what to do, is on [Troubleshooting](/players/troubleshooting/#movement-support).

## Downloads { #downloads }

When you join a server, the game downloads the files you lack: the map, its models, skins, sounds, sky and textures,
other players' models and skins, and the server's PAK files, which come first. Downloads are not held back by `rate`,
your frame rate or vertical sync, and an interrupted download carries on from where it stopped.

- The game downloads only the types of file it uses (maps, models, pictures, sounds, PAK files), each into its own
  folder. For any other file the console says `Refusing to download <file>: the game does not download a file of that
  name or type`. A PAK file that was downloaded provides only files of those types; a PAK you put in the folder yourself
  is used whole.
- A PAK file downloaded while you join a server is used from the next start of the game.
- With `download_main 1` (the default), maps, textures, skies and sounds go to `main`, so every mod can use them. Player
  models always go to `main`.
- The only download switch you have is "download skins" in player setup (`allow_download_players`): off, your game does
  not ask for player models and skins. The other `allow_download` cvars are settings for a server and have no effect on
  your own downloads.
- kpded2 does not send `hires/` files to Community Kingpin. The ones you already have still work.
- A server can also offer a model in a new format (a `.glb` or `.md3` file). Over Kingpin's original network protocol the
  game downloads one only for a model you have no `.mdx` or `.md2` of, anywhere. The original protocol never replaces a model
  you have, and a server that has both `X.mdx` and `X.glb` gives you the `.mdx` only. A `.glb`, `.md3`, `.frames` or `.eject`
  file in a PAK file that was downloaded is used only while no `.mdx` or `.md2` of that model exists.
  A player on the original Kingpin 1.21 is sent no such model: the original game cannot draw one, so it does not see that model and stays in the game.

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `max_download_rate` | 0 | yes | The most bytes per second to download. 0 = no limit of your own. It limits only downloads. |
| `download_pps` | 60 | yes | Packets per second the game sends while downloading, 10 to 250. kpded2 servers kick clients that keep going over their `sv_maxpps`, so stay well under it. |
| `net_compress` | 1 | no | 1 = take compressed data from servers that offer it: kpded2's faster downloads, and the game's data as you join. 0 = the original kind. |

The speed also depends on the server. kpded2 can compress files before it sends them. The console shows each one as it starts and ends:

- `kpded2 download: maps/xyz.bsp, 1234 KB, compressed to 567 KB`
- `kpded2 download: maps/xyz.bsp complete, 1234 KB in 6.1 s (567 KB sent, 93 KB/s)`

It says `uncompressed` when the server has compression off (`sv_compress_downloads 0`).

### Downloads over KPNP { #kpnp-downloads }

In builds made with KPNP (`cl_kpnp 1` on a server that takes KPNP, the new network protocol being tested), the files come in
the same connection as the game:

- The server lists the files of the level, and the game fetches the ones you lack. A file you already have, with the same
  content, is not fetched. An interrupted download carries on from where it stopped.
- **Downloads go into your game folder and stay there**, as over the original protocol: into the folder of the mod you
  play, or `main` when you play no mod. They are your files from then on, used in every game in that folder, single player
  included, until you delete them. While a file arrives it is `<file>.tmp` beside where it goes; one left by a quit is
  carried on from at the next connect, and can be deleted. Two copies of the game in one folder should not download at
  once: they write the same `.tmp` files, and both downloads fail.
- **A file you have is never replaced.** If you have a file of the same name as one the server lists, with other content (a
  texture, a sound), yours is kept and used, also on that server. If it is the map, the game leaves the server and says
  `Local maps/NAME.bsp differs from the server's: redownload keeps yours as a backup and fetches the server's`: type
  `redownload` to play the server's (see [`redownload`](#redownload)). A server that does not send the map (map downloads
  off) cannot give it to you after a `redownload`, so the game leaves with `needed file not held: maps/NAME.bsp` instead.
- **New models.** The server lists a `.glb` or `.md3`, with its `.frames` and `.eject` files, only for a model that has no `.mdx`
  or `.md2` original on the server, and the game fetches it only for a model you have no original of either. A server never
  replaces a model you have, and your own replacements are yours alone. `.props` files are never downloaded. `r_gltf` (for a
  `.glb`) or `r_md3` (for an `.md3`) decides whether a fetched model is drawn.
- **Not fetched over KPNP:** `.pak` files, player models and skins. Use your own.
- The files you fetch from the servers at one IP address add up to at most 1 GiB, for as long as the game runs; several
  servers at one address share it, and a file fetched again counts again.
- The loading screen and the console show the file being fetched, as for the original protocol (`<file>: 120k / 800k (15%)`).

### If a download fails { #if-a-download-fails }

- **`Download of <file> failed: <why>`**: the file arrived damaged or could not be written. The partial file is removed and the
  next file is downloaded. Connect again to retry it. Over KPNP the same line appears, with the reasons `it could not be
  written` (the disk is full or not writable, or a file of that name was there, which is kept), `a file of that name is
  there now` (one appeared while it arrived: that one is kept), `its bytes on disk are not the server's` (the file changed
  on disk while it arrived), `its name is too long` (the game folder's path and the file's name together are too long),
  `it is not a new model's` (a `.glb` or `.md3`, or its `.frames` or `.eject`, whose model turned out to have an `.mdx` or
  `.md2` original in the server's list, or whose own model could not be fetched) and `it could not be asked for`; if the
  server needs the file for the level, the game leaves the server (see [the troubleshooting entry](/players/troubleshooting/#kpnp-file-leave)).
- **`Packet decompression error`**: the connection is dropped. Type `net_compress 0` and connect again.
- **`The server sends compressed packets (net_compress 0 turns them off).`**: not an error. It appears once per connection, when the
  server first sends you compressed data: the game's data as you join, or a download.

### `redownload` { #redownload }

**`redownload`** is for use after being kicked for a different map version or for old files. It reconnects to the last server
and downloads again.

- `redownload` alone: the map whose version differed (the engine remembers its name when it raises that error) is moved to a
  backup, and **every PAK the server offers** is downloaded again.
- `redownload <file>`: also moves `<file>` (a path below the game directory, such as `maps/kpdm2.bsp`) to a backup first. The
  command looks for the file in the mod directory and in `main`. It refuses a path with `..`, a leading slash or a drive letter.
- **Nothing is deleted and nothing is silent.** A stale file becomes `<file>.bak` (`.bak1`, `.bak2` ... up to `.bak99` when that
  is taken), and the console says so. A map or file that is inside a PAK cannot be replaced by a download, and the console
  says that: a mod's map or file that replaces one of the game's reaches you only inside the mod's PAK.
- **Over KPNP** it works the same way: after `Local maps/NAME.bsp differs from the server's`, `redownload` moves your map to a
  backup, connects again and fetches the server's. PAK files are not downloaded over KPNP, so there is nothing more to
  refresh. What is fetched again counts against the 1 GiB again.
- A PAK that is **in use** cannot be moved while the game runs. The new one is downloaded as `pakN.pak.new`. The next start of
  the game moves the old one to `pakN.pak.bak` and puts the new one in place, and says so on the console. Restart Kingpin to use it.
