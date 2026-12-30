---
title: "Properties (`.props`)"
description: "The .props file: the keys that set how a model, a material or an image is drawn."
---

A `.props` file changes how the renderer draws one model, one image or one effect. Every setting is a **property** with a
default. For original models, the defaults reproduce the 1999 look, so a model without a `.props` file looks as it did in 1999.
A `.props` file sets other values. No setting needs a mode switch.

This page covers model and image files. Effects have their own keys: see [Effects](/modding/effects/). World surfaces use the
image keys in [Textures](/modding/textures/#world). Sound sets also use `.props` files: see [Audio](/modding/audio/#sound-sets).

## Where a `.props` file goes { #where-a-props-file-goes }

| File | Describes | Holds |
|---|---|---|
| `models/x/y.mdx.props` or `y.md2.props` | the model `y.mdx` or `y.md2` | model keys, material keys, `material` blocks |
| `textures/a/b.tga.props` (`b.pcx.props`, `b.png.props` or `b.jpg.props` for those names) | the image `b.tga`, `b.pcx`, `b.png` or `b.jpg` | [texture keys](/modding/textures/#texture-properties), material keys, effect keys |
| `sprites/effects.props` | effects | [effect keys](/modding/effects/) |
| `models/x/s.sp2.props` | the sprite model `s.sp2` | effect keys |

The file name is **the full name of the file it describes, plus `.props`**. The extension is kept, so a model `foo.mdx` and an
image `foo.tga` never share a file. When the engine asks for an image `b.tga` or `b.pcx`, it looks for `b.tga.props` (or
`b.pcx.props`), `b.png.props` and `b.jpg.props`, so the file also works when the image is replaced by a PNG or JPEG. If more than
one of these exists, none is read and the console says so. A `.props` file is used only when it comes from the same
[game directory](/modding/lookup/#the-game-directory-rank-rule) as the file it describes or from a higher-ranked one. Otherwise the console
prints `X.props ignored: Y comes from a higher-priority game directory`.

:::caution[The bare name `foo.props` is deprecated]
An earlier format used `foo.props`, with the extension replaced. It is still read when it is unambiguous, and the console prints a
deprecation line that names the new file. If a model and an image with the same base name both exist (`foo.mdx` and `foo.tga`), the
bare `foo.props` is **not read**, and the console tells you to rename it `foo.mdx.props` or `foo.tga.props`. If the full-name file
exists too, the bare file is ignored, with a warning. Rename your files now. The bare name stops working in the next format
version.
:::
## Syntax { #syntax }

```ini
# a comment
key = value[, value ...]

material 0:              # a block: an MDX sub-object number ...
  roughness = 0.3
material body:           # ... or a glTF material's name (not case sensitive)
  skin = embedded
material *:              # every material
  specular = 1
```

- One `key = value` per line. `#` starts a comment that runs to the end of the line. A line is read up to 511 characters; the rest of a longer line is dropped without a message.
- Keys are not case sensitive. Words in a key are separated by single spaces. Extra spaces and tabs are ignored.
- Values are numbers, words or paths. Lists are separated by commas or spaces.
- Colours are 0 to 255 per channel. A value above 255 brightens, up to 1024.
- `material NAME:` or `material N:` starts a block. `N` is an MDX sub-object number or a glTF material index (0 to 999; any other number, such as `material 1000:`, is read as a name). `NAME` is a
  glTF material name (up to 31 characters). `*` is every material. Lines before the first block apply to every material.
- A block runs to the next block line or the end of the file. Model keys are not allowed inside a block, so write model keys, and
  any material keys that apply to every material, before the first block.
- File names in values are game-relative: no `..`, no `:` anywhere, no leading slash or backslash, fewer than 64 characters, printable
  characters only, none of `" * ? < > |`.
- A file has at most **256 `key = value` lines** (block lines and comments do not count) and at most **64 KB**. A file with
  more than 256 lines is rejected, and the rest of it is not read, so later errors are not reported. A file over 64 KB is ignored, and the console says so.
- A file may start with a UTF-8 byte order mark. It is skipped.

### Error reporting { #error-reporting }

A file with any error is **rejected whole**, the same policy as for [`.frames`](/modding/animation/#syntax). Each error is reported once with
its line number. Then one line says that none of the file is applied, so a typo never leaves a half-applied file:

```text
models/x/y.mdx.props line 4: number out of range
models/x/y.mdx.props rejected: 1 error(s), none of the file is applied
```

A `material NAME:` or `material N:` block that names a material the model does not have is an error. So is `shading = pbr` on a
model that is not a glTF model.

Messages you may see: `unknown key`, `unknown value`, `no value`, `expected numbers`, `expected one number`, `expected two numbers`, `expected three numbers`, `expected ten numbers`, `wrong count of numbers` (a key that takes one or two),
`number out of range`, `expected 'key = value'`, `a model key inside a material block`, `a model key in a texture's .props`,
`a texture's .props cannot name a skin`, `an effect key: it belongs in sprites/effects.props ...`, `not an effect key`, and
`no material 'X' in this model`. Texture-level keys in a model's file (`texture scale`, `texture max size`, `texture wrap`,
`texture clarity`, `texture clarity radius`, `texture sharpen`, `flow speed`, `dlight`) are rejected with "belong in the image's
own .props". [`kpvalidate`](/modding/validate/) reports the same errors without starting the game.

## Model keys

Set these once for the whole model. They go in the model's `.props` file, outside any block.

| Key | Values | Default | Notes |
|---|---|---|---|
| `lighting` | `table`, `directional`, `flat` | not written: the entity decides | Not written: an entity that asks for directional lighting gets it while `r_directional_lighting` is not 0, and every other entity uses the 1999 shading table. `table`: always the shading table, never directional lighting. `directional`: the 12-light model for any entity, while `r_directional_lighting` is not 0. `flat`: the light at the model's position, without shading by normals. |
| `lighting directional` | `lights`, `vertex3`, `retail` | MD2 `vertex3`, MDX `lights` | How directional lighting is worked out. `lights`: per vertex, from up to 12 lights. `vertex3`: one colour for the whole model, taken from vertex 3 (vertex 0 for a model with 3 vertices or fewer). `retail`: what the 1999 game did for that format. With a `shading = pbr` material, the default `vertex3` becomes `lights`. |
| `lighting rgb` | r, g, b, each 0 to 1024 | 255, 255, 255 | Scales the light colour, the directional lights and the ambient light. It does not apply to shells. |
| `lighting ambient` | 0 to 1 | 0.05 | Ambient light under directional lighting. |
| `lighting min` | 0 to 1 | 0.1 | The lowest light level of an entity that has the minimum-light flag. |
| `lighting point scale` | 0 to 4 | 0.4 | Scale of the light-point sample under directional lighting. |
| `lighting lights` | N [, S]: N 0 to 12, S 0 to 3 | 12, 3 | How many lights, and how many of them are static. Whole numbers. S is at most N. A dynamic light among them counts as (intensity minus distance) divided by 255, from its own direction, with the light 30 units higher for the weapon model; a light exactly at the model's origin is left out (`r_gunflashlight` adds it). |
| `lighting fullbright` | 0 to 4 | 1 | Brightness of entities with the full-bright flag. |
| `lighting dim` | 0 to 4 | 0.8 | Brightness of entities with the dim-light flag. |
| `glow` | amplitude, speed, floor, each 0 to 100 | 0.02, 7, 0.2 | The pulse of glowing entities. The light changes by amplitude times the sine of (time times speed). It never falls below floor times its normal value. |
| `dlight response` | `origin [linear] [N]`, `vertex`, `world` | `origin linear 256` | How dynamic lights fall off across the model (see below). |
| `normals` | `table`, `file`, `smooth` | `table`; `file` for a replacement that has its own normals | `table`: the 1999 normal table. `file`: the normals stored in the model file. `smooth`: normals computed at load from the triangles of every frame. A skeletal model always uses `file`; any other value prints a note and is ignored. |
| `shadow` | `none`, `md2`, `mdx`, `retail` | MD2 `md2`, MDX `mdx` | The shadow style. `mdx` casts the shadow away from the nearest light under directional lighting. `retail` is the model format's own style. |
| `shell normals` | `retail`, `own` | original model `retail`, replacement `own` | Which normals a powerup shell uses. |
| `shell offset` | 0 to 64 | 4 | How far a shell stands off the surface, in game units. |
| `reflection los` | 0 to 100000 | 196 | Distance in game units. Within this distance of the viewer, the view direction for reflections and highlights is worked out for each vertex. Farther away, it is worked out once per model. |

`dlight response`: the default adds each dynamic light to the **whole model**, using the distance from the entity's origin. The
light is (intensity minus distance) divided by 256. `origin linear N` changes only the divisor (1 to 65536). `vertex` evaluates the
light at every vertex, in the shader, with a divisor of 256. `world` uses the world's own light formula at every vertex. With
`vertex` or `world`, the first 8 dynamic lights are used, and the entity's `scale` and rigid layer offsets are not applied to the
light positions. Shells and entities with the full-bright or dim-light flag get no dynamic light from this setting. A model
with a `shading = pbr` material always evaluates dynamic lights per pixel: `origin` then behaves like `vertex`, and `world` still
selects the world formula.

## Material keys

These apply to one material (a sub-object of an MDX model or a glTF material), or to all of them when written outside a block. They
are also valid in an image's `.props`, except `skin` and `skin N`.

| Key | Values | Default | Notes |
|---|---|---|---|
| `skin` | `engine`, `embedded`, `PATH` | `engine` (`embedded` for a glTF-only or MD3-only model) | `engine`: the 1999 skin rules. `embedded`: the glTF material's own base-colour image. `PATH`: an image file. |
| `skin N` | `PATH`; N 0 to 63 | none | The image to use where the engine would choose skin number N (the entity's skin number, a part skin or a pain skin slot). Up to 8 per material; further lines are ignored. |
| `alpha` | `auto`, `opaque`, `mask [CUTOFF]`, `blend [FACTOR]` | `auto` | A glTF `alphaMode` becomes the value here. `mask` cuts pixels below the cutoff (default 0.5). `blend` draws the model translucent and multiplies its alpha by FACTOR (default 1). Numbers are 0 to 1. |
| `reflection` | `auto`, `none`, `PATH` [`, alpha`] | `auto` | `auto`: the skin's alpha channel decides the two-pass reflection (see [alpha rules](/modding/lookup/#alpha-rules)). `none`: no reflection. `PATH`: the reflection image, always drawn. `, alpha` may follow any of the three. |
| `reflection strength` | 0 to 4 | 1 | |
| `specular` | 0, 1 | 0; 1 for a glTF material with metallic above 0.01 | Turns the specular highlight on. The keys `metallic`, `roughness`, `specular floor`, `env`, `env strength`, `env gain` and `mr texture` change a highlight only where `specular` is 1 (unless the material uses `shading = pbr`). |
| `metallic` | 0 to 1 | 0 | From the glTF `metallicFactor`. |
| `roughness` | 0 to 1 | 1 | From the glTF `roughnessFactor`. |
| `specular floor` | 0 to 1 | 0.35 | The highlight colour is at least this bright at its strongest component. |
| `env` | `none`, `engine`, `PATH` | `engine` | The environment map: the engine's reflection map, or your own. |
| `env strength` | 0 to 1 | 0.4 | How much environment is mixed in. It is multiplied by `metallic`. |
| `env gain` | 0 to 8 | 1.4 | |
| `mr texture` | `none`, `embedded`, `PATH` | the glTF material's embedded image, else `none` | A PNG or JPEG data image: green is roughness, blue is metallic. It is not a colour image. |
| `shading` | `retail`, `pbr` | `retail`, or the glTF material's `extras.kingpin.shading` | `pbr`: the glTF metallic-roughness shading with normal and occlusion maps, for glTF models only (not MD3). It changes the defaults and rules of several keys: see [PBR materials](/modding/models/#pbr). `r_pbr 0` draws such a material as `retail`. |

`alpha = blend` and `alpha = mask` move the entity into the translucent pass, or cut pixels, as decided by the model's first
material (`mask` is applied per run of triangles). `alpha = opaque`, `mask` or `blend` turns `reflection = auto` off, because the
alpha then means something else.

Specular highlights follow the light that the 1999 lighting already uses. They are not drawn for shells, shadows or the reflection
pass.

## Image keys

These keys are valid only in an image's own `.props` file. [Textures](/modding/textures/#texture-properties) describes them.

| Key | Values | Default | Notes |
|---|---|---|---|
| `texture scale` | `auto`, `intensity`, `gamma`, `raw` | `auto` | See [Textures](/modding/textures/#colour). |
| `texture max size` | whole number, 16 to 16384 | the image's usual cap | See [Texture sizes](/modding/textures/#sizes). |
| `texture wrap` | `repeat`, `clamp` | `repeat` | |
| `texture clarity` | 0 to 4 | off; `gl_tex_clarity` for a stock world texture | The [clarity filter](/modding/textures/#clarity) strength. 0 excludes the image. |
| `texture clarity radius` | 0.5 to 8 | `gl_tex_clarity_radius` (2) | Blur radius in 1/32 of the image's smaller side. |
| `texture sharpen` | 0 to 4 | `gl_tex_sharpen` (0.5) | The light sharpen that goes with clarity. |
| `flow speed`, `dlight`, `lighting rgb` | | | World surface keys. See [Textures](/modding/textures/#world). |

## Rules that are not obvious

- **Defaults depend on the model.** A key you do not write has the value the engine derives from the model (see the "Default" columns).
  Writing a key sets it explicitly. This also stops rules that change defaults, such as `shading = pbr`, from changing that key.
- **Reflection.** `reflection = auto` follows the model's own skin when its first material has one. The decision is made once for the
  model, from its first material.
- **Skin numbers, part skins and pain skins.** With `skin = embedded` or `skin = PATH`, skin numbers, part skins and pain skins are ignored
  for that model: one model, one image. To keep the variants, leave `skin` alone and replace the original's skin images by name, or use
  `skin N = PATH`.
- **Missing images.** The console names the file and falls back: `skin = PATH` uses the embedded image, or the engine's skin if there is
  none. `skin N = PATH` uses the engine's skin. `env = PATH` and a missing `reflection` image use the engine's reflection map. A missing
  `mr texture` image uses the factors `metallic` and `roughness`.
- **Texture layer.** An image's `.props` is read for the image a material shows by default: its own skin, or the model's first skin.
  Part skins and pain skins chosen at draw time do not select a different image's file.
- **Checking the result.** `r_modeldigest LIST` writes one line per model to `kpmodeldigest.txt` in the game directory. LIST is a text
  file with one model name per line. The script `tools/models/mdllist.py` in [kp-tools](https://github.com/kp-community/kp-tools) makes
  it. The `props` line of each model shows the resolved values.

## Precedence

Lowest first: engine defaults, derived values, the glTF material, the image's `.props`, the model's `.props`. See
[How files are found](/modding/lookup/#properties-the-layers).

## Examples

A shiny original Tommy gun, no Blender, no glTF:

```ini
# models/weapons/v_tomgun/tomgun.mdx.props
specular = 1
metallic = 1
roughness = 0.25
specular floor = 0.6
env strength = 0.8
env gain = 2.2
normals = smooth
```

The same gun with a separate skin by file name:

```ini
skin = models/weapons/v_tomgun/tgskin_gold.png
```

A see-through gun:

```ini
alpha = blend 0.45
reflection = none
```

Warmer characters, in each part's file (head, body, legs):

```ini
lighting rgb = 420, 320, 200
```

Chrome gloves for every view weapon that uses one skin, in the **image's** file:

```ini
# models/weapons/v_colt/handskin.tga.props, beside handskin.tga
texture scale = intensity
specular = 1
metallic = 1
roughness = 0.2
```

Dynamic lights that fall off across a model:

```ini
lighting = table
dlight response = vertex
```

Per-material control of a glTF model:

```ini
material body:
  skin = embedded
material glass:
  alpha = blend 0.4
  reflection = none
```

:::note[Online compatibility]
`.props` files are client-side. Keys that brighten a model (`lighting rgb`, `lighting min`, `lighting fullbright`) or make it
see-through (`alpha`) can show a player more than the 1999 look does. See [Mods and online play](/modding/online/#fairness).
:::
## Removed { #deprecated }

:::danger[`skin own` and `kingpin_skin` no longer exist]
`skin own [PATH]` and `skin original` in a `.frames` file, and `extras.kingpin_skin` in a glTF file, were aliases of
`skin = embedded | PATH | engine`. They are **removed**. A `.frames` file with a `skin` line is rejected with
`the 'skin' line was removed ...: write 'skin = embedded' (or 'skin = PATH', 'skin = engine') in the model's X.mdx.props`.
A glTF file with `extras.kingpin_skin` is rejected with the same advice. Write `skin = ...` in the model's `.props` file.
:::
## Not supported

- Several embedded textures per skin, beyond `skin N = PATH`.
- `.props` keys for the normal and occlusion textures (`normal texture`, `normal scale`, `occlusion strength`). The maps come from the
  glTF material only ([PBR materials](/modding/models/#pbr)).
- `shading = pbr` for original models and MD3 replacements.

## Format version 1 { #format-version-1 }

The property format is version 1. Anything that is not in these tables is an `unknown key` error. Key names are not case sensitive.

| Group | Keys | Where |
|---|---|---|
| Model keys (16) | `lighting`, `lighting directional`, `lighting rgb`, `lighting ambient`, `lighting min`, `lighting point scale`, `lighting lights`, `lighting fullbright`, `lighting dim`, `glow`, `dlight response`, `normals`, `shadow`, `shell normals`, `shell offset`, `reflection los` | `X.mdx.props`, `X.md2.props` |
| Material keys (14) | `skin`, `skin N`, `alpha`, `reflection`, `reflection strength`, `specular`, `metallic`, `roughness`, `specular floor`, `env`, `env strength`, `env gain`, `mr texture`, `shading` ([PBR materials](/modding/models/#pbr)) | model files (outside or inside a block); image files, except `skin` and `skin N` |
| World surface keys (3) | `lighting rgb`, `flow speed`, `dlight` | image files |
| Texture keys (6) | `texture scale`, `texture max size`, `texture wrap`, `texture clarity`, `texture clarity radius`, `texture sharpen` ([Clarity](/modding/textures/#clarity)) | image files |
| Effect keys (15) | see [Effects](/modding/effects/#format-version-1) | `sprites/effects.props`, image files, `X.sp2.props` |
| Blocks | `material NAME:`, `material N:` (model files); `effect ...:` blocks (effect files) | |
| Removed | `trim`, `trim vertices` (effects), `skin` (`.frames`), `extras.kingpin_skin` (glTF) | errors |
| Deprecated | the bare file name `X.props`; the flat extras keys of [Models](/modding/models/#format-version-1) | warnings; removed in the next format version |

Value types: a word from the listed set, a number within the listed range, or a game-relative path. One error in a file rejects the
whole file, and the console or the validator names the line.
