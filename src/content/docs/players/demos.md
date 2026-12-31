---
title: "Watching demos"
description: "Play a demo from any folder, look around while it plays, slow it down, speed it up, stop it, step it and wind it back, and keep it on its last frame; record and play demos of games played over KPNP."
---

A demo is a recording of a game, played with `demomap NAME.dm2` (the file is in the `demos` folder of the game
directory). While it plays you control it with the mouse wheel, as in MonkeyHarris's community patch. The
wheel is for the demo only when the game view is showing: with the console open it scrolls the console.

## Playing a demo { #demos }

`demomap name.dm2` plays a demo from the `demos` folder. Give the full path, such as `demomap "D:\Videos\run one.dm2"`,
to play a demo from any folder on a local drive. The name or path can end in `.dm2` in any case, and the
same goes for the `.cin`, `.pcx` and `.tga` files that `map` and `demomap` can show.

Playing a demo, a cinematic or a picture does not start the game library, so these start fast. While a demo plays, the
game ignores connection requests, queries and `rcon` from the network, and of the commands in the demo file it runs only
the demo's own `play` commands.

A path on the command line, such as `kingpin_kpc.exe +demomap "C:\My Demos\run-1.dm2"`, can contain `-`, and spaces if it
is in quotes. A `+` at the start of a word still begins a new command.

A demo recorded at another field of view can be
played at yours with `cl_demofov` (see [Settings](/players/settings/#display-and-interface)).

## The mouse wheel

| Control | What it does |
|---|---|
| Wheel up | Faster: twice the speed at each notch, up to 16 times. Slower than normal, each notch adds a half step. |
| Wheel down | Slower: half the speed at each notch from normal speed, then half steps down to stopped. |
| Wheel down, when stopped | Goes back one second of the demo and stays stopped there. The console says `--- rewind ---`. |
| Ctrl + wheel up | Plays one frame and stops. |
| Ctrl + wheel down | Goes back one frame. |
| Shift + wheel down, when stopped | Plays the demo again from its start. |

Speed 1 is the normal speed. A stopped demo is silent, and a fast one is quieter the faster it plays; going back plays no
sounds, prints nothing again and runs none of the demo's commands again. While the demo is not at its normal speed, the
bottom of the screen shows the speed, the time into the demo and how much of the file has played, for example
`SPEED: 2x | 1:05 | 40%`. At normal speed, `showfps 1` shows the frame rate as usual.

Every speed is kept at any frame rate: 16 times is 16 times whether the screen draws 30 or 300 frames a second.

## Stopped demos

While the demo is stopped, hold the left mouse button and move the mouse to turn the view by hand: the view looks where
you turn it, starting from the view on screen, and the up-down look stops at 89 degrees. While you hold the button the
gun is not drawn, and neither is the flame of the flamethrower; in third person the camera stays where it is and turns.
Letting go of the button puts the view back on the recording. The button does nothing while the demo plays.

A stopped demo also names the player under the crosshair, as in a game (see `crosshairnames` in the
[settings](/players/settings/#display-and-interface)), also in a demo not recorded in deathmatch. Scorch marks and the other marks that light the
map do not get darker while a demo stands still: a frame lights them once, whether you stop on it, step to it or wind back
to it.

## Keeping the last frame

| Setting | Default | Meaning |
|---|---|---|
| `cl_demowait` | 1 | 1: a demo that reaches its end stops on its last frame instead of ending, so you can look around and wind it back. 0 ends it, as in the original game. A `timedemo` always ends. Not saved: it is 1 at every start unless you set it. |

With `cl_demowait 1`, `disconnect` (or a new `demomap`) leaves the demo.

## Demos from fast servers

A demo recorded on a [server above 10 frames a second](/players/online/#kpded2) at more than 10 updates a second plays
at the speed it was recorded at. It does not play correctly in the original game.

## Demos of a KPNP game { #kpnp-demos }

In a build made with KPNP, a game played over KPNP (see [Playing online](/players/online/#network-play)) records a demo of its
own kind, a `.kpnp` file, and the game plays it back to the screen the live game had. A game played over Kingpin's original
network protocol records a `.dm2` file, as before.

| | A game over the original protocol | A game over KPNP |
|---|---|---|
| `record NAME` | writes `demos/NAME.dm2` | writes `demos/NAME.kpnp` |
| `stop` | closes the recording | ends the recording and closes it |
| `demomap NAME.dm2`, `map NAME.dm2` | plays the demo | the same |
| `demomap NAME.kpnp`, `map NAME.kpnp` | not a map | plays the demo |

- **Recording.** Type `record NAME` while you are in a game, as for any demo; the file's kind follows the game's protocol.
  The console says `recording to PATH.`, and `stop` ends it. A recording also ends when you leave the game, and the file
  is kept. If the file cannot be written (the disk is full, or the folder is not writable), the recording ends and the
  console says `The recording ended: PATH could not be written`; the file holds what was written before. If it cannot start, the console says so (`KPNP: the recording could not start (N)`, N the library's code), and when it stops by
  itself (its size limit, a failed write, a file that cannot be closed) it says `KPNP: the recording ended: WHY`; the file holds what was recorded until
  then and plays to its last whole record. A demo that plays cannot be recorded: `record` says so.
- **Playing.** `demomap NAME.kpnp` plays `demos/NAME.kpnp`; a full path (`demomap "D:\Videos\run one.kpnp"`) plays a file from
  any folder on a local drive, as for a `.dm2`. No server starts: your game plays the file itself. A `.kpnp` demo plays with
  `cl_kpnp` at 0 as well: that setting chooses the protocol of a connection, and a file names its own. A dedicated server
  does not play one (`KPNP demos are played by the client: not on a dedicated server`), and a build made without KPNP says
  `KPNP demos need a build with the KPNP library`.
- **Controls.** The mouse wheel works as [above](#the-mouse-wheel): faster, slower, stopped, one step on (to the next
  snapshot), and the line at the bottom of the screen with the speed, the time and how much of the file
  has played. While a demo is stopped you can turn the view by hand as for a `.dm2`. A stopped demo is silent, and a fast one
  is quieter, as before. Going back (a second or a step back, or Shift for the start) is not available for a `.kpnp` demo:
  the console says `Going back is not available for KPNP demos.` To see a part again, play the demo again.
- **The end.** When the file ends, the text of `nextserver` runs, and with none set you are back at the console, as for a
  `.dm2`: a loop of demos is `set nextserver "demomap b.kpnp"` after each `demomap`. The console says why play ended when it
  was not the file's end: `The demo file is cut short: play ended at its last whole record.`, `The demo file has a malformed
  record: play ended before it.`, `The demo uses an extension this client lacks.`, `The demo goes beyond a limit of
  this client's: play ended there.`, `The recorded connection was closed`, `The file is not a KPNP demo`, `The demo breaks the protocol` (each with
  the reason, when there is one) or `The recorded server disconnected.` At the file's end it says `The demo ended.` `disconnect`, `connect`, `map` or another
  `demomap` leaves the demo and neither runs nor clears `nextserver`. `demomap` and `map` clear it first.
- **What a demo holds.** What the server showed you while you played: the picture, the sounds, the messages and the
  level. It does not hold the files the game fetched from the server (a map, models or sounds are not copied into the
  demo), nor what you did: your own keys and commands are not recorded, and a demo runs no command of its own, only its
  sounds. The view is the recorded player's, without the prediction a live game has.
- **The files a demo needs.** A demo plays with the files your game has installed, and with the files it holds from a
  connection to the server of that game (a file fetched over KPNP stays in the `.downloads` folder, checked by its hash).
  Nothing is fetched or written while a demo plays. A file the level needs (the map) that you do not have as the
  server had it ends play with `the demo needs maps/NAME.bsp, which is not held here`; a map that is not installed when
  the level loads, or not the server's, ends it with `the map maps/NAME.bsp is not installed` or `... differs from the
  server's`. A model or a sound you do not have is drawn or played as in any game without it.
- **Other games' demos.** The original Kingpin 1.21 cannot play a `.kpnp` demo, and Community Kingpin plays `.dm2` files as
  before. A `.kpnp` demo is not a `.dm2` that has been renamed.

The demo's lines in the log are on [Problem reports](/players/problem-reports/#connection-lines).
