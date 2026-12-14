---
title: "Welcome"
description: "Guides for Community Kingpin and kp-tools: install, settings, modding and the renderer interface for Kingpin: Life of Crime."
---

These pages are the single guide to the kp-community projects around *Kingpin: Life of Crime* (1999, built on the Quake II engine). You need your own copy of the game, patched to version 1.21. No project here contains game data.

| Project | What it is | Licence |
|---|---|---|
| [Community Kingpin](https://github.com/kp-community/Kingpin) | The game engine (`kingpin.exe`) and its OpenGL renderer (`ref_gl.dll`), based on the Quake II engine. It plays the original game files, `gamex86.dll`, savegames, demos and servers. The renderer also works inside the original `kingpin.exe` 1.21. | GPL |
| [kp-tools](https://github.com/kp-community/kp-tools) | Converters, a validator, Blender add-ons and tests for modders. | MIT |

## Where to start

- **Players:** [install](/players/install/) Community Kingpin, or only its `ref_gl.dll` in the original game, check the [requirements](/players/requirements/), learn the [settings](/players/settings/), get [the original look](/players/original-look/) back, and read how to send a [problem report](/players/problem-reports/) or fix a [common problem](/players/troubleshooting/).
- **Modders:** begin with [Getting started](/modding/getting-started/), then [How files are found](/modding/lookup/), then the page for what you make: [textures](/modding/textures/), [models](/modding/models/), [animation](/modding/animation/), [properties](/modding/props/), [effects](/modding/effects/), [casings](/modding/casings/), [audio](/modding/audio/) or [map overlays](/modding/environment/). Use the [tools](/modding/tools/) and [the validator](/modding/validate/) to make and check your files.
- **Engine authors:** [building the engine and renderer](https://github.com/kp-community/Kingpin#build) from source, and [the renderer interface](/engine-authors/renderer-interface/), which explains how an engine loads `ref_gl.dll`.

## Versions

:::note[Versions]
These pages describe **Community Kingpin 1.22**. The [changelog](/changelog/) lists what changed since the original 1.21 engine. The `version` cvar reads `1.22`; the network protocol is still 32, so the original game's servers, demos and `gamex86.dll` keep working.
:::

## Which setup do I need?

There are two ways to use the modern features. Community Kingpin is the full set. The other is the original `kingpin.exe` 1.21 with Community Kingpin's `ref_gl.dll` in place of its own: it gives you what `ref_gl.dll` draws and nothing that belongs to the engine.

| What you get | Original `kingpin.exe` 1.21 with Community Kingpin's `ref_gl.dll` | Community Kingpin |
|---|---|---|
| glTF and MD3 models, including models with no original | yes | yes |
| Hi-res models and PNG / JPEG / hi-res textures | yes | yes |
| Property files (`.props`) for models, textures, world surfaces and effects | yes | yes |
| Texture clarity | yes | yes |
| Map overlays, with fog, bloom and drips | yes | yes |
| Mapping a model's animation clips to the game's frames (`range` lines) | yes | yes |
| A mod's own files win over replacements in `main` | no: every file has the same rank | yes |
| Window size setting (`vid_size`) | no | yes |
| A separate field of view for the view weapon | no | yes |
| Weapon animation states, blends and layers | no | yes |
| Sounds and casings tied to weapon animation | no | yes |
| Per-model player sounds, Ogg music, extended sound formats, sound sets | no | yes |
| Shell casings (`.eject`) | no | yes |
| Scaled menus and HUD | no | yes |
| Log files by area and level | no: plain console lines | yes |

Each page of the modding guide starts with a line that says which setup it needs.

## What Community Kingpin adds

Community Kingpin runs the 1999 game on a new engine and renderer. It keeps the 1999 data formats and accepts industry-standard
formats next to them:

| Area | 1999 | Added in the modern build |
|---|---|---|
| Textures | TGA, PCX | PNG and JPEG, up to 4096 pixels on a side, at their own size (`gl_pow2 0`, the default) |
| Models | MD2, MDX | glTF 2.0 (`.glb`, `.gltf`), morph-target and skeletal; Quake III MD3 |
| Animation | the frame numbers the game sends | `.frames` text files with states, blends, layers and sound events |
| Look | fixed by the engine | `.props` text files with named properties |
| Effects | fixed by the engine | `sprites/effects.props` |
| Casings | none | `.eject` text files |
| Maps | BSP only | glTF map overlays (draft format) |
| Packs | `pak0` to `pak9` | loose files, and the `hires/` overlay of the community patch |
| Music | the CD | Ogg Vorbis files, `music/TrackNN.ogg` or `music/NN.ogg` |
| Sounds | WAV, mono, 8 or 16 bit | WAV in stereo, 24 bit, 32 bit and float, 1 to 192 kHz; Ogg Vorbis beside the WAV |

## Defaults match the original game

With no extra files in the game directory, the game draws and sounds as it did in 1999.

Content opts in by adding files. A replacement texture, a `.glb` model, a `.props` file, an `.ogg` sound or a music
track changes only the thing it describes. Every property has a default value, and that default is the 1999 behaviour. A
`.props` file that repeats the defaults changes nothing. The optional renderer features, such as bloom (`r_bloom`) and
the world lighting shader (`r_worldshader`), are off by default.

:::note[One deliberate exception]
The 1999 renderer cut every stock texture to 256 by 256 pixels at most. The modern build does not cut them, as the
community patch does not either: stock world textures, item skins and sprites keep their size, and images are not
rescaled to a power of two (`gl_pow2 0`; `gl_pow2 1` restores the rescale). Menu and HUD pictures (`pics/`)
keep the 1999 upload. `gl_maxtexsize 256` brings the old limit back. See [Textures](/modding/textures/#sizes).
:::
## Online compatibility

:::note[Online compatibility]
Servers and 1999 clients are not affected by anything in this guide.

- Every replacement is **client-side**. Nothing here changes the network protocol, the demo format or the game API.
- The server still uses the original `.mdx` and `.md2` files for hit boxes and frame counts. A replacement must
  match them (see [Models](/modding/models/)).
- A client never asks a server for a `.png`, `.glb`, `.props` or `.frames` file, and a server cannot push one. Players
  install replacements themselves.
- Some properties change what a player can see. See [Online play](/modding/online/#fairness).
:::
Pages that deal with this carry an "Online compatibility" box.

## How this guide marks things

:::note[Online compatibility]
What a feature means for servers and other players.
:::
:::caution[Draft format]
A format that the engine reads today but that can still change. [Map overlays](/modding/environment/) is a draft format.
:::
:::danger[Not supported]
Something that looks as if it should work but does not. The page says what happens instead.
:::
## Format versions

The `.props`, `.frames` and `effects.props` formats are at version 1. Each page that has one ends with a "Format version
1" section that lists every accepted key; a key that is not listed is an error. Some keys are deprecated and give a
warning. They are removed in the next format version. The [validator](/modding/validate/) checks all of this without starting the
game, and the [changelog](/changelog/) lists what changed in each release.

## Requirements

The renderer needs OpenGL 2.1 with GLSL 1.20. With an older driver the game stops at start-up with a message that gives
the required version and the version the driver reports. Bloom also needs OpenGL 3.0 framebuffer objects (see
[Console variables](/modding/cvars/#bloom)).

## Where to look next

1. [Getting started](/modding/getting-started/): directories, mods, reloading and console messages.
2. [How files are found](/modding/lookup/): which file wins when several could apply.
3. [Tools](/modding/tools/) for converters and exporters, and [The validator](/modding/validate/) to check your files.
4. [Console variables](/modding/cvars/), [Online play](/modding/online/), [Screenshots](/modding/screenshots/) and [Console messages](/modding/troubleshooting/) for reference.
