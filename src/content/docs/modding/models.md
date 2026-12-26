---
title: "Models (glTF and MD3)"
description: "glTF 2.0 and MD3 models as replacements or new models: what is read, PBR materials, limits and the Blender export."
---

The engine loads glTF 2.0 files, binary (`.glb`) or JSON (`.gltf` with its `.bin` and image files), as **replacements** for `.mdx`
and `.md2` models. A replacement `models/x/y.glb` sits next to `models/x/y.mdx` (or `y.md2`). If it is rejected, the console says why and
the original is used. Set `r_gltf 0` to ignore all `.glb` and `.gltf` files (the cvar is read when a model loads).

A glTF file can also be a **new model** with no original: see [New models](#new-models). Quake III `.md3` files work in the same two ways:
see [MD3 models](#md3).

### `.glb` or `.gltf` { #gltf-files }

`models/x/y.gltf` works like `y.glb`. Its buffers and images can be:

- in the file (`data:` URIs, base64);
- files beside it, by a **relative** path: `"uri": "y.bin"`, `"uri": "textures/y_color.png"` (percent-encoded characters such as `%20` are
  decoded). They are read through the game's file system, so they can sit in a mod folder or a `.pak` like any other file.

The file is rejected, with a console message that names the path (a buffer with a scheme such as `http://` only gets "not a glTF binary (or an unsupported buffer)"), for a `:` anywhere in the path (a drive letter, or a scheme such as `http://`), a backslash, a path that
leaves the game folder with `..`, a buffer file that does not exist, and an image that is not PNG or JPEG. An image file that does not exist is not
an error: that texture is drawn as if the material named none (the material's factors alone), with one console line, in every texture slot, for
replacements and glTF-only models alike. A `.glb` can use image files by `uri` the
same way. A leading `/` is not an absolute path here: it is joined to the model's folder like any other.

To ship a model for [online play](/modding/online/#shipping-models), use a `.glb`: servers send `.glb` and `.md3` files, never a `.gltf`. Pack a multi-file `.gltf` into one `.glb` with [`gltf2glb.py`](/modding/tools/#gltf2glb).

Only one of `y.glb`, `y.gltf` and `y.md3` can exist in one game folder. If two or more do, none is used and the console says which to remove.
When they are in different game folders, the one from the higher-priority folder is used.

## New models { #new-models }

The game names a model by path, `models/x/y.mdx` (game code: `gi.modelindex`). Servers read the `.mdx` for **hit boxes**
(`gi.GetObjectBounds`) and 1999 clients draw it; nothing else. So a new model has two ways to ship, both under the name `models/x/y.mdx`:

| Ship | Modern clients | Servers, 1999 clients |
|---|---|---|
| `y.glb` (or `y.gltf`) **and** the `y.mdx` baked from it with [`gltf2mdx.py`](/modding/tools/#gltf2mdx) (recommended) | draw `y.glb` as a replacement of `y.mdx` | use `y.mdx`: hit boxes, frames, skin, emitters |
| `y.glb` alone (glTF-only) | draw `y.glb` stand-alone | **nothing to read**: a 1999 client drops with "not found", a server uses simple collision |
| `y.md3` alone ([MD3-only](#md3-only)) | draw `y.md3` stand-alone | the same: nothing to read |

A **glTF-only** model (no `y.mdx` or `y.md2` in any game folder) is loaded as if it had an original made from itself:

- MDX rules: sub-object hiding and part skins by number, the 12-light directional lighting, MDX shadows;
- the **frame count** of the file:
    - a morph-target file without a `weights` animation has one frame per morph target (one frame if it has none);
    - otherwise it is the end of the last `range` line of `y.frames` (or of `extras.kingpin.frames`);
    - without `range` lines it is the length of the first clip (for a morph-target file, the first clip with a `weights` channel) at
      10 frames a second. A 1-second clip is 11 frames (0 to 10);
- no skin names: the material's own base colour is drawn (`skin = embedded` is the default, whatever skin the entity or its parts name; a `skin` line in `y.mdx.props` still wins); no emitters; no hit boxes.

A configstring may also name `models/x/y.glb` (or `.gltf`) itself. Modern clients load it the same way; 1999 clients cannot. A rejected
glTF-only model stops the map load, because it has nothing to fall back to.

The [validator](/modding/validate/) reports a glTF-only model as a warning that says what servers and 1999 clients need. An `.md3` alone works the same
way: see [MD3-only models](#md3-only).

## The supported profile

### What the original still supplies

- the **frame count** and frame numbering the game uses;
- the **emitter definitions** (muzzle flash and similar): types and timing. Their attachment point is moved onto
  your mesh, and your file may set the frames they play on ([Emitters](#emitters-muzzle-flash));
- the **sub-object structure** (part hiding, part skins);
- the skin names, through the engine's skin rules (see below).

### Two kinds of replacement

| Kind | How it is recognised | Frames |
|---|---|---|
| Morph-target | the mesh node has no `skin` | one target per frame (frame *k* = base shape + morph target *k*), **or** the `weights` animation sampled at the game frames: see [Morph frames](#morph-frames) |
| Skeletal | the mesh node has a `skin` | frames come from clips through a [frame mapping](/modding/animation/#skeletal-mapping) |

A mesh with both a skin and morph targets is rejected.

### Morph frames { #morph-frames }

A morph-target file uses one of two conventions:

| Convention | Game frame *k* | Typical source |
|---|---|---|
| `frames` | base shape + morph target *k* (weight 1). The number of targets (1 if there are none) must equal the original's frame count. | `mdx2gltf.py`, one shape key per game frame |
| `animation` | base shape + the sum of every target times its weight, the weights sampled from the node's `weights` animation (LINEAR, STEP or CUBICSPLINE) at the frame's time | ordinary shape-key animation from Blender |

The frame's time comes from the same [frame mapping](/modding/animation/#skeletal-mapping) as a skeletal file: the `range` lines of `X.frames`
(or `extras.kingpin.frames`), else the first animation that has a `weights` channel for the node, at *k* / 10 seconds. A frame in no range, or a clip
without a `weights` channel for the node, uses the node's `weights`, else the mesh's `weights`, else zeros (glTF 2.0, section 3.7.4).

**Which convention**: `extras.kingpin.morph` on the mesh node (`"frames"` or `"animation"`) says it. Without it:

- no `weights` animation: `frames`;
- a `weights` animation that gives exactly target *k* at frame *k* (what `mdx2gltf.py` writes: its `frames` clip steps through the targets):
  both agree, and `frames` is used;
- as many targets as the original has frames, and an animation that is **not** one target per frame: **rejected** as ambiguous. Set
  `extras.kingpin.morph`;
- otherwise: `animation`.

Other animation channels (translation, rotation, scale of nodes) are not read for a morph-target file.

A frame's name is `mesh.extras.targetNames[k]` of the first mesh node, as Blender writes the shape key names, cut to 15 characters. A frame with no entry has no name.

### Geometry

- Only triangle lists. `POSITION` and `NORMAL` (both vec3) are required. `TEXCOORD_0` (vec2) is used.
- Every vertex is kept as it is (no welding). Limit: **32768 vertices** per model (the 2048 of an `.md2` or `.mdx` does not apply to a replacement).
- Axes: the engine uses +X forward, +Y left, +Z up. The glTF axes are Y up. Positions are converted
  (glTF x, y, z = game x, z, -y). Units are **not** scaled: one glTF unit is one game unit. In Blender, with the exporter's
  "+Y Up" option, a model built in the game's axes imports and exports unrotated.
- Every mesh node's own transform is applied (static and morph-target nodes; a negative determinant, a mirroring scale, reverses the
  winding as the glTF specification says). For a skinned node it is ignored, as the specification says: it follows its skeleton.
- Winding: glTF is counter-clockwise. The engine flips it. If your file is already clockwise, put `"winding_reversed": false`
  in the mesh node's extras.
- Normals: if every normal is a table normal of the engine's 162 (within a small tolerance), the model is lit like an original. Otherwise it
  is lit smoothly from its own normals. A skeletal model always uses its own normals.
- **Every mesh node** is drawn ([Mesh nodes](#mesh-nodes)).

### Mesh nodes { #mesh-nodes }

All mesh nodes of the file are drawn, each with its node transform, except:

- a node with `extras.kingpin.draw` = `false` (a helper or reference mesh you keep in the file);
- in a file whose mesh nodes name models (`extras.kingpin.model`, one file holding several models): the nodes that name **this** model are drawn;
  if none does, the nodes that name no model are drawn; if there are none, the file is **rejected** and the message lists the models it holds.

In a **skeletal** file every skinned node must use the **same skin** (one skeleton per model; else rejected). A mesh node without a skin is
drawn too: parented to a bone (a joint node), it follows that bone rigidly; parented to nothing that moves, it stays where it is (the engine gives
it an extra joint that never moves, which counts toward the 255-joint limit).

In a **morph** file each node has its own morph targets (or none: a static node) and its own `weights` animation; every node that has targets
follows the rules of [Morph frames](#morph-frames). A file in which no node has targets or a weights animation is one frame.

### Materials: what is read

Up to **64 materials** are read. A file with more is **rejected**.

| glTF field | Use |
|---|---|
| material `name` | selects a `material NAME:` block in a `.props` file |
| `pbrMetallicRoughness.baseColorTexture` | PNG or JPEG: the material's own base colour. Shown when the original has no skin, or with `skin = embedded` (see [Which skin is shown](#which-skin-is-shown)). |
| `pbrMetallicRoughness.baseColorFactor` | multiplied with the base colour texture; a material with only a factor (no texture) is drawn in that colour. 0 to 1, else rejected. See [Colour](#colour). |
| `pbrMetallicRoughness.metallicFactor` | 0 to 1. Above 0.01 the model gets specular highlights. A value outside 0..1 is read as 0. |
| `pbrMetallicRoughness.roughnessFactor` | 0 to 1. A value outside 0..1 is read as 1. |
| `metallicRoughnessTexture` | PNG or JPEG. Green = roughness, blue = metallic. Uploaded raw. Needs multitexture. |
| `emissiveTexture`, `emissiveFactor` | emitted light, **added** to the lit colour after the lighting (not dimmed by it, fogged like the model). The factor alone (no texture) is a flat glow. Factor 0 to 1, else rejected. Needs multitexture. |
| `KHR_materials_emissive_strength` | multiplies the emission (0 or more, else rejected). The result is clamped like any colour: a strength of 3 on a factor of 1 is as bright as the screen can show. |
| `doubleSided` | no back-face culling for the material's triangles; back faces are lit with the normal reversed (glTF 2.0, section 3.9.5). Not applied to the model's shadow. |
| sampler `wrapS`, `wrapT` | REPEAT (default), CLAMP_TO_EDGE, MIRRORED_REPEAT, per texture. |
| sampler `magFilter`, `minFilter` | NEAREST, NEAREST_MIPMAP_NEAREST and NEAREST_MIPMAP_LINEAR are applied, without anisotropic filtering (pixel-art textures stay sharp on every graphics driver, whatever `gl_anisotropy` is). The LINEAR family uses the player's `gl_texturemode`, as every other texture of the game. |
| `texCoord` (and `TEXCOORD_1`) | each material reads one set, `TEXCOORD_0` or `TEXCOORD_1`, for all its textures. Textures of one material on different sets, a set above 1, or a set the primitive does not have: rejected. |
| `KHR_texture_transform` | `offset`, `rotation`, `scale` and the `texCoord` override, on the base colour, metallic-roughness and emissive textures (and the normal and occlusion textures of a [pbr material](#pbr)). Can be listed in `extensionsRequired`. |
| `normalTexture`, `occlusionTexture`, `TANGENT` | read with [`shading = pbr`](#pbr) only; without it a normal or occlusion texture rejects the file. |
| `extras.kingpin.shading` | `"pbr"`: the material is a [pbr material](#pbr); `"retail"` (the default): the 1999 colour path. |
| `alphaMode` `MASK` + `alphaCutoff` | alpha mask (the same as `alpha = mask` in a `.props` file) |
| `alphaMode` `BLEND` | alpha blend (the same as `alpha = blend`) |

### Which skin is shown { #which-skin-is-shown }

The engine's skin rules win by default: skin number, part skins, pain skins and custom player skins choose among the
**original's** skin names. Your image is picked up by [replacing a skin by name](/modding/lookup/#images), not by embedding it.
To draw the glTF material's own base colour (texture and factor), set `skin = embedded` in the model's `.props`. `skin = PATH`
draws that image **instead** of the glTF base colour (the factor is not applied to it).

A [glTF-only](#new-models) or [MD3-only](#md3-only) model has no original skin, so its default is `skin = embedded`. Replacements of a real `X.mdx` or `X.md2` keep the original's skin by default.

A `baseColorFactor` other than white that is not drawn (the original's skin or a `skin = PATH` image is shown) gives a warning for each
such material when the model loads. The emission, the sampler, the texture transform of the emissive and metallic-roughness
textures and `doubleSided` apply whatever skin is shown.

### Colour { #colour }

Materials with the default shading, `retail`, use the 1999 colour pipeline. [PBR materials](#pbr) use their own, described below. glTF colour values
go through the 1999 pipeline like this:

| glTF value | Encoding in glTF | What the engine does |
|---|---|---|
| base colour texture | sRGB | the texels are used as they are (display values), multiplied by the `intensity` cvar (default 2, at most 255), then passed through the `vid_gamma` table |
| `baseColorFactor` | linear | encoded with the sRGB curve, multiplied into the texels before that brightening (alpha: linear, multiplied as it is) |
| emissive texture | sRGB | texels as they are, `vid_gamma` only (no `intensity`: emitted light is not lit) |
| `emissiveFactor` x strength | linear | encoded with the sRGB curve and multiplied into the emissive texels (each texel clamped at 255) |
| metallic-roughness texture | linear data | uploaded raw |
| the lighting | | the 1999 lighting (light levels, the shade table, `lighting rgb`), in display values |

**To match Blender's colours:** the colour you see in Blender for a texture texel or a factor is what the engine starts from: a factor
of 0.5 is drawn as sRGB 0.735, as Blender shows it. What differs is the brightening of skins and the lighting:

- a model skin is brightened by `intensity` (the default of 2 doubles it) and by `vid_gamma`. Paint and export
  the base colour as it should look **in the game**, or check the replacement next to the original in the same light;
- the lighting is the 1999 lighting, not Blender's: a model in a dark corner is dark;
- emission is not brightened by `intensity`: an emissive colour looks in the game as it does in Blender's Material Preview.

The [validator](/modding/validate/) prints a **note** for every model whose glTF base colour is drawn, and a **warning** for a base colour factor that is not drawn.

## PBR materials (normal maps, metallic-roughness) { #pbr }

A material can opt in to the glTF metallic-roughness model with **one key**, `shading = pbr`. Such a material is drawn the way glTF
specifies: the base colour and emission decoded from sRGB, the BRDF of glTF 2.0 appendix B evaluated per pixel in linear light, with the
normal map and the occlusion map, the result encoded back to sRGB and written into the same 1999 frame as everything else. Every other
material keeps the 1999 colour path of [Colour](#colour): `shading = retail` is the default, and nothing
is worked out from the presence of a map.

A pbr material falls back to the 1999 shading in two cases: `r_pbr 0` (default 1, saved; read when the model loads), and a graphics driver
that cannot run the pbr shader. With `developer 1` the console says so at start-up (`pbr materials: not available (REASON): drawn with retail
shading`) and names each model it happens to. The model
is then drawn like the same file without `shading = pbr` and without its normal and occlusion maps, so give a pbr material a base colour
that also reads well that way.

### How the 1999 light is read { #pbr-light }

Kingpin's light is 1999 data: one light value under the model (the light point), the shading table's fixed light, and up to 12 lights
for actors with directional lighting. A pbr material reads these, decoded to linear light, so that a white rough material looks
like the 1999 model where the 1999 look is clear:

- **Table lighting** (most entities): the light point `s` (after the entity flags, `lighting rgb` and so on) gives a peak `min (2 s, 1)`.
  The ambient light is `0.5 peak` (less on the side away from the table light), and one light, from the table's direction (fixed in the
  world, turned with the model's angles), brings a surface that faces it up to `peak`. Where the 1999 model clips to white, the pbr model keeps the
  table's proportions (half as bright across, 0.35 facing away), so it keeps its form and is never brighter than its 1999 counterpart.
- **Directional lighting**: the ambient is `lighting ambient` (default 0.05) and each light brings a surface facing it to the 1999 value of that
  light. Several lights add in linear light.
- **`lighting = flat`**: the light point as ambient light, no light direction.
- **Dynamic lights** (muzzle flashes, explosions): per pixel, up to 8, from their real positions, with the falloff `dlight response` names
  (default: the model's 1999 formula, `(intensity - distance) / 256`; `origin linear N`: that divisor; `world`: the world's formula). They
  are not added to the light point as in 1999, so a flash lights the side of the model that faces it. The light value the server is told
  (`r_lightlevel`) is the map's light at the view, without dynamic lights.
- **The ambient highlight**: the ambient light is reflected too, so a metal is not black between its highlights. Its level is the
  ambient at the table light's terminator (`0.5 peak`; under directional lighting `lighting ambient`; flat: the light point), its strength
  per angle and roughness is the split-sum of the BRDF (a fit to glTF's own BRDF), and its shape is the environment of `env`: `engine` (the
  default) the engine's reflection map (`textures/reflmap.tga`, the map of the 1999 chrome), divided by its own average brightness so that
  on average it neither adds nor removes light, looked up along the reflected view direction as the 1999 reflection pass does and blurred
  more the rougher the surface; `none` a uniform environment (the highlight's level only); `PATH` your image. `env strength` (0 to 1, default 1
  under pbr) scales it. It is not a reflection of the room: Kingpin has no such data.
- **The occlusion map** (`occlusionTexture`, red; `strength`) darkens the ambient light and the ambient highlight only. Direct light, from
  the table light, the 12 lights and the dynamic lights, is not occluded, as glTF specifies.
- The summed diffuse light is limited to the 1999 maximum (as the 1999 vertex colour was); highlights are not, so a fully lit model still
  glints.

Colours are then encoded for the screen (sRGB), and fog and blending apply as for every other surface. There is no tone mapping.
A metal under directional lighting gets little ambient (0.05): raise `lighting ambient` if it looks too dark.

**Where the key goes** (the usual [precedence](/modding/props/#precedence), lowest first):

| Where | Spelling |
|---|---|
| the glTF material (Blender: a custom property `kingpin` of the material, holding `{"shading": "pbr"}`, or the exporter's material extras) | `extras.kingpin.shading`: `"retail"` or `"pbr"` |
| the `.props` of the image the material shows | `shading = retail` or `pbr` |
| `X.mdx.props` (also `X.md2.props` of a replaced MD2, and the `.props` of a glTF-only model), in a `material` block or for all materials | `shading = retail` or `pbr` |

**What `shading = pbr` reads from the glTF material** (as the glTF 2.0 specification says):

| glTF | Use |
|---|---|
| `baseColorTexture`, `baseColorFactor` | the texture is sRGB, decoded by the GPU; the factor is a linear multiplier (not baked into the texels). Alpha as before (`alphaMode`). |
| `metallicRoughnessTexture`, `metallicFactor`, `roughnessFactor` | green = roughness, blue = metallic, times the factors. Red and alpha are not read. |
| `normalTexture`, `.scale` | tangent space, **OpenGL / +Y up** (green = up the texture's V); `n = normalize ((texel * 2 - 1) * (scale, scale, 1))` |
| `occlusionTexture`, `.strength` | red; `ao = 1 + strength * (red - 1)`, on the ambient light only (direct light is not occluded, as glTF says). The same image as the metallic-roughness texture (an ORM image) is read once. |
| `emissiveTexture`, `emissiveFactor`, `KHR_materials_emissive_strength` | decoded, added in linear light before the encode |
| `TANGENT` | used when the file has it (VEC4); otherwise the engine generates MikkTSpace tangents at load, as glTF asks |
| `doubleSided` | back faces: normal, tangent and bitangent reversed |
| `KHR_texture_transform` | on all five textures; on the normal texture only offset and a positive scale |

**What the author ships.** The base colour is the **authored albedo** (for texgen: `base_colour.png`), not a skin pushed through the inverse
of the 1999 brightening (`tgskin.png`): a pbr base colour passes `vid_gamma` and nothing else (no `intensity`), and is lit by the light
mapping of the pbr shading. Normal maps are tangent space, OpenGL convention (+Y up), baked in the MikkTSpace frame (Blender's default);
export tangents (Blender: *Tangents* on) so the engine uses the same tangents as the bake.

**How the existing keys behave under `shading = pbr`.**

| Key | Under `shading = pbr` |
|---|---|
| `skin` | the default becomes `embedded` (the material's glTF base colour). `skin = PATH` and `skin N = PATH`: that image is the base colour, uploaded as sRGB with `vid_gamma` only. `skin = engine` written explicitly: **error** (the original's skins are 1999 art with the brightening in them). |
| `metallic`, `roughness`, `mr texture` | as before: they override the glTF factors and image |
| `env` | `engine` (default): the engine's reflection map shapes the ambient highlight; `none`: a uniform environment; `PATH`: that image |
| `env strength` | multiplies the ambient highlight; default **1** under pbr (the default of retail shading is 0.4) |
| `alpha` | as before |
| `reflection` | default `none`; any other value written: **error** |
| `specular`, `specular floor`, `env gain` | **error** (they belong to the retail highlight) |
| `texture scale` in the `.props` of an image a pbr material uses as its base colour | **error** (the upload rule is fixed) |
| model keys (`lighting`, `lighting rgb`, `lighting ambient`, `lighting min`, `lighting lights`, `lighting fullbright` / `dim`, `glow`, `dlight response`, `normals`, `shadow`, `shell ...`) | as before: they make the 1999 light values that the pbr shading reads. `lighting directional = vertex3` with a pbr material: **error**; the derived `vertex3` of a replaced MD2 becomes `lights` when a material is pbr. |

**Rejected** (one message naming the file and the way out; a rejected replacement draws the original, a rejected glTF-only model stops the map load):

- an unknown `shading` value; `extras.kingpin.shading` that is not a string, or that is not on a material;
- `shading = pbr` on a model that is not glTF (an original MD2 / MDX / sprite, or an MD3), and in the `.props` of a 1999 skin (`skin = engine`);
- a material with `normalTexture` or `occlusionTexture` and no `shading = pbr`: *set extras.kingpin.shading to "pbr" on the material (or
  `shading = pbr` in X.mdx.props), or remove the map*;
- the key conflicts of the table above;
- on a model with a pbr material: a `NORMAL` that is zero, not finite or not of unit length (1 +- 0.01) (a retail material keeps the
  documented silent normalisation);
- a normal texture without the primitive's UV set, on another set than the material's other textures, not PNG or JPEG, or that
  does not decode; `KHR_texture_transform` with a rotation or a negative scale on it; a `normalTexture.scale` that is not finite;
  `occlusionTexture.strength` outside 0..1;
- the normal map's content: every texel grey (R = G = B: a height map); more than 1 % of the texels with blue below 128 (not a
  tangent-space map); more than 10 % of the texels whose vector length is outside 1 +- 0.25 (an sRGB-converted or two-channel map). The engine
  cannot tell a DirectX (-Y) map from an OpenGL one in a model; see the end of this section;
- a skin, `skin N`, `mr texture` or `env` file of a pbr material that does not exist or does not decode, or an `env` image that is black;
- on a model with a normal map: a `TANGENT` that is not VEC4 float, has another count than `POSITION`, a value that is not finite, an xyz
  length outside 1 +- 0.01, a w that is not +1 or -1, or two signs within one triangle (glTF: the tangent space is undefined); a morph
  target's `TANGENT` that is not VEC3 float with one value per vertex, or `TANGENT` deltas on a primitive without its own `TANGENT` (a target
  attribute adds to the primitive's: export the tangents with the shape keys); more than 32768 vertices after the tangent split (the vertex limit of a
  replacement; a vertex whose generated tangents differ between its triangles, at a UV seam or a mirrored island, becomes two). A retail
  model never reads `TANGENT`.

**Tangents.** The file's `TANGENT` is used where a primitive has it. Without it the engine generates MikkTSpace tangents at load (as glTF
asks), per mesh node, over the triangles of all its primitives, from the positions, the normals and the material's UV set, with the UV `v`
read upwards as the baker (Blender) reads it, so the generated tangents follow the same algorithm as the ones Blender exports. A mirrored node (negative
scale) flips the handedness. A skinned mesh's tangents follow its joints like its normals. A morph model's tangents follow the targets'
`TANGENT` deltas (the primitive then has its own `TANGENT`); without them the tangents of the base pose are kept (re-orthogonalised against each frame's normal), which is right for parts
that bend about an axis across the tangent and wrong for parts that twist.

**Warnings** (errors under `kpvalidate --strict`): a metallic-roughness image with green = blue in every texel ("a single-channel map?");
triangles with zero texture-coordinate area under a normal map (their tangent space is undefined); morph targets that move the normals but
carry no `TANGENT` deltas ("the tangents of the base pose are kept, glTF 3.7.2.2: parts that rotate will be lit wrongly; use a skeleton or
export tangent deltas"). **Notes** (printed with `developer 1`; they never change the validator's exit code): for every pbr material, which image is its base colour and that `vid_gamma`
but not `intensity` applies; "the normal map is read as OpenGL / +Y up, as glTF specifies"; "tangents generated with MikkTSpace (export
TANGENT for exact agreement with the bake)", with the number of split vertices.

The thresholds above (0.01, 1 %, 10 %, 0.25) are the engine's own, not the Khronos glTF-Validator's.

### Worked example: a pbr material from Blender { #pbr-example }

A crate side, `models/props/crate/tris.md2`, replaced by `tris.glb` with one pbr material. The five maps (all optional except what you
want to see; sizes are free, powers of two are not required):

| Map | glTF slot | Colour space in Blender (Image Texture node) | Content |
|---|---|---|---|
| `crate_base.png` | Base Color | sRGB | the albedo: the colour of the surface, no light or shadow painted in |
| `crate_orm.png` | Metallic and Roughness (Separate Color: green to Roughness, blue to Metallic) | Non-Color | green roughness, blue metallic; red may hold the occlusion |
| `crate_normal.png` | Normal Map node (Tangent Space) to Normal | Non-Color | tangent space, OpenGL / +Y up (Blender's bake writes this) |
| `crate_orm.png` (red) | the glTF Material Output group's Occlusion input | Non-Color | ambient occlusion: white open, dark in creases |
| `crate_glow.png` | Emission Color, Emission Strength 1 | sRGB | only where the surface gives off light; black elsewhere |

In Blender (4.2 or later; the glTF exporter ships with it):

1. Build the material with the Principled BSDF as above. For the occlusion: *Add > Group > glTF Material Output* (the exporter adds this
   group to the menu; older versions call it *glTF Settings*), then connect the red channel of `crate_orm.png` (Separate Color, Red) to its
   *Occlusion* input. The exporter writes the same image for both slots, and the engine reads it once.
2. Opt the material in. Either a **custom property** on the material, named `kingpin`: in the Python console,
   `bpy.context.object.active_material["kingpin"] = {"shading": "pbr"}`; or, without touching the file, a line in the model's `.props`
   (below). Either is enough.
3. Bake normal maps in tangent space with the default swizzle (+X, +Y, +Z). Do not invert green.
4. *File > Export > glTF 2.0*: Format *glTF Binary (.glb)*; *Include > Custom Properties* on (only needed for the custom property);
   *Data > Mesh > Tangents* on, so the engine uses the same tangents as the bake (without them it generates MikkTSpace tangents, the same
   algorithm Blender uses); *Data > Mesh > Apply Modifiers* on; images *Automatic*.

`models/props/crate/tris.md2.props` (optional; the defaults are shown in [PBR materials](#pbr)):

```
shading = pbr               # if the material has no custom property
env = engine                # the ambient highlight's shape (the default): engine, none, or an image path
env strength = 1            # the default under pbr
lighting directional = lights
```

Check it with the [validator](/modding/validate/) (`kpvalidate --strict` turns the warnings into errors), then load a map. With `developer 1` the console notes
which image is the base colour, that the normal map is read as +Y up, and whether the tangents came from the file. A script that builds
such a set from nothing, bakes it and exports it with and without tangents is [`tools/models/mkblender_pbr.py`](https://github.com/kp-community/kp-tools/tree/main/tools/models/mkblender_pbr.py) (run it with
`blender --background --factory-startup --python tools/models/mkblender_pbr.py -- OUTDIR`).

A normal map that looks inverted, or a dark metal that goes nearly black, has a known cause: see [Console messages](/modding/troubleshooting/#models).

### What is ignored today

:::caution[Announced, not drawn]
These glTF features are not drawn. A file that uses them **loads**, and the console prints a line for each (always, not only
in developer mode):

- `COLOR_0` (vertex colours): glTF multiplies the base colour by them; this engine does not. One line with the number of primitives.
- an extension in `extensionsUsed` that the engine does not implement (anything but `KHR_texture_transform` and `KHR_materials_emissive_strength`):
  one line for each extension

The [validator](/modding/validate/) prints each of these as a warning, and as an **error** under `--strict`. Normal and occlusion maps are drawn
with [`shading = pbr`](#pbr); without it they are rejected. Cameras and lights are not announced, because nothing in a model file can ask for them.
:::
### Rejected with a message

The replacement is refused, and the original is used (the console says why, naming the file), for:

- a file that is not a valid glTF, a **required** extension other than `KHR_texture_transform` and `KHR_materials_emissive_strength`, meshopt or
  Draco compression;
- a texture on `TEXCOORD_2` or above, the textures of one material on different sets, or a set the primitive does not have;
- a `baseColorFactor` or `emissiveFactor` outside 0..1, a negative emissive strength, a texture transform that is not finite;
- a primitive that is not a triangle list; a missing `POSITION` or `NORMAL`;
- a frame count that differs from the original; a position or a texture coordinate that is not finite or beyond 10
  million (texture coordinates outside 0 to 1 are fine, for tiling); more than 32768 vertices;
- animation names: in a skeletal file, two animations whose names are the same in their first 31 characters, ignoring
  case; in a morph file, a frame mapping line whose clip name two animations match (without such a line, equal names do
  no harm);
- a node nested too deep: in a skeletal file, a joint or a static mesh node with more than 64 nodes between it and the
  joint above it (or the top of the hierarchy), and an emitter node with more than 64 nodes above it. The message names
  the node;
- **more than 64 materials**, or (skeletal) **more than 64 animation clips**;
- an **image** (base colour, metallic-roughness, emissive, normal or occlusion) without data, or not PNG or JPEG (WebP, KTX2 and other sources); a `data:` URI that is not base64; an image or
  buffer file that does not exist, or an image file whose path is refused ([.glb or .gltf](#gltf-files));
- a **multi-part original** (two or more sub-objects) whose replacement has parts without a sub-object number: the message names
  the parts. Give the number in the file ([extras keys](#extras-keys));
- a sub-object number outside 0 to 31;
- an unknown key in `extras.kingpin`, a key of the wrong type, or `extras.kingpin` that is not an object;
- the rules of [PBR materials](#pbr): a normal or occlusion map without `shading = pbr`, and the pbr rejections listed there.

Skeletal-only rejections are on the [animation page](/modding/animation/#skeletal-limits).

## Extras keys

Custom data goes in `extras`, in **one object** named `kingpin`. The extras are read with a real JSON parser (nested objects,
escapes and whitespace are fine). Keys:

| Key in `extras.kingpin` | On | Meaning |
|---|---|---|
| `model` | mesh node, string | the model path (`models/x/y.mdx`). In a file that holds several models, marks the nodes of each model ([Mesh nodes](#mesh-nodes)). |
| `draw` | mesh node, boolean | `false`: the node is not drawn (a helper). |
| `subobject` | primitive, **material** | the sub-object number (0 to 31) of an MDX part. Part hiding and part skins work by number. Also see below. |
| `emitter` | any node, integer | the node marks the attachment point of emitter entry *n* |
| `emitter_frames` | emitter node, string | the game frames emitter entry *n* plays on, instead of the original's: `"4 5"`, `"0-3 30"`, `"all"` ([Emitters](#emitters-muzzle-flash)) |
| `winding_reversed` | mesh node, boolean | `false` stops the winding flip |
| `frames` | mesh node, string | the same text as a `.frames` file (skeletal, and morph files that use their `weights` animation) |
| `morph` | mesh node, string | `"frames"` or `"animation"`: how a morph-target file's frames are made ([Morph frames](#morph-frames)) |
| `shading` | **material**, string | `"retail"` (default) or `"pbr"`: the material's shading ([PBR materials](#pbr)) |

An unknown key in `extras.kingpin`, or a key of the wrong type, **rejects the file** with a message naming the node, mesh, primitive or material. Other
top-level extras (anything Blender or another tool writes) are ignored, except a key that starts with `kingpin_` and is not one of the
deprecated flat names listed below: that rejects the file too.

**Sub-object numbers** come from the first of these that exists:

1. `extras.kingpin.subobject` on the primitive;
2. `extras.kingpin.subobject` on the primitive's material (in Blender: a custom property on the material, which the exporter writes
   as material extras);
3. the material's name ending in `.sub<N>`, for example `arm.sub1` (Blender's own duplicate suffix may follow: `arm.sub1.001`).

If the original has two or more sub-objects, every part of the replacement needs a number from one of these, else the file is
rejected and the message names the parts. A single-part original needs nothing (the number is 0).

:::caution[Deprecated flat keys]
The earlier names `kingpin_model`, `kingpin_subobject`, `kingpin_emitter`, `kingpin_frames` and a top-level `winding_reversed`
are still read when the key is not in `extras.kingpin`. Each prints one deprecation line per file. They are removed in the
next format version. `kingpin_skin` and `extras.kingpin.skin` are **removed**: a file that has either is rejected. Write `skin = embedded` in the
model's `.props` instead; see [Properties](/modding/props/#deprecated).
:::
### Emitters (muzzle flash)

An emitter is attached to a vertex of your mesh:

1. If a node is named `emitter_<n>` followed by anything that does not start with another digit (for example `emitter_0` or `emitter_0_type_102`; `emitter_01` is entry 1, `emitter_0x` entry 0) or has `extras.kingpin.emitter = n`, the
   mesh vertex nearest to that node, in frame 0, carries the effect through every frame.
2. Otherwise the vertex nearest to the **original's** attachment point is used.
3. If no vertex can be found, the entry is dropped with a warning.

A warning appears when the chosen vertex is more than 1 unit from the intended point. For a skeletal model, place the empty
in the pose that the mapping gives game frame 0. An [MD3](#md3-tags) file attaches emitters to **tags** instead, which move with every frame.

**Frames.** An entry plays on the frames the original's file sets for it (the stock Tommy gun's flash: frame 4 only, so it flashes on every
other shot). Your animation may need others: give the emitter node `extras.kingpin.emitter_frames` (in Blender: a string custom property
`emitter_frames` inside a `kingpin` group, or written by your export script), for example `"4 5"` to flash on both fire frames. Frame numbers
and ranges (`"0-3 30"`) are separated by spaces, or the value is `"all"`. It replaces the original's frames for this entry; type, size and timing stay the
original's. Servers and 1999 clients are not affected. With `developer 1` (and in `kpvalidate`) a note shows the new frames and the
original's. The file is **rejected** when the value is not a string (at most 256 characters), names no frame, has a word that is not a number or a range `FIRST-LAST`,
a backwards range, `all` mixed with numbers, a frame at or beyond the original's frame count, when the key is on a node that is not an
emitter node, when the original has no entry *n*, or when another node marks entry *n* before it (the first one counts).

## Limits

| Limit | Value |
|---|---|
| Vertices per model | 32768 |
| Frames | 1024 |
| File size | 256 MB |
| Elements in one accessor (every accessor of the file, used or not) | 16777216 (`accessor N has more than 16777216 elements`) |
| Indices of all drawn primitives together | 3000000 (`too many indices (more than 3000000)`) |
| External file path (buffer or image), joined to the model's folder | 63 characters, at most 64 folders |
| Vertex data of all frames | 512 MB (`model too large (F frames x V vertices)`) |
| Joints in a skin | 255 |
| Influences per vertex | 4 |
| Animation clips | 64 (more is rejected) |
| Animation keys | about 2 million |
| Materials | 64 (more is rejected) |
| Skins (images) of an original model | 64 |
| Image size | up to 8192 pixels a side to decode; uploaded at most 4096 (or the driver's limit) a side |

The renderer has no limit on the number of models loaded at once (it dropped you with `mod_numknown == MAX_MOD_KNOWN` at 513 models before). It has a global limit of 1024 loaded images. Embedded glTF images count against it.

**When replacements load.** A model loads with the map that lists it. A view weapon's other parts (the hands `lhand.mdx` and `rhand.mdx`
beside the gun in `models/weapons/v_NAME/`) are named by the game only when the weapon is first picked up. When that folder holds `.glb`
replacements, every `X.glb` there is loaded with the map as well, so the first pickup does not stop the game for the decoding of large
images. An image that several replacements embed with the same bytes is uploaded once.

## Export from Blender, step by step

The option names below are those of Blender's glTF 2.0 exporter (Blender 5.3). Other versions may name them differently.

**Static or morph-target model**

1. Build the model in the game's axes (+X forward, +Y left, +Z up), one Blender unit per game unit.
2. For a model with animation frames, either give the mesh **one shape key per game frame** (the first is the Basis = frame 0;
   the count must equal the original's frame count), or **animate the shape keys** (any number of keys) in actions and export them with
   Shape Keys and Animation on; the game samples the animation at 10 frames a second, or by the `range` lines of `y.frames`
   ([Morph frames](#morph-frames)). A model with one frame needs no shape keys.
3. Apply smooth shading as you want it lit. Give it one UV map.
4. Name an empty `emitter_0` (or the right entry number) where the muzzle flash should be, if the original has emitters.
5. `File > Export > glTF 2.0 (.glb)`:
    - Format: **glTF Binary (.glb)**
    - Include: **Selected Objects** (the mesh and its empties)
    - Transform: **+Y Up**
    - Data > Mesh: UVs on, Normals on, Apply Modifiers as you need; Shape Keys **on**
    - Data > Material: Export
    - Include > Custom Properties: on, if you use `kingpin` extras
6. Save it as `y.glb` next to the original `y.mdx`.
7. Start the game with `developer 1` and look for `Mod_ForName: models/x/y.mdx replaced by its glTF file`.

**Skeletal model** (full detail on the [animation page](/modding/animation/#skeletal-recipe))

- One armature, the mesh bound with an Armature modifier, at most 4 weights per vertex, no shape keys.
- One action per game frame range, each starting at Blender frame 0.
- Export options: Format `.glb`, Selected Objects, **Skinning** on, Animation on with mode **Actions**, **Always sample
  animations** on, Shape Keys **off**, +Y Up, Normals and UVs on.
- Write the `y.frames` file with the `range` lines.

:::tip[Convert an original first]
[`tools/models/mdx2gltf.py`](https://github.com/kp-community/kp-tools/tree/main/tools/models/mdx2gltf.py) converts an installed `.mdx` or `.md2` to a `.glb` with one morph target per frame. Open it in
Blender to see the exact conventions the engine expects. See [Tools](/modding/tools/). Its output is derived from game data
and must not be redistributed.
:::
## MD2 and MDX: HD frames and smoothing { #hd-frames }

An `.md2` or `.mdx` frame stores each vertex as three bytes: a position on a 256-step grid of that frame's box. A part
that moves slowly jumps from step to step, and that shows as a wobble. The renderer has two answers.

**HD frames.** A file can carry the fraction of a step as well. Its frame size (the header's `framesize`) is
`40 + 7 × num_xyz` instead of `40 + 4 × num_xyz`. Each frame holds the usual `num_xyz × 4` bytes (x, y, z and the normal
index), then `num_xyz × 3` signed bytes, one per axis. The position on an axis is `byte + signed byte / 256` steps, kept
between 0 and 255. Nothing else in the file changes, except that every offset after the frames moves by the extra bytes.

- The renderer reads the fractions whenever the frame size says so.
- The original renderer steps from frame to frame by `framesize`, so it loads an HD file too, at byte precision.
- Keep the file under 2 MB if it should also load in the original game: that is the original game's model memory block.

**Smoothing standard files (`r_dewobble`).** For a standard file with more than 20 frames, `r_dewobble 1` (the default)
smooths each vertex over the five frames around it, inside its animation sequence:

- Where the vertex is nearly still, it takes a weighted mean, which removes the most jitter.
- Where it moves, it takes a fit that keeps peaks and turns.
- Either way it stays within half a step of the stored byte, so it is never further from the true position than the
  byte was.
- A sequence is a run of frames whose names differ only in their trailing digits (`run01`, `run02`). Name frames that
  way, or the smoothing runs across the boundary between two animations.
- A sequence whose last frame comes back near its first is treated as a loop. Any other sequence keeps its end frames.
- On models with more than 380 frames (the player models), the normals of the vertices a seam duplicates are averaged
  too, where the two sides face roughly the same way in that frame.

HD files, glTF and MD3 replacements are drawn as they are. `r_dewobble 0` draws every model exactly as its file has it.
The setting is read when a model loads, so use `vid_restart` after changing it.

## MD3 models (Quake III) { #md3 }

The engine also reads Quake III `.md3` files as **replacements**: `models/x/y.md3` next to `models/x/y.mdx` (or `y.md2`) is drawn in its
place, as a `.glb` is. If it is rejected, the console says why and the original is used. Set `r_md3 0` to ignore all `.md3` files (read when a model
loads). Servers and 1999 clients are not affected: they never read it.

- **Frames**: MD3 frame *k* is game frame *k*, and the file must have exactly the original's frame count; or `range` lines in `y.frames`
  map game frames onto the file's time ([MD3 frames and `range`](#md3-range)).
- **Surfaces** are drawn in file order. A surface whose name ends in `.sub<N>` (`arm.sub1`; Blender's `.001` may follow) belongs to sub-object *N*
  (0 to 31): hiding and part skins work by that number. When the original has more than one sub-object, every surface needs the suffix.
- **Shaders**: the first shader name of a surface is a game image path (`models/x/y_color.tga`); a name without an extension gets `.tga`, and the
  usual replacement by name applies (a `y_color.png` beside it is used). Quake III shader scripts are not read. A material is made per image; its
  `.props` name is the file name without the extension (`material y_color:`).
- **Which skin is shown**: as for glTF. When the original names a skin, the **engine's skin** is drawn on the MD3's texture coordinates, and the console
  says once that the MD3's image is not drawn. Write `skin = embedded` in `y.mdx.props` to draw the MD3's own image. `skin = PATH`, `skin N = PATH`,
  `alpha` and the other material keys work as for glTF. `shading = pbr` is not available for MD3 (an error in the `.props`).
- **Normals**: as for glTF. If every normal is a table normal (within a small tolerance), the model gets the 1999 table lighting; otherwise the file's
  normals light it. `normals = file` and `normals = table` in the `.props` choose either way.
- **Emitters** (the muzzle flash): the original's. An entry with a [tag](#md3-tags) is attached to the tag; any other entry to the MD3 vertex nearest
  to the original's attachment point, as for a glTF file without emitter nodes.
- **Tags**: `emitter_<n>` and `tag_flash` place emitters ([Tags as emitter points](#md3-tags)); other tags are ignored (one note names them).

### Tags as emitter points { #md3-tags }

A Quake III tag is a point with axes, stored for every frame, so it moves with the animation. Two kinds of tag name attach the original's
emitters (its sfx entries: the muzzle flash and other sprites):

| Tag name | Attaches |
|---|---|
| `emitter_<n>` or `emitter_<n>_type_<t>` | sfx entry *n* (the names of glTF emitter nodes; `_type_<t>` is only informative) |
| `tag_flash` | entry 0 (Quake III's muzzle tag), when no tag is named `emitter_0`. A Quake III gun drops in without renaming. |
| anything else (`tag_weapon`, `tag_barrel`, ...) | nothing: ignored, one note names them |

- The effect sits on the tag's **origin** in every frame (no nearest-vertex search, no 1-unit warning), and an entry that moves along its normal
  (mode 1) moves along the tag's **forward axis** (the first axis; Quake III's muzzle tags point down the barrel), as the nearest of the 162 table
  normals. Type, size, timing, frames and hiding by sub-object stay the original's. Entries without a tag keep the nearest-vertex rule.
- Under [`range` lines](#md3-range) the tag is interpolated as the vertices are: the origin linearly, the forward axis linearly and then made unit
  length again.
- A tag does not change what is drawn: it is not part of the mesh, the cull box or the shadow.
- **Rejected** (the original is used): a tag `emitter_<n>` for an entry the original does not have (an [MD3-only](#md3-only) model has no entries),
  two tags for one entry (`emitter_0` and `emitter_0_type_102`), and the general tag rules of [the file](#md3-file).

### MD3 frames and `range` { #md3-range }

An MD3 file has no named clips. Its frames are one implicit clip named **`md3`**, at 10 frames a second: MD3 frame *i* is at *i* / 10 seconds,
and the clip is (frames - 1) / 10 seconds long. The [`range` lines](/modding/animation/#skeletal-mapping) of `y.frames` map game frames onto it, with
the same syntax as for a glTF clip, including positions between two MD3 frames:

```text
# models/weapons/v_tomgun/tomgun.frames, for a 16-frame MD3 (0 to 1.5 s)
range 0  4  md3 0.0 0.3     # game frames 0-3 = MD3 frames 0-3
range 4  2  md3 0.4 0.5     # fire: MD3 frames 4 and 5
range 6  24 md3 0.6 1.5     # reload: 24 game frames over MD3 frames 6 to 15 (between frames: interpolated)
```

- The model is **baked when it loads**: for each game frame the positions and normals are interpolated linearly between the two MD3 frames
  around its time (normals made unit length again). A whole time (0.3 s) is that MD3 frame exactly.
- A game frame in no range shows MD3 frame 0. For a replacement the game frames are the original's; for an [MD3-only](#md3-only) model their
  count is the end of the last range.
- Errors reject the MD3 (the original is used): a clip name other than `md3`, a time beyond the clip, overlapping ranges, frames beyond the
  original's count, a line that is not `range FIRST COUNT CLIP START [END]`. Without `range` lines the frame counts must be equal:
  `the replacement has N frames, the original M (give range lines in X.frames, or one frame per game frame)`.
- `state`, `blend`, `layer`, `event` lines act on game frames as for any model. `event clip` is for skeletal glTF clips only.

### MD3-only models { #md3-only }

`models/x/y.md3` with **no** `y.mdx` or `y.md2` in any game folder is the model itself, as a [glTF-only](#new-models) `.glb` is. The game still names
it `models/x/y.mdx`; a configstring may also name `models/x/y.md3` directly. It is loaded as if it had an original made from itself:

- MDX rules: sub-object hiding and part skins by number, the 12-light directional lighting, MDX shadows;
- the **frame count** of the file, or the end of the last [`range`](#md3-range) line of `y.frames`; sub-objects 0 to the highest `.sub<N>` of
  its surface names (a surface without the suffix is sub-object 0);
- no skin names, so the MD3's own **shader images are drawn** (`skin = embedded` is the default, whatever skin the entity or its parts name; a `skin` line in `y.mdx.props` still wins); no emitters (a muzzle flash needs an `.mdx` with sfx
  entries beside it, which makes the MD3 a replacement); no hit boxes.

Modern clients only: servers (hit boxes) and 1999 clients need an `.mdx` (a 1999 client drops with "not found"). With the stock game code a new gun
is a **replacement** of an existing weapon's models (`models/weapons/v_tomgun/tomgun.md3`, `lhand.md3`, `rhand.md3` beside the originals). An MD3-only
model is for casings (`model = models/x/y.md3` in an [`.eject`](/modding/casings/) file), the `r_modeltest` command and models that a mod's own game code names.

A rejected MD3-only file stops the map load: `Mod_ForName: MD3-only model models/x/y.mdx rejected: REASON` (it has nothing to fall back to). Run the
[validator](/modding/validate/) first. `r_md3 0` ignores MD3-only files found for an `.mdx` name too ("not found"); a configstring that names the `.md3` itself still
loads it, as for a `.glb`.

### The file { #md3-file }

Little-endian, positions in Quake units at 1/64 (so at most 511.98 units from the origin), Quake axes (+X forward, +Y left, +Z up): no conversion.
Triangles have the winding of the 1999 models (the loader keeps `a, b, c`). Texture coordinates are per vertex, as stored (`t` = 0 at the top of the
image), unclamped. Normals are latitude and longitude bytes (steps of 2 pi / 256): x = cos lat sin lng, y = sin lat sin lng, z = cos lng. Frame
bounds, local origin and radius are not read: the boxes are computed from the positions.

| Limit | Value |
|---|---|
| Frames | 1 to 1024 in the file; the game frames: the original's count (with `range` lines up to 1024 for an MD3-only model) |
| Vertices per model | 32768 (tag markers count as vertices) |
| Surfaces | 256 |
| Tags per frame | 64 |
| Shaders per surface | 256 (only the first is used) |
| Materials (distinct images) | 64 |
| Triangles | 1 000 000 |
| File size | 256 MB |

Quake III's own limits (32 surfaces, 16 tags, 4096 vertices and 8192 triangles per surface) only give a note: other engines will not load such a file.

**Rejected with a message** (the original is used): a file shorter than its header; magic not `IDP3`; version not 15; a name (header, frame, tag,
surface, shader) with no NUL in its field; a count out of range (`numFrames`, `numSurfaces`, `numTags`, `numShaders`, `numVerts`, `numTriangles`);
`ofsEnd` beyond the file; a section or a surface block that does not fit (`truncated: ...`); a surface whose magic is not `IDP3`, whose `ofsEnd` is
too small or past the file, or whose frame count differs from the header's; a triangle index outside the surface; a texture coordinate or a tag value
that is not finite; two tags with one name, or a tag whose name changes between frames; more than 32768 vertices; a shader name that is not a
game-relative path under 64 characters (with `.tga` added) or has an extension other than `.tga`, `.png`, `.jpg`; more than 64 materials; no
triangles; a frame count other than the original's without `range` lines, or a bad [`range` line](#md3-range); a sub-object number outside 0 to
31, or a surface without one when the original has several; a [tag](#md3-tags) for an entry the original lacks, or two tags for one entry.

**Notes** (developer console, `kpvalidate`): bytes after `ofsEnd`, a surface with no triangles (skipped), more than one shader on a surface,
tags not used ([which are used](#md3-tags)), Quake III's limits exceeded, frame bounds in the file that do not match the vertices or are not finite (the engine computes its
own). A missing shader image is one console line (the engine's skin, or `r_notexture`, is drawn); a TGA the 1999 reader does not take (only true
colour, 24 or 32 bit) counts as missing. A TGA stored **top-down** (image descriptor bit 5, as some Quake III tools write it) is drawn upside down:
the engine reads every TGA bottom-up, as in 1999, because installed images rely on it. The console and the validator warn; save it bottom-up.

[`tools/models/mkmd3.py`](https://github.com/kp-community/kp-tools/tree/main/tools/models/mkmd3.py) writes small MD3 files from numbers; it shows the file layout. [`tools/models/mdx2md3.py`](https://github.com/kp-community/kp-tools/tree/main/tools/models/mdx2md3.py) converts an
installed `.mdx` / `.md2` to `.md3` ([Tools](/modding/tools/#mdx2md3)).

### Worked example: a gun as three MD3 files { #md3-example }

`python tools/models/mkmd3.py --gun GAMEDIR` writes this example into a test mod folder. The stock game names the Shotgun's view parts
`models/weapons/shotgun/shotgun.mdx`, `hand.mdx` and `shell.mdx`, so a new gun is three MD3 files beside them:

```text
models/weapons/shotgun/shotgun.md3        the gun: surface shotgun.sub0, 15 frames (key poses), a tag_flash at the muzzle
models/weapons/shotgun/hand.md3           the hands, the same 15 frames
models/weapons/shotgun/shell.md3          the shell being loaded (collapsed into the receiver when it is not seen)
models/weapons/shotgun/X.mdx.props        skin = embedded            (X = shotgun, hand, shell: draw the MD3's image)
models/weapons/shotgun/X.frames           the range and state lines below (each part needs its own range lines)
models/weapons/shotgun/shotgun.eject      the casing: model = models/md3gun/casing.md3 (an MD3-only model)
models/md3gun/gun.tga                     the image all four use
```

The Shotgun's game frames are draw 0-5, fire 6 (the shot) to 16, reload 17-32 (21-29 is one shell, repeated), idle 33-40, putaway 41-45. The MD3
needs only its key poses; `range` lines spread them over the game frames:

```text
range 0  6  md3 0.0 0.1     # draw: MD3 frame 0 (lowered) -> 1 (rest)
range 6  4  md3 0.1 0.4     # fire: rest, recoil (game frame 7), rest, pump back (9)
range 10 7  md3 0.4 0.5     # pump forward
range 17 4  md3 0.5 0.6     # reload in
range 21 9  md3 0.6 0.8     # one shell; MD3 frame 8 equals frame 6, because the game jumps from 29 back to 21
range 30 3  md3 0.8 0.9     # reload out
range 33 8  md3 1.0 1.2     # idle; frame 12 equals frame 10 (40 -> 33)
range 41 5  md3 1.3 1.4     # putaway
state idle 33 8 loop
event frame 9 eject                                  # in shotgun.frames only: the casing leaves on the pump stroke
event frame 9.5 sound weapons/shotgun/shotgr1b.wav
```

The muzzle flash is the Shotgun's own sfx entry 0, placed on `tag_flash`. Ranges may share a time (frames 9 and 10 are both MD3 frame 4).

## Format version 1 { #format-version-1 }

The glTF profile on this page is format version 1.

| Kind | Names |
|---|---|
| `extras.kingpin` keys (9) | `model`, `subobject`, `emitter`, `frames`, `winding_reversed`, `morph`, `draw`, `shading`, `emitter_frames` |
| Sub-object number from | the primitive's extras, the material's extras, a material name ending in `.sub<N>` |
| Limits | 64 materials, 64 clips |
| Supported glTF features | `baseColorFactor`; `doubleSided`; sampler wrap modes and NEAREST filters; `emissiveTexture` and `emissiveFactor`; `TEXCOORD_1`; the extensions `KHR_materials_emissive_strength` and `KHR_texture_transform`; the `weights` animation of morph targets ([Morph frames](#morph-frames)); every mesh node ([Mesh nodes](#mesh-nodes)); `.gltf` files with external buffers and images ([.glb or .gltf](#gltf-files)) |
| [PBR materials](#pbr) | the `shading` key (glTF material extras, `.props`); `normalTexture`, `occlusionTexture`, `TANGENT` and the morph-target `TANGENT` deltas, read with `shading = pbr`; `KHR_texture_transform` on those textures |
| Ignored with one console line (warnings; errors under `kpvalidate --strict`) | `COLOR_0`; any other extension in `extensionsUsed` |
| Rejected | a normal or occlusion map without `shading = pbr` |
| Deprecated flat extras keys (read, removed in the next format version) | `kingpin_model`, `kingpin_subobject`, `kingpin_emitter`, `kingpin_frames`, top-level `winding_reversed` |
| Removed | `kingpin_skin` and `extras.kingpin.skin` (rejected) |
| [MD3 models](#md3) | `.md3` beside an original; surface names ending in `.sub<N>`; the first shader as a game image path (`.tga` added when there is no extension); the cvar `r_md3`; [MD3-only models](#md3-only) and `.md3` names in configstrings and `.eject` files; the `range` clip name `md3` in `.frames` ([MD3 frames and `range`](#md3-range)); tags `emitter_<n>[_type_<t>]` and `tag_flash` as emitter points ([Tags as emitter points](#md3-tags)) |
