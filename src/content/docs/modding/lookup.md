---
title: "How files are found"
description: "Which file the game uses when several could answer: images, models, music, sounds, and the rules of rank, size and alpha."
---

When the game wants an image, a model or a sound, several files could answer. This page gives the order.

## Images

The game asks for an image by its original name, for example `textures/a/b.tga` or `pics/c.pcx`. The renderer then
looks for the first of these that exists:

| Step | File | Condition |
|---|---|---|
| 1 | `textures/a/b.png` | beside the original |
| 2 | `textures/a/b.jpg` | beside the original |
| 3 | `hires/textures/a/b.tga` | `r_hires 1` (the default) |
| 4 | `hires/textures/a/b.png` | `r_hires 1` |
| 5 | `hires/textures/a/b.jpg` | `r_hires 1` |
| 6 | `textures/a/b.tga` | the original |

Details:

- The same order applies to a request for a `.pcx`. The extension is swapped: `pics/c.pcx` is replaced by `pics/c.png`
  or `hires/pics/c.tga`.
- A PNG or JPEG that exists but cannot be decoded is skipped with the message `GL_FindImage: can't decode ...: REASON`,
  and the search goes on. A corrupt PNG falls back to the next step.
- The image is registered under the **requested** name. Anything that works by name keeps working: the image cache, pain
  skins and `.props` files. A `.props` file is keyed on the original name (`X.tga.props`); there is no `hires/X.props`.
- A request for a `.png` or `.jpg` name directly (a glTF material, or `skin = PATH` in a `.props` file) is decoded as it
  is. There is no further substitution. `.jpeg` is not recognised.
- The game never asks a server for files in `hires/`.

### Hi-res packs

The `hires/` folder follows the community patch's convention. Files in `<gamedir>/hires/` mirror the tree
(`hires/textures`, `hires/env`, `hires/models`, `hires/players`, `hires/pics`). They override the original without
replacing it, and TGA is looked at before PNG. Turn the overlay off with `r_hires 0` and `vid_restart`.

:::note[The tools in this guide write beside the original]
The tools in this guide write `X.png` beside the original. `hires/` is a compatibility overlay for packs made for
the community patch. An `X.png` beside the original wins over `hires/`.
:::
## Models

The original `.mdx` or `.md2` always loads first. The game still needs it for the frame count, the effect emitters
(muzzle flash and similar) and the sub-object structure. Then:

| Step | File | Condition |
|---|---|---|
| 1 | `models/x/y.glb`, `models/x/y.gltf` or `models/x/y.md3` | `r_gltf 1` for the first two, `r_md3 1` for the [MD3](/modding/models/#md3) (both the default). When more than one exists, the one in the highest-ranked game directory is used. Two or more in the same directory: none is used, and one console line names them. |
| 2 | `hires/models/x/y.mdx` or `.md2` | `r_hires 1`, same format as the original, same frame count |
| 3 | `models/x/y.mdx` or `.md2` | the original |

If the `.glb`, `.gltf` or `.md3` is rejected, the console prints `Mod_ForName: replacement for X rejected: REASON (using
the original)` and the game goes on to step 2, then step 3. A `hires/` model whose frame count differs from the original,
or that does not load, is rejected with the message `Mod_ForName: hires/X rejected: REASON (using the original)`.

When **no** `models/x/y.mdx` or `y.md2` exists, the step 1 candidates are the model itself, with the same
one-per-directory rule. See [Models: new models](/modding/models/#new-models) (glTF) and [Models: MD3-only](/modding/models/#md3-only).
There is nothing to fall back to, so a rejected file is an error.

Sprite models (`.sp2`) have no replacement lookup. They can have a `.props` file (`X.sp2.props`) with effect keys.

## Music

CD track N is played from `music/TrackNN.ogg`, else `music/NN.ogg`, else the CD. The file from the higher-ranked game
directory wins whatever its name (see the rank rule below). At the same rank, `TrackNN.ogg` wins. See
[Audio](/modding/audio/#music).

## Sounds

A requested `sound/X.wav` is played from `sound/X.ogg` beside it when that file exists in the same or a higher-ranked
game directory, else from `X.wav`. A refused `.ogg` falls back to the `.wav`. See [Audio](/modding/audio/#sounds).

A [sound set](/modding/audio/#sound-sets) is `sound/X.wav.props` beside the sound. It is keyed on the requested name, so a set
on `X.wav` also applies when `X.ogg` plays. It is used only from the same or a higher-ranked game directory than the
sound itself. A lower-ranked one is ignored with one console line. The files a set names are found like any sound. A
`use` line names another sound's set by its sound name.

## The game-directory rank rule

Every game directory has a rank. `main` is lowest. Directories added later (a mod) rank higher.
The loose files and the pak files of one directory share one rank.

A replacement is used only if it comes from the **same or a higher** rank than the file it replaces. This applies to
`X.png` and `X.jpg`, to the `hires/` files, to `X.glb`, `X.gltf` and `X.md3`, to `.props` files, to `sound/X.ogg`, to
the music files and to map overlays (`maps/NAME.overlay.glb`, see [Environment](/modding/environment/)).

Examples:

| Situation | Result |
|---|---|
| `main` has `b.tga`, `main` has `b.png` | the PNG is used (same rank) |
| `main` has `b.tga`, the mod has `b.png` | the PNG is used (higher rank) |
| the mod has `b.tga`, `main` has `b.png` | the PNG is **ignored**: the mod's own texture wins |
| the mod has `b.tga`, `main/hires/b.png` exists | ignored for the same reason |
| the original does not exist in any directory | the replacement is used from wherever it is |

Rejected candidates are reported at developer level (`developer 1`): `... ignored, ... comes from a higher-priority game
directory`. A rejected sound set or `.props` file is reported without it.

:::tip[Rule of thumb]
Put replacements in the game directory that owns the original, or in a directory that ranks higher.
:::
:::note[`.eject` files]
An `X.eject` is found like the `.frames` it sits beside: through the file system, and the highest-ranked folder
wins. The eject events need the `.eject` beside the `.frames` file they are written in.
:::
:::note[`.frames` files]
`.frames` files are found through the file system like any other file. The engine does not apply the rank check to
them.
:::
Inside one game directory, a file in a pak wins over a loose file **of the same name**. A replacement has a different
name (`b.png` against `b.tga`), so this rarely matters. It matters when you want to override another `b.png` that is
inside a pak: put yours in a higher-ranked directory.

## The logical size rule

World texture coordinates, HUD pictures and sprites are laid out by an image's size. A replacement keeps the
**original's** size for layout, and uses its own pixels only for what is drawn.

- A 1024 by 1024 PNG for a 256 by 256 wall texture aligns exactly like the original, only sharper.
- If no original exists, the decoded size is the logical size.
- Pictures from the `hires/` overlay follow the same rule.

## Alpha rules

An image "has alpha" when at least one pixel has an alpha value other than 255. For a paletted PCX, it has alpha when
any pixel uses palette index 255. The renderer decides some things from that.

**JPEG never replaces an image that has alpha.** JPEG has no alpha channel. If the original has alpha, `X.jpg` is
skipped (developer message: `JPEG cannot replace ..., which has alpha`) and the search goes on. This also applies to
`hires/X.jpg`.

**A PNG that changes whether an image has alpha changes how it is drawn.** With `developer 1`, the renderer reads the
original too, and prints a `GL_FindImage: warning:` line when the replacement and the original differ in whether they
have alpha.

**Model skins and the reflection pass.** A model whose first skin has alpha is drawn in two passes: first with the
environment (reflection) map, then with its skin blended over it by the skin's alpha. A model whose skin is a plain RGB
image (every pixel opaque) is drawn once. So:

- If you replace a skin that has alpha, keep an alpha channel in the replacement.
- If you replace a plain RGB skin, save the PNG without alpha, or with every pixel at 255.
- The `reflection` property can change this decision on purpose: `none` never uses the second pass, and an image path
  always does. See [Properties](/modding/props/).

A model with its own skin (`skin = embedded` or `skin = PATH`) follows its **own** skin's alpha for this decision when
`reflection = auto`. An `alpha` property other than `auto` turns the second pass off under `reflection = auto`, because
the alpha then means something else. Stock content is not affected.

**A skin's alpha as transparency instead of reflection.** When the game asks for it on an entity (the render flag
`RF2_SURF_ALPHA`, which the Crash mod's `misc_model` sets with spawnflag 16), a model whose skin has alpha is drawn
without the reflection pass, blended by its skin's alpha, after the solid world and models. Where the skin is at least
half opaque (alpha 128 or more), the model's near faces hide its far faces, so a stack of pallets or a tree top looks
solid where its skin is and see-through where its skin is not; the soft edges in between still blend. Kingpin 1.21 drew
such a model's faces in the order of the model file, the far ones over the near ones. An entity the game fades (a
translucent entity) still shows everything behind it.

## Properties: the layers { #properties-the-layers }

Property values come from layers. A later layer wins over an earlier one, key by key.

| Layer | Source | Notes |
|---|---|---|
| 1 | Engine defaults | the 1999 values |
| 2 | Derived from the data | MD2 against MDX, sub-objects, replacement or not, real normals. For world surfaces: the surface flags. |
| 3 | The glTF material | metallic, roughness, alpha mode, embedded images |
| 4 | The image's own `.props` | beside the image a material shows |
| 5 | The model's `X.props` | wins over everything |

Run-time state (a flashing entity, a translucent entity, a shell, the skin number) is not a layer. It decides *which*
value applies, as in 1999. The property says what the value is.

If layers 4 and 5 set the same key, layer 5 (the model's `.props`) wins, whichever file loads first.

World surfaces use layers 2 and 4 only. For effects, layer 4 is the effect image's own `.props` and layer 5 is
`sprites/effects.props` (or the sprite model's `.props`); see [Effects](/modding/effects/).

:::note[File names]
A `.props` file is named after the full name of the file it describes: `y.mdx.props`, `b.tga.props`. The bare
`foo.props` of the earlier format is still read, with a deprecation line, when only one file could own it: for a
model when no image of that base name exists, for an image when no model of that base name exists. It is not read
when the full-name file exists. See [Properties](/modding/props/#where-a-props-file-goes).
:::
