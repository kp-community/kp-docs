---
title: "Mods and online play"
description: "What stays on the player's own machine, which of a mod's files players download from a server, and fairness."
---

:::note[Online compatibility]
Community Kingpin does not change the network protocol (32), the demo format or the game API. It plays on 1999 servers and on
community servers such as kpded2, and 1999 clients play on its servers. For what players see and set, see
[Playing online](/players/online/); for running a server, see [Hosting a server](/server-hosts/hosting/).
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

## What players download from a server { #what-the-client-downloads }

A player's game asks a server for the files it is missing. It asks for:

- **PAK files** named in the server's configstrings, before any other file (see [PAK files](/server-hosts/hosting/#pak-files));
- **the map and the models** the server lists (`*` and `#` entries are skipped);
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

A client **never asks by itself** for `.png`, `.jpg`, `.glb`, `.props`, `.frames` or `.ogg` files, nor anything under `music/`. Servers
do not distribute replacements. (A game written for kpded2 can offer `.png`, `.jpg` and `.ogg` files in its
[download list](/modding/game-dll/#download-list).)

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
