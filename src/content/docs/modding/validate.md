---
title: "The validator"
description: "kpvalidate checks models, textures, properties, effects, music, sounds and casings without starting the game."
---

`kpvalidate` checks your mod files (models, textures, properties, effects, music, sounds and casings) without starting the game. It is built from the engine's own loaders, so it accepts and rejects what the game does, and it reports in the engine's own words.

```text
kpvalidate [--strict] [--report] [--game DIR] PATH...
```

| Argument | Meaning |
|---|---|
| `PATH` | a file, or a folder (a mod directory, searched recursively). You can give several. |
| `--game DIR` | the retail install (`DIR` or `DIR\main`). The originals of models, images and sounds are read from it, read-only. `--base` is the same option. |
| `--strict` | the glTF features the loader ignores become errors, a stereo file in a `listener = other` sound-set layer becomes an error, and a warning gives exit code 1 |
| `--report` | prints the loudness figures of every [sound set](/modding/audio/#sound-sets) as a note |

An unknown option, or no `PATH`, prints the usage and exits with code 2.

## Building it

`kpvalidate` is in the [kp-tools](https://github.com/kp-community/kp-tools) repository (`tools/validate/kpvalidate.c`). It needs Windows, the Visual Studio C++ x86 build tools (MSVC 14.x), and a checkout of the [Kingpin repository](https://github.com/kp-community/Kingpin) (the engine, with the renderer in `ref_gl/`), because it links their loaders. From the kp-tools root:

```text
tools\build.cmd ENGINE=C:\path\to\Kingpin RS=C:\path\to\Kingpin\ref_gl validate
```

This writes `build\validate\kpvalidate.exe`. `tools\build.cmd ... validatetest` builds it and runs its test corpus (`tools\validate\corpus.py`). The root `README.md` of kp-tools lists the other requirements.

## Output

One line per finding, each finding once:

```text
models/weapons/v_tomgun/lhand.props:0: warning: deprecated: the bare name is deprecated (removed in the next format version): rename it ...
models/t/one.md2.props:2: error: unknown key
```

`file:line: error|warning|note: message`. Line 0 means the finding is about the file, not about one line of a text file. A **note** is information
(for example how a glTF colour is drawn, see [Models](/modding/models/#colour)) and never changes the exit code. A summary line (files, errors, warnings) goes to the error stream.

| Exit code | Meaning |
|---|---|
| 0 | no errors (warnings are allowed) |
| 1 | warnings, under `--strict` |
| 2 | at least one error, an unknown option, or no `PATH` |

A `PATH` that does not exist is an error. A folder with nothing the validator knows gives the warning "nothing to validate".

## What it checks

- **`.glb` and `.gltf`** replacement models against their original (a `.gltf` with its buffer and image files; both names in one folder is an error), or,
  without an original, as a [glTF-only model](/modding/models/#new-models) (a warning that says what servers and 1999 clients need). It reports every rejection described in [Models](/modding/models/) (more than 64 materials or clips, a missing sub-object number,
  an image that is not embedded, unknown extras keys, texture coordinate sets, factor ranges) and every announcement of a feature that is ignored. Then it checks the model's
  `.props` and `.frames`, and how the glTF colours are drawn under those properties: a warning for a `baseColorFactor` that is not drawn, a note for the colour path.
  For [PBR materials](/modding/models/#pbr) it checks the `shading` key in the file and in the `.props`, and every pbr rejection (normal or occlusion maps without the key, key
  conflicts, normals, the normal map's content, the files the `.props` names). It adds the warnings (a single-channel metallic-roughness image, triangles with zero
  texture area under a normal map) and the notes (which image is the base colour; the +Y convention). A model's `.props` beside a glTF replacement is
  judged with the replacement, as the engine reads it, not against the original. `kpvalidate` is not the Khronos glTF-Validator: it checks what the
  engine reads and rejects.
- **`X.mdx.props`, `X.md2.props`, `X.sp2.props`, `X.tga.props`, `X.png.props`, `X.jpg.props`, `X.pcx.props`, `sprites/effects.props`**: every key, value and range, and blocks that name no material of the model.
  A file larger than 64 KB is an error (the engine ignores it). A bare `X.props` is reported as deprecated, or as an error when a model and an image could both claim it.
  A bare `X.props` that matches neither is a warning (the file is not read).
- **`.md3`** replacement models ([MD3 models](/modding/models/#md3)) against their original, with the engine's own loader: every rejection, the notes
  (bytes after `ofsEnd`, empty surfaces, extra shaders, tags, Quake III's limits), the shader images (missing: a warning; a TGA the engine does not
  read: an error) and a note when the original's skin is drawn instead of the MD3's image. `X.md3` beside `X.glb` or `X.gltf` is an error (the
  engine uses neither). An `.md3` without an original is an [MD3-only model](/modding/models/#md3-only): a warning that says what servers and 1999 clients
  need, then the same checks against the original made from the file. A shader TGA stored top-down is a warning (it is drawn upside down). The model's
  `.props` and `.frames` are judged with it.
- **`.frames`** against the replacement, or against the original when there is no `.glb`, `.gltf` or `.md3`. A `.frames` with no model of its name is an error.
- **Images** (`.png`, `.jpg`, `.jpeg`, `.tga`):
    - A TGA must be true-colour, 24 or 32 bit, uncompressed or RLE.
    - A PNG or JPEG must decode.
    - A side of more than 4096 pixels is a warning (the image is scaled down on upload). A side of more than 8192 is an error.
    - Next to an original (and for `hires/`), the size, alpha and aspect ratio are compared with the original.
    - A JPEG over an original with alpha is an error (the engine ignores it).
    - A JPEG next to a PNG of the same name is a warning (the PNG is found first).
- **Music** (`music/`): the names the game plays (`TrackNN.ogg`, `NN.ogg`; other names, other formats, sub-folders and track 0 are warnings, unused). Each `.ogg` is
  decoded whole with the engine's own reader (page structure and checksums, Ogg Vorbis only, mono or stereo, 1 to 192 kHz). `NN.ogg` beside `TrackNN.ogg` is unused.
  See [Audio](/modding/audio/#music).
- **Sounds** (`sound/`): every `.wav` with the engine's whole-file check (codec, channels, sample size, block align, rate, truncation, loop points: errors), and a warning
  for a mono 8 or 16 bit file above 22050 Hz that takes the 1999 path (played as in 1999, which aliases). Every `.ogg` is decoded whole, with a warning when it has no original `.wav`.
  See [Audio](/modding/audio/#sounds).
- **Sound sets** (`sound/X.wav.props`, or `X.ogg.props`): the engine's own parser (every key, value and range, blocks, the line and size limits), then every layer file with the
  engine's readers (exists, loads, no loop point, at most 30 s; a stereo file in a `listener = other` layer is a warning, an error under `--strict`), `use`
  (the target exists and holds a set, no chains), and the original sound beside it (missing: an error). Then a **loudness report**: for each way the set can sound (your
  own sound or another's, indoors or outdoors), the layers that can play there are mixed at their loudest (each layer's loudest file at its highest
  `volume`, after its `delay`, at the distance where the fades add up to the most). A summed peak above 0 dBFS is a warning (the mixer clamps, it does
  not limit), and so is a loudness more than 6 dB from the original's. Loudness here is the largest RMS over 400 ms windows of the mono mix at 22050 Hz, in dBFS,
  unweighted (not the K-weighted, gated LUFS of ITU-R BS.1770). `--report` prints the figures as a note for every set. Nothing is normalised at run time.
  See [Sound sets](/modding/audio/#sound-sets).
- **Casings** (`X.eject`, `event ... eject` in `.frames`): the file against the engine's own parser (every key, range and path rule, one line each), the model and
  sounds it names, the `X.frames` beside it (it must have an eject event, or nothing triggers the file), and in `.frames` the eject lines and the `X.eject` they need.
  See [Casings](/modding/casings/).
- **Sound events** in `.frames` (`event`, `mute sound`): the positions against the model's frames, the clip times against the `range` lines, the sound
  names and that the sounds exist. See [Animation](/modding/animation/#sound-events).

`kpvalidate` does not check [map overlays](/modding/environment/). Use `kp_overlay_check` from [kp-tools](https://github.com/kp-community/kp-tools/tree/main/tools/blender) for those.

Files are judged inside the folder that holds `models/`, `textures/`, `sprites/`, `pics/`, `hires/`, `env/`, `players/`, `maps/`, `music/` or `sound/`. A file that is not below
one of these folders is skipped with a warning. Without `--game`, a file whose original is not in your folder reports "no original".

## The rule for the format

The formats are at **format version 1** (see [Properties](/modding/props/#format-version-1)). A new key is added only with documentation and validator coverage first.
