---
title: "Movement values (draft)"
description: "Sixteen values per player that a game library gives its movement module: a jetpack's thrust, a double jump's count, a dash's strength, read in every step on the server and in the client's prediction."
---

:::note[Draft]
Movement values are a draft extension (`KP_DRAFT_MOVE_VALUES_1`), offered to game libraries by the Community Kingpin server.
Its name and details can change before it is final; a change takes a new draft number.
:::

:::caution[Replaced in 1.24]
Community Kingpin 1.24 replaces this extension with `KP_DRAFT_MOVE_1`, a single extension for movement that later
releases add to. Wait for it before you start new work with `KP_DRAFT_MOVE_VALUES_1`.
:::

A [movement module](/modding/movement-modules/) sees the player's movement state and command, and nothing of the game. It
cannot know that the player picked up a jetpack, how many jumps a double jump allows, or how strong a dash is: that is the
game library's. With this extension the library gives each player **16 signed 32-bit values**, which the module reads in
every step of that player, on the server and in the client's prediction alike. What each value means is up to the library
and its module; the server checks none of them. A module may [declare](/modding/movement-modules/#values-count) that it
reads fewer: it then reads, and the clients are sent, only the first ones it declares.

The values go **one way**, from the library to the module. The library sets them on events (a pickup, a spawn, fuel running
out); every step reads them; the module changes them by no means. The extension is useful only on a server that runs a
movement module (`sv_movement`).

## The state stays the library's { #state }

What a movement uses up, fuel or a cooldown, belongs to the library, the way its ammunition does. The library counts it down
in `ClientThink` from the player's commands, shows it with a stat, and sets the values again when that state changes. The
module only reads what the library allows: "the jetpack may thrust, this hard", and keeps no count of its own. A module
can keep a [state record](/modding/movement-modules/#state) from one step to the next, but that is for the movement's own
state, such as a vehicle's heading or its gear; what the game decides, such as fuel, stays the library's.

This keeps the server and the client in agreement. The client predicts with the values of the snapshot it predicts from,
and a value that changes on the server reaches the prediction with the next snapshot. Until then the client predicts with
the old value, so a change shows to that player as one correction, like any other change the library makes to a player's
movement state. Set the values on events and on changes of state, not in every frame.

## For game library authors { #library }

The extension is offered by the server through the extension mechanism (KP-RFC 0002): the library's `SetGameExtensions`
receives `GetExtension`, and asks for `KP_DRAFT_MOVE_VALUES_1` (`KP_MOVE_VALUES_DRAFT1` in the header). The header
`game/kp_move_values.h` in the Community Kingpin source defines the table; copy it into your project unchanged, with
`kp_ext.h` beside it. It is under the MIT licence, carries these rules in its comments, and asserts the size and layout of
its types.

| Call | What it does |
|---|---|
| `Set (client, values)` | The player's values become `*values`. |
| `Get (client, values)` | `*values` becomes the player's values, as the last `Set` gave them. |

`client` is the slot number from 0 (the player's entity number minus 1), and `values` points to a `kp_move_values_t`, whose
member `v` holds the `KP_MOVE_VALUES_COUNT` (16) values as `int32_t`. `values` is read or written during the call only. Each call returns a status, tested in this order:

| Status | Value | Meaning |
|---|---|---|
| `KP_MOVE_VALUES_NO_MODULE` | 1 | The server runs no movement module in this game (`sv_movement` empty, or its module refused). No step would read the values, so none are kept or sent. |
| `KP_MOVE_VALUES_BAD_CLIENT` | 2 | `client` is not from 0 below `maxclients`, or its slot holds no accepted connection (from the return of your `ClientConnect` with true until your `ClientDisconnect`). |
| `KP_MOVE_VALUES_BAD_VALUE` | 3 | `values` is NULL. |
| `KP_MOVE_VALUES_OK` | 0 | Done. |

Any other value is a failure. A failed call changes nothing, and no call ends the game or calls the error routine.

- **Call it from the server's calls into your library**, on the main thread, between your `Init` and your `Shutdown`; not
  from `SetGameExtensions`. The table is valid until the server begins to call your `Shutdown`.
- **`NO_MODULE` is your fallback signal.** The answer does not change between your `Init` and your `Shutdown`, so you can
  take it once, at your first `Set`, and switch to your fallback: the movement that needs the module is not available in this
  game.
- **When `GetExtension` returns NULL** (a Kingpin 1.21 server, a server without the extension, the 2.0 game host), the library
  has no way to give a module values, and runs without the movement that needs them.
- **Zero for a new connection, kept across levels.** A slot's values are zero when it is given to a connection, and stay as
  they are across the levels of a game until you set them again.
- **Only the values the module reads count.** A module that declares how many values it reads gets the first ones; the
  others are kept (`Get` returns them) but no step reads them and they are not sent.
- **Not saved.** The server does not keep the values in a saved game. If your library saves the state behind them (the
  jetpack, its fuel), set the values again after a load, in `ClientBegin`, as you set the rest of the player.

### Which step reads which values { #step }

- While the server runs a command of the player in slot N (its call of your `ClientThink`), each `gi.Pmove` you make runs
  the module with slot N's values.
- A `gi.Pmove` made at any other time gives the module zeros: a bot or a monster you move from your `RunFrame`, or a
  `ClientThink` you call yourself.
- On a wide level (`KP_DRAFT_MOVE_WIDE_1`) you name the player yourself: its `Pmove` with client N runs the module with slot
  N's values, whenever you call it, and with client -1 the module reads zeros.
- A step reads the values as they are when it starts. A `Set` from inside a step (from your trace callback) takes effect from
  the next step.

### What clients see { #clients }

- Slot N's values go to the client in slot N and to no other, with its player state in each snapshot. A value other players
  should see belongs in an entity field or a stat.
- Over KPNP they are the player class's fields `pm.values.0` onwards, as many as the module reads (all 16 for a module
  without a declaration), which the server declares only on the levels of a game that runs a movement module; no other
  level's declarations change. The listen server's own player gets them within the process.
- A KPNP demo carries them as it carries the player state.
- On a client the values come from the server and are given only to the module, which runs in the engine's sandbox.

## For module authors { #module }

The values are `in.values[KPM_NUM_VALUES]` in the module's input record (`kpm_in_t`, see
[the records](/modding/movement-modules/#records)). Every step of a player's command has that player's values; a step that is
no player's command (the game moves a bot or a monster) reads zeros, so a module's default, all values zero, should be the
movement without any of the library's extras. The values may hold any 32-bit value: check the ones you read, as you would any
input. The answer has no values; nothing a module writes changes them.

A module that declares `num_values` (see [the values count](/modding/movement-modules/#values-count)) gets the first
`num_values` values and zeros in the rest, and only those are sent to the player's client. Declare the number you read.

Agree with the library's author on what each index means, and keep that list in one header that both sides include.

## Example: a jetpack { #jetpack }

A jetpack thrusts the player upwards while jump is held, and runs on fuel. The library owns the jetpack and the fuel; the
module only applies the thrust it is allowed.

A header shared by the library and the module names the values:

```c
// move_values_mymod.h: what the movement values mean in this mod
#define MV_JET_THRUST	0	// upward thrust, in units per second squared; 0: the jetpack is off or empty
```

In the game library, the jetpack's state and the values it gives the module:

```c
#include "kp_move_values.h"
#include "move_values_mymod.h"

static const kp_move_values_draft1_t	*move_values;	// from GetExtension; NULL without the extension
static qboolean							move_values_off;	// no module in this game: use the fallback

// in SetGameExtensions: move_values = GetExtension (KP_MOVE_VALUES_DRAFT1);

// on a pickup, a spawn, a load, and when the fuel runs out
static void Jetpack_SetValues (edict_t *ent)
{
	kp_move_values_t	values = { 0 };

	if (ent->client->has_jetpack && ent->client->jet_fuel > 0)
		values.v[MV_JET_THRUST] = 1200;
	if (!move_values || move_values->Set (ent - g_edicts - 1, &values) == KP_MOVE_VALUES_NO_MODULE)
		move_values_off = true;		// no module reads the values: no jetpack in this game
}

// in ClientThink, after gi.Pmove: count the fuel from the player's input, and show it
if (client->has_jetpack && client->jet_fuel > 0 && ucmd->upmove > 0)
{
	client->jet_fuel -= ucmd->msec;
	if (client->jet_fuel <= 0)
	{
		client->jet_fuel = 0;
		Jetpack_SetValues (ent);	// the module stops thrusting from the next step
	}
}
client->ps.stats[STAT_JETFUEL] = client->jet_fuel / 100;
```

In the module, in its movement step:

```c
// before gravity: thrust while jump is held and the library allows it
int32_t	thrust = io.in.values[MV_JET_THRUST];

if (thrust > 0 && thrust <= 10000 && io.in.cmd.upmove > 0)
	velocity[2] += (float)thrust * (float)io.in.cmd.msec * 0.001f;
```

The library counts the fuel by the same rule the module thrusts by (jump held, the jetpack allowed), so both agree on when
fuel is spent. When the fuel runs out, the library sets the thrust to 0; the server's next step stops thrusting at once,
and the player's prediction stops with the next snapshot, one correction later. The stat shows the fuel left to the player.

## For server hosts { #hosts }

There is nothing to set. The values exist only on a server that runs a movement module (`sv_movement`, see
[Hosting a server](/server-hosts/hosting/#movement-modules)). Without one, a mod that uses them takes its fallback: its
movement extras that need the module are off, or done its own way.
