---
title: "Movement modules"
description: "Writing player movement as a WebAssembly module that a server runs and its players predict with: the interface, the movement types and state record a module declares, the limits, how to build one and how to test it."
---

A movement module is a mod's player movement in one WebAssembly file. A server runs it in place of the engine's own
movement (`Pmove`), for every game library that asks the engine to move a player, and a client that downloads the same
file predicts its own movement with it. Server and client run the same bytes in the same sandbox, so a player's prediction
agrees with the server, which is what a movement mod needs and what a game library alone cannot give a client.

A module does movement and nothing else. It changes how a player's state follows the player's commands, in the world the
engine answers for it. It cannot draw, play a sound, read a file, see another player or change anything outside its answer.

For running one on a server, see [Hosting a server](/server-hosts/hosting/#movement-modules); for what a player sees, see
[Playing online](/players/online/#movement-modules).

:::note[Version 1]
The interface is called `KP_DRAFT_MOVECODE_1` while it is a draft. Until it ships in a release, version 1 is changed in
place: build your module again against the header of the engine it runs on. Once it is released, a change to anything on
this page is a new version of the extension, never an edit of version 1, and a module written for version 1 keeps working.
:::

## How a module runs { #how-it-runs }

- The server reads the file once per game, when it starts the game library, checks it and opens it. Each call then runs
  one step of one player's movement.
- Before every call the module's memory is put back to what it was when the module was opened, so a module has no state
  between calls of its own: everything it needs comes in with the call, and everything it answers goes out with it. The
  one exception is a [state record](#state) the module declares, which the engine keeps for each player and hands back
  to the next step. A server and a client that make the same call get the same answer.
- A module can run every movement type, or [declare](#declaration) the ones it runs (its own vehicle modes, say) and
  leave the rest to the engine's movement.
- The engine copies the player's state and command in, calls the module, checks the answer, and only then uses it. A
  module's answer is never trusted: a value out of range, a number that is not finite or an entity the engine did not give
  it refuses the whole answer.
- The runtime is an interpreter (WAMR's fast interpreter). There is no compiled code and no code the module writes at run
  time, so the same module gives the same result on Windows and Linux, in 32-bit and 64-bit builds.

## What a module can and cannot do { #limits-of-a-module }

Besides the player's state and command, a module reads the player's [movement values](/modding/move-values/): up to 16
integers the game library sets for that player (a jetpack's thrust, a double jump's count), the same on the server and in
the client's prediction. A module can ask the world two things, through the two functions the engine gives it:

- `kp_trace`: move a box from one point to another and say what it hits, as the engine's own `trace` does for movement;
- `kp_pointcontents`: say what is at a point (solid, water, lava and so on).

It cannot:

- read a clock or a random number. Its answer must follow from what came in;
- open a file, print a message, use the network or call the game library;
- see other players, entities it was not told of, or any cvar;
- keep anything from one call to the next (its memory is restored), except in the [state record](#state) it declares;
- grow its memory, or ask the engine for memory.

The module carries its own maths (square roots, sines and the like are the module's own code). The engine does not offer
`sin`, `cos` or `sqrt`: the runtime's results are the same on every build only when the module's arithmetic is its own.

## Building a module { #building }

Any compiler that makes WebAssembly 1.0 works. The reference build uses clang's `wasm32` target and `wasm-ld`.

```text
clang --target=wasm32 -mcpu=mvp -mmutable-globals -O2 -ffreestanding -fno-builtin -nostdlib \
      -ffp-contract=off -fno-strict-aliasing -fwrapv -c move.c -o move.o
wasm-ld --no-entry --export=kp_io_offset --export=kp_move --export=__stack_pointer \
        -z stack-size=16384 --stack-first --strip-all \
        --initial-memory=65536 --max-memory=65536 move.o -o move.wasm
```

A module that [declares](#declaration) its movement types also exports `kp_decl_offset` (`--export=kp_decl_offset`, or
the `export_name` attribute in its source).

What matters:

- **One fixed memory.** The module has one memory with the same minimum and maximum, at most 4 pages (256 KiB; a page is
  64 KiB). Set `--initial-memory` and `--max-memory` to the same value, and use no `memory.grow`. The stack, the data and
  the record the engine fills (`kpm_io_t`) all live in it.
- **WebAssembly 1.0 only.** `-mcpu=mvp` leaves out the later features (reference types, bulk memory, SIMD and the rest).
  `-mmutable-globals` is the one addition, because the exported stack pointer is a mutable global. A module uses
  WebAssembly 1.0 instructions only: an engine may refuse anything later, and the runtime already refuses most of it.
- **No start function.** The linker's `--no-entry` leaves none. A module with a start function is refused.
- **No libc.** `-ffreestanding -nostdlib`: there is no `memcpy`, `sqrt` or `printf` to link against, and the engine imports
  none. Write what you need, or take what the reference module has.
- **No floating-point contraction.** `-ffp-contract=off` stops the compiler fusing a multiply and an add, so each step
  rounds as you wrote it.
- **The stack** is in the module's memory. Link it first (`--stack-first`) with a size of your choice (16 KiB is
  plenty for the reference module), and export `__stack_pointer` so the engine can reset it before every call.
- **Strip it.** `--strip-all` leaves out names and debug sections; the file is at most 1 MiB, and a smaller file loads and
  downloads sooner.
- **Exports and imports.** The exports below and nothing else; at most the two imports below. Any other import or export,
  or a missing or mistyped export, refuses the file. A module may have one table of its own (a compiler makes one for
  function pointers), of at most 65,536 entries, and no function may declare more than 50,000 locals.

### Other languages { #languages }

Any language that compiles to WebAssembly 1.0 can make a module, but every compiler tried emits, by default, instructions
the engine's runtime refuses, so each needs its switches changed. What the engine accepts of the features added after
WebAssembly 1.0:

| Feature | In a module |
|---|---|
| Sign extension (`i32.extend8_s` and the like) | accepted |
| Saturating float-to-integer conversion (`trunc_sat`) | accepted |
| A block with parameters (multi-value) | accepted |
| A function type with more than one result | refused when the module is opened |
| Bulk memory (`memory.copy`, `memory.fill`; the runtime says "unsupported opcode fc 0a" or "fc 0b") | refused |
| Reference types, SIMD, tail calls | refused |
| A global initialised by an extended constant expression | refused when the module is opened |
| A mutable global other than an exported `__stack_pointer` | refused when the module is opened |

A small module (one that returns at once, and one that calls `kp_trace`) built with the switches below passed the engine's
checks in each language. No full movement has been written in Rust or Zig yet.

| Language | Tried with | Default | Switches that make a module the engine accepts | Maths |
|---|---|---|---|---|
| C | clang 23.1.7, `--target=wasm32` | bulk memory and reference types on: a structure copy becomes `memory.copy`, refused | `-mcpu=mvp -mmutable-globals`, as in [the build above](#building) | Write your own (no C library). `__builtin_sqrtf` is the `f32.sqrt` instruction. A `sin` you do not define does not link, or with `--allow-undefined` becomes an import, which refuses the module. Under `-mcpu=mvp` a float-to-integer conversion traps on a NaN or an overflow, so test before converting |
| Rust | Rust 1.99.0, `no_std`, `wasm32-unknown-unknown`, linked with `wasm-ld` directly | `memory.copy` and `memory.fill` emitted, refused | `-C target-cpu=mvp` and `-C link-arg=--export=__stack_pointer` (without the export, a function that uses the stack refuses the module) | `core` has no `sqrt` on stable Rust: use a crate such as `libm` (MIT). An `as` cast becomes a longer saturating routine under `mvp` |
| Zig | Zig 0.17.1, `wasm32-freestanding` | bulk memory, also with `-mcpu=baseline`: refused | `-mcpu=mvp+mutable_globals` (`-mcpu=mvp` alone does not link), with `-fno-entry -rdynamic --export=__stack_pointer --initial-memory=65536 --max-memory=65536 --stack 16384` | `@sqrt` is the instruction; `@sin` links Zig's own maths into the file (about 6.6 KB), with no import |
| AssemblyScript | 0.28.21 | a data count section, refused ("section 12 is not a WebAssembly 1.0 section") | `--runtime stub --initialMemory 1 --maximumMemory 1 --disable bulk-memory,nontrapping-f2i,sign-extension,mutable-globals`, and `memory.data()` for the record (no start function) | Not usable for movement: `Mathf.sin` brings a mutable global, which refuses the module whatever the switches |

Not tried: Rust through `cargo build` (cargo adds link arguments of its own), and TinyGo. A tool that lowers later
features after compiling (Binaryen's `wasm-opt`, say) was not tried either.

In every language, keep the layout of the C build: one memory with the same minimum and maximum, a stack in it, no start
function, and only the exports and imports below. WebAssembly 1.0 has no fused multiply-add, so only clang needs a switch
for it (`-ffp-contract=off`, which keeps the rounding as written if a later target adds one).

### Imports and exports { #imports-exports }

Imports, from the module `env`:

| Import | Signature | What it does |
|---|---|---|
| `kp_trace` | twelve `f32` and two `i32`, no result | The engine traces the box and writes one `kpm_trace_t` into the module's memory at `offset`. `length` must be the record's size (60). A pair that does not lie inside the memory, or a length that is not 60, traps the call, and so does a trace after the call's 4096 [entity tokens](#tokens) are used up. |
| `kp_pointcontents` | `(f32 x, f32 y, f32 z) -> i32` | The contents bits at the point. |

As a module's C source declares them:

```c
void    kp_trace (float start_x, float start_y, float start_z, float mins_x, float mins_y, float mins_z,
                  float maxs_x, float maxs_y, float maxs_z, float end_x, float end_y, float end_z,
                  int32_t offset, int32_t length);
int32_t kp_pointcontents (float x, float y, float z);
```

The twelve floats are passed one at a time, not as pointers: nothing a module passes is an address in the engine. Every
float argument must be a number in its range: a coordinate (a trace's start and end, the point) from -268,435,456 to
268,435,456 (`KPM_MAX_COORD`, the 32-bit range of eighths, on every level), a trace's `mins` and `maxs` from -4096 to 4096
(`KPM_MAX_EXTENT`). Any other value, a number that is not finite included, traps the call, and so does a host call made
outside `kp_move` (from `kp_io_offset`, say).

Exports:

| Export | Signature | What it is |
|---|---|---|
| `memory` | the module's one memory | The engine reads and writes the records in it. |
| `kp_io_offset` | `() -> i32` | Where in its memory the module keeps its `kpm_io_t`. Asked once, when the module is opened. The whole record must lie inside the memory. |
| `kp_move` | `()` | One step: read `io.in` (and the [state record](#state)), write `io.out` (and the state record). |
| `kp_decl_offset` (optional) | `() -> i32` | Where in its memory the module keeps its [declaration](#declaration), a `kpm_decl_t`. Asked once, when the module is opened, after `kp_io_offset`. The declaration is read from the memory as the file sets it up, so it must be initialised data (a `const` structure), not something the call writes. |
| `__stack_pointer` (optional) | a mutable `i32` global | The engine resets it before every call, with the memory. It is the only mutable global a module may have. |

A module exports nothing else. The module's data is also checked when it is opened, by the engine's own policy check and
then by the runtime's validation: a file that fails either is refused, whoever sent it.

## The header { #header }

`kpmovecode.h` is the one statement of the interface for both sides: the engine includes it and so does a module. It is
under the MIT licence, so a module's author chooses the module's own licence; the engine's source is GPL, and the
reference module (below) is GPL because it is built from it. The header holds the records, the limits and the size checks.
It is in the engine's source:
[`qcommon/kpmovecode.h`](https://github.com/kp-community/Kingpin/blob/main/qcommon/kpmovecode.h).

Every field is a 32-bit little-endian value (an `int32_t` or a `float`), and no pointer crosses. The sizes are asserted in
the header.

### `kpm_io_t`: the module's record { #records }

`kpm_io_t` holds `in` and then `out`. The engine writes `in` before a call and reads `out` after it.

**`kpm_state_t`** (56 bytes) is the player's state, `pmove_state_t` with each field widened to 32 bits. It is both in the
input and in the answer.

| Field | Meaning |
|---|---|
| `pm_type` | the movement type: 0 (normal) to 9 (frozen), or a mode the module [declares](#declaration) |
| `origin[3]` | position in eighths of a unit, -32768 to 32767; on a [wide level](#wide), any 32-bit value |
| `velocity[3]` | velocity in eighths of a unit a second, -32768 to 32767; on a [wide level](#wide), any 32-bit value |
| `pm_flags` | the movement flags, 0 to 255 |
| `pm_time` | the movement timer, 0 to 255, in units of 8 ms |
| `gravity` | gravity, -32768 to 32767 |
| `delta_angles[3]` | the angle offset the server applied, -32768 to 32767 (a full turn is 65536) |
| `runscale` | Kingpin's run scale, 0 to 255 |

In the answer every field must stay in its range. The answer's `pm_type` may be 0 to 9 or one of the modes the module
declares; a module without a declaration may answer 0 to 9 only.

**`kpm_cmd_t`** (40 bytes) is the player's command: `msec`, `buttons`, `impulse` and `lightlevel` (0 to 255), and
`angles[3]`, `forwardmove`, `sidemove` and `upmove` (-32768 to 32767).

**`kpm_in_t`** (172 bytes) is the state, the command, `snapinitial` (1 on the first step after a state was set, as
`Pmove`'s `snapinitial`), `snap_nearest` (1 when the server rounds positions to the nearest eighth: see
[Hosting a server](/server-hosts/hosting/#settings)), `wide` (1 on a [wide level](#wide): the state's `origin` and
`velocity`, in and out, take the 32-bit range) and `values[16]` (`KPM_NUM_VALUES`), the player's
[movement values](/modding/move-values/): any 32-bit values the game library gives the module, zeros for a step that is no
player's command. A module that [declares how many values it reads](#values-count) gets that many, and zeros in the rest.

**`kpm_out_t`** (260 bytes) is the answer:

| Field | Meaning |
|---|---|
| `s` | the new state |
| `numtouch` | how many of `touch` are used, 0 to 32 |
| `touch[32]` | the entities the player touched, as [tokens](#tokens) |
| `viewangles[3]` | the view angles in degrees, -360 to 360 |
| `viewheight` | the eye height, -4096 to 4096 |
| `mins[3]`, `maxs[3]` | the player's box, -4096 to 4096 |
| `groundentity` | the entity stood on, as a token; 0 for none |
| `watertype` | the contents bits of the water the player is in (any set of bits) |
| `waterlevel` | how deep the player is in it, 0 to 3 |
| `footsteptype` | the surface under the player, for footstep sounds, 0 to 8 |
| `wall_collision` | 1 when a vehicle hit a wall, else 0 |
| `vehicle_vec[3]` | the vehicle's pitch (0) and roll (2) from the ground probes, in degrees, -360 to 360 |

A value out of its range, a float that is not finite or a token the call did not give refuses the answer: the engine
does not write any of it.

**`kpm_trace_t`** (60 bytes) is what `kp_trace` writes: `allsolid`, `startsolid`, `fraction`, `endpos[3]`, `normal[3]`,
`dist`, `plane_type`, `signbits`, `contents`, `surface_flags` and `ent`, the token of the entity the trace names (the
world included), or 0 for none. On a server a trace that hits nothing names the world too; on a client it names none,
as the engine's own traces do on each side.

`kpm_io_t` is 432 bytes: `kpm_in_t` and then `kpm_out_t`.

### Wide levels { #wide }

A game library can declare a level wide (the game extension `KP_DRAFT_MOVE_WIDE_1`), so that its players go past the
original 4,096 units from the centre. A server that runs a module runs it on such a level too, and the client predicts with
it there in the same way. In each step of a wide level `in.wide` is 1, and the state's `origin` and `velocity` are 32-bit
values in eighths, in the input and in the answer: the engine checks the answer's position and velocity against the 32-bit
range there, and against the 16-bit range on any other level. Every other field keeps its range. The level names its
movement `kp.movecode.wide` with the module's SHA-256, where an ordinary level of the module names `kp.movecode`.

A module that keeps the position and velocity in 16 bits, as the classic `pmove_state_t` does, has to keep them in 32 bits
when `in.wide` is 1 to move a player outside the classic range. The [reference module](#reference) does: on a wide step it
runs the engine's wide movement on the 32-bit values.

### Entity tokens { #tokens }

A module never sees an entity, only a token: a number the engine made up for this call. Each trace that names an entity
gives it a new token in `ent` (the first such trace's is 1, the next one's 2, and so on), so one entity can have several
tokens in a call, and tokens are not to be compared. A module passes tokens back in `touch[]` and `groundentity`. The
engine turns them back into entities, and refuses the whole answer if a token is not one it issued in this call, so a
module cannot name an entity it was not shown.

A call gives out at most 4096 tokens, and a trace after that traps the call. On a server every trace names an entity (the
world when it hits nothing), so that is also the most traces a call can make there.

## Movement types a module declares { #declaration }

A module without `kp_decl_offset` runs every step of every movement type, reads all 16 movement values and keeps no
state. A module that exports it declares, in a `kpm_decl_t` in its initialised data, which movement types (`pm_type`) it
runs, how many values it reads and what state it keeps. The engine reads the declaration once, when it opens the module,
and checks it whole before it uses any of it.

`kpm_decl_t` (88 bytes):

| Field | What it holds |
|---|---|
| `size` | `sizeof (kpm_decl_t)` in the header the module was built with (88) |
| `num_modes` | how many of `modes` are used, 1 to 16 (`KPM_MAX_MODES`) |
| `modes[16]` | the movement types the module runs, the first `num_modes` of them, each once: 0 to 9, or 16 to 255 |
| `num_values` | how many movement values the module reads, 0 to 16: see [the values count](#values-count) |
| `state_floats` | how many words of the [state record](#state) are floats: the first ones |
| `state_ints` | how many words follow them as integers; `state_floats` and `state_ints` together at most 64 (`KPM_MAX_STATE`) |
| `state_offset` | where in the memory the module keeps its state record (any value when the record has no words) |

In C:

```c
__attribute__((export_name("kp_decl_offset"))) int32_t kp_decl_offset (void);

#define STATE_FLOATS	14
#define STATE_INTS	2

static int32_t state[STATE_FLOATS + STATE_INTS];	// the state record; the engine fills it before each step

static const kpm_decl_t decl = {
	.size = sizeof (kpm_decl_t),
	.num_modes = 2,
	.modes = { 16, 17 },			// a car and a bike, the module's own movement types
	.num_values = 3,
	.state_floats = STATE_FLOATS,
	.state_ints = STATE_INTS,
	.state_offset = (int32_t)(uintptr_t)state,
};

int32_t kp_decl_offset (void)
{
	return (int32_t)(uintptr_t)&decl;
}
```

### The numbers { #modes }

- **0 to 9** are the engine's movement types, `PM_NORMAL` (0) to `PM_FREEZE` (9). A module that declares one runs it in the
  engine's place; the others stay the engine's.
- **16 to 255** (`KPM_MODE_FIRST` to `KPM_MODE_LAST`) are a module's own. The game library puts them in the player's
  `pm_type` as it puts the engine's (a player gets into a car: `pm_type` 16), and takes them out the same way.
- **10 to 15** are reserved for the engine. A declaration that names one is refused.

A step of a movement type the module does not declare is the engine's own movement, run natively, with no call into the
module. A number from 10 up that no module declares (the game sets 16 on a server that runs no module, say) moves as the
dead do.

The client predicts a module's own modes as it predicts a plain player: free view angles, and every step predicted, the
command not yet sent included. Types 2 to 5 are the engine's vehicles, and a module that declares one takes the client's
rules for that number with it: the chase camera, the bike's yaw from the movement keys, and no prediction of the command
not yet sent. Use your own numbers from 16 up for a movement of your own.

### The values count { #values-count }

`num_values` is how many [movement values](/modding/move-values/) the module reads: the first `num_values`. The engine copies
only those into `in.values` and zeros the rest, and sends only those to the player's client. A module that reads none
declares 0 and costs nothing on the wire for them. A module without a declaration reads all 16.

### Refused at load { #declaration-refused }

The engine refuses the module, with one console line that names the reason, when:

- `size` is not 88 (the module was built against another version of the header);
- `num_modes` is outside 1 to 16, or a mode is outside 0 to 9 and 16 to 255, or a mode is declared twice;
- `num_values` is outside 0 to 16;
- `state_floats` or `state_ints` is negative, or the two together are more than 64;
- the declaration or the state record does not lie inside the memory, or the record overlaps the module's `kpm_io_t`.

A server whose module is refused runs the engine's own movement, as if `sv_movement` were empty, and says why in its
console (see [Hosting a server](/server-hosts/hosting/#movement-modules)). A client that refuses the module leaves the
server with `this client cannot run the level's movement module kpmove/<name>.wasm:` and the reason (see
[Troubleshooting](/players/troubleshooting/#no-prediction)).

### Clients too old for a declaring module { #older-clients }

A client built before declarations existed runs modules without one, and would refuse a declaring module only after it
had downloaded it. So a client that runs declaring modules says so when it connects over KPNP (the extension
`KP_DRAFT_MOVE_MODES_1`, beside `KP_DRAFT_MOVECODE_1`), and a server whose module declares refuses any other client then,
before it sends a level or a file, with

`This server's movement module needs a newer Community Kingpin client.`

followed by the extension's name. The player has to update their client (see
[Troubleshooting](/players/troubleshooting/#newer-client)). A module without a declaration lets in every client that runs
modules, as before.

## The state record { #state }

A module's memory is put back before every call, so a step cannot remember anything by itself. A vehicle has to: its
heading is not the player's view, it spins, it is in a gear, a bike leans. The state record is where a module keeps what
must last from one command to the next, and what the client's prediction must know to agree with the server.

- **Layout.** `state_floats` float words, then `state_ints` integer words, at most 64 words in all, at `state_offset` in
  the module's memory. What each word means is the module's.
- **In and out.** Before each step of a declared mode the engine writes the player's record there, and after the step it
  reads it back, on the server and in the client's prediction alike. The module reads and writes it in place. It is the
  only memory that lasts from one step to the next.
- **Floats stay finite.** Each float word must be a finite number after every step, or the step is refused. An integer word
  may hold any bits. The engine never rounds or scales a word.
- **The record belongs to its mode.** It belongs to the movement type whose step wrote it. A step of another type starts
  from zeros, and the record becomes that type's. So a module reads an all-zero record as a fresh start: a car that finds
  zeros takes its heading from the player's view, say.
- **Zeros when it starts.** The record is zeros when the player's slot is given to a connection and at each level's start,
  and for a step that is no player's command (a bot or a monster the game moves). A saved game does not keep it: its
  players start their modes afresh.
- **A refused step** (a trap, a refused answer or a float word that is not finite) leaves the record as the step found it:
  zeros, when the record was another type's.

Keep in the record only what the movement itself needs. What a movement uses up, such as fuel, stays the game library's,
as on [Movement values](/modding/move-values/#state); the library gives the module what it allows through the values.

### What the client sees { #state-clients }

Each player's record goes to that player's client, and to no other, with each snapshot: over KPNP as the player's fields
`pm.state.0` onwards, as many as the module declares words, and within the process to a listen server's own player. A
snapshot carries the record as the snapshot's movement type finds it (zeros when it is another type's). The client's
prediction runs the commands it sent since from that record, each step's record the next one's, as the server ran them.

Only the declared words are sent, and only on the levels of a game whose module declares a record. Sixteen float words
that all change in every snapshot cost about 93 bytes a snapshot: about 0.9 KB/s at 10 snapshots a second, 3.7 KB/s at 40.
Declare the words you need, and keep words that do not change at zero.

On a client the record comes from the server and is given only to the module, in the sandbox: a word that breaks the
module's rules there only makes the step fail.

### The true velocity { #true-velocity }

The engine stores the player's position and velocity in eighths of a unit, and rounds them after every step. A movement
that changes speed slowly (a car coasting, weak acceleration) loses what is smaller than an eighth every step: an
acceleration that adds less than an eighth of a unit a second in one step, about 11 units a second squared at the default
command interval, is lost entirely. Keep the remainder, the true value less the rounded one the engine stores, in float
words of the record (three for the velocity, three for the position), and add it back at the start of the next step. The
remainder is less than an eighth, so a change the game makes to the position or the velocity (a push, a teleport) still
takes effect. This is a convention of the module, not an engine rule; the [example](#vehicle) does it.

### For game library authors: `KP_DRAFT_MOVE_STATE_1` { #state-library }

:::caution[Replaced in 1.24]
Community Kingpin 1.24 replaces this extension with `KP_DRAFT_MOVE_1`, a single extension for movement that later
releases add to. Wait for it before you start new work with `KP_DRAFT_MOVE_STATE_1`.
:::

A game library reads a player's record (to show the player's vehicle to others: its angles, frame and parts are the
library's to set on the entity) and sets it at events (a spawn or a teleport inside a mode, damage) through the draft
extension `KP_DRAFT_MOVE_STATE_1` (`KP_MOVE_STATE_DRAFT1` in the header). The header is `game/kp_move_state.h` in the
Community Kingpin source, under the MIT licence; copy it into your project unchanged, with `kp_ext.h` beside it. Its
comments are the extension's rules. You obtain it as the [movement values](/modding/move-values/#library) table: in
`SetGameExtensions` or later, `GetExtension (KP_MOVE_STATE_DRAFT1)`; NULL means the server cannot read or set a record (a
Kingpin 1.21 server, one without the extension, the 2.0 game host).

| Call | What it does |
|---|---|
| `Get (client, &mode, words, count)` | `mode` becomes the record's mode, and `words[0]` to `words[count - 1]` its first `count` words. |
| `Set (client, mode, words, count)` | The record becomes `mode`'s: its first `count` words are `words[0]` to `words[count - 1]`, the rest zeros. |

`client` is the slot number from 0 (the player's entity number minus 1). `mode` and `words` are read or written during the
call only. Each call returns a status, tested in this order:

| Status | Value | Meaning |
|---|---|---|
| `KP_MOVE_STATE_NO_MODULE` | 1 | The server runs no movement module in this game. No step would read the record, so none is kept or sent. The answer does not change between your `Init` and your `Shutdown`. |
| `KP_MOVE_STATE_BAD_CLIENT` | 2 | `client` is not from 0 below `maxclients`, or its slot holds no accepted connection (from the return of your `ClientConnect` with true until your `ClientDisconnect`). |
| `KP_MOVE_STATE_BAD_VALUE` | 3 | `count` outside 0 to 64; `mode` NULL (`Get`); `words` NULL with `count` above 0; for `Set`, `mode` outside 0 to 255, or a word the module declares a float that is not a finite number. |
| `KP_MOVE_STATE_OK` | 0 | Done. |

Any other value is a failure. A failed call changes nothing, and no call ends the game or calls the error routine. Call it
from the server's calls into your library, on the main thread, between your `Init` and your `Shutdown`.

- **One `gi.Pmove` per command.** While the server runs a command of the player in slot N (your `ClientThink`), the
  `gi.Pmove` you make for that player runs with slot N's record, which a step of a declared mode reads and writes back.
  Make one `gi.Pmove` for the player per command, as the client predicts one step per command: a second would advance the
  record twice. A `gi.Pmove` made at any other time (a bot or a monster from your `RunFrame`) reads zeros and keeps nothing.
- **Wide levels.** The wide `Pmove` of `KP_DRAFT_MOVE_WIDE_1` with client N runs with slot N's record, and keeps it only
  when the call answers OK; with client -1 the step reads zeros and keeps nothing.
- **A `Set` from inside a step** (from your trace callback) is lost, unless the step fails: the step writes the record when
  it ends.
- **Set on events, not on every command.** A `Set` reaches the player's prediction with the first snapshot after it, so it
  shows to that player as one correction, like any other change you make to a player's movement state. Sending a snapshot
  never changes the record the server keeps, so `Get` answers with the last step's or `Set`'s record.
- **What others see** of a vehicle belongs in its entity (angles, frame, model parts), which you set from `Get`: the record
  goes to its own player only.
- **Words you do not declare.** The module reads and writes only the words it declares; the others stay as the last `Set`
  left them, until a step of another movement type makes the record its own, and are neither read nor sent.

## Limits { #limits }

| Limit | Value |
|---|---|
| File size | 1 MiB (1,048,576 bytes) |
| Memory | one memory, minimum equal to maximum, at most 4 pages (256 KiB) |
| Entity tokens in one call | 4096 (on a server, the traces in one call) |
| Entities in `touch` | 32 |
| A host call's coordinates | -268,435,456 to 268,435,456 (`KPM_MAX_COORD`); a trace's box -4096 to 4096 (`KPM_MAX_EXTENT`) |
| A table of the module's own | one, at most 65,536 entries |
| Locals of one function | 50,000 (`KPM_MAX_LOCALS`) |
| Call depth | 256 calls among the module's own functions of up to 32 locals each (`KPM_MIN_CALL_DEPTH`) |
| Movement types one module declares | 16 (`KPM_MAX_MODES`), from 0 to 9 and 16 to 255 |
| Movement values read | 0 to 16 (`KPM_NUM_VALUES`) |
| State record | 64 words (`KPM_MAX_STATE`), floats and integers together |
| Instruction budget | none in version 1 |

The call depth is how deeply a module's own functions may call each other. The interpreter's stack is a fixed size, and a
function with many locals uses more of it, so the depth where a call traps differs between 32-bit and 64-bit builds and
between machines; 256 always fits. A module that stays within that depth behaves the same everywhere. One that recurses
deeper may trap on a client and not on the server: that makes its prediction miss and is corrected, and never does more
harm.

## Determinism { #determinism }

Server and client must give the same answer to the same call. The engine keeps its half: the memory is restored before
each call, the module has no clock or random source, and the runtime's arithmetic is identical on every build. Keep yours:

- Do no arithmetic that depends on something else than the arguments: no uninitialised memory, no reading past an array.
- Write your own maths and use it everywhere. The runtime follows WebAssembly's rules for floats, which are the same on
  every machine except for the bits of a NaN, and a module that returns a NaN or an infinity has its answer refused.
- Do not depend on the order of the world's answers beyond what you ask: each call to `kp_trace` is answered as the
  engine's world answers it, which the client's world does from the snapshot's entities. A server and a client can disagree
  there, as they can with the engine's own movement.
- Keep `-ffp-contract=off`, so the compiler does not change the rounding between builds of your module.
- Decide what a trace hit from its `fraction` (below 1), `endpos`, `normal`, `allsolid` and `startsolid`, never from a
  non-zero `ent`: a server and a client name entities differently (a trace that hits nothing names the world on a server
  and nothing on a client). Use `ent` only to report `groundentity` and `touch`.

### Substeps { #substeps }

A command's `msec` runs from 0 to 255. A module that integrates forces over it (a vehicle's springs, its tyres) is stable
at any `msec` if it splits the command into equal substeps of at most 16 ms: `ceil (msec / 16)` of them, at most 16 a
command, with no time left over to keep. A normal command is one substep. The engine does not check this; it is advice.

## When a call fails { #failure }

A call fails when the module traps (an out-of-range memory access, a divide by zero, an unreachable instruction, a stack
overflow, a refused `kp_trace` or `kp_pointcontents`) or when its answer is refused. The engine then writes nothing from
the module and holds the player in place for that step: the state stays as it was, and the box, the eye height, the
ground and the water are what the engine's own movement gives for the player where it stands, with no time passing and no
jump; the view angles are the command's, clamped as `Pmove` clamps them, and the [state record](#state) stays as the step
found it. The server and the client give the same answer, so a failure does not make them disagree. The engine prints one
line with the reason; a module that fails every call prints the first, then one each time the count doubles. Each of those
lines is also logged as a `move.fail` event (see [Movement lines](/players/problem-reports/#movement-lines)), on the
server with the player's slot, the level and the server frame.

**A module that never returns hangs the game.** Version 1 has no instruction budget: a loop with no end stops the server, or
the client that runs it. That is by design (the module is something an operator installs, as a game library is), and a
server's players are protected from it by the client's own switch, `cl_movecode` (see
[Playing online](/players/online/#movement-modules)).

A file that fails its checks when it is opened is refused: the server runs the engine's own movement, as if `sv_movement`
were empty, and says why in the console. A client that cannot get or run the file leaves the server, and a server that runs
a module lets in only clients that run it, and, when the module [declares](#declaration), only clients that run declaring
modules (see [Hosting a server](/server-hosts/hosting/#movement-modules)).

## Testing a module { #testing }

Test it on a listen server on your own machine. A listen server's own client predicts with the same module the server
runs, with no download:

```text
kingpin.exe +set ip 127.0.0.1 +set sv_movement kpmove/mine.wasm +map kpdm1
```

`sv_movement` is the path to the file, in the game folder (or any folder of the search path). It is read when the game
starts: change it, then run the map again. The console prints the module's file, size and SHA-256 when it loads, or the
reason it was refused.

- A module that moves the player differently from the engine shows no prediction error on a local game when it is
  deterministic: walk, jump, swim and change direction, and the view should not jump back.
- To see a refusal, change one byte of the file: the console names the reason, and the game runs the engine's movement.
- To compare with the engine's own movement, leave `sv_movement` empty and play the same route.
- A client of the original game, or one without the extension, cannot join a server that runs a module: the server
  refuses it with a line that says what to use. Try it once, so you know what such players see.
- A module with a [state record](#state): drive, turn, stop and start again, and the view should not jump back. A word the
  module keeps but does not declare, or a word that depends on something else than the record and the command, shows as a
  correction at every snapshot.
- A module of your own movement types: set the player's `pm_type` to one of them from the game library, and back to 0, and
  check that the module starts from a fresh record each time.
- Read the log (`last-run.log`). The server writes a [movement line](/players/problem-reports/#movement-lines) whenever a
  player ends a step inside something solid, is held by a failed call, or asks to move and stays where he is, with what
  the step had and did. With `+set log_level "info,move=debug"` it also writes the player's path before such a moment,
  big losses of speed against a wall, jumps in position and a sample of each player every second, and the client writes
  where its prediction and the server disagreed.

## A minimal module { #example }

This module copies the player's state and view out unchanged, so the player is fixed where they stand. It shows the
structure; a real module reads `in`, moves the player with `kp_trace` and writes `out`.

```c
#include <stdint.h>
#include "kpmovecode.h"

__attribute__((export_name("kp_io_offset"))) int32_t kp_io_offset (void);
__attribute__((export_name("kp_move"))) void kp_move (void);

static kpm_io_t io;

int32_t kp_io_offset (void)
{
	return (int32_t)(uintptr_t)&io;
}

void kp_move (void)
{
	io.out.s = io.in.s;
	io.out.numtouch = 0;
	io.out.groundentity = 0;
	io.out.viewheight = 22.0f;
	io.out.mins[0] = io.out.mins[1] = -16.0f;
	io.out.mins[2] = -24.0f;
	io.out.maxs[0] = io.out.maxs[1] = 16.0f;
	io.out.maxs[2] = 32.0f;
}
```

This one calls neither import, so it declares neither: a module imports only what it calls. Built with the commands
above it exports `memory`, `__stack_pointer`, `kp_io_offset` and `kp_move`, and nothing else.

## The reference module { #reference }

The engine's source has a module that does what its own movement does, in
[`tests/movecode/`](https://github.com/kp-community/Kingpin/tree/main/tests/movecode): it compiles the engine's `pmove.c`
for WebAssembly, with its own maths, around the two calls and the records (`move.c`), and `build.py` builds it. It is a
full example of every part of this page, and it is the module the engine's own tests run; it is not installed with the
game. It is GPL, because it is built from the engine's movement. Start from it to change a movement, or take its
`kp_trace` wrapper for a module of your own.

## The example: a car and a bike { #vehicle }

The engine's source also has a module written for this page's interface from scratch, in
[`tests/movecode/vehicle/`](https://github.com/kp-community/Kingpin/tree/main/tests/movecode/vehicle). It is under the MIT
licence, with its own maths, so you can copy any of it into a module of your own, whatever that module's licence. The
same `build.py` builds it, and the engine's tests run it; it is not installed with the game. It is small and readable, not
tuned: it shows the method, not a finished feel.

- **Two modes.** It declares 16, a car, and 17, a bike, and leaves every other movement type to the engine.
- **The car** is a bicycle model with slip: the front and rear axles' side forces come from their slip angles, held to grip
  times load; the drive force comes from power over speed, held by the rear axle's grip; drag and rolling resistance slow
  it, and it changes gear by speed. Four `kp_trace` rays down from the wheels give the ground's height, the car's pitch and
  roll, and which wheels touch; with no wheel down it falls.
- **The bike** is the same on two wheel rays, with its lean as state: it leans towards the lean a turn of that speed needs.
- **The body** is one box swept with `kp_trace` from the old position to the new; on a hit it slides along the wall and
  sets `wall_collision`.
- **Substeps** as [above](#substeps): equal, at most 16 ms, at most 16 a command.
- **The true velocity** as [above](#true-velocity): positions and velocities in double precision inside the step, the
  remainders over the stored eighths in the record.
- **A fresh record** (all zeros) starts the vehicle with its heading from the player's view.
- **Contact** is a trace's `fraction` below 1; `ent` only fills `groundentity`, so the server and the client agree.

Its three [values](#values-count), each an integer:

| Value | Meaning | Unit | Range | Car's default | Bike's default |
|---|---|---|---|---|---|
| 0 | power | kilowatts | 1 to 2000 | 150 | 60 |
| 1 | weight | kilograms | 50 to 20000 | 1200 | 250 |
| 2 | grip | thousandths of the weight on a wheel that it can push sideways | 100 to 3000 | 1000 | 1100 |

A value of 0 means the module's default, so the module drives with no help from the game library. Three cars with
different power and weight reach speeds in the order of their power over their weight: from 0 to 100 km/h, 60 kW and
1500 kg take 11.9 s, 150 kW and 1200 kg 3.9 s, 400 kW and 1000 kg 2.45 s.

Its state record, 14 float words and then 2 integer words:

| Word | Kind | Meaning |
|---|---|---|
| 0 | float | heading: the body's yaw, radians, -π to π |
| 1 | float | yaw rate, radians a second, to the left |
| 2, 3 | float | pitch (nose down) and roll (right side down), degrees, as `vehicle_vec` |
| 4 to 6 | float | the [true velocity](#true-velocity) minus the stored one, units a second |
| 7 to 9 | float | the true position minus the stored one, units |
| 10 | float | engine speed, revolutions a minute |
| 11 | float | the front wheel's steering angle, radians, to the left |
| 12, 13 | float | the bike's lean, radians, to the right, and its rate, radians a second; 0 for the car |
| 14 | integer | gear: -1 reverse, 1 to 5 |
| 15 | integer | bit *i*: wheel *i* on the ground at the step's end (the car's front left, front right, rear left, rear right; the bike's front, rear); bit 8 (0x100) is set by every step, so a record a step wrote is never all zeros |

An all-zero record is a fresh start, with the heading from the view's yaw. In a right turn at about 26 m/s the bike leans
0.83 radians (`vehicle_vec[2]` 47.5 degrees) and comes back upright when the turn ends.
