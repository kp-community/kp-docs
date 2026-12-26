---
title: "Animation (`.frames`)"
description: "The .frames file: mapping game frames to clips, states, blends, layers and sound events for a model."
---

The server sends model frame numbers at 10 Hz. The game DLL decides which frame plays, for example "draw is 0 to 3".
The renderer cannot change that. A `.frames` file tells the engine **how to show** those frame numbers.

A `.frames` file sits beside the model: `models/x/y.frames` for `y.mdx`, `y.md2` or `y.glb`. It is plain text. It has three jobs:

1. For a **skeletal** `.glb`, an MD3 file or a morph-target `.glb`: map game frames to animation clips (`range` lines).
2. For **any** model: describe states, blends and layers (`state`, `blend`, `layer` lines).
3. For the **view weapon**: play [sounds at points of the animation](#sound-events) (`event`, `mute` lines) and
   [eject casings](/modding/casings/).

A model with no `.frames` file behaves as in 1999. A `.frames` file that has no `state`, `blend`, `blendmode` or `layer` lines
changes nothing for original models.

The state, blend and layer lines work for the view weapon and for other animated entities (players and monsters) whose first
model has a `.frames` file. They do not apply to an entity whose animation the engine already advances by itself (the `EF_ANIM`
effects). Events, `mute` lines and `eject` events work for the view weapon only.

Check your files with [`kpvalidate`](/modding/validate/), or read the console with `developer 1`.

## Syntax

- One item per line. `;` can also end an item. An item is read up to 511 characters; the rest of a longer one is dropped without a message.
- `#` starts a comment that runs to the end of the line.
- Words are separated by spaces or tabs. A line has at most 64 words. Keywords are not case sensitive.
- Names (states, layers, clips) are matched without regard to case.
- An unknown keyword is an error.
- The text may start with a UTF-8 byte order mark. The file is at most 65536 bytes (a glTF-only model, which has no original, takes at most 65535, and its message says so).

A bad line in the state, blend, layer, event or mute lines rejects the **whole declaration** with one console line:

```text
Mod_ForName: animation declaration for X rejected: sidecar line N: REASON (the model loads without it)
```

In the message, `N` counts items (a `;` starts a new one), not only lines. An error inside a file read by `use` names that file, as the `use` line wrote it, in place of `sidecar`.

An error in a `range` line rejects the replacement model instead: `Mod_ForName: replacement for X rejected: frame mapping line N: REASON (using the original)`.
A glTF-only or MD3-only model has no original to fall back to, so there the error stops the load.

## Mapping game frames to clips { #skeletal-mapping }

The `range` lines are read for skeletal files, for morph-target files that use their `weights` animation ([Models: morph frames](/modding/models/#morph-frames))
and for MD3 files, whose frames are one clip named `md3` at 10 frames a second ([Models: MD3 frames and `range`](/modding/models/#md3-range)).

A `range` line says which part of an animation clip a run of game frames plays:

```text
range FIRST COUNT CLIP START [END]
```

| Field | Meaning |
|---|---|
| `FIRST COUNT` | game frames `FIRST` to `FIRST + COUNT - 1`. `FIRST` is 0 to 1024, `COUNT` is 1 to 1024. |
| `CLIP` | the animation's name in the glTF file (not case sensitive, up to 31 characters); `md3` for an MD3 file |
| `START`, `END` | seconds inside the clip |

A seventh word on a `range` line is ignored without a message.

Frame `FIRST + i` plays the clip at `START + (END - START) * i / (COUNT - 1)`. If `END` is missing, or is `-`, it is
`START + (COUNT - 1) / 10`: the game's 10 Hz.

Rules:

- A file has at most 1024 `range` lines. Ranges must not overlap.
- A frame in no range plays the first clip at time 0 (for an MD3 file, MD3 frame 0).
- Times beyond the clip are an error, as are a clip name the file does not have and frames beyond the original's frame
  count. So is a clip name that two animations match: in a skeletal file, animations that are the same in their first 31
  characters (or in case only) are refused whether or not a line names them; in a morph file, only a line that matches
  two.
- The mapping is checked when the model loads. A problem rejects the replacement.
- For a skeletal model, a `.frames` file replaces the default mapping. Without a file, frame *k* plays the first clip at *k* / 10 seconds.
  With a file that has no `range` lines (only states, for example), **every** frame is in no range and plays the first clip at time 0.
- The text may come from `X.frames` or, if there is no file, from the string property `extras.kingpin.frames` of the mesh node. Only
  `range` lines are read from the property. State, blend, layer, event and mute lines need the file.
- Between two game frames of the same range, the clip is sampled at the in-between time, along its own curve. A clip keyed at 30 or 60 Hz plays smoothly at any frame rate.
- When two neighbouring frames are in different ranges, or frames jump, the two poses are blended.

The **game DLL fixes the frame numbers**. The renderer does not check them. For a weapon they come from
`Weapon_Generic (ent, activate_last, fire_last, idle_last, deactivate_last, ...)`: draw is `0..a`, fire `a+1..f`,
idle `f+1..i`, putaway `i+1..d`.

| Weapon | Call | Ranges |
|---|---|---|
| Tommy gun | `(3, 29, 40, 46)` | draw 0-3, fire 4-5, reload 6-29, idle 30-40, putaway 41-46 |
| Shotgun | `(5, 32, 40, 45)` | draw 0-5, fire, cock and reload cycle 6-32 (the code jumps back to frame 17 for the reload loop), idle 33-40, putaway 41-45 |

### Example: a Tommy gun set

The gun and the two hands are three models, drawn together. They get the same frame numbers, so each needs the same
mapping. Write the table once and let the hands use it:

```text
# models/weapons/v_tomgun/tomgun.frames
range 0  4  draw    0 0.3
range 4  2  fire    0 0.1
range 6  24 reload  0 2.3
range 30 11 idle    0 1.0
range 41 6  putaway 0 0.5

state draw    0  4
state fire    4  2  loop free 0.2
state reload  6  24
state idle    30 11 loop
state putaway 41 6
```

```text
# lhand.frames and rhand.frames: the same table, written once
use tomgun.frames
```

`use FILE` reads another declaration at that point. `FILE` is relative to the folder of the model's own `.frames` file, even in a file that another `use` read, unless it contains a `/` or a backslash:
then it is game-relative. A `..` in it is refused. Files can use files up to 4 levels deep.

For a skeletal hand, add its own `range` lines too. A used file's `range` lines are **not** taken, only its state, blend, layer, event
and mute lines.

All parts of a view weapon must declare the same state, blend and layer lines (and the same `blendmode`). A part whose table differs
from the first part's is drawn from the plain frames. A part with no `.frames` file shares the first part's table.

Tips: a fire frame is 0.1 s of game time. Key the last pose of a looping clip equal to its first. Idle goes from game frame 40 back
to 30, which is a jump in frame numbers, so the `loop` flag on the idle state is what keeps it from fading.

## States

```text
state NAME FIRST COUNT [loop] [free SECONDS]
states auto [loop]
```

A **state** names a run of frames, so that blends and layers can refer to it. Declare a state before any `blend` or `layer` line that names it.

- States must not overlap and must fit the original's frame count. State names have at most 31 characters, cannot hold a comma, and `*` is reserved.
- `loop`: the step from the last frame to the first counts as an ordinary neighbour step. For a skeletal model, a loop
  state must lie inside one `range`, and the clip must run one more frame step past the last frame and end on its first pose. The loader checks the length.
  (An idle of 11 frames therefore needs a clip 1.1 s long.)
- `free SECONDS`: while the game stays in the state, the pose runs on its own clock, forwards, with that period (above 0 up to 60,
  at least 0.001). Without `loop` the pose runs from the first to the last frame of the state and starts again. With `loop` it runs on through the loop point.
  For a skeletal fire clip, `free 0.1` plays the clip once per shot, forwards every time.
- `states auto [loop]`: makes one state per run of frames whose stored frame names agree once trailing digits are removed
  (`stand01`, `stand02` become `stand`). Explicit `state` lines written before it win. It needs frame names, which only
  **original** MD2 and MDX models have. For a replacement it is an error.

:::caution[`free` on a vertex model]
On an MDX or morph model, a `free` state restarts from its first frame every period, which can show as a sawtooth. Use it for skeletal clips.
:::
How the engine reads the frame numbers the server sends:

- The same state, the frame advancing by 1 or 2 (or going back by up to 2): the animation continues.
- The frame stepping by one into the neighbouring state: the animation runs on without a fade.
- Anything else, including a step of more than 2 frames inside one state: a jump. It is faded with the matching `blend` line, and a jump
  inside one state counts as a jump from that state to itself (`blend idle idle`).
- A frame that is in no declared state matches only `*` in a `blend` line.

Limits: 128 states, 128 blend lines, 16 layers.

## Blends

```text
blend FROM TO SECONDS [linear|smooth]
blendmode local|linear
```

`FROM` and `TO` are state names or `*` for any. When the game jumps from one state to another, the renderer cross-fades
for `SECONDS` (0 to 10). The most specific line wins (a named `FROM` counts more than a named `TO`); between equal lines, the later one. The default is **0.1 s, linear**,
which is the 1999 behaviour.

```text
blend * * 0.2 smooth
blend idle fire 0.05
blend fire idle 0.25 smooth
```

`blendmode` is for skeletal models. `local` (the default) blends in joint space. `linear` blends the finished matrices. A set that mixes
skeletal parts with MDX parts should say `blendmode linear`.

A blend line applies when the game **jumps** between states (idle to fire, fire to idle, anything to reload). A step from a state's last
frame to the next state's first frame (the Tommy gun's reload 29 to idle 30) is not a jump: the animation runs on without a fade, so key the
two poses to meet. A step into or out of a `free` state is always a jump. `blend` lines in a file that the hands `use` apply to the hands as well (one table for the whole gun).

The renderer holds up to 3 frame streams for a vertex model and 4 poses for a skeletal one. When transitions chain faster than the
fades, the lightest pose is dropped.

## Layers (rigid offsets)

A layer adds a small rigid movement of the whole model on top of the animation: the gun settling back, a judder per shot.

```text
layer NAME rigid [offset X Y Z] [angles PITCH YAW ROLL] CONTROL
CONTROL = hold STATE[,STATE..] [in S] [out S] [linear|smooth]
        | shot TRIGGER [in S] [out S] [jitter J] [max N] [while STATE[,STATE..]] [linear|smooth]
TRIGGER = enter STATE | frame N [N ...]
```

| Part | Meaning and limits |
|---|---|
| `NAME` | up to 31 characters; each name is used once |
| `offset X Y Z` | game units: +X forward, +Y left, +Z up. Each at most 64 in size. |
| `angles P Y R` | degrees, each at most 45. Positive pitch is nose down. |
| `hold` | the layer eases to full while the current state is in the list, and back out when it leaves. `in`/`out` default 0.1 s. |
| `shot` | every trigger starts a short instance. `in` default 0.02 s, `out` 0.1 s. |
| `in`, `out` | 0 to 10 seconds. For `shot`, `in` + `out` must be above 0. |
| `jitter J` | random variation of each instance, 0 to 1, seeded from the server frame so it is repeatable |
| `max N` | instances alive at once, 1 to 8 (default 4). A new trigger replaces the oldest instance when all are in use. |
| `while` | only trigger while the state is in the list |
| `enter STATE` | trigger when the state is entered |
| `frame N ...` | trigger when the frame becomes one of up to 8 numbers |

Rigid layers are drawn only. They do not move hit boxes, the light sample point, or `r_lightlevel`. The muzzle flash follows the moved model.
View-weapon parts all get identical offsets, so they cannot drift apart.

```text
layer settle rigid offset -1 0 0                          hold fire in 0.08 out 0.30 smooth
layer judder rigid offset -0.12 0 0.03 angles -0.35 0 0   shot frame 4 5 in 0.015 out 0.085 jitter 0.35 while fire
```

:::danger[Not supported]
- `layer NAME add CLIP ...` (additive clips on skeletal models): rejected with "additive clip layers are not supported".
- The `muzzleflash` trigger: rejected with "the muzzleflash trigger is not supported".
- There is no Blender exporter for `.frames` files. Write the file by hand.
:::
:::note[Online play]
`.frames` files are client-side. The server still sends the same frame numbers. If a lost packet hides a frame change that would
start a `shot frame` layer, the layer starts once when the same frame is seen again after the gap.
:::
## Skinned replacement: the Blender recipe { #skeletal-recipe }

1. Model in the game's axes. The mesh is in its bind pose, which does not have to be frame 0 of any clip. One armature,
   vertex groups named like the deform bones, an Armature modifier, at most 4 weights per vertex. Remove shape keys (a skinned mesh with morph targets is rejected).
2. Make **one action per game frame range**. The names are free; they become the clip names. Any scene frame rate (30 or 60 is typical).
   Key every pose you want. **Every action starts at Blender frame 0**, because the exporter writes `time = frame / fps`.
3. If actions sit on NLA tracks, create the tracks after keying. Tracks evaluated while keying overwrite the posed bones.
4. Export `.glb`: Selected Objects (the mesh and its armature), Skinning on, Animation on, mode **Actions**, **Always sample
   animations** on, step 1, Shape Keys off, +Y Up, Normals and UVs on. Turn on custom properties only if you use `extras.kingpin.frames`.
5. Write the `.frames` file. An action keyed from frame 0 to frame 60 at 30 fps is 2.0 s long. `END` is the time of the last frame of the range.
6. Put `y.glb` and `y.frames` beside the original `y.mdx`.
7. Check the console with `developer 1`.

For a gun and two hands, export three times with the same settings (one mesh and the armature each time).

**How near the eye.** A view weapon (gun and hands) is drawn with a near plane of its own, [`r_gunnear`](/players/settings/#models). It is 0.1 to 4 units
and defaults to 4, the 1999 value. At 4, arms and parts that come closer to the eye than 4 units are cut open. Set a lower value, for example
`r_gunnear 1`, to avoid that. The world always uses the 1999 near plane of 4 units.

## Skeletal limits and rejections { #skeletal-limits }

| Limit | Value |
|---|---|
| Joints | 255 |
| Influences per vertex | 4 (`JOINTS_1` is rejected) |
| Clips | 64. A file with more is **rejected**. |
| Vertices | 32768 |
| Animation keys | 2097152 (2^21) |
| Joint palettes | 256 |

Joints per draw are limited by the GPU, up to 128 (64 when the driver does not say). A mesh that needs more joints is split into runs at load; this is automatic. A single triangle can use up to 12 joints (three vertices with four influences each); on a GPU that holds fewer than 12 per draw, such a triangle makes the file fail to load, with a message that names the primitive, the triangle, its joint count and the number a draw holds (a "palette").

Also required: every joint is a TRS node (a joint placed by a matrix is rejected); the skin has `inverseBindMatrices`; weights
are in 0 to 1 and sum to 1 within 1 percent; a joint index is inside the skin; keyframe times do not decrease and values are finite.
Animation channels of nodes that are not joints, and `weights` channels, are ignored. A joint without a channel keeps its rest value.
`LINEAR`, `STEP` and `CUBICSPLINE` samplers are read.

## Sound events { #sound-events }

A `.frames` file can also play sounds at points of the animation: reload foley, a bolt, a holster. Events play for the **view weapon** (your own
gun) only, once per gun (not once per part), as sounds from your own player. The engine reads them from the first model part of the view weapon, so
put them in the file that every part uses. Positions are on the game's frame line, the same numbers as `state` lines:

    # models/weapons/v_tomgun/tomgun.frames: reload foley (the Tommy gun's reload is frames 6 to 29)
    event frame 12 sound weapons/tommy/mag_out.wav
    event frame 20.5 sound weapons/tommy/mag_in.wav volume -3
    event clip reload 2.15 sound weapons/tommy/bolt.wav     # seconds in a glTF clip, converted through the `range` lines
    mute sound weapons/machinegun/machgcock.wav             # the server's own reload sound, replaced by the events

- `event frame POS sound NAME [volume DB]`: POS is a position on the frame line; decimals place it between two frames (20.5 is halfway from 20 to 21).
  It must lie inside the model's frames (0 to below the frame count).
- `event clip CLIP SECONDS sound NAME [volume DB]`: a time in a glTF animation clip. It is converted to a frame position at load through the `range`
  lines (only for a skeletal replacement; an original MD2 / MDX has no clips). A time that no `range` line maps is an error.
- NAME is a sound name below `sound/`: relative, with `.wav` or `.ogg`, under 64 characters, and without `..`, `:`, a leading slash or backslash, `*` or `#`. The file must
  exist (`sound/NAME`, or the `.ogg` beside a `.wav` name). It can have a [sound set](/modding/audio/#sound-sets) of its own: variations
  and layers come for free. `volume` is -60 to +6 dB (default 0).
- `mute sound NAME`: while this model is your view weapon, the sound NAME **from your own player** is not played. Use it for the sounds the server
  sends itself (the Tommy gun's `machgcock.wav`, the pistol's `clip_out.wav` / `clip_in.wav`, the shotgun's `shotgload.wav`), so they do not play twice.
  Other players still hear the server's sound. Events are never muted. A `mute` line needs at least one sound `event` in the same declaration (the events are what replaces the
  sound), so a sound can never go missing by itself. When you switch weapons, the mute goes with the model.
- A declaration with only `event` and `mute` lines leaves the pose exactly as in 1999 (no states needed).
- `event frame POS eject` and `event clip CLIP SECONDS eject` fire a **casing** from the view weapon's ejection port instead of a sound (see [Casings](/modding/casings/)). They take no `sound` and no `volume`, count among the 64 events, and are rejected when the `X.eject` file beside the `X.frames` they are written in does not exist. All eject events of one declaration must use the same `X.eject`. A `mute` line still needs a *sound* event.
- Limits: 64 events, 8 mute lines. Every rule above is an error that rejects the declaration (one console line), like the other lines.

**When an event fires.** The server sends a new frame ten times a second. When the gun's frame advances from A to B, the events between A
and B (A excluded, B included) belong to that step, each at its place in it: an event at 20.5 on the step 20 to 21 belongs 50 ms after the
step starts, when the picture is halfway there. Holding a frame or stepping backwards fires nothing. A loop fires at its wrap. A jump to frame F fires
only events in (F - 1, F] of F's state (a cancelled reload does not clunk). A `free` state fires on its own clock. If packets are lost, an event more than
one step in the past is dropped and the rest play. A server that sends more snapshots (kpded2's update rate) makes a step as long as the frame
before it was held, from one snapshot to 100 ms: a game that animates ten times a second keeps 100 ms steps.

**On time.** The mixer works ahead of the speakers by `s_mixahead` (0.2 s by default), so a sound started at the moment
it is asked for is heard that much later. For your own gun the engine knows what comes next, so it starts each sound event early: the mixer's
lead plus two client frames before its picture is shown. The sound is then heard when its frame is on screen:

- once the animation is seen moving forwards inside a declared `state`, the rest of that state is known: its events are started early, up to the
  state's last frame (a loop state: round and round);
- in a `free` state, its own clock is known while the state lasts;
- the first step of a state (a jump into it), frames outside any `state`, and an event after a state's last frame (between 29 and 30 for the Tommy
  gun's reload) cannot be known early: those play as soon as they are seen, up to `s_mixahead` late. **Declare `state` lines** for the frames your
  events are on.
- `eject` events ([casings](/modding/casings/)) are pictures, not sounds: they are never started early. The frame that fires one arrives before its
  pose is shown, so the casing leaves the port on the shot's own frame.

If the game does something else than the animation promised (a hold on a pause frame, a jump to another state, a weapon switch, a cancelled reload),
the events started early that have not begun to sound are taken back. One that has already begun plays out: keep events that must not sound on an interrupted
animation more than `s_mixahead` after the points where it can be interrupted. The server's own sounds (shots, the stock reload) are not moved, so an event on
the same frame as a server sound can be heard before it.

## Debugging

| Cvar or command | Effect |
|---|---|
| `cl_animdebug 1` | one console line for every server frame of an animated entity: the class of the step (`reset`, `hold`, `continue`, `joined`, `free`, `transition`), the state, the frame, and the layers that started |
| `cl_animdebug 2` | also the raw frame stream of the view weapon |
| `cl_animdebug 3` | also the pose request of every drawn frame |
| `cl_animdebug 4` | also every entity of every frame, with its model and frame |
| `cl_animlog FILE` | write these lines to `FILE` (appended) instead of the console |
| `cl_animstats` | print the tracker's counters |

See [Development cvars and commands](/modding/cvars/) for the others.

## Format version 1 { #format-version-1 }

| Keyword | Form |
|---|---|
| `range` | `range FIRST COUNT CLIP START [END]` (skeletal and morph glTF replacements; the clip name `md3` for MD3 models) |
| `use` | `use FILE` (include another declaration) |
| `state` | `state NAME FIRST COUNT [loop] [free SECONDS]` |
| `states` | `states auto [loop]` |
| `blend` | `blend FROM TO SECONDS [linear\|smooth]` |
| `blendmode` | `blendmode local\|linear` |
| `layer` | `layer NAME rigid [offset X Y Z] [angles P Y R] hold STATE[,STATE..] [in S] [out S] [linear\|smooth]`, or `... shot enter STATE\|frame N [N ...] [in S] [out S] [jitter J] [max N] [while STATE[,STATE..]] [linear\|smooth]` |
| `event` | `event frame POS sound NAME [volume DB]`, `event clip CLIP SECONDS sound NAME [volume DB]` ([sound events](#sound-events)); `event frame POS eject`, `event clip CLIP SECONDS eject` ([casings](/modding/casings/)) |
| `mute` | `mute sound NAME` |
| Removed | `skin` (an error naming `skin = ...` in the model's `.props`) |

One error rejects the whole declaration. Limits: 128 states, 128 blend lines, 16 layers, 64 events, 8 mute lines, 1024 `range` lines, 64 words per line, `use` nested 4 deep, 64 KB.
