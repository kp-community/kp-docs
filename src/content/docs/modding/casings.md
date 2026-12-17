---
title: "Casings (`.eject`)"
description: "The .eject file: shell casings thrown from the view weapon, their physics and their sounds."
---

A weapon can throw a spent casing out of its ejection port on every shot, each one a little different. The direction, the speed and the spin of every casing are
drawn from **normal distributions** (a mean and a standard deviation per number). Then simple physics takes over: gravity, bounces off the world with a
restitution and a friction, and a stop at rest. Each impact can play a **sound** chosen by the surface it hits, louder or softer by how hard it hit.

Casings are **client-only**: nothing is sent over the network and the game library is not involved. A player sees the casings that their own first-person
weapon throws. Without an `.eject` file nothing changes.

## The two parts

**When** is animation: an `eject` event in the weapon's [`.frames`](/modding/animation/#sound-events) file, at a position of the fire animation.

    # models/weapons/v_tomgun/tomgun.frames
    event frame 4.17 eject
    event frame 5.17 eject

**What** is a block of numbers in `X.eject`, beside the `X.frames` (same name, `.eject` instead of `.frames`). The `eject` events of a `.frames` file use the
`X.eject` beside *the file they are written in*: the hands, which `use tomgun.frames`, take `tomgun.eject`. A `.frames` file with an eject event whose `X.eject` does
not exist is rejected (see [Animation](/modding/animation/#sound-events)).

An `eject` event fires when the frame it belongs to arrives from the server, which is before that frame is on screen: the casing appears on the
frame its position names (4.17: just after the shot's pose). Unlike sound events, it is not started early. A casing that has been fired is not taken back. If no
view weapon is drawn at the moment the event is due (for example after a weapon switch, or with `hand 2`), the ejection is dropped.

## The file

`key = value` lines, `#` comments, keys case-insensitive with single spaces, at most 256 lines and 64 KB, and an optional UTF-8 byte order mark. A line is read up to 511 characters; the rest of a longer line is dropped without a message. There are no blocks.
A pair `MEAN, SD` is a normal distribution; every draw is clamped to `MEAN` plus or minus `3 SD`. One value means `SD = 0`. A key may be written once. The defaults
are starting values for you to tune.

| key | values | default | meaning |
|---|---|---|---|
| `model` | PATH | required | the casing model: a name the engine loads (`.mdx`, `.md2`, `.glb`, `.gltf`, `.md3`). An `.mdx` or `.md2` name may exist as a `.glb`, `.gltf` or [`.md3`](/modding/models/#md3-only) alone. Its +x is the long axis. It must exist |
| `port` | X, Y, Z each -64 to 64 | required | the ejection port in the weapon's model space (+x forward, +y left, +z up, in units) |
| `speed` | MEAN, SD; 0 to 2000 units/s | 160, 25 | launch speed. `MEAN - 3 SD` must be 0 or more, `MEAN + 3 SD` at most 2000 |
| `yaw` | MEAN -180 to 180, SD 0 to 60 degrees | -130, 12 | launch direction about the model's up axis, 0 = forward, positive = left (-130 = right and back) |
| `pitch` | MEAN -90 to 90, SD 0 to 30 degrees | 14, 8 | elevation of the launch direction, positive = up |
| `spin pitch`, `spin yaw`, `spin roll` | MEAN -20000 to 20000, SD 0 to 20000 degrees/s | 7200, 1500 / 0, 400 / 900, 600 | rates of the casing's angles: end over end, flat, about its long axis |
| `inherit` | 0 to 1 | 1 | how much of the player's velocity the casing starts with |
| `gravity scale` | 0 to 4 | 0.4 | times the game's gravity (800 unless the server changes it) |
| `restitution` | 0 to 0.95 | 0.45 | share of the speed along the surface normal that a bounce keeps. A bounce scales the spin by the same factor |
| `friction` | 0 to 1 | 0.35 | share of the speed along the surface that a bounce removes. A casing that slides on a surface loses the same share on every 8 ms step, so it stops soon |
| `scatter` | 0 to 1 | 0.25 | a bounce adds a random velocity along the surface, normal with sd `scatter` times the incoming normal speed |
| `radius` | 0.1 to 4 units | 0.4 | half size of the box that is traced against the world |
| `life` | 0.5 to 60 s | 8 | from the ejection to the removal |
| `fade` | 0 to `life` s | 1 | the last seconds, drawn with falling alpha |
| `max` | 1 to 64, whole number | 32 | live casings of this weapon; a new one removes the oldest. `cl_casingmax` caps it further |
| `sound` | NAME | none | the impact sound: a `.wav` or `.ogg` name below `sound/` (it may have a [sound set](/modding/audio/)). Without any `sound` key the casings are silent |
| `sound concrete`, `wood`, `metal`, `tile`, `gravel`, `fabric`, `snow`, `water` | NAME | the `sound` key's | the sound on a surface with that material flag (`metal` covers `SURF_METAL` and `SURF_METAL_L`). If a surface has several flags, the first in this order wins: concrete, fabric, gravel, metal, snow, tile, wood, water |
| `sound speed` | MIN, FULL; 0 to 2000, MIN below FULL | 25, 200 | incoming normal speed: below MIN no sound; gain = speed / FULL, at most 1 |
| `sound volume` | -60 to 6 dB | 0 | added to the gain |
| `sound bounces` | 1 to 16, whole number | 4 | only a casing's first N audible impacts make a sound |
| `hide model` | PATH | none | while this weapon is the view weapon, packet entities with this model are not drawn. Use it for the game's own single-player shell (an `.mdx`, `.md2`, `.sp2`, `.glb`, `.gltf` or `.md3` name) |

A name for `model`, `hide model` or a sound must be relative, shorter than 64 characters, and free of `..`, `:`, a backslash anywhere, a leading slash, `*`, `?`, `#`,
`"`, `<`, `>`, `|` and non-printable characters.

### Errors

The files are read when a map loads. Each error is one console line, `FILE line N: REASON` (or `FILE: REASON` for a whole-file rule). Then comes
`FILE rejected: N error(s), none of the file is applied`, and the weapon behaves as it does without the file. These are errors:

- an unknown key, a key written twice, a key with no value, a line that is not `key = value`, and a block line (`name:`);
- a wrong number of values, or a number that is out of range or not a number (nothing is clamped);
- for `speed`, `MEAN - 3 SD` below 0 or `MEAN + 3 SD` above 2000;
- `fade` above `life` (the defaults count when a key is missing), and `MIN` not below `FULL`;
- a missing `model` or `port`;
- a name that breaks the path rules, a model or sound that does not exist, a file with more than 256 lines or more than 64 KB, and a zero byte in the text.

If the file cannot be read, the console says `FILE: cannot read the file`.

A `.glb` or `.md3` that the model loader refuses is an error the game stops on when the map loads, as for every model. Run [`kpvalidate`](/modding/validate/) first. It also
reports an `X.eject` that has no `X.frames` beside it, or whose `X.frames` has no eject event, because nothing would trigger the file.

## Worked example (the Tommy gun)

    # models/weapons/v_tomgun/tomgun.eject
    model = models/weapons/shell_tommy/casing45.glb
    port = 9.0, -9.0, -2.75
    speed = 160, 25
    sound = weapons/tommy/casing_concrete.wav
    sound wood = weapons/tommy/casing_wood.wav
    hide model = models/weapons/shell_md2/tris.md2

The port is where the gun is **drawn** when it fires. Measure it on the posed model, using the fire clip and the placement the export really has. A rig that moves the
whole weapon, such as a view anchor, moves the port with it. Put the port at the middle of the opening and just outside the receiver's face.

[`mkcasing.py`](/modding/tools/#mkcasing) writes a complete synthetic ejector as a mod folder, to try the format.

## Sounds

An impact plays the named sound from where it landed (positional, so it pans), at the gain above. One name per surface. Each file is **one impact**: its onset at
sample 0, mono, at its loudest, because the engine only turns it down. A name may have a sound set (`X.wav.props`) for variation, pitch and volume jitter and the
voice limit. Give its layers `channel = free`, and do not use `listener = own`: an impact is not played as the player's own sound, so such a layer stays silent. The landing time and the
bounce rhythm come from the physics.

## Physics

- The casing is traced as a box of `radius` against the world and against the brush models (doors, lifts) of the current frame.
- The simulation runs in fixed steps of 8 ms, independent of the frame rate.
- Gravity is `gravity scale` times the server's gravity (800 when the server sends none).
- A casing comes to rest on a floor (surface normal at least 0.7 upward) when its speed along the floor is below 10 units/s. It then lies flat and stays until `life` ends. On a
  brush model it starts to fade at once, because the brush may move.
- A wall between the eye and the port stops the casing at the wall. A port inside solid drops the ejection.
- At most 32 ejections can wait to be fired and 8 `X.eject` files are used in one map.
- With `hand 1` the weapon is mirrored, and so is the casing's launch and its flat and roll spin.

## Limits

- The port does not follow the small motion of the gun during the fire animation.
- The casing is a world object, drawn as an ordinary model entity (its first frame, no shadow), not over the gun.
- Water, slopes steeper than the floor limit, and casings hitting each other are not modelled.
- Only your own view throws casings.
- The game's own shell (single player) is hidden only with `hide model`.

### Field of view

The gun is drawn with its own field of view (`cl_gunfov`, 90) and the world with yours (`fov`, also 90 by default). A casing therefore
starts in the gun's picture and ends in the world's. For its first `cl_casinghandoff` milliseconds (250) it is drawn as the gun's projection would draw
it: the size and the path you see at `fov` 90, so it looks like part of the gun when it leaves the port. It then blends smoothly into the world object
it is, with its true size, where it lands. When the vertical fields of view are equal (`fov` equal to `cl_gunfov`, or `cl_gunanyfov 0`) nothing changes. You can tune the port, speed and
angles at any `fov`: what you see near the gun is the same.

## Console

| cvar or command | meaning |
|---|---|
| `cl_casings` | default 1. 0 turns casings off. The files are read when a map loads, so change it before the map |
| `cl_casingmax` | default 64. Upper limit on live casings per weapon, on top of each file's `max` |
| `cl_casinghandoff` | default 250. Milliseconds from the gun's projection to the world's; 0 draws the casing as a world object from the start |
| `cl_casinglist` | command: the loaded files with their values and counters |
| `cl_casingeject [N]` | command: N ejections now (1 to 64, default 1) from the view weapon's ejector |
| `cl_casingseed`, `cl_casingdebug`, `cl_casinglog` | a fixed seed for the generator; one console line per ejection and impact (`cl_casingdebug 1`); the same lines appended to the file named by `cl_casinglog` |

See [Development cvars and commands](/modding/cvars/) for the full list.
