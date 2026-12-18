---
title: "Watching demos"
description: "Play a demo from any folder, look around while it plays, slow it down, speed it up, stop it, step it and wind it back, and keep it on its last frame."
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

A demo recorded on a [kpded2](/players/online/#kpded2) server at more than 10 updates a second plays at the speed it was
recorded at. It does not play correctly in the original game.
