---
title: "Playing online"
description: "What is different when you join a kpded2 server, and the settings that go with it."
---

Community Kingpin plays on original Kingpin 1.21 servers and on kpded2, the community's dedicated server. You don't need to set
anything up.

## kpded2 servers { #kpded2 }

Some kpded2 servers update the game more than 10 times a second, so other players move more smoothly. This is automatic. When
you join one, the console says:

- `kpded2: the server runs at N frames a second`
- `kpded2: N updates a second`, which is what the server is sending you.

| Setting | Default | Meaning |
|---|---|---|
| `cl_updaterate` | 0 | Updates a second to ask for. 0 is as many as the server offers. Set a lower number, such as 20, if your connection can't keep up. |
| `nocurse` | 0 | 1 asks for no cursing sounds, in mods that have them. |

The server can send fewer updates than you asked for, for example if your `rate` is below 15000.

A demo recorded at more than 10 updates a second plays correctly in Community Kingpin, but not in the original game.

kpded2 does not send `hires/` files to Community Kingpin. The ones you already have still work.

For downloads, see [Faster downloads](/modding/online/#fast-downloads).

## Playing a demo { #demos }

`demomap name.dm2` plays a demo from the `demos` folder. Give the full path, such as `demomap "D:\Videos\run one.dm2"`,
to play a demo from any folder on a local drive (as in MonkeyHarris's community patch). The name or path can end in `.dm2` in any case, and the
same goes for the `.cin`, `.pcx` and `.tga` files that `map` and `demomap` can show.

Playing a demo, a cinematic or a picture does not start the game library, so these start faster, and the console command `sv`
answers `No game loaded.` Going from one to a map, or the other way, restarts the server as `map` does. A `begin` that arrives
late from the previous map no longer restarts a demo, and while a demo plays the server ignores connection requests, queries
and `rcon` from the network. Going from a map to a cinematic, demo or picture no longer writes an autosave of it.

A path on the command line, such as `kingpin.exe +demomap "C:\My Demos\run-1.dm2"`, can contain `-`, and spaces if it
is in quotes. A `+` at the start of a word still begins a new command.
