---
title: "Screenshots"
---

**Works with:** the original `kingpin.exe` 1.21 with kp-refgl, and kp-engine.

The `screenshot` console command (or the key bound to it) saves the whole window to the `scrnshot` folder of the game directory, for example `main/scrnshot/`. The renderer writes the file, at the window's resolution.

## Format

| Cvar | Default | Saved | Meaning |
|---|---|---|---|
| `screenshot_quality` | `95` | yes | 1 to 100: save a JPEG at that quality, whatever `screenshot_format` says. 0: save a lossless file (see `screenshot_format`). Values above 100 are treated as 100. |
| `screenshot_format` | `png` | yes | The lossless format, used when `screenshot_quality` is 0: `png` or `tga`. Any other value gives PNG. |
| `screenshot_name` | `0` | yes | 0: file names start with `kingpin`. Non-zero: they start with the map's name. |

With the defaults, a screenshot is a JPEG at quality 95. This matches the community patch. In the patch, quality 0 means TGA. Here, quality 0 gives PNG unless you set `screenshot_format tga`. The TGA file is uncompressed 24-bit.

The cvars are created when the first screenshot is taken, or when the Options menu opens. Both places use the same defaults.

The Options menu has a **screenshot format** list. It sets both cvars:

| Menu entry | `screenshot_quality` | `screenshot_format` |
|---|---|---|
| png | 0 | `png` |
| targa | 0 | `tga` |
| jpeg (100% qual) | 100 | unchanged |
| jpeg (95% qual) | 95 | unchanged |
| jpeg (90% qual) | 90 | unchanged |
| jpeg (85% qual) | 85 | unchanged |

If `screenshot_quality` is set to another value in the console, the menu shows the nearest JPEG entry. The **screenshot naming** entry sets `screenshot_name` (`default` or `map name`).

## Names

Files are named `kingpin000.jpg` to `kingpin999.jpg`, or `<map>000.jpg` with `screenshot_name 1` (for example `kpdm1000.jpg`). The extension is `png` or `tga` for lossless files. If no map is loaded, the name starts with `kingpin` even when `screenshot_name` is 1.

- The number is the first one that is not taken. A number counts as taken if a file with the same base name exists with **any** of the extensions `tga`, `png` or `jpg`. The numbers keep going up when you switch format.
- When all 1000 numbers are taken, the console prints `SCR_ScreenShot_f: Couldn't create a file`.
- A screenshot that succeeds prints nothing. A failure prints `SCR_ScreenShot_f: Couldn't write <file name>`.
- The `scrnshot` folder is created if it does not exist.

## Capturing frames for video

`r_shot` is a renderer cvar for capturing exact frames. It is not saved. Set it to a list of frame numbers, for example `r_shot 100,200,300-310`. The numbers count world frames from the start of the map load. For each one, the renderer writes `kpshot_<N>.tga` to the game directory (not to `scrnshot`). The user guide in `ext/kp-refgl/manual/` describes it.

:::note[Not supported]
The community patch's `screenshot nomsg`, `nohud` and `nogun` variants are not supported. See [Online play and compatibility](/modding/online/).
:::
