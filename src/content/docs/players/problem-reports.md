---
title: "Problem reports"
description: "The game's log of every run, the problem report folders, the other logs, and how to send a useful report."
---

## The game's log: last-run.log { #last-run-log }

Community Kingpin writes a log of every run to `last-run.log`, with no setting needed. When the game crashed, stopped
with an error, or did something odd, **send `last-run.log`** with your report.

- **Where:** in the Kingpin folder on Windows (not `main`). On Linux, in `~/.kingpin`. It stays
  there when you change to a mod during the game (`game crash`, for example): one file for the whole run, whatever the
  mod. Crash reports are in the `crash` folder next to it.
- **Which run:** each start replaces it, and the run before is kept as `last-run.prev.log`. If you started the game
  again after the problem, send both files. The first lines of the new log say how the run before ended (`log.prev
  end=quit`, `crash` or `unknown`).
- **What is in it:** the game's console messages, warnings and errors, the startup facts (Windows version, processor,
  memory, the command line and the files loaded), map loads, mod changes (`fs.gamedir`), commands a server sent that
  were refused (`cmd.refused`) and a line of frame times every
  10 seconds (`perf.window`). Each line starts with the time since the start, the frame number, the level and the area. It
  is written as the game runs, so it is complete up to a crash or a hang. It grows to at most a few megabytes: after
  1 MB (`log_max_mb`, see [Settings](/players/settings/#logs)) only warnings and errors are kept, and a line repeated
  many times is written once with a count.
- **Private details are taken out:** your home folder is written as `~`, your user name as `<user>`, passwords as
  `***`, internet addresses lose their last number (`203.0.113.x`), typed `rcon`, `say` and `say_team` commands lose
  their arguments, and chat is left out. Read the file before you send it if you like; it is plain text. `log_private 0` keeps everything (for
  your own use).
- **Turning it off:** start the game with `+set log_file ""` on its command line. `log_file NAME.log` writes to another
  file in the same folder instead (a file name ending in `.log`, without a folder).

When the Kingpin folder cannot be written to, the console prints `WARNING: log_file: cannot open ...` and no
log is written. A 32-bit game installed under `Program Files` writes its files, the log among them, to Windows'
`VirtualStore` folder (`%LOCALAPPDATA%\VirtualStore\Program Files (x86)\Kingpin`). Two copies of the game started from
the same folder cannot share the log: the second prints `WARNING: log_file: ... is in use by another program`; give it
another name with `+set log_file second.log`.

Console messages about your own mod files are listed on [Console messages](/modding/troubleshooting/).

### Connection lines { #connection-lines }

Each connection to a server leaves a line in the log when it ends, on the client's side and on the server's. The same
count has the same name in every line, so two connections, or the two protocols, can be set side by side.

- `client.disconnect` (the client): why and how the connection ended (`reason`, `via`), the server, the map, how long it
  lasted (`seconds`), the protocol (`protocol=32`, or `protocol=kpnp` and the connection's `conn`) and the frames taken
  in (`frames_received`). Over Kingpin's original network protocol also the bytes and packets sent and received (`bytes_sent`,
  `bytes_received`, `datagrams_sent`, `datagrams_received`) and `drops`, the sequence numbers that were skipped. The
  server numbers its own packets, so `drops` says something only about a server you trust.
- `client.closed` (the server, for a client of the original protocol): the slot, the player's name and address, the last map,
  `seconds`, the same bytes and packets, `frames_sent`, `frame_bytes_avg` and `frame_bytes_max` (a frame as written,
  before the channel's header, reliable data and compression), `rate_suppressed` (frames held back for the client's
  `rate`), `units_left_out` (messages the game sent the player unreliably that were left out for lack of room beside
  a frame), `ping_ms`, `drops`, `send_ms` (the time spent sending to that client, building its frames included) and
  `via` (`drop`, or `shutdown` when the server quit). The counts cover the whole connection, across map changes.
- KPNP (`cl_kpnp`, `sv_kpnp`), on both sides: `kpnp.open` when the other side's first message arrives, with the limits
  each side states; `kpnp.level` once a level, with the time from the level's data to ready (`ready_ms`), to entering
  (`enter_ms`) and to the first snapshot (`snapshot_ms`); `kpnp.closed` when it ends, with the reason (`finished`,
  `protocol`, ...), the snapshots, bytes and packets each way, `rtt_smoothed_us` (the round trip KPNP measures) and,
  on the server, `send_ms`. Both sides' `kpnp.closed` lines carry seven more counts, 0 on the side they do not
  concern: `snaps_gone` (snapshots the client no longer held when it came to read them, so it kept the last frame),
  `rows_read` and `read_us` (the rows read from snapshots and the time that took), `signon_ignored` (the sign-on and
  download commands of the original protocol that a KPNP client sent and the server ignored), `stepbacks` (the client's:
  entities a snapshot showed where an older snapshot had shown them, after a newer snapshot had shown them elsewhere),
  `gaps` (the client's: entities a snapshot showed that the update before it left out and the one before that showed) and
  `cut_entities` (the server's: entities it left out of snapshots because they came to more than the client's limit). The
  client also writes `kpnp.rate` each time it asks the server for another rate during the connection (`rate`, and
  `fetching=1` while it fetches the level's files); the rate it asked for first is the `rate` of the server's `kpnp.open`
  line. A KPNP connection continues across a level change (`gamemap`), with a `kpnp.level`
  line for each level; a `map` command or a change of game folder restarts the server and closes it, and the client
  connects again. Both sides' lines of one connection carry the same `conn`. With `log_level` at `debug` for the `net` area (`set log_level "info,net=debug"`) the server also logs a
  `kpnp.decl` line for each class of data it declares at the start of a level, with `map`, `class`, `id`, `kind`,
  `field_count` and `fields`.
- The server's `kpnp.server`, one line for the server as a whole for each level, written when the next level begins and,
  for the last, at the server's end: `level` (the level's number), `events_drain_max` (the most KPNP events the server took
  from the library at once during that level) and `events_dropped` (the events the library dropped since the server
  started, summed over the connections; while it is 0, `events_drain_max` says how full the library's queue got).
- A [demo](/players/demos/#kpnp-demos) leaves one line when a recording stops (`demo.record`: `file`, `seconds`,
  `server_frames`, `bytes` and `map`; for a KPNP recording `server_frames` counts snapshots) and, for a KPNP demo, one
  when it stops playing (`demo.play`: `file`, `seconds` of the demo played, `snapshots`, `cause` and `real_seconds` the
  play took). `cause` is `end` (the file's end), `cut`, `broken`, `extension`, `limit`, `peer_close` (a recorded close),
  `refused` (not a KPNP demo), `protocol`, `fault`, `state` (the game refused what the demo showed, such as a map not
  installed) or `disconnect` (you left the demo). A recording's `seconds` is the time it ran.
- The files of a KPNP level: the client's `kpnp.files`, once a level, with `serial`, the files the server listed (`entries`), those
  already installed (`held_installed`, counting a file a quit left whole in its `.tmp`), those fetched (`fetched`,
  `fetched_bytes`), carried on after an interruption (`resumed`), skipped (`skipped`) or failed (`failed`), the times an answer to the server had to wait for room (`answers_waited`), and `seconds`.
  The server's `kpnp.manifest`, once a level, with the files it lists (`entries`, `bytes`), those it sends inside the connection
  (`in_band`), the names it left out because the protocol refuses them (`left_out_path`, a name with a space for one) or
  because they are too long, there is no room or the file cannot be read (`left_out`), and `hash_ms`.

`perf.window` (every 10 seconds) also says how long the server spent sending to each protocol's clients in the window,
`send_p32_sum_ms` and `send_kpnp_sum_ms` (sums over the window, unlike `sv_ms` and the other per-frame averages in the
line; `kpnp_tick_sum_ms` is the time of the server's KPNP tick, a sum like them), and `p32_clients` and `kpnp_clients`, the most clients of each protocol sent to at once (players still joining
included).

To compare the two protocols' cost, use the windows' sums: a KPNP connection's `send_ms` and the window's `send_kpnp_sum_ms` both leave
out the server's tick, the one copy of the world that all KPNP connections share; the tick's time is the window's
`kpnp_tick_sum_ms`. The round trips are not
the same measurement: `ping_ms` is the server's ping of a client of the original protocol, from a frame to the command that answers
it (so it includes the client's wait for its next frame), and `rtt_smoothed_us` is KPNP's own round trip. Set them side
by side, not as a ratio.

### Movement lines { #movement-lines }

On a level whose server runs a [movement module](/server-hosts/hosting/#movement-modules), the server, and each client
that moves with the module, write lines about how the players moved, in the log area `move`. They go to the log file and
not to the console (`con_loglevel` shows the `move` area from warnings on; see [Settings](/players/settings/#logs)). On a
level with the engine's own movement only `move.level` is written.

The server's lines start with the keys that tie them to one player at one moment, and to the other logs of the same
session: `slot` (the player's slot), `client` (the player's name), `conn` (a KPNP connection's, as in the
[connection lines](#connection-lines)), `lev` (the level's number: 1 for the server's first level, one more at each
map load, a loaded game included) and `sv_frame` (the server frame). The client's lines carry `srv_frame` (the server
frame of the last update the client had) and `ack`. A line looks like this:

```
t=812.402 f=40125 lvl=info area=move ev=move.stuck slot=2 client="Player" lev=3 sv_frame=16020 map="kpdm1" episode=1 why=solid ...
```

Written at `info`, so they are in every log:

| Event | Side | When, and what it holds |
|---|---|---|
| `move.level` | server | Once at the start of every level: `lev`, `map`, `fps`, `game_frame_offset` (see [Writing a game DLL](/modding/game-dll/#test-logs)), `movement` (`kp.pmove`, the engine's own, or `kp.movecode`, a module), the module's `sha256` (`none` without one), `modes` (the movement types the module runs, comma-separated; `-` for none) and `values` and `words` (how many movement values and state words it declares). |
| `move.module` | both | A movement module was loaded or refused: the path, size, SHA-256 and the result. |
| `move.stuck` | both | A player is stuck: a step ended inside something solid (`why=solid`), the module failed a step and the player was held in place (`why=held`, the server's), or the player asked to move and stayed where he was for half a second (`why=blocked`). One line for each time it happens (`episode`): the server's holds the command, the positions before and after, the speed, the box, what the step ended in and the module's traces. Each entity number in it (`ent`, `last_ent`, `stop_ent`; -1 none, -2 a pointer that is not one of the game's entities) is followed by keys that describe that entity, named after it: `ent_model` (the model's name, `*N` for a part of the map, `-` none, `#N` past the model list; `ent_model=world` alone for the world), `ent_solid` (`not`, `trigger`, `bbox`, `bsp`), `ent_origin`, `ent_box` (its corners, `min>max`), `ent_owner` (-1 none, -2 not an entity), `ent_svflags`, `ent_clipmask`, `ent_player` (the slot of a player, -1 for anything else) and `ent_inuse=0` for an entity not in use. The client's line has `side=client`, `srv_frame`, `ack`, the position, box and speed, and the entity's number only. |
| `move.free` | both | The player is no longer stuck: the steps and the time it lasted (`steps`, and the server's `msec` of the player's commands or the client's `span_ms`), where it began (`stuck_at`) and where it ended (`free_at`). |
| `move.fail` | both | A call into the module failed, with the line the console prints: the number of failures, why, the movement type and mode. Written for the first failure, then each time the count doubles. |

Written at `debug` only, with `log_level "info,move=debug"`:

| Event | Side | When, and what it holds |
|---|---|---|
| `move.set` | server | A step started more than 64 units from where the player's last step ended (a spawn, a teleport, a position the game set): `from`, `to`, `dist`, and `frames`, the server frames since the last step. |
| `move.crash` | server | One step lost 300 units a second or more of horizontal speed against something: `speed` and `hspeed` (before`>`after), the surface's `normal`, what stopped the player (`stop_ent`, described as above). |
| `move.trail` | server | After a logged `move.stuck`, `move.crash` or `move.set`: the player's path before it, one entry a server frame over the last 3 seconds (less at a high `sv_fps`: `span_ms` says how long). `trail=` holds the entries, oldest first, separated by `;`; the entry for server frame `first_frame + i` is `dx,dy,dz,speed,type,ground` in whole units, the first one the position itself and each later one the change from the one before; an empty entry is a frame without a step. `cut=1`: the entries did not all fit in the line, and the oldest were left out (the first one written is then the position itself). |
| `move.sample` | server | Once a second of each player's play: position, velocity, speed, movement type and mode, the ground, the command, the view angles and the module's values and words. |
| `pred.miss` | client | The client's prediction and the server's position differ, the first time in an episode: where it had predicted, where the server put the player, the difference. |
| `pred.settled` | client | Half a second without a difference ends the episode: how many there were (`misses`), the largest (`max`), how long it lasted (`span_ms`) and its first and last frames. |
| `pred.reset` | client | The client put the player where the server says, at once (`teleport=1` when the server marked it as a teleport). Not written for the first updates of a connection, when nothing was predicted yet. |

Each kind of line is written at most once a second for each player; the next one says how many were left out
(`skipped`). The client writes its movement lines only while it moves with a module. The player's positions (`from`,
`to`, `pos`, `at`, `stuck_at`, `free_at`) are written to the eighth of a unit; other numbers have six digits. A line too
long for the log ends with `cut=1` where a key did not fit: that key and those after it are left out.

A few things to expect in a capture: a module that lets players pass through each other gives `why=solid` with the
other player as `ent` while they overlap; a module that holds a player still while the forward key is held (a
countdown) gives `why=blocked` on both sides; `move.crash` counts a stop against the ground as well as a wall, so read
its `normal`.

### Marks { #marks }

The console command `mark` puts a line in your log, and while you play on a server sends it to the server, which logs it
too and passes it to the game library. Use it to mark the moment something went wrong, with a few words if you like:
`mark stuck on the box`. A mod that wants marks binds a key for it in the config it ships, such as `bind F8 "mark"`.

- Each mark has a number, `n`: 1, 2, 3 and so on from the game's start. It is in your line, the server's and the game's, so
  the three can be matched.
- The text is at most 120 characters, the printable characters of what you typed: your game writes `"` as `'` (so
  `mark "a b"` is logged as `'a b'`) and leaves out anything else; the server leaves out `"` and anything that is not
  printable from what it gets. It is written as typed: `log_private` still takes out passwords, folders and addresses.
- Your log keeps at most four marks a second (the next one written says how many were left out, `skipped`); the server
  keeps four a second for each player. Every mark is still sent, and every one reaches the game library.
- Not connected, or watching a demo: the mark is written to your log only. Over KPNP a command waits in the game when
  the connection cannot take it at once (as it connects, or when it is congested); one more typed while one waits is
  not sent, and the console says so (`The command was not sent to the server.`). Marks typed in a game in play are
  sent at once.
- A server whose game library does not know the command may show it as chat, as the original game does with any command
  it does not know.

Your line: `mark` with `n`, `text`, `srv_frame` (the server frame of the last update the client read, whole or not;
the other client lines' `srv_frame` is the last whole one, usually the same), `ack`, `out` (the number of the last packet
sent), `pos`, `connected` (1: sent to the server) and `from_server` (1 when the command came from the server's text). The
server's: `mark` with `slot`, `client`, `conn`, `lev`, `sv_frame`, `n`, `text`, `cut` (1 when a character was left out
or the text was cut), `pos` and `skipped`.

### Logs of a test session { #test-session }

When the logs of a server and of its players are to be put together after a test session, start each game with a name for
the session and room for more lines, for example:

```
kingpin_kpc.exe +set run_id session-7 +set log_max_mb 16 +set log_level "info,move=debug,perf=debug"
```

- `log.start`, at the top of the log, then says `run` (the `run_id`), `wall_ms` (the computer's clock: milliseconds since
  1970, in UTC, so lines of different computers can be lined up) and `max_mb`. `perf.window` carries `wall_ms` too.
  `run_id` can also be set in `autoexec.cfg`, which runs before the log reads it; the console cannot change it.
- With `perf=debug`, a frame that takes `perf_hitch_ms` (50) milliseconds or more writes `frame.hitch` with the parts of
  the frame (`sv_ms`, `game_ms`, `sleep_ms`, `cl_ms`, `ref_ms`, `pump_ms`), `sv_frame`, `srv_frame` and the map, at most
  once a second (`skipped`). A dedicated server's wait for its next frame (`sleep_ms`) is not counted: an idle server
  writes none, and `perf.window`'s `hitches` leaves those waits out too (its frame times, such as `max_ms`, still
  hold them). A client's `net.window` says which server frames its window covered (`srv_frame_first`,
  `srv_frame_last`).
- Keep `log_level` at `info` for the other areas: `debug` everywhere fills the log with network and file lines.

**Is the log complete?** Look at three lines:

- `log.full` (`bytes`, `cap_mb`, `kept=warn`): the log reached `log_max_mb`; lines below a warning after it are missing.
- `log.end`, the last line, written when the game closes down: `bytes`, and `dropped`, the lines the size limit kept out
  (a line repeated many times counts each time).
  A log without it was cut short: the game was ended from outside, crashed, or is still running.
- A line `area=core ev=crash`: the game crashed.

A log given its own name (`log_file`) has `log.prev end=none` when no log of that name was written before.

### Play-testing KPNP: what to send { #kpnp-play-test }

In a KPNP play test the figures come from the logs; nothing needs to be switched on. They are kept in the log until it
reaches 1 MB, or the size `log_max_mb` sets (after that only warnings and errors are written, and a `log.full` line says
so).

**Players:** play, then leave the server (`disconnect`, or quit the game) before you send anything: the connection's
`kpnp.closed` line is written when it ends. Then send `last-run.log` from beside `kingpin.exe` (`~/.kingpin` on Linux).
If you started the game again since, send `last-run.prev.log` instead. Say which server you played on, roughly when, and
how it looked: other players jumping back for a moment, or vanishing and coming back. The lines that matter are your
`kpnp.closed` (with `seconds`, `rtt_smoothed_us`, `stepbacks` and `gaps`, so step-backs a minute at your round trip can
be worked out), `kpnp.open`, `kpnp.level` and any `kpnp.rate`. If you set `rate` yourself, say to what.

**Server hosts:** send the server's `last-run.log` (beside the server's program on Windows, in `~/.kingpin` on Linux). It holds a `kpnp.open` and a
`kpnp.closed` line for each player who joined over KPNP (the rate each asked for, the bytes sent and `paced_ms`), a
`kpnp.server` line for each level and `perf.window` every 10 seconds. Each start of the server replaces it and keeps the
one before as `last-run.prev.log`, so send it before restarting, or send both. A server that has run for a long time may
have reached its size limit: before the play test, type `log_file playtest.log` on its console to start a new log of that
name in the same folder, and send that one (`log_max_mb 16` on the same console gives it room for a long session).

## Reporting a problem

On Windows the game also writes a report folder when it crashes while drawing, stops with a graphics error or ends
unexpectedly, so you do not have to have logging switched on beforehand. The folders are in `community-kingpin-reports` in the game directory (for example `main/community-kingpin-reports/`), or in
`%LOCALAPPDATA%\community-kingpin\reports` when the game directory cannot be written to. One folder per problem, named after the
date and time and the kind of problem:

- `...-crash`: the game crashed in the renderer or in the graphics driver. Holds `report.txt` and `crash.dmp`.
- `...-error`: the renderer stopped the game with an error message.
- `...-exit`: the game ended without closing down normally and without a crash the renderer could see (for example it
  was ended from Task Manager, or it closed by itself). Written when the game starts the next time.
- `...-bug`: made by you with the console command `r_bugreport` (add a short note after it if you like:
  `r_bugreport the barrel is missing`). Use it for anything that looks wrong; it saves a screenshot, the renderer's
  settings and the loaded models and images.

When the game starts after a crash or an unexpected exit, the console says so and names the folder.

**To report a problem:** zip the folder and attach it to your bug report, together with what you were doing, the map,
your graphics card and driver version, any other mods or patches you use, and whether it still happens with the modern
features off (see [The original look](/players/original-look/)).

**What is in a report.** `report.txt` is plain text: open it and read it before you send it. It holds the build's
version, the Windows version, the graphics card and driver names, what the game was drawing (map, the model or image
being loaded, console command), the recent console lines and, for a crash, the processor registers and the code
addresses on the stack. `symbols.txt` (added when the game starts again) names those addresses. `crash.dmp` is a
minidump: the state of the game's threads and the memory of their stacks at the moment of the crash. It does not hold
your files or the game's whole memory, and folder names (which can contain your user name) are removed from its list of
loaded files, but a stack can hold any text the game was working with at that moment. Nothing is sent anywhere;
the folder stays on your computer until you delete it.

`r_crashtest null|driver|stack|exit|kill|error` ends the game on purpose in each of the ways above, to check that
reports work on your computer.

`r_bugreport` and `r_crashtest` work from your console, your config files and the command line only: a server cannot
run them.

The line `ref_gl: Community Kingpin <version> (abcdef123456, ...)` at startup names the exact build; the `.pdb` files
beside `kingpin_kpc.exe` and `ref_kpc.dll` (`kingpin_kpc64.exe` and `ref_kpc64.dll` for x64) are what lets a report name functions. Keep them there.

On Linux there are no report folders: a crash writes one file to `~/.kingpin/crash/` (see [Linux](/players/linux/#where-your-files-go)).

## Logs

- **Console log.** Set `logfile 1` in the console (or in `autoexec.cfg`) and the game writes everything the console
  shows to `qconsole.log` in the game directory. The renderer's startup lines are there: the window size, which OpenGL
  extensions were found (`...using`, `...not found`), the limits line, and any warning.
- **Driver details.** `gl_strings` prints the driver's name, version and extensions. Lines printed only with
  `developer 1` include the OpenGL and GLSL versions and whether PBR materials are available (and, if not, why).
- **Driver messages.** `gl_debug 1` (then `vid_restart`) writes the graphics driver's own error and warning messages to
  the game's log, as `gl.debug` lines (`gl_debug 2` adds its minor messages). A message that repeats is written three
  times and then counted; the totals are written when the renderer shuts down. Drivers without debug output say so on
  the console. For a trace of every OpenGL call, use a tool such as apitrace; the game no longer has its own call log.
- **More detail in the log.** `log_level` chooses what goes into [`last-run.log`](#last-run-log): a level (`error`,
  `warn`, `info`, `debug`, `trace`), optionally per area, such as `info,render=debug`. See [Settings](/players/settings/#logs).

### A log of a laggy or stuttering session

For lag, hitches or motion that does not look smooth, a recording of every frame says far more than a description.

1. Put these lines in a file `logon.cfg` in the `main` folder:

   ```
   set log_file full.log
   set log_level "debug,perf=debug"
   set log_flush 1
   set cl_lagtrace 20000
   set r_frametrace 20000
   ```

2. In the game (on the server or map where the problem happens), open the console and type `exec logon.cfg`. The `.cfg`
   is needed: `exec logon` does not find the file.
3. Play until the problem has shown itself, then type `cl_lagdump` and `r_lagdump`. Each recording also saves itself
   after 20000 frames, and at quit. To record again, type the two `set ... 20000` lines again.
4. Quit and send:
   - `full.log`, in the Kingpin folder (in `~/.kingpin` on Linux);
   - `kplag_eng.csv`, `kplag_eng_events.csv`, `kplag_ref.csv`, `kplag_ref_events.csv` and `kplag_ref_types.csv`.

   They are in `main`, or in the mod's folder when you played a mod (for example `crash` for the Crash mod).

Say roughly when the problem happened and what you were doing, and your monitor's refresh rate. `full.log` starts
again each time `log_file` is set (the one before is kept as `full.prev.log`); the frame trace files grow with every
run, so delete the old ones before the session you want to send. `log_flush 1` writes
each line at once, so the log is complete even if the game hangs; it costs a little speed, so leave it out of your normal
settings.

## Screenshots

A picture of what looks wrong helps. The `screenshot` command saves one to `scrnshot/` in the game directory: see
[Screenshots](/players/screenshots/).
