---
title: "Welcome"
description: "Guides for Community Kingpin and kp-tools: install, settings, modding and the renderer interface for Kingpin: Life of Crime."
hero:
  image:
    dark: ../../assets/kingpin-icon-dark.png
    light: ../../assets/kingpin-icon-light.png
    alt: "The Kingpin icon: a skull over crossed pistols"
  tagline: "A new engine for Kingpin: Life of Crime (1999). It installs beside the original game, and plays its files, mods, servers and demos."
  actions:
    - text: Download for Windows
      link: https://github.com/kp-community/Kingpin/releases/latest/download/community-kingpin.msi
      icon: download
      variant: primary
    - text: All downloads and release notes
      link: https://github.com/kp-community/Kingpin/releases/latest
      icon: external
      variant: minimal
---

These pages are the single guide to the kp-community projects around *Kingpin: Life of Crime* (1999, built on the Quake II engine). You need your own copy of the game, patched to version 1.21. No project here contains game data.

**Download for Windows** gives the installer of the latest release, `community-kingpin.msi`. It finds your Kingpin folder and adds Community Kingpin beside the original game; see [Install](/players/install/). **All downloads** has the zip packages, the Linux package and the release notes.

| Project | What it is | Licence |
|---|---|---|
| [Community Kingpin](https://github.com/kp-community/Kingpin) | The game engine (`kingpin_kpc.exe`) and its OpenGL renderer, based on the Quake II engine. It plays the original game files, `gamex86.dll`, savegames, demos and servers. | GPL |
| [kp-tools](https://github.com/kp-community/kp-tools) | Converters, a validator, Blender add-ons and tests for modders. | MIT |

## Where to start

- **Players:** [install](/players/install/) Community Kingpin, check the [requirements](/players/requirements/), learn the [settings](/players/settings/), [play online](/players/online/), get [the original look](/players/original-look/) back, and read how to send a [problem report](/players/problem-reports/) or fix a [common problem](/players/troubleshooting/).
- **Modders:** begin with [Getting started](/modding/getting-started/), then [How files are found](/modding/lookup/), then the page for what you make: [textures](/modding/textures/), [models](/modding/models/), [animation](/modding/animation/), [properties](/modding/props/), [effects](/modding/effects/), [casings](/modding/casings/), [audio](/modding/audio/) or [map overlays](/modding/environment/); [Mods and online play](/modding/online/) says what reaches other players. Use the [tools](/modding/tools/) and [the validator](/modding/validate/) to make and check your files.
- **Server hosts:** [Hosting a server](/server-hosts/hosting/): starting a dedicated server, its settings, and what it offers for download.
- **Engine authors:** [building the engine and renderer](https://github.com/kp-community/Kingpin#build) from source, and [the renderer interface](/engine-authors/renderer-interface/), which explains how an engine loads the renderer.

## Versions

:::note[Versions]
These pages describe the latest release of Community Kingpin. The [changelog](/changelog/) lists what each release changed, back to the original 1.21 engine. The network protocol is still 32, so the original game's servers, demos and `gamex86.dll` keep working.
:::

## What Community Kingpin adds

Community Kingpin runs the 1999 game on a new engine. It keeps the 1999 data formats and accepts industry-standard
formats next to them:

| Area | 1999 | Added by Community Kingpin |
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

With no extra files in the game directory, the game draws and sounds as it did in 1999, and nothing here changes the
network protocol: see [Getting started](/modding/getting-started/#defaults-match-the-original-game).
