---
title: "Textures"
description: "Image formats and sizes, loading in the background, colour handling, clarity and the keys of a texture's .props."
---

This page covers every image the game draws: world textures, model skins, sprites, sky boxes, HUD and menu pictures.
They all go through one loader, so everything here applies to all of them unless it says otherwise.

## Formats

| Format | Use | Notes |
|---|---|---|
| TGA | original, and `hires/` | true-colour, 24 or 32 bit, uncompressed or RLE |
| PCX | original | 8-bit paletted. Replace it with a PNG or a `hires/` TGA. |
| PNG | replacement | 8 or 16 bit; 16 bit is reduced to 8. With or without alpha. |
| JPEG | replacement | no alpha. Never replaces an image that has alpha. |

How PNG and JPEG are read:

- Pixels are taken **as stored**. PNG gamma chunks and colour profiles are ignored, as they are for TGA.
- An image without alpha is treated as fully opaque, the same as a 24-bit TGA.
- In an image with alpha, of any size, a fully transparent texel takes the colour of the opaque texel above it (else below, left or right), so a cut-out edge has no dark fringe when the texture is filtered. The alpha channel is not changed.
- TGA and PCX files are read by the original loader. They are never routed through the PNG and JPEG decoder.
- Decoding is from memory, so replacements inside a pak file work.
- A file that does not decode is reported (`GL_FindImage: can't decode ...: REASON`) and skipped. The next candidate is
  tried, and in the end the original.

Where replacements go and in which order they win is on [How files are found](/modding/lookup/).

## Sizes { #sizes }

- A replacement can be up to **4096** pixels on a side.
- With the default `gl_pow2 0` a replacement is uploaded at its own size and does not have to be a power of two. With
  `gl_pow2 1` it is rescaled to a power of two first, as every image was in the original game.
- A PNG or JPEG larger than 8192 on a side is refused with a message.
- Memory is the practical limit: the engine is 32-bit. A `.glb` that carries several 8192 maps can fail to decode
  (out of memory), and the model then falls back to its original. Keep maps at 4096 or below.
- The upload size is the smaller of 4096 and the driver's own maximum texture size. A larger image is scaled down to fit.
- The picture keeps the original's [logical size](/modding/lookup/#the-logical-size-rule), so layout does not change.
- `gl_picmip` still lowers the size of mipmapped images, as in the original game.

Developer mode (`developer 1`) prints the size an image was uploaded at, so you can check:
`GL_FindImage: textures/a/b.tga uploaded at 1024x1024, has_alpha 0`.

Two cvars control sizes:

| Cvar | Default | Meaning |
|---|---|---|
| `gl_maxtexsize` | `4096` | Upper limit for **original-format** mipmapped images (TGA, PCX), keeping the aspect ratio. PNG, JPEG and `hires/` images are limited by the 4096 cap and the driver only. On a machine with less than 128 MB of memory the engine sets it to `128`. Not saved in `config.cfg`: set it in `autoexec.cfg` to keep a value. |
| `gl_pow2` | `0` | `0` uploads images at their own size, as the community patch does; the game's own 2D pictures are still rescaled. `1` rescales every upload to a power of two, as the original game did. Saved in `config.cfg` (a config saved before this default keeps `1`). Needs `vid_restart`. |

An old `config.cfg` that holds `gl_maxtexsize 128` or `256` (the original defaults) is overridden once, with the console
line `gl_maxtexsize 256 from config.cfg ignored once: the default is now 4096. Set it again to keep a limit.` The
`cfg_version` cvar remembers that this happened, so a value you set afterwards is kept.

### Stock textures { #stock }

The original game cut every image to 256 by 256 at most and rescaled it to a power of two. This engine no longer cuts
stock textures, as the community patch does not either.

- Stock world textures, item skins and sprites larger than 256 pixels keep their size, up to `gl_maxtexsize` for
  original-format images.
- Stock textures that are not a power of two keep their own size (the default `gl_pow2 0`). With `gl_pow2 1` they are
  rescaled to a power of two, but not cut down.
- Menu and HUD pictures (`pics/`) keep the original upload: a power of two, at most 256. The stock menus and HUD look the
  same as in the original game. A HUD picture from a community mod, above 256 pixels, stays capped at its original name.
  A `hires/` or PNG version of it is not capped.
- Set `gl_maxtexsize 256` to bring the 256 limit back for original-format images.

:::note[Online compatibility]
Texture size does not change anything on the network.
:::

## Loading images in the background { #r-async }

With `r_async 1` (the default, as in MonkeyHarris's community patch) the renderer decodes the `.tga` images the game asks for
on a second thread, from the first frame on and in the menus too: a player's or an actor's skin, the images of a model's
materials, sprite frames, and effect, environment and sky images. A joining player, or a new model in the menu, no longer
stalls the frame while a large `hires/` TGA, PNG or JPEG is decoded. Until the thread has finished and the next frame has
uploaded the image, a model or sprite that uses it is drawn with the missing-texture picture, and then it shows its own.

Still loaded at once: the pictures of the menus, the HUD and the console, everything a map registers while it loads (the
loading screen waits for it), and a file the loader cannot take (one that is missing, or that is damaged: the game then
reports it as it always did). A change of `r_async` applies to
the next image that is asked for. `r_async 0` loads every image in the frame that asks for it, as the original game does.
`r_async` is saved to `config.cfg`.

## Crosshair pictures { #crosshairs }

The `crosshair` cvar picks the picture `pics/ch<n>.pcx`, where `<n>` is its value. The original game ships 1 to 3. A mod
adds more by putting `ch4.pcx`, `ch5.pcx` and so on in its `pics` folder, as the community patch does; a Targa picture
`pics/ch<n>.tga` works too, and is used when there is no `.pcx` of that number. The pictures are counted from 1 up to the first
number that has neither file, and at most 30. The options menu lists them as "none", 1, 2, 3 and so on. A `crosshair` value
that has no picture draws no crosshair. The picture is centred on the view and drawn at its own size, times
[`crosshairsize`](/players/settings/#display-and-interface), tinted by `crosshaircolor` and made see-through by `crosshairalpha`. A `hires/` or PNG version of a picture (see
[Formats](#formats)) works as for any other.

## Colour handling { #colour }

The engine does not show the pixels of a file as they are. It runs two tables over most images as they are uploaded:

- the **intensity** table multiplies each channel by the `intensity` cvar (default `2`, kept between 1 and 2) and clamps at 255;
- the **gamma** table applies `vid_gamma` (0.5 or more). Sky images use a second gamma table whose exponent is `vid_gamma` + 0.4 (as in MonkeyHarris's community patch).

Which images get which table (the `texture scale = auto` rule, which is the original rule):

| Image | Tables |
|---|---|
| World textures | intensity, then gamma |
| MD2 model skins | intensity, then gamma |
| MDX model skins | gamma only |
| Sprites | gamma only |
| Pictures (not mipmapped) | gamma only, at any size |
| `pics/conchars.tga`, `conchars3.tga`, `conchars_high_11x11.tga`, `conback.tga` | none: uploaded as they are (console fonts and background) |
| Sky images (not mipmapped), and the explosion and smoke sheets and fire screen overlay that load the same way | gamma only, with the exponent raised by 0.4 (darker than the world at the same `vid_gamma`), at any size |

Every upload takes its tables, also an image uploaded at its own size (as in MonkeyHarris's community patch; the original
game left a picture or sky image that was already a power of two unchanged).

### Why a texture from Blender can look brighter

The game's art was painted dark on purpose. The intensity table doubles it, and the game's lighting is tuned for that.
A texture painted to look right in Blender (or in an image editor) goes through the same doubling, so it comes out
brighter in the game than you expected.

The `texture scale` key in the image's `.props` file chooses what is done:

| Value | What happens |
|---|---|
| `auto` | the table above (the default; the original behaviour) |
| `intensity` | intensity, then gamma |
| `gamma` | gamma only |
| `raw` | nothing: the pixels are used as stored |

```ini
# textures/a/b.tga.props, beside textures/a/b.tga
texture scale = gamma
```

Use `gamma` or `raw` for a texture that was painted to its final brightness. Use `raw` for data textures (a
metallic-roughness map is always uploaded raw by the engine).

### PBR materials { #pbr }

A glTF material with [`shading = pbr`](/modding/models/#pbr) is the one exception to these tables. Its images are uploaded by a fixed rule, whatever
their `.props` say:

| Image | Upload |
|---|---|
| base colour (the glTF texture, `skin = PATH`, `skin N = PATH`), emissive | `vid_gamma` only (no intensity), then stored as **sRGB** (`GL_SRGB8_ALPHA8`): the GPU decodes it to linear light before filtering; the mip levels are made in linear light |
| normal map | raw; each mip level's vectors renormalised |
| metallic-roughness, occlusion | raw |
| the environment image (`env = engine` or `PATH`) | sRGB, no `vid_gamma`; its mean linear brightness is measured at load |

Ship the **authored** albedo as the base colour, not an image brightened or darkened for the original tables. `texture scale` in the `.props`
of an image a pbr material uses as its base colour is an error. The same file used by a pbr material and by a non-pbr material is uploaded
twice, once by each rule. Every other material, world texture and stock image keeps the tables above.

## Texture properties

An image can have its own `.props` file next to it: `textures/a/b.tga` has `textures/a/b.tga.props`; a skin
`models/x/skin.tga` has `models/x/skin.tga.props`. It also applies when the image is replaced by a PNG or JPEG (`b.png.props`
works too; the bare `b.props` is [deprecated](/modding/props/#where-a-props-file-goes)).

What a texture-level `.props` file may contain:

- the **upload keys**: `texture scale`, `texture max size`, `texture wrap`, and the [clarity](#clarity) keys `texture clarity`, `texture clarity radius`, `texture sharpen`;
- the **material keys** (see [Properties](/modding/props/)): `alpha`, `reflection strength`, `specular`, `metallic`, `roughness`,
  `specular floor`, `env`, `env strength`, `env gain`, `mr texture`, `lighting rgb`;
- the **world-surface keys**: `flow speed`, `dlight` (below);
- the **effect keys** (see [Effects](/modding/effects/)), for an image that an effect draws.

It may **not** contain model keys (except `lighting rgb`), `skin` or `skin N`, or `material` blocks. A file with such a line is
rejected as a whole: the engine reports each bad line and applies none of the file.

| Key | Values | Default | Meaning |
|---|---|---|---|
| `texture scale` | `auto`, `intensity`, `gamma`, `raw` | `auto` | the colour tables above |
| `texture max size` | whole number, 16 to 16384 | the cap of the image's kind | upload cap for this image. It replaces the default cap and `gl_maxtexsize` for this image. Below 256 it shrinks an original. The value is used as given: it is not checked against the 4096 cap or the driver's limit. |
| `texture wrap` | `repeat`, `clamp` | `repeat` | `clamp` stops filtering from bleeding across the opposite edges. Useful for sprites. |
| `texture clarity` | 0 to 4 | the `gl_tex_clarity` cvar for a stock world texture, else off | strength of the [clarity filter](#clarity) for this image. Writing any clarity key turns the filter on for the image; `texture clarity = 0` turns it off. |
| `texture clarity radius` | 0.5 to 8 | `gl_tex_clarity_radius` (2) | the filter's blur radius, in 1/32 of the image's smaller side |
| `texture sharpen` | 0 to 4 | `gl_tex_sharpen` (0.5) | strength of the light sharpen that goes with clarity |

## Clarity: local contrast at upload { #clarity }

Many of the original textures are soft: stains, mortar lines and grime are faint. The **clarity** filter raises their local contrast and sharpens them a
little, once, when the texture is uploaded. It is off by default, so the original look is untouched.

```
gl_tex_clarity 1.4
vid_restart
```

`1.4` is the preset. The filter works on brightness only, so there are no colour fringes. It subtracts a blurred copy of the image to find
the local detail, boosts that detail, adds a light sharpen, and then limits the result so no pixel is pushed past black or white. Where a
texture already has strong contrast the boost is reduced, so busy textures do not turn crunchy. The blur wraps around the edges, because
textures tile, so there are no seams. The mipmaps are made from the filtered image. It changes the stored texels only. There is no cost while you
play, but loading takes a little longer.

**Which images.** By default, only the **stock world textures** (the original TGA and PCX files used by maps). Model skins, sprites, sky,
HUD and menu pictures, PNG and JPEG replacements, `hires/` images, PBR materials and map overlay materials are not filtered unless their own `.props`
asks for it. An image's `.props` (image files only) can opt any image in, set its own strength, or exclude it:

```ini
# textures/bricks/b_hl_v2.tga.props
texture clarity = 2
texture clarity radius = 3
```

```ini
# textures/mymod/sign.tga.props: never filtered
texture clarity = 0
```

Writing `texture clarity radius` or `texture sharpen` without `texture clarity` turns the filter on with the `gl_tex_clarity` value, or 1.4
when that is 0. The cvars apply to every image that is not set by its own `.props`; a `.props` key overrides the cvar for that image only.
A picture or sky image is filtered only when its own `.props` asks for it.

**Transparent textures.** An image with any alpha below 255 is filtered with the blur weighted by alpha, so the see-through texels add nothing
and a cut-out edge (a fence, a grate) gets no halo. The alpha channel is never changed, and fully transparent texels keep their colour.

| Cvar | Default | Archived | Meaning |
|---|---|---|---|
| `gl_tex_clarity` | 0 | yes | 0 to 4: the strength for stock world textures. 0 = off. 1.4 = the preset |
| `gl_tex_clarity_radius` | 2 | yes | 0.5 to 8: the blur radius in 1/32 of the texture's smaller side (at least 2 texels) |
| `gl_tex_sharpen` | 0.5 | yes | 0 to 4: the light sharpen, used when clarity is on |
| `gl_tex_clarity_limit` | 0.06 | yes | 0.01 to 1: the local contrast (standard deviation, 0 to 1) above which the boost fades |

A bad value is refused with one console line and the last good value is kept. The values are read when the renderer starts, so a change takes
effect after `vid_restart` (textures already loaded keep their look until then).

:::note[Online compatibility]
Clarity is client-side and changes texture detail only. It does not need an agreement between players.
:::
## World surface keys { #world }

Every texture that a map uses becomes a **material** when the map loads. Its defaults come from the surface flags in the
map and the original rules. The texture's own `.props` changes them. A texture whose `.props` changes a value prints
one line at load: `textures/x.tga: material from its .props (differs N)` (N is a bit mask of the changed groups).

| Key | Values | Default | Effect |
|---|---|---|---|
| `alpha` | `auto`, `opaque`, `mask [CUTOFF]`, `blend [FACTOR]` (numbers 0 to 1) | from the flags: alpha-flagged surfaces `mask` (alpha test above 0.6, or above 0.03 for a texture with a transparent border: see [Notes](#world)); 33 % translucent `blend 0.33`; 66 % `blend 0.66`; else `opaque`. A written `mask` without a number uses 0.5, a `blend` without a number 1. | `mask` cuts pixels below the cutoff. `blend` draws the surface translucent. An opaque surface with `blend` moves to the translucent pass and keeps its lightmap. |
| `reflection strength` | 0 to 4 | 0.1 for one reflective flag, 0.3 for the other, else 0 | how strongly the surface reflects. Applies to the original reflection pass. |
| `flow speed` | 0 to 4096 (units per second) | 32 for flowing surfaces, else 0 | speed at which a warped (water) surface scrolls, and the default flow of a [map overlay water material](/modding/environment/#water) that uses this texture. A non-flowing water surface can be made to flow. Map surfaces that are not warped never scroll, flowing or not. |
| `dlight` | `auto`, `on`, `off` | `auto`: none on a specular surface while `gl_specular` is on | whether dynamic lights (muzzle flashes, explosions) light the surface |
| `specular` | `0`, `1` | the surface's specular flag | marks a surface specular |
| `roughness` | 0 to 1 | 1 | sharpness of highlights from dynamic lights |
| `env` | `none`, `engine`, `PATH` | `engine` | environment map for the sphere-mapped shine. Only used where the `.props` asks for it. |
| `env strength` | 0 to 1 | 0.4 | how much environment is mixed in |
| `lighting rgb` | three numbers, 0 to 1024 | 255, 255, 255 | tints the lightmap of the surface. Above 255 brightens. |

Notes:

- Translucent surfaces (`trans33`, `trans66`) are lit, in the world and on doors and other brush models alike. A face
  starts at the texture's own brightness (the light the map baked on it is ignored), and dynamic lights and light paint add
  to it. A translucent face the map has no light data for is drawn flat: no lightmap, no dynamic light, no light paint.
  Water (`warp`) is never lit.
- The surface flag `0x10000` (bit 16) on a translucent face keeps the light the map baked on it, as the `alpha` flag does:
  the face is lit from that light instead of the texture's own brightness. No map of the original game uses it; the original
  tools give the bit no name.
- Fences (the `alpha` flag) are lit by the map's baked light like any wall, in one of two ways that follow their texture. A
  texture whose edges are transparent all round (a picture that does not tile; at each pair of opposite edge texels at least
  one has an alpha under 32, except for one pair in 16 along the two sizes together) is drawn with the translucent surfaces,
  alpha-tested above 0.03. Any other texture with alpha is drawn with the opaque surfaces, alpha-tested above 0.6. An `alpha`
  key in the texture's `.props` replaces the test (with `alpha = mask CUTOFF`, pixels at or above CUTOFF stay). A fence whose face is no taller than one tile of
  its texture (to within half a texel) is drawn with the texture clamped to its edge, so the wire along the opposite edge
  does not show along the face's border. Without multitexture every fence is drawn with the translucent surfaces and not lit.
- An animated fence texture (the texture names a next picture) animates either way: on a brush model with that entity's
  frame (`EF_ANIM_*`), elsewhere with the map's (two pictures a second). Translucent surfaces (`trans33`, `trans66`) and
  `blend` surfaces keep the first picture of their animation, as in the original game.
- The world has no light direction, so a specular highlight comes from **dynamic lights only**. `specular = 1` on its own
  adds nothing, because the original game never drew a highlight there either. A surface takes the new shader only when its
  `.props` changes a shader value (`lighting rgb`, `specular`/`roughness`, `env`/`env strength`, or `alpha = mask` on an
  opaque surface).
- Doors and lifts (brush models) read the same per-texture material.
- Model-only material keys (`metallic`, `skin` ...) in a texture file do nothing on a world surface.
- If the shader path is not available, `.props` values that need it do not show. The map load prints
  `world lighting: CPU lightmap path (reason)` in that case. Values that do not need a shader (`alpha`, `flow speed`,
  `reflection strength`, `dlight`) still apply.

Example: a glossy floor, and a window that reflects more.

```ini
# textures/mymod/floor.tga.props
specular = 1
roughness = 0.2
env strength = 0.5
```

```ini
# textures/mymod/window.tga.props
reflection strength = 0.6
```

:::note[Online compatibility]
World properties are client-side. They can change what a player sees. Keep them for single-player or agreed
servers; see [Mods and online play](/modding/online/#fairness).
:::
