---
title: "Watching demos"
description: "Slow a demo down, speed it up, stop it, step it and wind it back, and keep it on its last frame."
---

**Works with:** Community Kingpin. The original game plays a demo at one speed, from the start to the end.

A demo is a recording of a game, played with `demomap NAME.dm2` (the file is in the `demos` folder of the game
directory). While it plays you control it with the mouse wheel, as in MonkeyHarris's community patch. The
wheel is for the demo only when the game view is showing: with the console open it scrolls the console.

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

The server hands the demo to the game one recorded frame at a time, so a demo plays at most as fast as the screen draws:
about one recorded frame per drawn frame, which is 16 times the speed only at a high frame rate. A slower computer plays it
at a lower speed than the one shown.

## Stopped demos

While the demo is stopped, hold the left mouse button and move the mouse to turn the view by hand. Letting go of the
button puts the view back on the recording. The button does nothing while the demo plays.

## Keeping the last frame

| Setting | Default | Meaning |
|---|---|---|
| `cl_demowait` | 0 | 1: a demo that reaches its end stops on its last frame instead of ending, so you can look around and wind it back. A `timedemo` still ends. Saved. |

With `cl_demowait 1`, `disconnect` (or a new `demomap`) leaves the demo.

## Demos from fast servers

A demo recorded on a [kpded2](/players/online/#kpded2) server at more than 10 updates a second plays at the speed it was
recorded at: the demo says how long a recorded frame lasts, and the demo server follows that.
