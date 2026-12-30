---
title: "Map overlays (draft format)"
description: "Map overlays: a glTF scene that redraws the look of a map while the BSP keeps collision and gameplay. A draft format."
---

:::caution[Draft format]
The overlay format is a draft and can still change. The engine reads it today. `kpvalidate` does not check overlays yet; use
`kp_overlay_check` from [kp-tools](https://github.com/kp-community/kp-tools/tree/main/tools/blender) instead (see [Fail early](#fail-early)).
:::
A **map overlay** changes how a map *looks*. The map itself (`maps/NAME.bsp`) stays what it is: the floor plan, the collision, the doors, the
entities, the visibility, the game logic and the network data. An overlay replaces the pictures of some of its walls and floors with a glTF scene
that you model, light and texture in Blender.

## What an overlay is, and is not

| It is | It is not |
|---|---|
| a visual replacement of some BSP faces, plus extra things to look at (pipes, trim, rubble, lamps) | a new floor plan: you cannot move a wall the player collides with |
| loaded by every client that has the file, in single player **and** in multiplayer, like a [texture replacement](/modding/lookup/) | something the server sends or checks: no protocol, demo or savegame change |
| optional: a map without the file plays exactly as before, and so do old clients and servers | a cvar switch: it is on when the file is there |
| drawn through the same world pipeline as the BSP faces (the same lights, fog and sorting), so the two cannot show a colour seam | collision: a player, a bullet or a monster never touches overlay geometry |

Pieces on doors, lifts and other moving brush models (`bmodel`) are not supported yet; see [Moving parts](#moving-parts).

An overlay is drawn only while the renderer's per-pixel world lighting shader is in use. A map that has an overlay turns that shader on by itself,
whatever `r_worldshader` says, as long as `gl_dynamic` is 1 and `gl_lightmap`, `gl_saturatelighting`, `r_fullbright` and `gl_monolightmap` are 0. Otherwise the whole
map draws as in 1999 (see [Fail early](#fail-early)). Without multitexturing (`gl_ext_multitexture 0`) the overlay is not available.

## Workflow

1. **Export the map for reference.** The tool `bsp2gltf` (in [kp-tools](https://github.com/kp-community/kp-tools/tree/main/tools/maps)) reads the map from your
   Kingpin install and writes a reference `.glb`: the world faces grouped per texture, the lightmaps as a second UV set, the light entities as lights, and
   the inline models (doors) as separate nodes. Every piece carries the ids of the BSP faces it was made from. The textures are written next to it as PNG.
   This is *your copy* of game data: keep it on your machine and never publish it.
2. **Model in Blender.** The add-on `kp_overlay.py` (in [`tools/blender`](https://github.com/kp-community/kp-tools/tree/main/tools/blender)) opens the
   reference. Hide or delete the reference faces you replace, build the new geometry on top of them, and add lights, textures and materials.
3. **Bake the lightmaps** (optional, see [Lightmaps](#lightmaps)).
4. **Export the overlay.** The add-on writes `maps/NAME.overlay.glb`. It works out the hide list of every piece from the faces you hid and writes the
   map's hash into the file.
5. **Check it.** Run `kp_overlay_check` on the file. It finds the problems the engine refuses, and the placement problems the engine does not check.
6. **Play** the map with the files in your mod folder.

## Files

```text
mymod/
  maps/
    pv_h.overlay.glb          the scene: one per map
    pv_h.overlay/             what the scene points at
      lm0.hdr                 a baked lightmap (Radiance .hdr)
      wall_base.png           textures (PNG or JPEG), when not embedded in the .glb
```

- The scene is **`maps/NAME.overlay.glb`**, `NAME` being the map's file name without `.bsp`. The engine reads binary glTF only (not a `.gltf`).
  There is **one scene per map**. Do not split a map into several overlay files.
- Textures may be embedded in the `.glb` or sit beside it as files. The `uri` of an external image is relative to `maps/` (for example
  `pv_h.overlay/wall_base.png`), and `data:` URIs are not read. Use full-size art while you work.
- The path of a lightmap (`lightmap`, `lightmap_styles`) is relative to the game directory, as in `maps/pv_h.overlay/lm0.hdr`.
- The file is found like every other replacement: through the game directories, and the highest-ranked one wins. A mod directory ranks above `main`. See
  [How files are found](/modding/lookup/#the-game-directory-rank-rule). The overlay is used only from the same or a higher-ranked game directory than the
  `maps/NAME.bsp` it belongs to (the BSP may be in a pak). From a lower-ranked directory it is ignored, with one console line.
- Overlays load on a server's maps and on a client's alike, in multiplayer too. A server that sends no overlay needs none: each client draws its own, from its own
  files. Two players with different overlays (or one without) see different pictures of the same map and play the same game.

## Units and axes

- **The file is in Kingpin units**, like the weapon models: one glTF unit is one game unit. The BSP's coordinates and the overlay's coincide, which is
  what makes the [placement rule](#placement) checkable.
- The axes are the ones of [Models](/modding/models/#geometry): the glTF file is Y up and the game is Z up, converted as glTF `x, y, z` = game `x, z, -y`. In Blender,
  use the exporter's "+Y Up" option and model in the game's axes. The reference export is already in them. Keep Blender's unit scale at 1.0 when you import
  glTF files.
- The renderer refuses a file whose `asset.extras.kingpin.units` is anything but `"kingpin"` (a file in metres, for example).
- **Surface detail scale.** Repeating surface patterns (brick, block, tile) read as fine grain when they are drawn at their real size, because the
  game's field of view (default `fov` 90, Hor+, see [Settings](/players/settings/#display-and-interface)) is wider than the angle the monitor fills. Author them larger than life
  (about twice their real size is a good start). The 1999 maps go further, with brick courses of about 8 units.

## Extras keys

Overlay data goes in the `kingpin` object of `extras`, like [model extras](/modding/models/#extras-keys). An unknown key in `extras.kingpin`, or a key of the wrong
type, refuses the file.

| Key | On | Meaning |
|---|---|---|
| `map_sha256` | `asset.extras.kingpin`, string | **required**: the SHA-256 of the `maps/NAME.bsp` the overlay was made for, 64 lowercase hexadecimal digits. The export script writes it |
| `units` | `asset.extras.kingpin`, string | optional: `"kingpin"` (the only value). Anything else is an error |
| `fog` | `asset.extras.kingpin`, `"off"` or object | optional: the fog while this map is loaded, in place of the map's own ([Fog](#fog)). `"off"`, or `{"color": [r, g, b], "density": d}` (both members required). Absent: the map's own fog |
| `bloom` | `asset.extras.kingpin`, object | optional: this map asks for bloom ([Bloom](#bloom)). `{"strength": s, "threshold": t, "radius": r, "emissive": e}`, every member optional (absent: the player's `r_bloom_*` value) |
| `hide_faces` | mesh node, array of integers | the BSP face ids this piece replaces. The export script derives them from the reference faces you hid or deleted, **per piece**. The engine hides the union over all pieces. Empty or absent: the piece hides nothing. Faces of the world (model 0) only |
| `lightmap` | mesh node, string | the baked lightmap of the piece: a `.hdr` path relative to the game directory (`maps/NAME.overlay/lm0.hdr`). Needs `TEXCOORD_1` ([Lightmaps](#lightmaps)) |
| `lightmap_styles` | mesh node, array of `{"style": integer, "path": string}` | optional: up to four light-style layers of the piece, as the map's own faces have ([Light styles](#light-styles)). Entry 0's `path` is the `lightmap`. Absent: one layer, style 0 |
| `free` | mesh node, boolean | `true`: the piece is out of the player's reach, and `kp_overlay_check` does not test its [placement](#placement). The engine accepts the key and does nothing with it |
| `bmodel` | mesh node, integer | the piece belongs to inline model *N* of the map. **Not supported**: the file is refused ([Moving parts](#moving-parts)) |
| `texture` | material, string | the game texture the material shows, named as the map names it (`bricks/b_rc_v16a`: no folder `textures/`, no extension; at most 47 characters). The engine then uses its image of that texture (with its [replacements](/modding/lookup/)) and the world material the map gives it (its `.props` and surface flags), and ignores the material's base colour image. A texture the map does not use gets no surface flags. A `baseColorFactor` other than white together with `texture` is refused. Without `texture`, the base colour image (embedded, or a file beside the overlay) is the texture |
| `water` | material, `true` or object | the material is [water](#water): translucent (`alphaMode` `BLEND`, its opacity the `baseColorFactor` alpha), drawn after the solid world and lit by the piece's lightmap. Object members, all optional: `flow` (number, texels per second along the texture's -s, -4096 to 4096; absent: the texture's `flow speed`), `warp` (boolean, the 1999 water's ripple of the texture), and, with a `normalTexture` on the material ([ripples and highlights](#ripples)), `specular` (number or `[r, g, b]`, 0 to 10000, default 1) and `ripple` (`{"scroll": [[u, v], [u, v]], "tiling": [a, b]}`). A piece with a water material may hide the map's water and translucent faces |
| `relief` | material, object | optional, on a material with a `normalTexture` ([relief](#relief)): `direct` (number 0 to 4, default 0.6: how strongly the lamps redistribute the lightmap) and `specular` (number or `[r, g, b]`, 0 to 10000, default 0 = none: wet highlights) |
| `detail` | material, object | optional, on a lit opaque or `MASK` material ([detail](#detail)): `texture` and / or `normal` (glTF textureInfo objects `{"index": n}`, the normal with an optional `"scale"` 0 to 10), `tiling` (number or `[s, t]`, repeats per `TEXCOORD_0` unit, 0.01 to 4096, default 1), `strength` (number or `[colour, normal]`, 0 to 4, default 1), `fade` (`[start, end]` in units from the eye, default `[96, 256]`) |
| `drip` | a node **without** a mesh (an empty), object | the node is a [drip emitter](#drips): water drops fall from its position. The only key such a node takes. All members optional |
| `unlit` | material, boolean | `true`: the material is drawn without lightmap at full intensity (a lamp bulb, a sign), in its base colour. A material whose emission reaches 1 is unlit without the key ([Materials](#materials)). Needs no lightmap and no `TEXCOORD_1` |

You normally do not write `map_sha256` or `hide_faces` by hand. A hash that does not match, or a face id that does not exist, is the sign that the overlay
was made for another version of the map.

### The hide list

The hide list says which BSP faces are *not drawn* when the overlay is on. A face that is not in any piece's list stays: that is how you replace only part of
a room. The engine refuses the file when:

- an id is out of range (`0` to the map's face count minus 1) or names a face of an inline model (a door or lift): world faces only;
- an id names a **sky** face. Sky faces keep their own pass (see [Known limits](#known-limits));
- an id names a **water or translucent** face (the map's warped and `trans33` / `trans66` faces) and the piece has no [water](#water) material. A water
  piece replaces the water; no other piece may hide it.

The same id in two pieces is fine (two pieces can cover one big face). Repeating an id inside one piece does no harm, and `kp_overlay_check` warns about it.

Hiding changes only what is *drawn*. The lightmap of a hidden face is still part of the map, so models are lit as before ([Known limits](#known-limits)).

## Placement { #placement }

The player sees the overlay but collides with the BSP. If the overlay floor were 2 units above the real floor, the player would sink into it up to the knees.
So where the player can reach, an overlay must sit on the BSP. **The engine does not check this.** `kp_overlay_check` does, with the numbers below, which
live in one file for the Blender toolkit and the checker
([`tools/blender/kp_overlay_rules.py`](https://github.com/kp-community/kp-tools/tree/main/tools/blender/kp_overlay_rules.py)).

| Surface | Rule |
|---|---|
| a **floor** (a face whose normal points up: normal.z above 0.95) | on the BSP plane of the face it replaces: the same height, within 0.05 units |
| a **wall**, a **chamfer**, a **cove** and a **ceiling the player can touch** (within 80 units of the floor) | on the plane, or up to **8 units behind** it (inside the wall); not in front of it (0.5 units of tolerance). A *cove* (a curved floor edge in place of a straight chamfer) may bow up to **7.99 units** behind the chamfer line. Only a flat face is a floor: a 45 degree chamfer is a wall |
| the **jump zone**: 80 to 126 units over the floor (a jumping player touches it) | the wall rule, as a **warning** only: the map's author decides |
| anything the player **cannot reach** (above 126 units, vaults, the far side of a rail, a channel) | free. Mark the piece `free = true` to say so, or keep it away from the faces it replaces |
| **dressing**: a piece without `hide_faces` (a pipe, a hose, a lamp, a decal, debris) within reach | at most **8 units** from the nearest map surface that is not a floor (a wall, a chamfer, a ceiling); **12** in an inside corner (a hose saddle where two walls meet) |
| a **flat film** lying on the floor or the water: silt, sludge, scum, paper | **any width**: exempt from the 8-unit dressing rule. Every triangle of it faces up (normal.z above 0.95) and every vertex is at most **1 unit** above the floor or water surface it lies on |

"In front" is the side the room is on (the face's normal). A trim strip, a pipe or a ledge that sticks out of a wall is not a placement violation if it is a
separate piece without `hide_faces`: the placement rule is about the surface that *replaces* a face. Such a piece is **dressing**, and the dressing rule
holds instead.

The checker tests each piece against the planes of the faces in its own hide list, by sampling its triangles that face the same way. It takes the height
over the nearest floor face under the sample for "within reach". A surface belongs to a hidden face when it lies over it, up to 16 units behind its plane
and up to 12 in front.

**Dressing and flat films.** The player walks into anything that stands in the room, so dressing within reach may stick out at most 8 units from a wall.
Beyond that the player's box passes through it, which is the clipping the rule exists to stop. A thing that is bigger needs a collision box, which overlays
cannot provide. A **flat film** is the exception: silt banks, sludge, scum or newspaper lying flat on the floor or the water are walked *over*, not through,
so they may spread as wide as the scene wants. The checker tells a film from a thing like this:

- It judges each **connected part** of the piece (triangles that share a corner position), never a single face. A crate with a flat top is one part with
  four standing sides: not a film. Build each film layer as its own part.
- A part is a film when **every** triangle faces up (normal.z above 0.95) and **every** corner lies at most **1 unit** above the surface the part rests on
  (and no more than 0.05 below it).
- That surface is the highest flat floor or water surface under the part: the map's floor faces, its water and translucent faces, and your overlay's own
  [water](#water) pieces. It must lie under at least one corner of the part (its outline grown by 16 units, because a cove and its water edge may lie behind
  the map's old water edge) and no higher than the part's lowest corner. There is one surface for the whole part, so the edge of a film tucked under a cove
  (where there is no floor below it) still counts.
- Stack film layers like water layers to avoid z-fighting (for example scum at +0.5, sludge at +0.6, crust at +0.85, debris at +0.95), all inside the 1 unit.
  Film materials are `MASK` (cut-out); `BLEND` stays water-only.

The checker measures dressing from the nearest map surface that is not a floor, at the corners, the centre and a 4-unit grid of every triangle. A point
inside the map's solid (behind a wall, such as a decal on a recessed vault) is not measured. It cannot see bars, rails or clip brushes, so it counts everything
below the jump height as within reach unless you give it the boxes the player can get to (`kp_overlay_check.py --reach X0 Y0 X1 Y1`), or mark the unreachable
pieces `free`.

Why behind the plane, and never in front: a bullet mark or a blood sprite is placed on the BSP plane, and so is a burn mark painted into the lightmap.
Geometry behind the plane never covers them; geometry in front of it would.

## Materials

The overlay reads these glTF material fields: the base colour (`baseColorTexture` and `baseColorFactor`), `emissiveTexture`, `emissiveFactor` and
`KHR_materials_emissive_strength`, `alphaMode` and `alphaCutoff`, and `normalTexture`. It does not read samplers, `doubleSided`, `metallicFactor`, and the
occlusion and metallic-roughness textures (the renderer lists the last two on the load line when they are present). The model material table in
[Models](/modding/models/#materials-what-is-read) does not apply to overlays.

- `alphaMode` is `OPAQUE` or `MASK` (cut at `alphaCutoff`). **`BLEND` is allowed only on a [water](#water) material** (`extras.kingpin.water`); on any other
  material it is refused. Other translucent surfaces (glass, grates) keep their 1999 pass. `MASK` is refused on an emissive material.
- `baseColorFactor` and `emissiveFactor` must be 0 to 1. Every texture must use `TEXCOORD_0`.
- A material with `extras.kingpin.texture` is the map's own texture: the same image, the same world material (the texture's `.props`) and the same
  surface flags as the map's faces that use it (preferably a face the piece hides). This is how a piece looks exactly like a 1999 face.
- A material without it: its base colour image times `baseColorFactor` is uploaded like a map texture, and its world material comes from the image's own
  `.props`. A material with only a `baseColorFactor` (no image) is that flat colour, and needs no `TEXCOORD_0`. The factor is linear, as glTF says; the
  engine multiplies it into the texels in display space (sRGB-encoded first), as it does for models.
- The overlay draws base colour times lightmap, as the map's faces are drawn. A `normalTexture` adds [relief](#relief): the lightmap stays the light, and
  the normal map redistributes it under your lamps. On a [water](#water) material it draws [ripples and lamp highlights](#ripples). A normal map on an
  unlit material is ignored.
- **Unlit (emissive) materials.** A material with `extras.kingpin.unlit`, or whose emission (`emissiveFactor` times `KHR_materials_emissive_strength`)
  reaches 1 in some channel, is drawn with no lightmap at full intensity (no `TEXCOORD_1`, no lightmap file). With emission, the colour is the emissive
  texture (or none) times the emissive colour scaled so that its largest channel is 1: the hue is kept. `extras.kingpin.unlit` without emission draws the
  base colour. An emission below 1 is not drawn (the renderer lists it on the load line). In Blender, an Emission strength of 1 or more on the bulb's
  material is enough, and a piece made only of such materials needs no bake.
- `KHR_texture_transform` is not applied: put tiling into `TEXCOORD_0`. On a base colour or emissive texture it is listed on the load line, and on a
  normal map it is an error.
- Textures are PNG or JPEG. Other `KHR_materials_*` extensions, and any other extension that is only used (not required), are ignored and listed on the
  load line (`developer 1`). Required extensions other than `KHR_lights_punctual` and `KHR_materials_emissive_strength` refuse the file, and so does
  `EXT_mesh_gpu_instancing`.

### Pieces

Every mesh node is a piece. Each primitive needs a material and `POSITION`, and `TEXCOORD_0` when its material has an image or a `texture` key. It must be a
triangle list. A lit piece needs `TEXCOORD_1` and a `lightmap` on every primitive whose material is not unlit; `TEXCOORD_1` without `lightmap` is refused.
Skins, morph targets, Draco compression and vertices beyond +-65536 units are refused. A piece without a `lightmap` is drawn at full brightness (plus
dynamic lights).

### Lights

Lights in the scene use **`KHR_lights_punctual`** (point, spot, directional; Blender writes it). They add *relief and highlights* to the overlay's own
surfaces, per pixel and without shadows. They do not light the BSP, and they do not light models. For the look of a whole room, bake the lightmap.
They light the [relief](#relief) of normal-mapped materials and the highlights of rippled [water](#ripples). With `developer 1`, the load line then says,
for example, `5 lights (relief and water highlights)`; an overlay with neither counts them as `5 lights not applied`. `KHR_lights_punctual` may be listed
in `extensionsRequired` (Blender 5.3 does this): the overlay still loads. Export the same lamps you bake with, so that the highlights and the pools come
from one light. The intensity is read as Blender writes it: candela is watts x 683 / 4 pi, and distances are in game units.

### Water { #water }

The map's own water (`[trans33]` warped faces) is drawn without light: a flat veil over the channel, whatever your lamps do. A **water piece** replaces it
with water that your bake lights:

- a mesh at the water's height (a floor: on the plane of the water faces it replaces, see [placement](#placement)), facing up, whose material has
  `extras.kingpin.water` and `alphaMode` `BLEND`. The opacity is the `baseColorFactor` alpha (the 1999 water is 0.33) times the texture's alpha. The colour
  is the base colour image, or the map's own water texture with `extras.kingpin.texture` (then the factor's colour stays white; only its alpha is read);
- the piece has a lightmap (`TEXCOORD_1` and `extras.kingpin.lightmap`) baked like any other piece: the surface of the water is lit by your lamps, pools and
  shadows included. The engine draws `texture x lightmap` with that opacity over what is behind it, as a lit wall is `texture x lightmap`, with the fog on
  top. Without a lightmap the water is drawn at full intensity;
- its `hide_faces` name the map's water faces it replaces (the faces facing up; the faces under the surface, seen only from below, may stay);
- it is drawn after the solid world and the models, before the map's own translucent faces of the view (see [Layers](#water-layers) for the order among
  water pieces);
- `flow` scrolls the texture (texels per second; absent: the texture's `flow speed` from its `.props`, see [Props](/modding/props/)), and `warp: true` adds the
  1999 water's ripple of the texture coordinates. The texture's `lighting rgb` (`.props`) tints it as it does a wall;
- not applied to water: animated and switchable light styles (the water shows the styles' values at load) and dynamic lights (muzzle flashes). The 1999
  water takes neither. Water cannot be `unlit` or emissive.

Bake the water piece like a floor, with one care: the reference's own water faces lie in the same plane. Leave them out of the bake (hide them from render),
or every ray from the new surface hits them and the water bakes nearly black.

#### Layers { #water-layers }

Water can be built from several pieces stacked on top of each other: a flowing body, foam lines that flow at their own speed, a static scum or debris layer.
The rule:

- **Stack them by height.** Put each layer a little above the one below it (0.15 units is enough; more than 1/64 unit). The order of the meshes in the file
  does not matter.
- Every frame the engine draws the visible water surfaces **back to front by their distance from the eye to the surface's plane**: for layers seen from
  above, the lowest first and the top one last, so each layer is laid over the ones below it. Surfaces at the same distance (within 1/64 unit) are drawn in
  the file's order, the first one underneath.
- Water does **not hide** the water below it: a transparent part of an upper layer (alpha 0) shows the layers under it. After all the water is drawn, its
  depth is written once, so the map's own translucent faces, sprites and particles below the surface stay hidden under it, as under the 1999 water.
- Layers composite with their opacity (`baseColorFactor` alpha x texel alpha).

#### Ripples and highlights { #ripples }

Give the water material a **`normalTexture`** (glTF's own slot: a tangent-space ripple normal map, OpenGL / +Y up, saved as linear data) and the surface
behaves like water: the ripples catch your lamps as glints, which stretch into long streaks toward the player when the lamp is far down the channel and
stay a small sparkle when it is overhead, and they move with the player. Nothing changes for a water material without one.

- **Lights.** The overlay's `KHR_lights_punctual` lights (point, spot, directional; their colour, intensity, `range` and cone) light the highlights, and
  only them: the pools on the water are the lightmap's. Each water surface takes up to 8 lights, the nearest first, that are above it and that the map's
  walls do not hide (tested at load against the BSP; a lamp less than 24 units inside an old wall still counts). There are no shadows beyond that.
- **The lobe.** The specular lobe of glTF's appendix B (GGX) with water's Fresnel (index 1.333, 2 % head-on), roughness
  `pbrMetallicRoughness.roughnessFactor` (0.08 is a dark mirror, 0.25 is dull and oily; glTF's default 1 is a matt surface, so set it), and the map's slopes
  times `normalTexture.scale`.
- **Two layers.** The normal map is read twice, at `ripple.tiling` `[a, b]` repeats per `TEXCOORD_0` unit (0.001 to 1024, default `[1, 1.7]`), each layer
  scrolling by `ripple.scroll` (`[[u, v], [u, v]]`, -64 to 64 `TEXCOORD_0` units per second; default: the first layer with the colour's flow, the second at
  0.55 of it and a little across). The two slopes are averaged. Make the map seamless, stretched along the flow (the texture's s), with gentle slopes.
- **Brightness.** `specular` scales the lamps into your bake's exposure: set it to the page encode's `2^EV` times its light tint (an encode of EV 4 with
  tint (1, 1.5, 3) gives `[16, 24, 48]`). The highlight is added to the water's colour through the encode's Reinhard curve, so it brightens toward white and
  does not clip on its own. With a page encoded without that curve the sum is close, not exact.
- **Opacity.** With a normal map the opacity rises with the viewing angle (Fresnel of the flat surface): `baseColorFactor` alpha times the texel alpha at your
  feet, toward 1 far down the channel, where water is a dark mirror. The highlight is added on top of whatever is behind.
- **No sparkle.** The normal map's mip levels average the ripples that are finer than a pixel, and the engine widens the lobe by what that averaging lost
  (Toksvig), so far water keeps a soft sheen instead of glitter. Very fine ripples with steep slopes still show grain at mid distance: scale the map up or
  soften it.
- **Requirements.** `normalTexture` on `TEXCOORD_0`, no `KHR_texture_transform` on it (use `ripple.tiling`), `scale` 0 to 100, `roughnessFactor` 0 to 1,
  the image embedded or a file beside the overlay, and a real normal map (not a height map: the same image check as [models](/modding/models/#pbr)). `specular`
  or `ripple` without a `normalTexture` is an error. A water normal map with no light in the file loads, but there are no highlights, and `kp_overlay_check`
  warns.
- **Not applied:** flickering or switched lights (the highlight shows the light as exported), dynamic lights (muzzle flashes), and a reflection of the room
  (bricks, the lamp's cage): the highlight is the lamp's only. Without the GLSL program (a very old driver) the water draws as above, without ripples, and a
  `developer 1` line says so.

## Relief: normal maps on walls, floors and vaults { #relief }

Give an opaque (or `MASK`) lit material a **`normalTexture`** (glTF's own slot: a tangent-space normal map, OpenGL / +Y up, saved as linear data, on
`TEXCOORD_0` like the base colour) and its surface shows its relief under your lamps: the side of a brick, the lip of a mortar joint and the pits catch the
light of the lamp they face and fall dark on the side away from it, and the pattern moves as you walk past a lamp. Nothing changes for a material without
one, so old overlays draw exactly as before.

- **The lightmap stays the light.** The bake holds the look (pools, shadows, bounce, your encode); the normal map only **redistributes** it within the
  texture's detail: what one side of a brick gains, the other loses. The average brightness of a wall is the lightmap's, under any lamp, at any distance.
  A flat normal map draws pixel for pixel as no normal map.
- **The lamps.** The overlay's `KHR_lights_punctual` lights (the ones you baked with: export them), as for water: each surface takes up to 8, the strongest
  at it, that are in front of it. A lamp behind a surface never lights it. There are **no shadows** in the relief: a lamp on the other side of a wall of
  your own geometry still gives the bumps their direction there (the lightmap is dark there, so the change is small). At most 32 lights of the file are
  used for relief.
- **Strength.** `normalTexture.scale` scales the slopes (glTF's meaning, 0 to 10). `extras.kingpin.relief.direct` (default 0.6) is the share of the
  lightmap that is the lamps' direct light as you see it (after the encode's curve): raise it for a hard raking look, lower it where the light is mostly
  bounce. A lamp grazing a wall shows the relief more strongly than one in front of it, up to 4 times.
- **Wet surfaces (optional).** `extras.kingpin.relief.specular` (number or `[r, g, b]`, 0 to 10000) adds the lamps' highlights on the bumps with the
  material's `roughnessFactor` (glTF's default 1 is matt: set 0.3 to 0.6 for wet brick), added through the encode's curve like the [water's](#ripples).
  Without it nothing is added: dry brick is the lightmap redistributed, nothing brighter.
- **No shimmer.** The normal map's mip levels are plain averages, so a far wall's relief fades into its lightmap instead of sparkling.
- **Tangents.** The primitive's `TANGENT` when it has one (export it from Blender for exact agreement with your bake), else MikkTSpace from `NORMAL` and
  `TEXCOORD_0` (Blender's own default), as for [models](/modding/models/#pbr). A `TANGENT` must be a float VEC4 with an xyz length of 1 (within 0.01) and w of
  +1 or -1, and w must be the same on the three corners of a triangle. A triangle with area but no `TEXCOORD_0` area (a sliver whose texture is a line) has
  no tangent space: it draws without relief, and the `developer 1` load line counts them.
- **Requirements.** `normalTexture` on `TEXCOORD_0`, no `KHR_texture_transform` on it, `scale` 0 to 10, `roughnessFactor` 0 to 1, the image embedded or a file
  beside the overlay, and a real tangent-space normal map: a height map, a map with blue below 128 or an sRGB-converted map is refused as for models, and so
  is a **DirectX** map (green down): the engine tests that the map's slopes are a height field read with +Y up. `relief` without a `normalTexture` (or a
  `detail.normal`) is an error. A relief material with no light in the file loads, but no relief is drawn, and `kp_overlay_check` warns.
- **Size.** Ship relief maps at **2048** on a side or less. The engine uploads them at most at `r_overlay_reliefmax` (default 2048, 16 to 4096) and halves a
  larger one at load. This matters because of the 32-bit engine's memory: a 2048 x 1280 map takes about 14 MB on the graphics card with its mip levels, a
  4096 x 2560 one about 56 MB, and a 4096 file needs about 40 MB for decoding at load even when it is halved. Materials that use the same image and the same
  `normalTexture.scale` share one upload: give the wall, soot and rust variants of one brick tile the same normal map.
- **Off.** `r_overlay_relief 0` draws the overlay without relief (to compare).

## Detail: grain and pits close up { #detail }

A wall tile has a fixed number of texels per unit. Walk up to a brick and its texels grow on screen, and the face goes smooth. A **detail map** is a small
tile (512 or 1024 texels) that repeats many times over the material and carries what the big tile cannot: sand grain, pinholes, small pits, micro-chips and
hairline cracks, at their real size. It **modulates** the surface:

- **Colour** (`detail.texture`): each texel multiplies the lit surface by `texel / mean`, per channel, so a texel at the tile's mean leaves the surface as it
  is. Author it **centred on mid-grey** (mean 0.5 in every channel). The engine refuses a tile whose channel mean lies outside 0.35 to 0.65: that is a base
  colour or a normal map by mistake. Since the mean is the neutral value, the wall's average brightness and your lightmap encode are unchanged. A pinhole at 64
  of 255 darkens the surface to half; a chip at 150 lightens it by 17 %.
- **Normal** (`detail.normal`): a tangent-space normal map (OpenGL / +Y up, linear data, the same checks as the [relief](#relief) map). Its slopes are added
  to the relief map's, so the grain catches your lamps as the relief does, and like the relief it redistributes the light without changing its average. It
  needs the overlay's `KHR_lights_punctual` lamps (`kp_overlay_check` warns without them). A material without a `normalTexture` can still take a detail
  normal map; `relief.direct` then sets its strength.
- **Scale** (`tiling`): repeats per `TEXCOORD_0` unit, a number or `[s, t]`. Work it out from the material's mapping: `kp_overlay_check` prints, per
  material, how many units one detail tile spans on the surface (a `note:` line). Choose a value that is not a whole multiple of the base tile's pattern (a
  brick or course length), so the repeat does not line up with the bricks. The detail is drawn at its true size: the [scale advice](#units-and-axes) is for the
  big repeating patterns, not for grain.
- **Strength** (`strength`): `1` draws the tile as authored; a number scales both, `[colour, normal]` each. 0 to 4.
- **Fade** (`fade`, `[start, end]` in units from the eye, 0 <= start < end <= 65536): full detail nearer than `start`, none beyond `end` (default
  `[96, 256]`). Far walls show the material alone: no shimmer, no visible repeat. The tile's mip levels are plain averages too, so a minified tile fades to
  neutral by itself before that.
- **Draw.** The detail is applied in the relief pass, a second pass that multiplies the finished surface: a material without `detail` draws exactly as
  before. Very dark surfaces get the detail in coarse steps, since it multiplies the 8-bit frame.
- **Requirements.** On a lit opaque or `MASK` material (not water, not unlit or emissive); at least one of `texture` and `normal`; images embedded or beside
  the overlay, PNG or JPEG; `TEXCOORD_0` with area (a sliver without it draws without detail, as for relief). Unknown members are refused.
- **Memory.** Ship detail tiles at 512 or 1024. A 1024 tile takes about 5.6 MB on the graphics card with its mip levels, so a colour and normal pair is about
  11 MB. One pair shared by every brick material of a map costs that once. A tile larger than `r_overlay_reliefmax` is halved at load.
- **Off.** `r_overlay_detail 0` draws the overlay without detail (the relief stays), to compare.

Example (one 240 mm tile, about 10 units, on a brick material whose `TEXCOORD_0` spans 256 x 160 units per unit):

```json
"extras": {"kingpin": {"relief": {"direct": 0.9},
  "detail": {"texture": {"index": 37}, "normal": {"index": 38}, "tiling": [25.4, 15.9], "strength": 1, "fade": [96, 256]}}}
```

## Fog { #fog }

The map's fog comes from its worldspawn (`fogval`, `fogdensity`) and is a large part of a dark room's picture. `asset.extras.kingpin.fog` sets it for as long
as the map is loaded:

| Value | Effect |
|---|---|
| absent | the map's own fog, as in 1999 |
| `"off"` | no fog on this map |
| `{"color": [r, g, b], "density": d}` | this fog: the colour in the worldspawn's units (display values 0 to 1), the density per unit of distance (0 to 1; the fog factor is `exp(-d x distance)`; 0.001 is a light haze). Both members are required |

The player's own setting wins: with `gl_fog 0` (the video menu's fog switch) there is no fog on any map. The fog follows the overlay: where the renderer draws
the map as 1999 (the fallback paths of [Fail early](#fail-early)), the map's own fog is used. Other maps keep theirs.

## Bloom { #bloom }

`asset.extras.kingpin.bloom` asks for the glow round bright lights on this map. It is used while `r_bloom` is 1. `r_bloom 2` puts bloom on every map with the
player's own values. `r_bloom 0` turns it off. See [Settings](/players/settings/#bloom). Bloom needs `r_post` to be 1 or 2 as well, because `r_post 0` never
uses the post-processing frame. In this release `r_bloom` and `r_post` both default to 0, so a player has to turn bloom on.

| Member | Range | Default (the cvar's) | Meaning |
|---|---|---|---|
| `strength` | 0 to 4 | 1 | how much of the bright light is spread as glow |
| `threshold` | 0 to 1 | 0.65 | the screen value (largest channel) above which a pixel glows |
| `radius` | 0.5 to 25 | 4 | the glow's reach in % of the view's height |
| `emissive` | 0 to 16 | 1 | the glow of this overlay's emissive materials per unit of emission |

- The glow is added on top of the picture: where no glow arrives the picture is unchanged, so the darks of a noir scene stay dark.
- Bulbs glow by their **emission**: a material with `emissiveFactor` and `KHR_materials_emissive_strength` feeds the glow by that emission times
  `emissive`, dimmed by the fog with distance and hidden by what stands in front of it. Its pixels alone would not feed the glow: the screen caps them at
  white and the fog darkens them below the threshold.
- Everything else glows by its pixels above `threshold`: water and relief highlights, metal on the view weapon, muzzle flashes and sparks. Keep surfaces that
  must not glow (a hose, lit brick) under the threshold.
- Tune with `r_bloom 2` and the cvars, then copy the numbers into the file. A member out of range or an unknown member refuses the overlay, so a version of
  the renderer that does not know this key refuses an overlay that has it.

## Drips { #drips }

A **drip emitter** is an empty (a node without a mesh) whose `extras.kingpin.drip` makes water drops fall from it: a leaking pipe, a wet vault, a dripping
grating. Each drop falls from the empty's position, is traced straight down to the first surface below, and on impact throws a small splash. On water (the
map's own water, or an overlay [water](#water) piece) it also leaves two expanding rings. Drips are visual only, like the rest of the overlay: no sound,
nothing for the server or the game, and the same for every player. The drops follow the game clock, so they slow down with `timescale`, stop with pause and
replay identically in a demo.

In Blender, add an Empty where the water leaves the pipe (a little under its lowest point), and give it the custom property `kingpin` with the value below
(the exporter writes custom properties into `extras`). Example, for a leak at game coordinates (950.6, 1530.4, -215.4):

```json
{
  "name": "hose_leak",
  "translation": [950.6, -215.4, -1530.4],
  "extras": { "kingpin": { "drip": {
    "rate": 1.5, "jitter": 0.6, "size": 0.5, "streak": 5,
    "color": [0.55, 0.6, 0.6], "alpha": 0.6, "splash": 6
  } } }
}
```

| Member | Default | Meaning |
|---|---|---|
| `rate` | 1 | drops per second, 0.01 to 20 |
| `jitter` | 0.5 | 0 to 1: 0 = a drop exactly every 1 / `rate` seconds, 1 = each drop anywhere in its interval (the average rate stays `rate`) |
| `size` | 0.5 | the drop's width in units, 0.05 to 8. Splash droplets are a little smaller |
| `streak` | 4 | the drop's length in units at impact, 0 to 64: a falling drop is drawn stretched along its fall, the stretch growing with its speed. 0 = a round drop |
| `color` | [0.55, 0.6, 0.6] | display colour, 0 to 1 per channel |
| `alpha` | 0.6 | 0 to 1 |
| `lit` | true | the colour is multiplied by the light at the landing point, read from the lightmap you see there (your overlay's bake where the drop lands on the overlay, the map's lightmap elsewhere; light styles included), so a drip in a lamp's pool shows and one in the dark hardly does. `false`: the colour as it is |
| `brightness` | 4 | with `lit`: the factor on that light, 0 to 16. A drop is a small lens that catches the lamps, so it shows brighter than the diffuse light of the floor |
| `gravity` | the world's `sv_gravity` (800) | units per second squared, 1 to 10000 |
| `fall` | absent | a fixed fall height in units (1 to 4096) instead of the trace: for a drop that should end in mid-air or on something the trace does not see |
| `splash` | 6 | droplets per impact, a whole number 0 to 32 |
| `splash_speed` | 1 | 0 to 4: a factor on how high and far the droplets fly (at 1: up to 14 % of the impact speed up, 10 % out) |
| `ring` | true | on water: two rings spreading from the impact (about 33 cm/s, 0.8 s) |

What the drop lands on is found when the map loads: the highest of the map's solid, the map's water (its leaf contents) and the overlay's own surfaces
straight below the emitter (a water material counts as water). Where your overlay surface lies up to 8 units behind the map's surface it replaces (see
[placement](#placement)), the drop lands on your surface, not on the hidden old one. With `developer 1` the load prints one line per emitter, for example:
`map overlay: maps/pv_h.overlay.glb: drip 'hose_leak' at (950.6 1530.4 -215.4): 1.5 drops/s, falls 18.5 units in 0.22 s onto overlay piece 'R2_cove_far'`.

**How it is drawn.** Drops, droplets and rings are drawn additively after the particles: a drop only ever brightens what is behind it, as water catching the
light does. They are depth-tested, so they are hidden behind walls and under the water's surface, and culled with the map's visibility (the emitter's or the
landing point's leaf must be in view).

**Cost and limit.** A drop costs nothing while it is not drawn: what is in the air is computed from the time, and nothing is stored per drop. At most **256
drops** (in the air or splashing, all emitters together) are drawn in a frame; more are skipped. At most **64 emitters** per overlay. `r_dripstats 1` prints
the counts every frame, and 2 also prints each emitter's lit colour.

**Refused** (the whole overlay, one console line, see [Fail early](#fail-early)): a member out of range or of the wrong type, an unknown member, `drip` on a
node with a mesh, any other key on a node without a mesh, more than 64 emitters, an emitter inside the map's solid or under its water, nothing below an
emitter within 4096 units (give it `fall`), and an emitter less than 1 unit above what it lands on.

An overlay may consist of drip emitters only (no pieces): the map then draws as 1999 with the drips.

## Lightmaps { #lightmaps }

A piece may carry baked light, made in Blender (Cycles) from your scene:

- the piece has a second UV set, `TEXCOORD_1`, laid out as you baked it;
- its `extras.kingpin.lightmap` names a **Radiance `.hdr`** file (RGBE). Keep Blender's EXR as your master and convert it to `.hdr` for the game; the engine
  reads `.hdr` only;
- every piece with `TEXCOORD_1` needs the key and the file, and every `lightmap` needs `TEXCOORD_1`. Otherwise the file is refused. Pieces without a lightmap
  are not lit by one (they draw full bright, plus dynamic lights).
- **The value scale is the 1999 lightmap byte**: 255.0 is what the byte 255 of the map's own lightmap gives, so a lightmap copied from the map
  (`bsp2gltf`, the neutral overlay) holds the raw samples. The engine reads a pixel as its mantissa times 2^(exponent - 136), without the half step that
  Radiance's own reader adds (the integers 0 to 255 come back exactly), and rounds to bytes. **A value above 255 (baked HDR light) refuses the file**;
  float lightmap pages are not supported yet.
- Sizes: up to 2048 x 2048 per file. All files of one piece (its slot 0 file and, with `lightmap_styles`, the others) must have the same size. A lightmap
  page is one distinct set of files; pieces with the same files share a page. An overlay may have at most 64 pages and 256 lightmap files, and the map's
  lightmap pages and the overlay's together may not exceed 128.
- **Names are short.** A lightmap path is at most **63 characters** (the engine's `MAX_QPATH` is 64). A `texture` name is at most 47 characters. The name of an
  external image, relative to `maps/`, is at most 58 characters, because the engine prefixes `maps/`. A longer name refuses the file or fails to load. The
  export script cuts piece names to fit and appends a short hash when it must.
- **Share pages.** Many small pieces go on one page: the Blender script `kp.bake_all(scene, atlas=True)` (in `kp_overlay.py`) packs the pieces of one
  material group (or of one custom property `kp_page`) into shared pages, each piece in its own square of the page (`TEXCOORD_1` inside 0 to 1), with a gap so
  that the bake margin cannot reach its neighbour. The texel density is per piece (custom property `kp_texel`, units per texel; the map itself has 16, a wall
  can use 2 to 4). The pieces then name the same `.hdr`.
- **Bake guards.** The bake refuses an all-black result and names the probable cause (an image not on disk or black, a light enclosed by a closed mesh, no
  light, a metallic or black material). `kp_overlay_check` warns about an all-black page and refuses a value above 255.
- **Denoise.** `bake_all(..., denoise=True)` runs Intel Open Image Denoise (the copy inside Blender) on each page, guided by the face normals and masked to
  the UV islands, so the empty page background cannot bleed in. Use enough samples anyway; the master EXR holds the denoised page.
- **Re-baked neighbours.** A network spec (`kp_mapnet.py`) may carry `"rebake": {"floors": true, "radius": 40}`: exact copies of the 1999 floor faces under the
  replaced elements (and of the other visible solid faces within `radius` units) become pieces with `extras.kingpin.texture`, their originals are hidden, and
  the bake gives them new lightmaps from the same lamps. New and old surfaces then share one light, with no hard colour seam. Water, alpha sprites and sky
  are never copied or hidden.
- **Unlit pieces.** A piece of only unlit or emissive materials (a bulb) is not baked and has no page: custom property `kp_unlit` in Blender (the material
  carries `extras.kingpin.unlit` in the file; give such a piece its own material). While the other pieces bake, it is drawn as an emission, so it lights them
  like the real bulb.

### Light styles { #light-styles }

`lightmap_styles` gives a piece the layers a map face has: entry *k* is style slot *k*, `style` the light style number (0 to 254: 0 is the constant light, 1
to 31 animated, 32 and up switchable), and `path` the `.hdr` with that slot's light, laid out like the `lightmap`. Style numbers may not repeat within a piece.
The engine sums the layers with the styles' current values as for the map's faces, so flickering and switchable lights work on the piece. Pieces that use the
same lightmap file must not share texels with different styles.

The map's own 1999 lightmaps are not touched. The BSP faces that stay keep their lightmap, and the light styles (flicker, switchable lights) keep working on
them. The **game's idea of the light at a point** (what monsters see, what the status bar light level reports to the server) keeps reading the 1999 data,
whatever you bake.

## Moving parts

`extras.kingpin.bmodel` (a piece attached to inline model *N* of the map: a door, a lift, a `func_wall`) is not supported. An overlay that uses it is refused,
and so is a `hide_faces` entry that names a face of an inline model. Doors and lifts keep their 1999 look.

## Fail early { #fail-early }

An overlay is accepted completely or not at all. It never half-loads.

| Situation | What happens |
|---|---|
| `map_sha256` is missing or not 64 characters, or differs from the loaded map | the overlay is **refused**, with one console line naming the map and the file. The map draws as in 1999 |
| the file is in a lower-ranked game directory than the map (the map in a mod, the overlay in `main`) | the overlay is ignored, with one console line |
| a [drip emitter](#drips) out of range, inside the map's solid or water, or with nothing below it | the overlay is refused, with one console line naming the emitter |
| a lightmap that is missing, is not a Radiance `.hdr`, is larger than 2048 x 2048, or holds a value above 255; an unknown key; `bmodel`; a `BLEND` material that is not water; a water material that is not `BLEND` (or is unlit); a water `flow` outside -4096 to 4096; a water `normalTexture` that breaks its [rules](#ripples) or is not a normal map; `specular` or `ripple` without a `normalTexture`; a relief `normalTexture` that breaks its [rules](#relief) or is not an OpenGL normal map; `relief` without a `normalTexture` (or a `detail.normal`); a `detail` that breaks its [rules](#detail) (a colour tile not centred on mid-grey, a detail normal map that is not an OpenGL normal map, a missing image, a bad `tiling`, `strength` or `fade`, detail on water or an unlit material); a `TANGENT` that is not unit length with w of +1 or -1, or that changes handedness within a triangle; a `fog` that is not `"off"` or a complete `{color, density}`; `EXT_mesh_gpu_instancing`; an `extensionsRequired` other than `KHR_lights_punctual` and `KHR_materials_emissive_strength`; a face id that is out of range, names a sky face, or names a water or translucent face in a piece without a water material; a limit of [Known limits](#known-limits) exceeded | the overlay is refused, with one console line naming the first problem |
| the renderer cannot draw overlays (an old GL, or the options `gl_dynamic 0`, `gl_lightmap`, `gl_saturatelighting`, `r_fullbright` or `gl_monolightmap` that turn the shader path off) | **the whole map draws as 1999**, with one console line. It never draws half an overlay: the hidden faces would be holes. The overlay comes back when the option is changed back |
| no overlay file | nothing changes |

Placement rules are not in this table: the engine does not check them, and a piece that breaks them still draws. `kp_overlay_check` reports them.

**Where you see the line.** Every refusal (and the "ignored" and "draws as 1999" lines above) is one console line that starts with `map overlay:`, in normal
play, not only with `developer 1`. It is printed at the first frame the map is drawn, so it also shows on screen in the notify area at the top for the first
seconds (the game clears the notify lines once a map has loaded, so a line printed during the load would only be in the console). If the map looks like 1999,
look there. Example:
`map overlay: maps/pv_h.overlay.glb refused for maps/pv_h.bsp: material 'kp_foam_mid': water.flow is not a number -4096..4096 (texels per second); the map draws as 1999`.

Run `kp_overlay_check` ([`tools/blender`](https://github.com/kp-community/kp-tools/tree/main/tools/blender) in kp-tools) first: it finds these problems without
starting the game. `kpvalidate` does not check overlays yet.

## Known limits

- **Scorch marks.** Burn marks from explosions are painted into the BSP faces' lightmaps. They show on an overlay surface that lies on a face it hides (a
  copy of the face, or a piece on its plane), and not on other overlay geometry. Blood and bullet marks, which are sprites on the plane, do show. Keep
  heavily fought-over floors and walls close to the BSP, so the mark of the face shows through where it is not hidden. Burn marks never darken a
  face below a quarter of its own light.
- **Sky and translucent surfaces** (glass, grates with alpha) stay 1999 passes. Sky cannot be hidden; water and translucent faces only by a
  [water](#water) piece, and `BLEND` is accepted only on water materials.
- **Collision, entities and game logic are the BSP's.** Make a wall look different, never be somewhere else.
- **The lighting of models and monsters** reads the 1999 lightmap and the light entities. A room baked darker looks dark, but characters in it are lit by the
  old values.
- **Fine lightmaps.** A map with an overlay is drawn with its ordinary lightmaps even when it was compiled with
  [fine lightmaps](/modding/map-lighting/#faces-that-keep-the-ordinary-lightmap): the overlay's lighting is made to meet the ordinary ones.
- **Size limits.** At most 256 MB per file, 1048576 triangles, vertices within +-65536 units, 64 lightmap pages, 64 drip emitters and 256 drops in the air.
  The engine is a 32-bit program, so a whole-map scene with large textures and lightmaps has to fit in memory with the rest of the game.
- **One map at a time.** An overlay is for one exact map file. A new compile of the map (a different hash) needs a new export.
- **Dynamic lights measure distance in lightmap units.** On the map's faces a muzzle flash falls off over texture units (16 per lightmap texel). On an overlay
  surface it falls off over 16 units per texel of the piece's own lightmap: at the map's density (one texel per 16 units) that is the same size, and a
  denser bake makes the light smaller. A surface that lies on a face it hides takes that face's dynamic lights and burn marks.
- **What is drawn when.** A surface lying on a face it hides is drawn in that face's place. Any other surface is drawn when one of its leaves is visible: the
  leaves its box touches, plus the leaves of the hidden faces of its piece near it (the nearest one and those within 64 units of it), and, for a surface
  inside solid of a piece without a hide list (a lamp or pipe sunk into a replaced wall), the leaves of the overlay's hidden faces near it. Geometry behind
  the old planes is seen through the holes the hidden faces leave, so it is visible exactly when those faces would be. A surface inside solid with no hidden
  face near it is covered by the map and never drawn. The load line with `developer 1` gives the counts.
- **Copies are the faces.** Triangles of a piece that are a hidden face's whole polygon, vertex for vertex, are drawn as that face (its fan, its place in the
  draw order). The neutral overlay therefore draws exactly as the map. Any other geometry is drawn as its triangles.
- **Repeated pieces.** `EXT_mesh_gpu_instancing` (the same pipe or lamp a hundred times) is not accepted yet; the file is refused.

## Console variables

| Cvar | Default | Meaning |
|---|---|---|
| `r_overlay_relief` | 1 | 0 draws overlays without relief |
| `r_overlay_detail` | 1 | 0 draws overlays without detail (the relief stays) |
| `r_overlay_reliefmax` | 2048 | the largest side of a relief or detail image's upload, 16 to 4096. Read when the map loads |
| `r_dripstats` | 0 | 1 prints the drip counts every frame |
| `r_bloom`, `r_bloom_*`, `r_post` | see [Settings](/players/settings/#bloom) | bloom |
| `gl_fog` | 1 | 0 turns fog off on every map |
