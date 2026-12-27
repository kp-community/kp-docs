---
title: "Development cvars and commands"
description: "Console variables and commands for checking a mod and for debugging: logs, counters, test draws and captures."
---

These cvars and commands are for people checking a mod or debugging the game. Unless a row says otherwise they are not
saved to `config.cfg`, and they may change. The settings a player uses are on [Settings](/players/settings/); a server's
are on [Hosting a server](/server-hosts/hosting/#settings).

## Checking a mod

| Name | Meaning |
|---|---|
| `developer` | 1 prints the replacement and rank messages. |
| `timescale` | Game speed (default 1): 0.05 plays a demo or the game at a twentieth of real time, 2 at double speed. It is exact at any frame rate. The game clock counts whole milliseconds, so the frame rate is at most 1000 x `timescale`: a frame that would advance the game by less than a millisecond is not drawn. Connecting and loading are slowed too. It is a cheat on a multiplayer server (reset to 1). A demo's playback speed (the mouse wheel, [Watching demos](/players/demos/)) multiplies it. |
| `r_sfx_gametime` | 1 takes the age of sprite effects from game time instead of the wall clock (deterministic timedemo shots). Default 0. |
| `r_profile`, `r_profreport` | Timings of each step of the renderer's frame: the cvar switches it on, the command prints the report. |
| `r_framecap N`, `r_framecap_pics`, `r_framecap_gap`, `r_framecap_from` | The next N frames (at most 32) as shown, copied on the GPU without slowing the game, then written to `framecap/RUN/` with a log of frame times, view and changed pixels. `r_framecap_pics` (default 1): -1 logs up to 20000 frames without pictures. `r_framecap_from T` starts at the game time T in seconds. A server cannot set `r_framecap`. |
| `r_frametrace`, `cl_lagtrace`, `r_lagdump`, `cl_lagdump` | Frame trace files. The `*dump` names are commands. A server cannot set or run them. |
| `cl_animdebug`, `cl_animlog`, `cl_animstats` | Animation tracker logs and counters. See [Animation](/modding/animation/). `cl_animstats` is a command. |
| `r_animdebug` | Renderer-side animation debug output. Default 0. |
| `cl_casings` | Default 1 (archived). Read `X.eject` files and eject casings; 0 is none, effective at the next map. See [Casings](/modding/casings/). |
| `cl_casingmax` | Default 64 (archived). Upper limit on live casings, 1 to 64, on top of each file's `max`. |
| `cl_casinghandoff` | Default 250 (archived). Milliseconds over which a casing goes from the gun's projection (`cl_gunfov`) to the world's (`fov`). 0 keeps it in the world's projection from the ejection. See [Casings](/modding/casings/). |
| `cl_casingseed`, `cl_casingdebug`, `cl_casinglog`, `cl_casingeject [N]`, `cl_casinglist` | A fixed seed for the generator; one console line per ejection and impact; the same lines into a file; N ejections now (command); the loaded ejectors with their values and counters (command). |
| `r_dripstats` | Default 0. 1: one console line per frame with the [drip emitters](/modding/environment/#drips) drawn, culled and over the cap. 2: also each emitter's lit colour. |
| `r_overlay_relief` | Default 1. Map overlay materials with a normal map draw their [relief](/modding/environment/#relief); 0 draws them without it (the lightmap alone), to compare. Takes effect at once. |
| `r_overlay_reliefmax` | Default 2048. The largest side, in texels, of an overlay relief normal map's upload (16 to 4096). A larger map is halved at load, because of the 32-bit engine's memory. Read when the map loads. |
| `r_overlay_detail` | Default 1. Map overlay materials with a detail map draw their [detail](/modding/environment/#detail); 0 draws them without it (their relief stays), to compare. Takes effect at once. |
| `r_finelightmaps` | Default 1. A map's [fine lightmaps](/modding/map-lighting/#fine-lightmaps) are drawn where it has them; 0 draws its ordinary 16-unit lightmaps, to compare, or to load a map whose fine lightmap pages do not fit in memory. Read when a map loads. With `developer 1` the console says which faces keep their ordinary lightmap and why. |
| `r_testdl`, `r_testdl2`, `r_testlp` | Scripted dynamic light and lightpaint. When the frame already has 32 dynamic lights, the two test lights take the place of the last two. |
| `r_fxdigest`, `r_fxdigest_range`, `r_fxtest` | Effect digest and test tiles (`r_fxtest` is a command). |
| `r_modeldigest`, `r_modeltest` | Commands: a digest of every model, and model draw tests. |
| `in_statsframes`, `in_stats` | Raw mouse statistics (`in_stats` is a command). |
| `in_script` | Default 0, set on the command line only (`+set in_script 1`). For scripted plays that must be the same on every run: the keyboard, mouse, wheel and joystick are ignored and the game does not take the mouse pointer, while console commands such as `+forward` in a `.cfg` file still work. With `fixedtime` above 0, held keys are timed by a clock that gains `fixedtime` milliseconds per frame; with `fixedtime` 0 they follow the real time, as usual. |
| `sys_testcrash`, `crash` | A test aid for the crash reports; not for play. Default 0, set on the command line only (`+set sys_testcrash 1`). With 1 the console command `crash` exists: it writes through a null pointer and so ends the game with an access violation (SIGSEGV on Linux), which writes a [crash report](/players/problem-reports/). Without the cvar there is no `crash` command; a config file cannot set the cvar, and a server cannot run the command either way (it is refused as text from a server or a demo). |
| `gl_selftest` | Command: self test of the GL layer. A server cannot run it. |
| `s_setlist` | Command: the loaded [sound sets](/modding/audio/#sound-sets-console): layers, files, memory, triggers. |
| `s_setplay NAME [own\|other] [DISTANCE] [indoor\|outdoor]` | Command: plays a sound set without a firefight. See [Sound sets, Console](/modding/audio/#sound-sets-console). |
| `s_setenv` | Default -1. See [Sound sets, Console](/modding/audio/#sound-sets-console). |
| `s_capture` | `s_capture FILE` writes the mixer's output to `FILE` (a WAV file in the game directory) and the sounds started to `FILE.log`. The mixer clock then follows the frame time, so a timedemo with `fixedtime` gives the same file on every run. `s_capture ""` closes it. While your gun's `.frames` has events, the log also gets `event`, `evcancel` and `evanchor` lines and one `frame` line per frame (`cl.time`, `soundtime`), from which an event's timing can be measured. |

## Diagnostics

These are for finding problems and comparing builds. They can change the picture, slow the game down or write files.

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `r_speeds` | 0 | no | 1 = print polygon, texture, lightmap, effect sprite and fps counts every frame (only while `r_detail_alpha` is above 0). |
| `r_norefresh` | 0 | no | 1 = do not draw the 3D view. |
| `r_drawworld` | 1 | no | 0 = do not draw the world. |
| `r_drawentities` | 1 | no | 0 = do not draw entities. |
| `r_novis` | 0 | no | 1 = ignore the map's visibility data. |
| `r_nocull` | 0 | no | 1 = do not cull hidden surfaces. |
| `gl_lockpvs` | 0 | no | 1 = freeze the visible set where you are. |
| `gl_cull` | 1 | no | 0 = do not cull back faces. |
| `gl_showtris` | 0 | no | 1 = draw polygon outlines. |
| `gl_clear` | 0 | no | 1 = clear the screen every frame. |
| `gl_ztrick` | 0 | no | Old depth-buffer trick that avoids clearing it. Turns post-processing off and draws soft effects hard. |
| `gl_nobind` | 0 | no | 1 = do not bind textures (performance test). |
| `gl_debug` | 0 | no | 1 = write the graphics driver's own error and warning messages to the log; 2 = all its messages. Read when the renderer starts (`vid_restart`). See [Problem reports](/players/problem-reports/). |
| `r_showbbox` | 0 | no | 1 = draw model bounding boxes. |
| `r_debug_lighting` | 0 | no | 1 = draw models without textures, to show their lighting. |
| `gl_test_specular` | 0 | no | Marks textures as shiny for testing (1, 2 or 3 pick different sets). |
| `r_hidefaces` | (empty) | no | A list of world face numbers to hide. |
| `r_overlay_diag` | 0 | no | Map overlay checks (1, 2 or 5). |
| `r_sample` | 0 | no | 1 = sampling profiler; writes `kpsample.txt` in the game directory with each `r_profile` report. A server cannot set it. |
| `r_shot` | (empty) | no | Frame numbers (e.g. `100,200,300-310`) counted from the map load; writes `kpshot_N.tga` in the game directory for each. A server cannot set it. |
| `r_pbrlightalt` | 0 | no | Alternative PBR light sum, for comparison. |
| `r_lightlevel_log` | (empty) | no | A file name: append the view weapon's light level on each draw. |
| `r_lightlevel` | 0 | no | Not a setting: the game writes the light level at the view here: the map's own light, without dynamic lights. The client sends it to the game, limited to 0..255. |
| `cl_stats` | 0 | no | 1 prints a line each frame with the counts the client draws: `ent` entities, `lt` lights, `part` particles (the weather particles included, as in MonkeyHarris's community patch) and `fent`, the number of entities in the current server frame. The `r_speeds` line adds the live effect sprites. |
| `host_speeds` | 0 | no | 1 prints the time of each frame in milliseconds, as `all sv gm cl rf` (the whole frame, the server, the game, the client and the renderer). It prints only for a frame that took time, and without a frames-per-second figure; use `showfps` for that (as in MonkeyHarris's community patch). |
| `sv_seed` | 0 | no | Seed of the server's own random numbers, such as the spawn count. A fixed seed makes test runs repeat. Set it on the command line (`+set sv_seed N`); it is read once at start. 0 or unset takes the seed from the system's random source. |

## Colour picker

| Setting | Default | Saved | What it does |
|---|---|---|---|
| `burn_enabled` | 0 | no | 1 = draw a colour swatch in the top-left corner, in the colour `burn_r`, `burn_g`, `burn_b`. |
| `burn_r`, `burn_g`, `burn_b` | 1.0 | no | The swatch colour (0 to 1). Set by the `burn_pickcolor` command. |

| Command | What it does |
|---|---|
| `burn_pickcolor` | Take the light colour of the surface you are looking at into `burn_r`, `burn_g`, `burn_b`: the map's own colour, without earlier burn marks. |
