---
title: "Problem reports"
description: "The game's log of every run, how the renderer writes problem reports, where the logs are, and how to send a useful report."
---

## The game's log: last-run.log { #last-run-log }

Community Kingpin writes a log of every run to `last-run.log`, with no setting needed. When the game crashed, stopped
with an error, or did something odd, **send `last-run.log`** with your report.

- **Where:** beside `kingpin.exe` on Windows (the Kingpin folder, not `main`). On Linux, in `~/.kingpin`. It stays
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

When the folder of `kingpin.exe` cannot be written to, the console prints `WARNING: log_file: cannot open ...` and no
log is written. A 32-bit game installed under `Program Files` writes its files, the log among them, to Windows'
`VirtualStore` folder (`%LOCALAPPDATA%\VirtualStore\Program Files (x86)\Kingpin`). Two copies of the game started from
the same folder cannot share the log: the second prints `WARNING: log_file: ... is in use by another program`; give it
another name with `+set log_file second.log`.

The rest of this page covers the renderer. Console messages about your own mod files are listed on [Console messages](/modding/troubleshooting/).

## Reporting a problem

The renderer writes a report folder whenever something goes wrong, so you do not have to have logging switched on
beforehand. The folders are in `community-kingpin-reports` in the game directory (for example `main/community-kingpin-reports/`), or in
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
version, the Windows version, the graphics card and driver names, what the renderer was doing (map, the model or image
being loaded, console command), the renderer's recent console lines and, for a crash, the processor registers and the code
addresses on the stack. `symbols.txt` (added when the game starts again) names those addresses. `crash.dmp` is a
minidump: the state of the game's threads and the memory of their stacks at the moment of the crash. It does not hold
your files or the game's whole memory, and folder names (which can contain your user name) are removed from its list of
loaded files, but a stack can hold any text the game was working with at that moment. Nothing is sent anywhere by the
renderer; the folder stays on your computer until you delete it.

`r_crashtest null|driver|stack|exit|kill|error` ends the game on purpose in each of the ways above, to check that
reports work on your computer.

The renderer line at startup (`ref_gl: Community Kingpin <version> (abcdef123456, ...)`) names the exact build; the
`ref_gl.pdb` file beside `ref_gl.dll` is what lets the report name functions. Keep it there.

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
- **Structured log (newer engines only).** An engine that uses the extended interface collects the renderer's messages
  in log areas (`video`, `render`, `model`, `map`, `perf`) with levels (error, warn, info, debug, trace). That engine's
  `log_file`, `log_level` and `con_loglevel` settings choose what goes to a file and to the console. Community Kingpin
  writes this log to [`last-run.log`](#last-run-log) on every run. The retail `kingpin.exe` does not have this; there,
  everything goes to the console.

### A log of a laggy or stuttering session

For lag, hitches or motion that does not look smooth, a recording of every frame says far more than a description.
This needs the modern engine (Community Kingpin 1.22 or later) for the log and the engine's frame trace; the renderer's frame
trace works with any engine.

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
   - `full.log`, beside `kingpin.exe` (in `~/.kingpin` on Linux);
   - `kplag_eng.csv`, `kplag_eng_events.csv` (the engine's frames) and `kplag_ref.csv`, `kplag_ref_events.csv`,
     `kplag_ref_types.csv` (the renderer's frames).

   They are in `main`, or in the mod's folder when you played a mod (for example `crash` for the Crash mod).

Say roughly when the problem happened and what you were doing, and your monitor's refresh rate. `full.log` starts
again each time `log_file` is set (the one before is kept as `full.prev.log`); the frame trace files grow with every
run, so delete the old ones before the session you want to send. `log_flush 1` writes
each line at once, so the log is complete even if the game hangs; it costs a little speed, so leave it out of your normal
settings.

## Screenshots

`screenshot` saves the whole window to `scrnshot/` in the game directory (for example `main/scrnshot/`). Files are
named `kingpin000.jpg`, `kingpin001.jpg`, ... (or after the map with `screenshot_name 1`), up to 999. The format is JPEG at quality 95 by
default (`screenshot_quality`); with `screenshot_quality 0` it is PNG, or TGA with `screenshot_format tga`. A screenshot that succeeds
prints nothing; only a failure is reported.
