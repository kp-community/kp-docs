---
title: "Hosting a server"
description: "Running a Community Kingpin server: starting it, its settings, what it offers for download, and crowded scenes."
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
- The server runs at 10 frames a second, as the original does. Between frames it waits for a packet or a console line,
  so it uses little CPU.

## Settings { #settings }

| Setting | Default | What it does |
|---|---|---|
| `sv_compress` | 1 | 1 sends a joining client the game's data compressed when the client asks for it, as Community Kingpin's and the community patch's do; joining then takes about half the packets. The original game's client always gets it as before. 0 sends it to every client as the original game does. |
| `sv_uptime` | 0 | 1 adds `uptime` to the server info sent to server browsers. |
| `sv_snap_nearest` | 0 | 1 rounds player positions to the nearest eighth of a unit for clients that support it, as kpded2 does. 0 keeps Kingpin 1.21's movement exactly. |
| `allow_download` and the others | 1 | See [Downloads](#downloads). |
| `nostdout` | 0 | Linux only: 1 stops the console's text from going to standard output. |
| `sv_features`, `g_features`, `g_idle` | | For game DLLs written for kpded2; the game DLL sets the last two. See [Writing a game DLL](/modding/game-dll/#game-features). |

None of these is saved to `config.cfg`: put them in your server's config file.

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
- Players never get replacement content (`.png`, `.glb`, `.props` and the like) from a server by themselves. A game DLL
  written for kpded2 can offer extra files: see [the download list](/modding/game-dll/#download-list).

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
missing entities up again as soon as they fit. If the sounds, prints and effects of that frame then no longer fit after the
entities, they are dropped and the console of the server shows `WARNING: datagram overflowed for` the player's name. The
entities come first: the player still gets the update. Only when even 64 entities do not fit is the whole update dropped,
as in the original game.

## Clients and mods { #clients }

- The server no longer replaces `$name` in a client's commands with the value of its own cvars, so a client cannot read
  them (`rcon_password`, for example) through chat. Players' clients replace `$name` before they send, so this changes
  nothing for them.
- A Community Kingpin client shows up to 256 entities in a frame; the original client shows 128.
- A game DLL written for kpded2 finds some of kpded2's extensions here: see
  [Writing a game DLL](/modding/game-dll/#game-features).
- The console lines a server prints about a mod's files are marked "(server)" on
  [Console messages](/modding/troubleshooting/).
