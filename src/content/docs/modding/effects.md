---
title: "Effects (`sprites/effects.props`)"
---

**Works with:** the original `kingpin.exe` 1.21 with Community Kingpin's renderer, and Community Kingpin.

Effects are the game's sprites: fire, smoke, explosions, light flares, bullet impacts, rain, beams and the muzzle flash.
They follow the same property model as models. Every key defaults to the 1999 look.

Effects are drawn by the renderer, so the keys work with any engine that loads it.

## Where effect keys go

| Place | Form | Applies to |
|---|---|---|
| `sprites/effects.props` | blocks `effect N:` ... | the effects you name |
| beside an image, for example `sprites/fire.tga.props` next to `fire.tga` | no blocks | every effect type 0 to 255 that is drawn with that image |
| beside a sprite model, `s.sp2.props` next to `s.sp2` | no blocks | that sprite model |

Where `sprites/effects.props` and an image's file set the same key, `sprites/effects.props` wins. The effect file is read at
every map load. It has no game-directory check, because it describes no single file.

An image's file does not reach the untextured particles (0, 50, 51, 52), the weather or the beams, because they have no image
of their own. Use `sprites/effects.props` for those.

Blocks:

| Block | Effect |
|---|---|
| `effect N:` | SFX sprite type `N` (0 to 255). The textured particle types and the muzzle flash types use the same numbers, because they index the same images. |
| `effect particle:` | all particles (0, 50, 51, 52) |
| `effect particle N:` | one of 0, 50, 51, 52 |
| `effect weather:` | the weather (rain) triangles |
| `effect beam:` | beams (not the railgun's trail, which is drawn by the renderer with a texture of its own) |
| `effect *:` | everything |

A key written outside a block applies to every effect.

```ini
# sprites/effects.props
effect 8:                 # small smoke
  blend = add
effect 9:                 # flames
  size = 1.5
  lifetime = 0.5
effect *:
  fog = fade
```

Syntax, comments and error reporting are the same as for [model properties](/modding/props/#syntax): at most 256 lines with keys, and a
file over 64 KB is ignored. A bad line rejects the whole file. An effect file may not contain model keys, material keys
(except `alpha`) or texture-level keys. `alpha = opaque` is rejected. A sprite model's file has no blocks.

At map load the renderer lists the effects that differ from their defaults, one line each:
`effect N: K .props line(s) apply (differs X)`, where X is a hexadecimal mask of the keys that changed. When more than 12
effects differ, it prints one summary line instead: `effects: N effects differ from their defaults`.

## Keys

| Key | Values | Default | Applies to |
|---|---|---|---|
| `blend` | `auto`, `alpha`, `add`, `modulate` | `auto` | every path. `alpha` is source alpha over one minus source alpha. `add` is source alpha plus the scene. `modulate` multiplies the scene by the effect's colour. |
| `color` | r, g, b, each 0 to 1024 | 255, 255, 255 | multiplies the vertex colour (255 leaves it unchanged). A value above 255 needs the effect shader. |
| `intensity` | 0 to 8 | 1 | brightness, through the effect shader |
| `alpha` | `auto`, `blend F`, `mask C` | `auto` | `blend` multiplies the alpha by F (default 1). `mask` draws only pixels whose alpha is above C, with the alpha test (SFX sprites only). F and C are 0 to 1. |
| `size` | S, or W, H, each 0 to 8 | 1 | SFX sprite width and height, particle and weather scale, the muzzle flash quad, the frame of a sprite model. One number sets both. Textured particles use W and H. Untextured particles and weather use W. |
| `lifetime` | 0 to 4 | 1 | SFX sprite types only. Sprites that the game holds for a single frame ignore it. Ignored on particles, weather and beams. |
| `fade near` | `auto`, `off`, D0, D1 | `auto` | SFX sprites. `auto` is the 1999 hard cut for sprites close to the viewer. `off` has no close cut. `D0, D1` hides the sprite at D0 or less and ramps alpha up to full at D1 (0 <= D0 < D1 <= 65536, in units). |
| `fade far` | `off`, D0, D1 | `off` | SFX sprites. Alpha ramps from full at D0 down to 0 at D1, and the sprite is hidden from D1 on. |
| `fog` | `auto`, `off`, `fade` | `auto` | `off`: no fog on the effect. `fade`: the fog colour is black for the effect, so an additive sprite fades out in fog instead of turning fog-coloured. |
| `soft` | 0 to 4096 units | 0 (off) | soft effects: fade out within that distance of the surface behind (see [Soft effects](#soft-effects)) |
| `texture` | PATH | the type's image | replaces the type's image, for the sprites spawned afterwards. PATH is game-relative, under 64 characters. A missing file prints `effect N: texture X not found (the original stays)`. |
| `frames` | COLS, ROWS, whole numbers 1 to 16 | 4, 4 for types 110, 111 and 116; else 1, 1 | treats the image as a sheet of COLS by ROWS cells, played over the sprite's life |
| `flip` | `auto`, `off` | `auto` | `off`: no random mirror of the sprite |
| `ramp` | 10 numbers (see [Particle ramps](#particle-ramps)) | the game's | particles 50, 51 and 52 only |
| `width` | 0 to 8 | 1 | scales the radius of beams |
| `texture wrap` | `repeat`, `clamp` | `repeat` | only in an image's own `.props` |

A value equal to the effect's own default (`size = 1`, `color = 255, 255, 255`, or a `frames` value that equals the type's)
changes nothing. An explicit `blend`, `fade near = off` or `fade far` range always counts as a change.

In an `effect N:` block, `ramp` outside particles 50 to 52 and `lifetime` on particles, weather and beams print
`sprites/effects.props line N: ... (line ignored here)` and do nothing.

### Blend under `blend = auto`

In 1999 the blend function of a sprite depends on its type. Types 9, 16, 128, 110 and 111 are additive, and so are sprites that
carry the light-flare or additive flag. The others use alpha. Particles, weather
triangles and beams have no blend function of their own: they use whatever function was last set. For the beams that are not
opaque, such as the beams of lasers, that is the function that adds: they are drawn after the glass, the water and the
sprite effects and before the particles, so glass or water in front of a beam hides it, and a beam adds over smoke or an
explosion behind it. The original drew them blended, with the other translucent
entities, before the glass, and glass in front of a beam tinted it.
Sprites that carry a colour modulation draw with alpha. `blend = auto` keeps all of that. An explicit value is the
effect's own function, whatever state was carried over.

### Particle ramps

Particles 50, 51 and 52 take their colour from a ramp of the particle's alpha. `ramp` has ten numbers: three per colour
channel in the order red, green, blue, then the threshold T (above 0, below 1). For each channel the three numbers are the
value at alpha 1, at alpha T and at alpha 0. The renderer interpolates between them and clamps the result to 0 to 255.

| Particle | Default ramp |
|---|---|
| 50 | 255, 255, 255, 255, 255, 135, 255, 144, 0, 0.25 |
| 51 | 255, 180, 0, 255, 180, 0, 255, 255, 128, 0.5 |
| 52 | 244, 215, 80, 244, 173, 11, 244, 63, 0, 0.5 |

### Effect shader

`intensity` and a `color` channel above 255 are drawn by a small shader. The console prints
`fx: program NAME built (an effect's .props asks for it)` when the renderer builds one, at map load. An install that uses
neither key, and no `soft`, never builds it.

### Soft effects

`soft = D` copies the scene depth once per frame and fades an effect out within `D` units of the wall or floor behind it, so
smoke does not cut into geometry. It needs OpenGL 3.0 or `GL_ARB_framebuffer_object`. If the driver cannot do it, the effect
draws hard, and the console says why once, for example `soft effects: no framebuffer objects (GL 3.0 /
ARB_framebuffer_object): drawn hard`. Sprites drawn with the depth hack, such as light flares, also draw hard. So do all
soft effects while `gl_ztrick` is set (it halves the depth range, and reverses it on every other frame); the console says
`soft effects: drawn hard while gl_ztrick is set` once.

## Sprite models

A sprite model's `.props` (`s.sp2.props`) uses `blend`, `color`, `intensity`, `alpha` (the blend factor), `size` and `fog`.
The renderer reads the other keys only for the effect types.

## Examples

```ini
# smoke puffs that glow
effect 8:
  blend = add
```

```ini
# sprites/fire.tga.props, beside fire.tga: warmer fire everywhere that image is used
color = 255, 180, 120
```

```ini
# brighter explosions
effect 110:
  intensity = 2.5
```

```ini
# fire fades to black in fog instead of turning fog-coloured
effect 9:
  fog = fade
effect 16:
  fog = fade
```

```ini
# smoke does not cut into the wall behind it
effect 8:
  soft = 16
```

```ini
# all particles twice as big; rain at half alpha
effect particle:
  size = 2
effect 21:
  alpha = blend 0.5
```

:::note[Online compatibility]
The client draws effects. Making smoke thinner (`alpha`, `size`, `lifetime`) or fire dimmer can change what a player sees.
See [Online play](/modding/online/#fairness).
:::
:::note[Not supported]
Effect files per map, names instead of numbers, and trimming of the fade-quad sprite types.
:::
## Format version 1 { #format-version-1 }

| Kind | Names |
|---|---|
| Effect keys (15) | `blend`, `color`, `intensity`, `alpha`, `size`, `lifetime`, `fade near`, `fade far`, `fog`, `soft`, `texture`, `frames`, `flip`, `ramp`, `width` |
| Texture level (in an image's file) | `texture wrap` |
| Blocks | `effect N:`, `effect particle:`, `effect particle N:`, `effect weather:`, `effect beam:`, `effect *:` |
| Unknown | any other key, including `trim` and `trim vertices`, is an `unknown key` error |
