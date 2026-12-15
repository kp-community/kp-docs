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

For downloads, see [Faster downloads](/modding/online/#fast-downloads). The only download switch you have is "download
skins" in player setup (`allow_download_players`): off, your game does not ask for player models and skins. The other
`allow_download` cvars are settings for a server, and have no effect on your own downloads; see
[What turns downloads off](/modding/online/#download-switches).
