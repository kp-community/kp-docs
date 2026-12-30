---
title: "Map lighting"
description: "Light grids and fine lightmaps: the extra lighting a map compiler can bake into a map, and how Community Kingpin draws a map and lights its models with it."
---

A map's lightmaps hold the light the map compiler baked onto its walls and floors, one sample every 16 units. A
compiler can bake more into the map file, and Community Kingpin uses two of these extras when a map has them:

- a [light grid](#light-grids): the light in the open air, at the points of a 3D grid, which models are lit from;
- [fine lightmaps](#fine-lightmaps): a second, more detailed lightmap for each face, drawn instead of the ordinary one.

Both come with a BSPX lump: extra parts of the map file, listed in a directory after the map's own lumps, that some
compilers add at the end of the file. A map has either, both or neither. The map's ordinary lightmaps are always there
too, so Kingpin 1.21 and other engines that do not read the extras draw the map as they always have.

## Light grids

Models (characters, weapons, items, props) have no lightmap: the 1999 renderer lights a model with the lightmap of the
floor under it. A **light grid** is the map's baked light in the open air instead: the light at the points of a 3D grid
that covers the map, worked out by the map compiler with the same lights as the lightmaps. Community Kingpin lights
models from it when the map has one, so a model in a beam of light, under a lamp or beside a bright wall is lit by the
light where it stands, not by the floor below it.

### What a light grid is

The compiler writes the grid into the map file as a BSPX lump named `LIGHTGRID_OCTREE`. It holds the light at each grid
point, one colour for each light style that reaches the point, so a flickering or switched light changes the grid as it
changes the lightmaps. Points inside walls are marked as having no light. The grid is stored as an octree: a block of
points that is all inside walls is one mark, so the lump stays small.

### What the engine does with it

When a map has a light grid, each model drawn in the world is lit from it, the weapon in your hands included:

- The light at the model is blended from the eight grid points around it, each weighted by how near it is, so a model
  that moves does not jump from one point's light to the next. Points inside walls or outside the grid are left out and
  the rest are weighted up.
- Light styles and `gl_modulate` apply as they do to the lightmaps. Dynamic lights are added on top as before.
- With `r_directional_lighting 2`, the ambient floor of a model takes the grid's light too.
- Where the grid has no light at the model (all eight points inside walls or outside the grid), the model is lit by the
  floor under it, as without a grid. A model with no floor under it, which is black without a grid, takes the grid's
  light.
- Shadows are unchanged: a model's shadow still falls on the floor under it.

What stays as it was:

- The light level the game library reads for the player, which the client sends with each move, is still the lightmap
  of the floor under the view, as on every other map.
- Models in views without the world, such as the player model in the Player Setup menu, are lit as before.

:::note[Props models and light paint]
Without a grid, a model under `models/props/` is lit by the floor under it *including* the light paint on that floor
(the light the game paints into or out of the map's lightmaps while it runs): when the floor is darkened by a burn
mark, for example from the flamethrower or an explosion, a lamp or crate standing on it darkens too. On a map with a
light grid, props models are lit by the grid like every other model, so light paint on the floor no longer changes
them. No other model ever followed light paint.
:::

### Making one

Compile the map with kp-compilers' `kpc-light` and its option `-lightgrid`. `-lightgrid_dist X Y Z` sets the distance
between grid points in world units on each axis (32 by default). A smaller distance follows the light more closely and
makes a larger lump; the grid is held in the renderer's memory with the rest of the map. With `developer 1` the console
says when a map's grid is used, as the map loads:

```text
map light grid: N points
```

### A damaged grid

A light grid whose numbers do not fit together (a count larger than the lump, a leaf outside the grid, an octree
that is not a tree) is ignored for that map. The map loads and its models are lit from the floor, as without a grid.
With `developer 1` the console says why, once when the map loads:

```text
map light grid: ignored: REASON
```

A damaged map should be compiled again. See [Console messages](/modding/troubleshooting/#maps).

## Fine lightmaps

A face's ordinary lightmap has one sample (a luxel) every 16 units along the face's texture, so a shadow edge or a small
light shows as a soft blur at best, and a texture drawn at a larger scale gets an even coarser lightmap. A **fine
lightmap** is a second lightmap for the face, at a luxel size the mapper chooses (8 or 4 units, say) and on axes of its
own, which do not depend on the face's texture scale. The compiler writes the fine lightmaps into the map's
lighting beside the ordinary ones, and a BSPX lump named `DECOUPLED_LM` that says where each face's fine lightmap is and
how it lies on the face.

### What the engine does with them

When a map has fine lightmaps, each face that has one is drawn with it instead of its ordinary lightmap:

- Light styles, `gl_modulate`, dynamic lights (on both the lightmap path and the world shader, `r_worldshader 1`) and
  light paint (burn marks) all apply to the fine lightmap, as they do to an ordinary one.
- The light under a model comes from the fine lightmap of the face it stands on, wherever a model is lit by the floor
  under it (on a map without a [light grid](#light-grids), or where the grid has no light). So does the light level the
  game library reads for the player, from the face under the view.
- Faces without one (see below) keep their ordinary lightmap, on the same map.

The ordinary lightmaps stay in the map file: Kingpin 1.21 and other engines that do not read the lump draw them.

### Making them

Compile the map with kp-compilers' `kpc-light` and its option `-world_units_per_luxel N`, the size of a luxel in world
units, or put the key `_world_units_per_luxel` on `worldspawn` (the whole map) or on a brush entity (its faces). With
`developer 1` the console says, as the map loads, how many faces are drawn with their fine lightmaps (N) and how many
kept their ordinary lightmap because their fine one did not fit (M, see below):

```text
map fine lightmaps: N faces, M kept at 16 units
```

`r_finelightmaps 0` draws every map with its ordinary lightmaps, to compare the two. It is read when a map loads, so
it takes effect at the next map.

### Faces that keep the ordinary lightmap

- A face with no lightmap (the sky, water and other warping surfaces, faces drawn without light) has no fine one
  either.
- A face whose fine lightmap does not fit keeps its ordinary lightmap: it is larger than the video driver's textures
  hold, its luxels lie past the end of the map's lighting, a corner of the face lies off it, or the numbers that place
  it on the face are not usable. The rest of the map is drawn with its fine lightmaps. With `developer 1` the console counts these faces and
  names the first, once when the map loads:

  ```text
  map fine lightmaps: N faces, M kept at 16 units (face F: REASON)
  ```

- On a map with a [map overlay](/modding/environment/), every face keeps its ordinary lightmap: the overlay's own
  lighting is made to meet the ordinary lightmaps. The console says so with `developer 1`:

  ```text
  map fine lightmaps: not used: the map has an overlay
  ```

- With `r_finelightmaps 0`, every face: `map fine lightmaps: not used: r_finelightmaps is 0`.
- A damaged lump (one that does not hold one record for each face of the map, or that lies outside the file) is
  ignored as a whole, and the map is drawn with its ordinary lightmaps: `map fine lightmaps: ignored: REASON`. A
  damaged map should be compiled again.

### Memory

The lighting grows with the square of the detail: 8-unit luxels take four times the luxels of the ordinary 16-unit
lightmap, 4-unit luxels sixteen times. A map's lighting is held in the game's memory with the rest of the map, and its
lightmaps in pages of lightmap textures on the video card, so fine lightmaps need more of both. A map that then does not
fit is refused as any map too large is, with `Mod_LoadBrushModel: not enough memory for map maps/NAME.bsp` or `...
not enough video memory for map maps/NAME.bsp`, and you are disconnected. `r_finelightmaps 0` draws the map with its
ordinary lightmaps, which takes the lightmap pages back to their ordinary size, and that loads a map whose pages were
what did not fit. The lighting in the map file is read whole either way: a map still refused has to be compiled with
larger luxels. The key on a brush entity keeps the finest luxels to the faces that show them.

## Compatibility

A map with a light grid or fine lightmaps still has its ordinary lightmaps, and nothing about either goes over the
network: each client reads them from its own copy of the map. Kingpin 1.21 and other engines that do not read the lumps
ignore them and draw the map, and light its models, as they always have.
