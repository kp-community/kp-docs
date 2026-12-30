---
title: "Map compilers"
description: "kp-compilers: kpc-bsp, kpc-vis and kpc-light compile a .map into a Kingpin .bsp. Where to get them, the order to run them in, the lighting defaults and what changed in 1.1.0."
---

[kp-compilers](https://github.com/kp-community/kp-compilers) is Community Kingpin's set of map compilers: `kpc-bsp`,
`kpc-vis` and `kpc-light` turn a `.map` file into a `.bsp` that Kingpin loads. They take a `.map` from any editor
(TrenchBroom, KPRadiant, NetRadiant, written by hand or generated). They are based on
[ericw-tools](https://github.com/ericwa/ericw-tools) 2.0 and keep its options, so
[its documentation](https://ericw-tools.readthedocs.io) applies, with the Kingpin changes on this page.

This page describes kp-compilers 1.1.0 (26 December 2026).

## Download { #download }

Get the archive for your system from the
[kp-compilers 1.1.0 release](https://github.com/kp-community/kp-compilers/releases/tag/kp-compilers-1.1.0):

| File | System | Needs |
|---|---|---|
| `kp-compilers-1.1.0-windows-amd64.zip` | Windows x64 | the [Microsoft Visual C++ Redistributable](https://aka.ms/vs/17/release/vc_redist.x64.exe) for Visual Studio 2015-2022, x64, version 14.44 or later |
| `kp-compilers-1.1.0-linux-x86_64.tar.gz` | Linux x86-64 | glibc 2.38 or later and the C++ library of GCC 13.2 or later (Ubuntu 24.04, Debian 13 and later; not Ubuntu 22.04 or Debian 12) |

Unpack the folder anywhere and keep its files together: the programs load the libraries beside them. The programs are
64-bit only. The release page has the SHA-256 of each archive.

## Compiling a map { #compiling }

Run the three programs in this order:

```text
kpc-bsp mymap.map
kpc-vis mymap.bsp
kpc-light mymap.bsp
```

| Program | What it does |
|---|---|
| `kpc-bsp` | builds `mymap.bsp` from `mymap.map`: the faces, the collision and the entities |
| `kpc-vis` | works out what can be seen from where, so that the game draws only that |
| `kpc-light` | lights the map: the lightmaps |

Run `kpc-vis` before `kpc-light`. `kpc-light` uses the visibility, and without it some maps light several times slower.

Each program looks for the game's data in `main` (its default argument is `-basedir main`); an argument you give
overrides a default. `kpc-light` needs the map's textures: keep the map under the game's `maps` folder, or name the
folder that holds the textures with `-path`. A texture that `kpc-light` cannot find lights white at full strength when
it is a surface light and bounces neutral grey, and the log has one warning that counts the missing textures.

`kpc-bsp` writes the `_color` of every `light` entity on the 0-1 scale, which Kingpin's game reads to light models and
weapons: a colour on the 0-255 scale is divided by 255.

After a change to the entities only, `kpc-bsp -onlyents` replaces the entities of an existing `.bsp` and keeps the rest.
Run `kpc-light -onlyents` after it, to put the switchable lights' styles back. A map whose brush entities were added,
removed or moved is refused with a message to compile it in full.

## IBSP and QBSP { #ibsp-and-qbsp }

The compilers write Kingpin's own map format, **IBSP** (Quake II BSP version 38), by default.

A map that goes past Kingpin 1.21's limits is written as **QBSP** instead, after a notice in the output. More than
32,768 faces, the most Kingpin 1.21's renderer draws, and more than 8,388,608 bytes of lighting are among them. `kpc-vis` and `kpc-light` check again after they write, because the visibility, the entity text and the
lighting grow.

| Option | Effect |
|---|---|
| `-ibsp` | stop instead of switching to QBSP. `kpc-vis` and `kpc-light` leave the finished IBSP file and exit with 1. |
| `kpc-bsp -qbsp` | write QBSP even when the map fits |

:::note[Online compatibility]
Kingpin 1.21 cannot load a QBSP map; Community Kingpin 1.23.0 and later can. A QBSP map is not played over the
original network protocol, so players on Kingpin 1.21 cannot join a server running it (see
[Hosting a server](/server-hosts/hosting/#network-play)). For a map everyone can play, keep it IBSP: compile with
`-ibsp` to be told when it no longer fits.

Two compiles of the same map can give `.bsp` files that differ byte for byte (the order of some data changes from run
to run; the map and its lighting do not). Give servers and players the same file.
:::

## Lighting defaults and `-classic` { #lighting }

`kpc-light` does not copy the original light program's look by default. Its defaults are:

- 2 x 2 supersampling (`-noextra` turns it off);
- 8 bounces (`-bounce N`), with the bounced light coloured by the textures;
- gentle dirt in corners (`-dirt 0` turns it off);
- surface lights in their texture's hue;
- Phong smoothing on faces tagged with a value and no LIGHT flag (`-nocurve` turns it off);
- light clamped at 196 (`-maxlight N`).

**`-classic`** is for an existing map that was lit for the original tools: it relights such a map closest to the look
it shipped with. It turns off dirt, bounce colour, bounce from switchable lights and supersampling (unless `-extra` is
given), and makes surface lights white.

```text
kpc-light -classic mymap.bsp
```

ArghRad's options and keys are read by their names; an option that has no effect in `kpc-light` is reported once. Light
and worldspawn keys are case-sensitive: a mis-cased key (such as `_FADE`) is ignored with a warning.

For a final build, `kpc-light -extra4` uses 4 x 4 supersampling and takes about three times as long.

## What changed in `kpc-light` 1.1.0 { #changes-1-1-0 }

1.1.0 changes `kpc-light` only; `kpc-bsp` and `kpc-vis` are as in 1.0.0. A map lit with 1.0.0 can look different when
it is lit again:

- **Surface lights light at their value, in their texture's hue.** In 1.0.0 a surface light was as dark as its texture,
  so the defaults were too dark on most existing maps. The hue is the texture's average colour, scaled so that its
  brightest channel is full.
- **A light's `_color` is a hue**, as the original light reads it: it is scaled so that its brightest channel is full.
  A light whose colour was below full strength is brighter than under 1.0.0. Use `light` to dim a light, not its colour.
- **A lit sky face lights like a flat diffuse face.** Skies are darker on walls beside a window and on floors far from
  it, closer to the original.
- **Any sun key, or `_sun_ambient`, turns the lit sky's own light off**, as in the original, unless `_sun_surface` says
  otherwise. A sun-lit map whose sky goes dark this way is darker under open sky than with 1.0.0, which added the sky's
  light to the sun's. The log has a line each time this happens, naming the key and pointing at `_sun_surface`.
- **`_sun_color` and `_sun2_color` are scaled to unit length**, as the original scales them. A coloured sun was 1.3 to
  1.7 times too strong in 1.0.0. Raise `_sun_light` to brighten a sun, not its colour.
- **A sun aimed at a target works**: worldspawn `_sun` or `_sun_target` names an entity, and the sun shines along the
  `light` that targets that entity. Such maps had no sun under 1.0.0. A sun with a target or a direction and no
  `_sun_light` has strength 200. `_sun2`, `_sun3` and `_sun4` (and their `_target` forms) each cast one more sun.
- **`_sun_ambient` has the original's meaning**: a flat level on every surface that sees a lit sky face, in place of the
  sky's own light. `_sky_ambient` is ignored with a note.
- **Maps that stopped 1.0.0 now light.** A `.bsp` from another compiler with a face that cannot be lit ("Bad texture
  axes on face") gets a flat lightmap on that face in the tone of the faces beside it, and a brush model that no entity
  names is lit with a warning.
- **Light time**: most maps take about 1.2 times as long as with 1.0.0. A large open map whose sky is lit by a
  one-number `_sun_surface`, a map with missing textures, and a map with `_sun_ambient` that has no visibility can take
  several times longer.

The [1.1.0 release notes](https://github.com/kp-community/kp-compilers/releases/tag/kp-compilers-1.1.0) have every
change, and the forms each sun and sky key takes.

## Fine lightmaps and the light grid { #fine-lightmaps-and-light-grid }

`kpc-light` 1.1.0 can write two more kinds of lighting data into the `.bsp` when you ask for them. Neither is on by
default. Kingpin 1.21 loads such a map, ignores the extra data and draws the map as it always has. Community Kingpin
1.23.0 draws the fine lightmaps and lights models from the grid: see [Map lighting](/modding/map-lighting/).

| Option | Writes |
|---|---|
| `kpc-light -world_units_per_luxel N` | fine lightmaps, one luxel every `N` units (4 to 128), beside the usual 16-unit ones. Also the key `_world_units_per_luxel` on the worldspawn or a brush entity. |
| `kpc-light -lightgrid` | a light grid, for lighting models |

- With fine lightmaps, each face's 16-unit lightmap is resampled from its fine one, so it can be slightly softer or
  harder at sharp shadow edges than without the option.
- With `-lightgrid`, sky faces get no lightmap and bounce no light, so a map with sky is lit differently (darker under
  a large sky).
- Fine lightmaps make the lighting larger. Past Kingpin 1.21's limit the map is written as
  [QBSP](#ibsp-and-qbsp) with the notice, and `-ibsp` stops instead; a larger luxel size keeps the map IBSP.

## Known issues { #known-issues }

- The defaults add bounce colour and dirt, which can hold a map made for the original tools under three quarters of its
  `-classic` brightness. Use [`-classic`](#lighting) for such a map.
- A sun given with ericw-tools' own key names (`_sunlight`, `_sunlight_mangle`, `sun2`) or on the command line leaves
  the sky's own light on.
- Sun through an opening lights the opening's outline. The original lit about 96 units beyond it: enlarge the opening
  or raise `_sun_light` for that look.
- A map close to sealing can seal or leak depending on the order of its brushes alone. If a map leaks where you see no
  gap, follow the leak file; `kpc-bsp -detailseal 0` shows whether detail brushes are involved.
- An area portal in a doorway closed off only by detail brushes does not separate the areas as the original compiler's
  does. Put structural brushes around area portals.
- No released Kingpin loads a QBSP map yet; keep maps IBSP with `-ibsp` for now (see
  [IBSP and QBSP](#ibsp-and-qbsp)).

## More { #more }

- Release notes: [1.1.0](https://github.com/kp-community/kp-compilers/releases/tag/kp-compilers-1.1.0) and
  [1.0.0](https://github.com/kp-community/kp-compilers/releases/tag/kp-compilers-1.0.0).
- Every Kingpin default, option and key in detail: `CONTRIBUTING.md` in the
  [kp-compilers repository](https://github.com/kp-community/kp-compilers/tree/kp-compilers-1.1.0).
- The options the compilers share with ericw-tools: [its documentation](https://ericw-tools.readthedocs.io).
- Licence: the source is GPL v2 or later; the released programs are GPL v3 or later. The licence texts are in each
  archive.
