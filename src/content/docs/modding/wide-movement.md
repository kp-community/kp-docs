---
title: "Wide levels (draft)"
description: "Levels larger than 4,096 units from the centre: what a mapper and a game library author need, and what players and server hosts see."
---

:::note[Draft]
Wide movement is a draft extension (`KP_DRAFT_MOVE_WIDE_1`), offered to game libraries by the Community Kingpin server. Its name
and details can change before it is final.
:::

:::caution[Replaced in 1.24]
Community Kingpin 1.24 replaces this extension with `KP_DRAFT_MOVE_1`, a single extension for movement that later
releases add to. Wait for it before you start new work with `KP_DRAFT_MOVE_WIDE_1`.
:::

The original game keeps a player's position and speed in 16 bits, in eighths of a unit. A player can be no further than 4,096
units from the centre of the map, and no faster than 4,096 units a second, and the network protocol (32) carries the same 16 bits.
Maps in the QBSP layout can be far larger than that; a **wide level** is a level whose game library asks the
server for wide movement, so that its players can go past those limits.

A wide level needs two things from the game: a game library that asks for the extension, and the network protocol of
Community Kingpin's own (KPNP), which carries the wider values. It cannot be played with protocol 32.

## For mappers

- A map whose geometry reaches past 4,096 units from the centre needs a game library with wide movement. Without it the player
  is held to the classic range, and the level stays an ordinary one.
- A wide level is played over KPNP only: players need Community Kingpin with `cl_kpnp 1`. The original game's clients, and
  Community Kingpin with `cl_kpnp 0`, are refused.
- The server serves the player who runs it even when no one else can join: a single-player game and the host of a listen server
  play a wide level whatever `sv_kpnp` and `maxclients` say. Other players can join only when the server has `sv_kpnp 1`.
- **The player reconnects when the game changes from an ordinary level to a wide one.** The game library sees the player leave
  and join again. A mod that carries inventory or health from level to level in a single-player episode loses it at the first
  wide level unless the mod keeps it itself. From one wide level to another, and from a wide level back to an ordinary one, the
  player stays connected.
- Test the level at its far ends: positions are exact to an eighth of a unit up to 2,097,152 units from the centre and coarser
  beyond that. The client and the server agree at any distance.

### Far plane and sky

The renderer's far plane and the sky box now grow with the map's size (its diagonal), so a large map is drawn out to its far
walls and its sky is not cut off. This applies to every map in the original layout too: **a large original map now draws
further than before**, and the depth buffer has less precision at great distances, which can show as z-fighting between distant
surfaces that are almost in one plane. If a map looks different at a distance, look at that first.

## For game library authors

The extension is offered by the server through the extension mechanism (KP-RFC 0002): the library's `SetGameExtensions`
receives `GetExtension`, and asks for `KP_DRAFT_MOVE_WIDE_1` (the final name would be `KP_MOVE_WIDE_V1`). The header
`game/kp_move_wide.h` in the Community Kingpin source defines the table; copy it into your project unchanged. It carries these
rules in its comments, and it asserts the size and offset of every type on 32- and 64-bit platforms.

| Call | What it does |
|---|---|
| `DeclareLevel` | During `SpawnEntities`, tells the server that the level uses wide movement, and the region the players are expected in (`mins` and `maxs`, each within 268,435,455 units). |
| `Pmove` | The server's movement step on a state whose position and velocity are 32-bit, with the rules of `gi.Pmove` and your own trace and contents functions (its third parameter, `move_world`). While the server runs a movement module, the step is the module's. |
| `SetPos` | Sets a player's wide position and velocity after you change them outside a move: spawn, teleport, knockback. |

Each call returns a status: `KP_MOVE_WIDE_OK` (0), `BAD_CLIENT` (1), `BAD_VALUE` (2), `BAD_TIME` (3), `UNAVAILABLE` (4) or
`NOT_WIDE` (5). Any other value is a failure that changed nothing. A call changes nothing on a failure.

- **`DeclareLevel`** is allowed only inside `SpawnEntities`. It returns `UNAVAILABLE` when the server cannot serve a wide level:
  a build without KPNP, a dedicated server with `sv_kpnp 0` (no one could join), and any level that is not a game (a
  cinematic, a demo, a picture). A server that runs a movement module serves a wide level like any other. Every level starts
  ordinary: declare again in each `SpawnEntities`, a saved game's level too.
- **`SetPos`** and **`Pmove`** return `NOT_WIDE` on an ordinary level. Call `SetPos` in `ClientBegin` and after every change you
  make outside `Pmove`. The bounds you declared are not tested against: a player who leaves the region is still moved.
- **`Pmove`** is the engine's own move unless the server runs a movement module. The engine's move keeps every rule, constant and
  float operation of the classic move; only the values the classic move stores in 16 bits are stored in 32. Where everything
  lies within 16 bits the result equals the classic move's bit for bit. Its trace and contents callbacks, which you give in the
  table `move_world`, run on the main thread and may call `gi.trace` and `gi.pointcontents`, and nothing else of the game
  interface. The parameter is named `move_world` rather than `world`, which a Quake II game's own header defines as a macro.
- **Copy the other fields back.** After each `Pmove`, copy `pm_type`, `pm_flags`, `pm_time`, `gravity` and `delta_angles` from the
  result into `gclient_t.ps.pmove`, as a classic library copies `pm.s`. The client predicts from them; a library that keeps them
  only in its own wide copy makes every prediction wrong.
- Whatever you write with `gi.WritePosition` and the other write calls reaches KPNP clients whole.

When `GetExtension` returns NULL (a 1.21 server, a kpded2 release, a server without the extension), or `DeclareLevel` returns
`UNAVAILABLE`, keep the players within 4,096 units with `gi.Pmove`, and the level is an ordinary one. The game host of the 2.0
releases does not carry the extension yet.

### With a movement module { #movement-module }

A server that runs a movement module (its operator's `sv_movement`) runs it on a wide level too. Your library makes the same
calls: `Pmove` then runs the module as `gi.Pmove` does on an ordinary level, and the module moves the 32-bit position and
velocity (its input's `wide` is 1, so it knows the level is wide). A step the module fails holds the player in place: the
position and velocity stay as they were, and `Pmove` returns `KP_MOVE_WIDE_OK`. The level then names its movement
`kp.movecode.wide`, with the module's SHA-256, where a wide level of the engine's own movement names `kp.pmove.wide`; the
client reads the level as wide from it, fetches the module by its SHA-256 and predicts with it, wide.

A module is built against the movement module header of the engine it runs on (`qcommon/kpmovecode.h`), which has the
`wide` field. On a wide step the position and velocity the module reads and writes take any 32-bit value; on an ordinary level
they keep the classic 16-bit range.

## For server hosts { #hosts }

- A server that runs a wide level refuses clients of protocol 32 when the level starts, and drops those already in.
- **Remote players need `sv_kpnp 1`.** A dedicated server with `sv_kpnp 0` cannot run a wide level: the library's
  `DeclareLevel` returns `UNAVAILABLE`, and the level is an ordinary one if the library falls back to that, or does not start.
  A listen server with `sv_kpnp 0` prints "This level uses wide movement: only the host can join (KPNP is off for other
  machines)."
- The host always plays a wide level, over an in-memory connection to its own server, whatever `sv_kpnp` and `maxclients` say.
  If the server cannot set that up, the level does not start.
- `serverrecord` is refused on a wide level, because it writes protocol 32: "This level uses wide movement: a server
  demo, written in the original network protocol, can't hold it."
- A server that runs a movement module (`sv_movement`) runs it on a wide level too. Its players then need both KPNP
  (`cl_kpnp 1`) and movement modules (`cl_movecode 1`).
- A KPNP client must have offered `KP_DRAFT_MOVE_WIDE_1` to join; one that did not is closed before the level is sent to it.

See also [Hosting a server](/server-hosts/hosting/#wide-levels) and, for players, [Troubleshooting](/players/troubleshooting/#wide-level).
