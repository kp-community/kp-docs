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
  1 MB only warnings and errors are kept, and a line repeated many times is written once with a count.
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
  `rate`), `ping_ms`, `drops`, `send_ms` (the time spent sending to that client, building its frames included) and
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

### Play-testing KPNP: what to send { #kpnp-play-test }

In a KPNP play test the figures come from the logs; nothing needs to be switched on. They are kept in the log until it
reaches 1 MB (after that only warnings and errors are written, and a `log.full` line says so).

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
have reached 1 MB: before the play test, type `log_file playtest.log` on its console to start a new log of that name in
the same folder, and send that one.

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
