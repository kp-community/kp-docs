---
title: "Playing online"
description: "The server list, kpded2 servers, downloads, and the settings that go with them."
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

## kpded2 servers { #kpded2 }

Some kpded2 servers update the game more than 10 times a second, so other players move more smoothly. This is automatic. When
you join one, the console says:

- `kpded2: the server runs at N frames a second`
- `kpded2: N updates a second`, which is what the server is sending you.

| Setting | Default | Meaning |
|---|---|---|
| `cl_updaterate` | 0 | Updates a second to ask for. 0 is as many as the server offers. Set a lower number, such as 20, if your connection can't keep up. |
| `nocurse` | 0 | 1 asks for no cursing sounds, in mods that have them. |

The server can send fewer updates than you asked for, for example if your `rate` is below 15000.

A demo recorded at more than 10 updates a second plays correctly in Community Kingpin, but not in the original game.

## Frame rate and network rate { #async }

With `cl_async 1` (the default) the picture and the network run at their own rates: the frame rate is limited by
`r_maxfps` (default 120, 0 = no limit), and your movement is sent to the server `cl_maxfps` times a second (default 90),
and at once when you press fire. The server sees the same movement as with `cl_async 0`, the original game's loop, where
the frame rate is `cl_maxfps` too.

The view also follows the server's updates smoothly (`cl_async_smooth 1`, the default): recoil, pain kicks and zoom ease
from one update to the next instead of stepping. `cl_async_smooth 0` turns that off for comparison. Demos are not eased;
they follow the recording. The settings are on [Settings](/players/settings/#network-and-frame-rate).

## Downloads { #downloads }

When you join a server, the game downloads the files you lack: the map, its models, skins, sounds, sky and textures,
other players' models and skins, and the server's PAK files, which come first. Downloads are not held back by `rate`,
your frame rate or vertical sync, and an interrupted download carries on from where it stopped.

- The game downloads only the types of file it uses (maps, models, pictures, sounds, PAK files), each into its own
  folder. For any other file the console says `Refusing to download <file>: the game does not download a file of that
  name or type`. A PAK file that was downloaded provides only files of those types; a PAK you put in the folder yourself
  is used whole.
- With `download_main 1` (the default), maps, textures, skies and sounds go to `main`, so every mod can use them. Player
  models always go to `main`.
- The only download switch you have is "download skins" in player setup (`allow_download_players`): off, your game does
  not ask for player models and skins. The other `allow_download` cvars are settings for a server and have no effect on
  your own downloads.
- kpded2 does not send `hires/` files to Community Kingpin. The ones you already have still work.

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `max_download_rate` | 0 | yes | The most bytes per second to download. 0 = no limit of your own. It limits only downloads. |
| `download_pps` | 60 | yes | Packets per second the game sends while downloading, 10 to 250. kpded2 servers kick clients that keep going over their `sv_maxpps`, so stay well under it. |
| `net_compress` | 1 | no | 1 = take compressed data from servers that offer it: kpded2's faster downloads, and the game's data as you join. 0 = the original kind. |

The speed also depends on the server. kpded2 can compress files before it sends them. The console shows each one as it starts and ends:

- `kpded2 download: maps/xyz.bsp, 1234 KB, compressed to 567 KB`
- `kpded2 download: maps/xyz.bsp complete, 1234 KB in 6.1 s (567 KB sent, 93 KB/s)`

It says `uncompressed` when the server has compression off (`sv_compress_downloads 0`).

### If a download fails { #if-a-download-fails }

- **`Download of <file> failed: <why>`**: the file arrived damaged or could not be written. The partial file is removed and the
  next file is downloaded. Connect again to retry it.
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
  is taken), and the console says so. A map that is inside a PAK cannot be replaced by a download, and the console says that.
- A PAK that is **in use** cannot be moved while the game runs. The new one is downloaded as `pakN.pak.new`. The next start of
  the game moves the old one to `pakN.pak.bak` and puts the new one in place, and says so on the console. Restart Kingpin to use it.
