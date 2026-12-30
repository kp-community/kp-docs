---
title: "Tools"
description: "The kp-tools scripts that convert models and make replacement, casing and sound set files."
---

The modding tools are in the [kp-tools](https://github.com/kp-community/kp-tools) repository, under the paths named below. The scripts on this page use only the Python standard library (3.10 or newer). The validator is a small C program: see [The validator](/modding/validate/). kp-tools also holds the Blender add-ons, the map exporter and other tools; its README lists them all. The map compilers are a separate download: see [Map compilers](/modding/map-compilers/).

`mdx2gltf.py`, `mdx2md3.py` and `mkreplace.py` take the path of **your own installed copy** of the game as an argument. `gltf2mdx.py` reads only your own model.

`mdx2gltf.py` and `gltf2mdx.py` read the engine's table of 162 vertex normals, `anorms.h`. Set the environment variable `KP_ANORMS_H` to its path in a checkout of the [Kingpin repository](https://github.com/kp-community/Kingpin) (`client/anorms.h`). Without it they look next to the `kp-tools` folder, in a folder named `kp-engine` (`kp-engine/client/anorms.h`) or `kp-refgl` (`kp-refgl/src/ref_gl/anorms.h`), the names they still use. `mdx2md3.py` imports `mdx2gltf.py`, so it needs the same file.

:::caution[Converted game data]
`mdx2gltf.py`, `mdx2md3.py` and `mkreplace.py` read the game's own files and write converted copies. Those copies are the game's data in another format. Use them to test, to look at conventions, or as a starting point for your own work. **Do not redistribute them.**
:::
## `mdx2gltf.py` { #mdx2gltf }

[`tools/models/mdx2gltf.py`](https://github.com/kp-community/kp-tools/tree/main/tools/models/mdx2gltf.py) converts `.mdx` and `.md2` models to one `.glb`, with every animation frame as a morph target.

```text
python tools/models/mdx2gltf.py GAMEDIR OUT.glb MODEL [MODEL ...] [--game main] [--fps 10]
```

| Argument | Meaning |
|---|---|
| `GAMEDIR` | the install directory (the one that holds `main/`) |
| `OUT.glb` | the file to write. Several models go into one file. |
| `MODEL` | model paths inside the game, for example `models/x/y.mdx` |
| `--game` | the game directory the models come from (default `main`) |
| `--fps` | frame rate of the stepping animation (default 10) |

What it writes, per model:

- one node and one mesh; MDX sub-objects become primitives with `extras.kingpin.subobject`;
- the base shape is frame 0; morph target *k* is frame *k*;
- the first skin as an embedded PNG, with a material;
- the MDX emitters in the node's extras (`sfx_emitters`), and an empty child node per emitter named `emitter_<k>_type_<t>`;
- `extras.kingpin.model` (the model path) and `extras.kingpin.winding_reversed`.

The axes are converted from the game's to glTF's, and Blender's importer turns them back. Open the result in Blender to learn the conventions.

## `mdx2md3.py` { #mdx2md3 }

[`tools/models/mdx2md3.py`](https://github.com/kp-community/kp-tools/tree/main/tools/models/mdx2md3.py) converts `.mdx` and `.md2` models to Quake III `.md3` files ([MD3 models](/modding/models/#md3)): one `.md3` per model, with the original's frames.

```text
python tools/models/mdx2md3.py GAMEDIR OUT MODEL [MODEL ...] [--game main] [--list FILE] [--originals]
```

| Argument | Meaning |
|---|---|
| `GAMEDIR` | the install directory (the one that holds `main/`; loose files and `.pak` files are read) |
| `OUT` | with one `MODEL`: the `.md3` file to write, or, if `OUT` is an existing folder or ends in `/` or `\`, the folder below which the model's game path is mirrored. With several models (or `--list`): that folder (`OUT/models/x/y.md3`). |
| `MODEL` | model paths inside the game, for example `models/x/y.mdx` |
| `--game` | the game directory the models come from (default `main`) |
| `--list FILE` | more model paths, one per line (`#` starts a comment) |
| `--originals` | also copies each original to its game path beside the `.md3`, so the output folder works as a game folder for the `rmmd3_test near` check in kp-tools |

What it writes, per model:

- the command list's strips and fans in file order as **surfaces**, cut where the sub-object changes and named `<model>.sub<N>`; the triangles are in the order the game draws them, so the engine rebuilds the same triangles;
- **positions** rounded to the nearest 1/64 unit. A model that reaches beyond 511.98 units is refused (the MD3 range). **Normals**: each table normal as the nearest latitude / longitude pair, so the engine finds the same table normal again;
- one **tag** `emitter_<n>_type_<t>` per vertex emitter (sfx entry *n*), on the emitter's vertex in every frame (not rounded), with the vertex's normal as its forward axis;
- the first skin as the shader name when it is a `.tga`, `.png` or `.jpg` (a `.pcx` skin: none). The engine's own skin is drawn anyway, as for every MD3 replacement.

An unchanged conversion installed as `models/x/y.md3` draws the original's triangles with its texture coordinates, normals and emitters. The positions differ by the 1/64 rounding. `r_modeldigest` prints `NEAR` for such a file. The output is derived from game data: do not redistribute it.

## `gltf2mdx.py` { #gltf2mdx }

[`tools/models/gltf2mdx.py`](https://github.com/kp-community/kp-tools/tree/main/tools/models/gltf2mdx.py) bakes the `.mdx` (or `.md2`) that servers and 1999 clients need from your glTF model. It reads only your file: its output is yours.

```text
python tools/models/gltf2mdx.py IN.glb|IN.gltf OUT.mdx|OUT.md2 [--name models/x/y.mdx] [--frames FILE] [--skin NAME ...] [--write-skin]
                               [--emitters FILE.json] [--compare ORIG.mdx]
```

| Argument | Meaning |
|---|---|
| `--name` | the model's game path: selects its mesh nodes by `extras.kingpin.model` (default: `models/` plus the output file name) |
| `--frames` | the frame mapping (default: `IN.frames` beside the input, else `extras.kingpin.frames`, else the first clip at 10 frames a second) |
| `--skin` | the skin names written into the file (repeatable; default: the output name with `.tga`) |
| `--write-skin` | writes the first material's base colour (texture times factor, PNG only) as that `.tga` beside the output, for 1999 clients |
| `--emitters` | a JSON list of emitters: `{"node": NAME, "type": T, "flags": F, "mode": M, "speed": S, "offset": O, "frames": "all" or [n, ...]}`, plus any other field of the emitter definition; an unknown key is an error. Each emitter is attached to the vertex nearest to the node in frame 0. |
| `--compare` | decodes `ORIG.mdx` and the output and compares what the engine draws (triangles, positions, normals, sub-objects, emitters, hit boxes) |

It samples the frames by the engine's own rules ([morph frames](/modding/models/#morph-frames), skeletal clips, [mesh nodes](/modding/models/#mesh-nodes)). It then:

- converts to the game's axes and quantises every frame to 8 bits (scale = range / 255);
- welds vertices that move together;
- writes one triangle strip per triangle, in the order the engine draws the glTF;
- writes the sub-object numbers, the per-frame hit boxes of every sub-object, and the emitters that `mdx2gltf.py` stored in the extras.

Limits of the 1999 formats:

- at most 2048 vertices after welding;
- the skin names come from `--skin`; the file carries no image (`--write-skin` writes the first material's colour only, so paint one atlas);
- an `.md2` has no sub-objects and no emitters.

## `gltf2glb.py` { #gltf2glb }

[`tools/models/gltf2glb.py`](https://github.com/kp-community/kp-tools/tree/main/tools/models/gltf2glb.py) packs a multi-file `.gltf` (an external `.bin`, PNG and JPEG images, or `data:` URIs) into one `.glb`, the form a server sends over KPNP ([Shipping models for online play](/modding/online/#shipping-models)).

```text
python tools/models/gltf2glb.py MODEL.gltf [OUT.glb] [--max-size MIB] [--check]
```

It refuses a uri that leaves the model's folder, an `http:` or `https:` uri, an image that is not PNG or JPEG, and a file over the size limit. `--check` also warns about scene nodes with a parent and about unused extensions.

## `mkreplace.py` { #mkreplace }

[`tools/textures/mkreplace.py`](https://github.com/kp-community/kp-tools/tree/main/tools/textures/mkreplace.py) makes PNG or JPEG replacements from the install's own TGA and PCX files.

```text
python tools/textures/mkreplace.py --install GAMEDIR [--game main] [--dest DIR] COMMAND ...
```

| Option | Meaning |
|---|---|
| `--install` | the install directory (required) |
| `--game` | the game directory the originals come from (default `main`) |
| `--dest` | where to write (default: the install's game directory, which is where the renderer looks for loose files) |

| Command | What it does |
|---|---|
| `list PATTERN` | lists installed images that match, for example `"textures/pv_*"` |
| `bsp MAP` | lists the textures a map uses |
| `make NAMES...` | writes replacements, with the same relative paths as the originals |
| `remove NAMES...` | deletes the `.png` or `.jpg` made for those names |
| `clean` | removes everything `make` wrote |

`make` options (combinable):

| Option | Meaning |
|---|---|
| (none) | lossless: the same pixels the renderer's own loader produces, written as PNG |
| `--tint R,G,B` | multiplies the channels |
| `--solid R,G,B` | flattens the colour to R, G, B (0 to 255), to find which surface uses a texture |
| `--opaque` | sets every alpha to 255 (to test a replacement that differs in alpha) |
| `--scale N` | upsamples N times and overlays a grid, which shows detail that exists only at full size |
| `--format` | `png`, `jpg` or `tga` (default `png`) |
| `--quality Q` | JPEG quality (default 92) |

Every file written is listed in `.mkreplace.lst` in the destination, so `clean` can remove them.

A good start for a texture mod: `mkreplace.py --install GAMEDIR make --scale 4 textures/a/b.tga`, then edit the result.

## `mkmd3.py` { #mkmd3 }

[`tools/models/mkmd3.py`](https://github.com/kp-community/kp-tools/tree/main/tools/models/mkmd3.py) writes small MD3 files from numbers. Nothing comes from game data. Its `md3()` function shows the file layout.

```text
python tools/models/mkmd3.py WORKDIR
python tools/models/mkmd3.py --ingame GAMEDIR/md3test
python tools/models/mkmd3.py --gun GAMEDIR/md3test
```

- `WORKDIR` alone writes the test set of the MD3 loader: good files, one bad file per rejection, the synthetic originals and an `expect.txt` that `rmmd3_test selftest` reads. `rmmd3_test` is a C program in kp-tools.
- `--ingame GAMEDIR` writes the test models of the in-game checks under a mod folder (`models/md3t/`, and the MD3-only `models/md3o/tris.md3`, which `r_modeltest LIST LOG px` draws with `models/md3o/tris.md2` in the list). It also writes `models/md3t/guna` and `gunb`, one MD3 with tags and the same without, for `r_modeltest LIST LOG gltf dump`.
- `--gun GAMEDIR` writes a test gun made of boxes over the Shotgun's view parts (`models/weapons/shotgun/shotgun.md3`, `hand.md3`, `shell.md3`): 15 key poses mapped onto the Shotgun's 46 game frames with `range` lines, a `tag_flash` at the muzzle, a sound and an `eject` event, an MD3-only casing (`models/md3gun/casing.md3`) and its own image (`skin = embedded`). It is the [worked example](/modding/models/#md3-example) in files.

## `mkcasing.py` { #mkcasing }

[`tools/validate/mkcasing.py`](https://github.com/kp-community/kp-tools/tree/main/tools/validate/mkcasing.py) writes a complete synthetic [casing ejector](/modding/casings/) as a mod folder: a brass box as the casing model (a stand-alone `.glb`), one decaying sine per surface as the impact sound with its sound set, and the Tommy gun's `tomgun.eject`. With `--frames-from FILE` it also writes a copy of the Tommy gun's `tomgun.frames` with two `eject` events appended.

`--variant handoff` writes a casing that stays at the port (speed 0, no gravity, a large box). The variants `bad-key`, `bad-range`, `bad-model` and `bad-sound` write the four ways an `.eject` is rejected.

```text
python tools/validate/mkcasing.py OUTDIR [--frames-from tomgun.frames] [--variant NAME]
kpvalidate --game INSTALL OUTDIR
```

## `mksndset.py` { #mksndset }

[`tools/validate/mksndset.py`](https://github.com/kp-community/kp-tools/tree/main/tools/validate/mksndset.py) writes a complete example [sound set](/modding/audio/#sound-sets) as a mod folder: the Tommy gun set of the [worked example](/modding/audio/#sound-sets-example) (own and other layers, a distance crossfade, free indoor and outdoor tails, the four `use` files), made of synthetic tones, noise bursts and clicks. With `--events` it adds a `tomgun.frames` with reload [sound events](/modding/animation/#sound-events) and `mute sound` for the server's reload sound.

```text
python tools/validate/mksndset.py OUTDIR [--events]
kpvalidate --report --game INSTALL OUTDIR
```

Copy OUTDIR into the install as a mod folder and start with `+set game NAME`. Replace the tones with your recordings, keeping the names or editing the `.props`.

## `refvideo` { #refvideo }

`tools/models/refvideo.c` records a model's animation to an MP4 through a renderer DLL: Community Kingpin's `ref_kpc.dll`, or the original `ref_gl.dll`. Each **variant** is one panel of the video: the same model with its own cvars (`r_dewobble`, `r_gltf` and
so on), its own model files (a folder or a `.pak` searched first) or its own skins. Every frame is posed with the game's
interpolation at a fixed time step, so a recording comes out the same on every run.

It is a C program. Build it with `tools\build.cmd ... refvideo` (see the kp-tools README). It reads the game folder
without changing it, and needs a desktop, because the renderer opens its window while it records.

```
refvideo.exe REF_KPC.DLL GAMEDIR OUT.mp4 --seq tgun_rdy_ --slow 3 --focus 30 --dist 55
    --variant "Stored|r_dewobble=0" --variant "Smoothed|r_dewobble=1"
```

| Option | Meaning |
|---|---|
| `--variant "LABEL\|CVARS\|FILES\|SKINS"` | one panel: a label, `cvar=value` pairs separated by commas, an optional folder or `.pak`, and optional skins (one per part) |
| `--model DIR`, `--parts LIST` | the model folder and its parts (default `players/female_chick`, parts `legs,body,head`) |
| `--seq NAME`, `--frames A-B` | the animation: a sequence by name, or a frame range. `--list` prints the sequences |
| `--slow X`, `--loops N`, `--fps N` | slow motion factor, how many times the animation plays, video frame rate |
| `--yaw`, `--pitch`, `--dist`, `--focus`, `--target X,Y,Z` | the camera around the model, or aimed at a point of it. `--mark` rings that point |
| `--add PATH`, `--skins LIST` | a folder or `.pak` searched first for every variant (a test skin, say), and the skins of every part |
| `--tga DIR` | also write every frame as a TGA file |

The source file's header lists every option.

:::caution[Converted game data]
A video of the game's models shows the game's data. Use it to check your work, and **do not redistribute it**.
:::
