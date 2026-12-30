---
title: "Mods and online play"
description: "What stays on the player's own machine, which of a mod's files players download from a server, and fairness."
---

:::note[Online compatibility]
Community Kingpin does not change the network protocol (32), the demo format or the game API. It plays on 1999 servers and on
community servers such as kpded2, and 1999 clients play on its servers. For what players see and set, see
[Playing online](/players/online/); for running a server, see [Hosting a server](/server-hosts/hosting/).

The page describes downloads over the original network protocol (protocol 32), and, in builds made with KPNP, the new network
protocol being tested, over KPNP. They differ in what they download: see [Over KPNP](#kpnp-downloads).
:::

## What stays client-side

All replacement content is local to the player who installed it: PNG and JPEG textures, `hires/` files, `.glb` and `.md3` models,
`.props`, `.frames`, `.eject` ([casings](/modding/casings/): your own weapon only), `effects.props`, [sound sets](/modding/audio/#sound-sets)
and animation sound events. Other players do not see or hear it, and the server does not know about it.

**A server never replaces a model you have.** A server sends a `.glb` or `.md3` only for a model that has no `.mdx` or `.md2`
original anywhere (see [New models](#kpnp-downloads)); your own replacements are yours alone. `.props` files, sound sets,
textures and the rest stay client-side: a server never sends them.

What a replacement must keep, so that online play stays fair and consistent:

- **Frame counts.** A replacement model must have the original's frame count. The server sends frame numbers, and the renderer
  rejects a replacement with a different count.
- **Hit boxes.** They come from the original files on the server. A bigger or smaller replacement mesh does not change who gets hit.
- **Skin names.** The server and the player-setup menu choose skins by name.

## What players download from a server { #what-the-client-downloads }

A player's game asks a server for the files it is missing. It asks for:

- **PAK files** named in the server's configstrings, before any other file (see [PAK files](/server-hosts/hosting/#pak-files));
- **the map and the models** the server lists (`*` and `#` entries are skipped);
- **a model in a new format** (`.glb` or `.md3`) that a configstring or the game's [download list](/modding/game-dll/#download-list)
  names, only when the player has no `.mdx` or `.md2` of that model installed. Then its `.frames` and `.eject` files are asked
  for, one each, and so are the skins an `.md3` names. A server never replaces a model you have: only complete new models are
  downloaded, and `r_gltf` (for a `.glb`) or `r_md3` (for an `.md3`) decide whether one is drawn. A model that exists only in a new format
  is not sent to a player on the original Kingpin 1.21, who does not see it and stays in the game;
- **the skins named inside every model** of the map (`.md2` and `.mdx` files);
- **sounds**, under `sound/`. A name starting with `#` is a full path and is requested as it is. Per-model player sounds (names
  starting `*`) are skipped;
- **images** the server lists (a mod can add other files to this list, see [the download list](/modding/game-dll/#download-list));
- **player models** the client lacks: the three body parts (`head`, `legs`, `body`), the eight weapon models and the three
  skins (head, body and legs, found through the model's `skinfolder.txt`). For a model whose parts had to be downloaded, the
  model's `skinfolder.txt` and `extras.txt` are asked for as well, and so are the extras models that the player's variant selects;
- **the sky**: the six `env/<sky>` faces (`rt`, `bk`, `lf`, `ft`, `up`, `dn`) and the `winrefl` image, all `.tga`;
- **the map's textures**, as `textures/<name>.tga`.

Also:

- Files under `players/` and `models/actors/` go to the player's `main` folder; so do `maps/`, `textures/`, `env/` and
  `sound/` files unless the player set `download_main 0`.
- For each `*` player sound the male and the female file are asked for, and so is a fixed list of 77 files that every
  game uses (the armour, health and team pictures in `pics/`, some player, weapon and world sounds, and some weapon parts
  in `models/weapons/`), as in MonkeyHarris's community patch.
- A picture configstring is used only when it starts with `/`.
- `skinfolder.txt` and `extras.txt` are read through the file system, so player models inside a pak work.

**Which files.** The client downloads only the types of file the game uses, each in the folders the game keeps it in, and
a server offers and sends only these:

| Type | Folders |
|---|---|
| maps (`.bsp`) | `maps/` |
| models (`.md2`, `.mdx`, `.sp2`) | `models/`, `players/`, `sprites/` |
| models in a new format (`.glb`, `.md3`) and their `.frames` and `.eject` files | `models/`, `players/` |
| pictures (`.tga`, `.pcx`, `.png`, `.jpg`) | `textures/`, `env/`, `pics/`, `models/`, `players/`, `sprites/` |
| sounds (`.wav`, `.ogg`) | `sound/` |
| `skinfolder.txt`, `extras.txt` | `players/` |
| `.pak` | the game folder itself (a name without a folder) |

A name with `..`, `:`, a backslash or a leading slash is never downloaded. For any other file the console says
`Refusing to download <file>: the game does not download a file of that name or type`, and a server answers that it does
not have the file. The `download` command follows the same rules.

**Downloaded PAK files.** When a `.pak` download completes, the client writes `<name>.pak.dl` beside it. A `.pak` with that
file provides only files of the types above; the console says how many it ignored (`<pak>: N of M files ignored (not a
type the game downloads)`). If the `.dl` file cannot be written, the downloaded `.pak` is not kept. A `.pak` that came with
the game, or that you put in the folder yourself, has no `.dl` file and is used whole.

**Names from the server.** A model, sound, picture, sky, player model or skin name that a server sends and that leads out
of the game folders is ignored, with `WARNING: configstring N ignored`. A server whose game directory cannot be a folder
name (too long, a path, a leading dot, a trailing dot or space, a Windows device name such as `CON`) is refused with
`The server's game directory is not usable: ...`.

A client **never asks by itself** for `.png`, `.jpg`, `.props` or `.ogg` files, nor anything under `music/`, and never for a `.gltf`
file (a `.glb` holds the model, its buffers and its images in one file). It asks for a `.glb`, an `.md3`, a `.frames` or an
`.eject` file only as described above. (A game written for kpded2 can offer `.png`, `.jpg` and `.ogg` files in its
[download list](/modding/game-dll/#download-list).) A stock game library has no download list: a server that runs one offers
protocol 32 players no new-format model that it does not name directly (see [Hosting a server](/server-hosts/hosting/#downloads)).

### Over KPNP { #kpnp-downloads }

In builds made with KPNP, a client and a server that both take KPNP (`cl_kpnp 1`, `sv_kpnp 1`) send the files in the same connection,
with no separate download. The differences from protocol 32:

- **The server's list.** At the start of a level the server lists the files of the level: the map, the models with their
  skins, the sounds, images, sky, the map's textures, the 77 fixed files and the game's download list. A model the server has
  as a `.glb` or `.md3` only, with no `.mdx` or `.md2`, is listed with its `.frames` and `.eject` files, whenever the server has
  them; a model the server has as an `.mdx` or `.md2` is listed with that original and never with a replacement, even if
  `X.glb` or `X.md3` is there too. The map is left out only when its name is one the protocol refuses (a name with a space, for example): the server's console says `KPNP players need the map installed: its name cannot be listed` and a client without the map leaves it with `the map maps/NAME.bsp is not installed`. A name is listed only under the same switches as protocol 32
  (`allow_download` and the folder's `allow_download_*`).
- **Loose files only.** The server lists the files it has as files in its game folders. A mod kept in PAK files offers
  nothing but its map. A name with a space, of 64 bytes or more, or that the protocol refuses otherwise (`..`, for example) is
  left out; the server's log counts them as `left_out_path` (refused by the protocol) and `left_out` (too long, no room, not
  readable). A file of no bytes is not listed. The client skips a `.pak` entry in the list.
- **Not downloaded in this release:** `.pak` files, player models and player skins (`players/`), `.props` files, `.gltf` files, demos,
  and anything over HTTP.
- **Into the game folder, for good.** As over protocol 32, a fetched file goes into the game folder being played (the mod's
  folder, or `main` when the server runs no mod) and stays there: it is the player's file from then on, in every game in that
  folder. A file the player already has with the same content is not fetched. An interrupted download carries on from where
  it stopped. See [Playing online](/players/online/#kpnp-downloads).
- **Never over a file the player has.** A file is fetched only when the player has no file of that name. A file of the player's
  own with the same name and other content (a texture, a sound) is kept and used. If it is the map, the player leaves the
  server with `Local maps/NAME.bsp differs from the server's` and can type `redownload` to fetch the server's. So **a map or file
  that replaces a game file reaches players only inside the mod's PAK** (which, in this release, only protocol 32
  downloads): the player has the game's file, loose or in the game's PAK, and `redownload` cannot replace a file inside a
  PAK. A fetched model is used as an installed one is, by the
  loader's own rules: `r_gltf` and `r_md3` decide, and a model the renderer rejects prints its console line.
- **Which models.** A `.glb`, `.md3`, `.frames` or `.eject` is listed and fetched only for a model with no `.mdx` or `.md2` original
  anywhere: on the server for the list, on the player's machine for the fetch. The `.frames` and `.eject` files beside such a
  model are fetched with it, whatever `r_gltf` says. This holds over the original protocol too.
- **From a downloaded PAK.** From a PAK downloaded over the original protocol, a `.glb`, `.md3`, `.frames` or `.eject` is used
  only while no `.mdx` or `.md2` of that name exists anywhere. A mod PAK that has only glTF models stays fully visible.
- **A limit.** The files you fetch from the servers at one IP address add up to at most 1 GiB, counted for as long as the game
  runs: connecting again does not reset it, several servers at one address share it, and a file fetched again counts again.

### Shipping models for online play { #shipping-models }

- A `.glb` carries its buffers and images inside, so it is the form a server sends. A multi-file `.gltf` is not sent: pack it
  with [`gltf2glb.py`](/modding/tools/#gltf2glb) first.
- A model is sent only if it has no `.mdx` or `.md2`. If the server has both `X.mdx` and `X.glb`, players get the `.mdx`
  only; to ship a new model, ship the `.glb` or `.md3` alone ([New models](/modding/models/#new-models)).
- An `.md3` is sent with the skins it names, as `.tga`, `.png` or `.jpg` files.
- A `.frames` file is sent beside a model the server lists, and its `.eject` file when the server has one (the game uses it for
  a `.frames` with an `eject` event). Keep a `.frames` file to sounds the game itself names: a sound or a `use` target it
  names is not fetched by itself.
- `.props` is never sent. A model works without it; it holds the properties that [Fairness](#fairness) leaves to the player.

A server can also put commands in a player's console, but not the ones only the player may use: see
[Commands a server sends](/modding/getting-started/#commands-a-server-sends).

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

## Client limits

| Limit | 1999 | Now |
|---|---|---|
| Entities per frame the client can show (`MAX_ENTITIES`) | 128 | 256 |
| History of entity states for delta frames (`MAX_PARSE_ENTITIES`) | 1024 | 2048 |
| Default `rate` | 4000 | 25000 |

More history means fewer "Delta parse_entities too old" errors on busy servers.

More history means fewer "Delta parse_entities too old" errors on busy servers.
