---
title: "The original look"
description: "Switch the modern features off and get the look of the 1999 game back."
---

With **Community Kingpin**, type this in the console to restore the original 1.21 settings and look: the original brightness, texture size, view angle, HUD, menu and console size, the console line width, and every extra off.

```
exec retail.cfg
```

Put the line in `main\autoexec.cfg` to keep it. Some values it sets are not saved, so they need the line at every start.

With **just the renderer, in the original `kingpin.exe`**, `retail.cfg` does not exist. Use the block of settings at the end of the next section instead.

## The classic look and the modern features

The defaults stay close to the look of the original renderer: the larger modern features (per-pixel world lighting,
bloom, texture clarity, multisampling, large original textures) start off. Features that only act on content files you
add (PNG/JPEG and hi-res textures, glTF and MD3 models, `.props` files, map overlays) stay on, because without those
files they do nothing. These settings that change the picture are on by default; each one's original value is given:

| Setting | Default | Original | What the default changes |
|---|---|---|---|
| `gl_anisotropy` | `16` | `1` | Textures stay sharp at grazing angles. Textures with a nearest filter, such as with `gl_texturemode GL_NEAREST`, are drawn as in the original either way. |
| `gl_pow2` | `0` | `1` | Images are uploaded at their own size, as with the 1.2 community patch. |
| `gl_round_down` | `0` | `1` | An image rescaled to a power of two is rounded up, as with the 1.2 community patch. |
| `r_directional_lighting` | `2` | `1` | Models that ask for directional lighting get an ambient floor. |
| `r_gunflashlight` | `1` | `0` | A dynamic light at a model's own position lights the whole model. |
| `r_lightkeephue` | `1` | `0` | A model lit brighter than full keeps the colour of its light. |
| `r_glowpulse` | `1` | `0` | Glowing items pulse under directional lighting. |
| `r_alphalightmaps` | `1` | `0` | Masked and translucent brush entities get the lightmap pass. |
| `r_picblend` | `1` | `0` | Pictures (HUD, menus) have smooth see-through edges. |
| `gl_shadowstyle` | `1` | `0` | Model shadows are see-through, fade with height, lean away from the strongest light and fall from translucent models too. |
| (none) | blended | alpha-tested | Characters of the console, notes and the scoreboard have smooth edges. No cvar turns this off. |
| (none) | scoreboard font | original font | The console, the notes and the HUD's names and numbers are drawn with the scoreboard font (see below). No cvar turns this off. |

The block at the end of this section sets all of them, and the rest, back to the original look, with one exception: the font.

**The 1.21 font of the console and the HUD text cannot be restored.** As in MonkeyHarris's community patch, the console, the
notes at the top of the screen and the HUD's text (`DrawString`) are drawn with the scoreboard font, with no alternate font
behind the high bit, and tinted. The HUD's text is in capitals (lowercase letters are shown as capitals); the console keeps
lowercase letters, and its rows are 13 pixels high instead of 8. Messages in the middle of the screen are drawn in the same font, in grey. No cvar or `retail.cfg` brings
the 1999 characters back; `con_scale 1` gives the smallest console text. Console lines are coloured by their log level: errors red,
warnings yellow, debug messages grey and everything else the default tint.

To use a modern feature, set its cvar, for example in the console or in `autoexec.cfg` in the game's `main` folder:

| To get | Set |
|---|---|
| Per-pixel world lighting | `r_worldshader 1` |
| Large original textures above 256 pixels | `gl_maxtexsize 4096` (or 512, 1024, 2048), then `vid_restart` |
| Less of the view weapon cut off close to the eye | `r_gunnear 1` (any value from 0.1 to 4) |
| Smoothed edges | `gl_multisample 4` (or 2, 8, 16), then `vid_restart` |
| Texture clarity | `gl_tex_clarity 1` (see [Settings](/players/settings/#textures)), then `vid_restart` |
| Bloom on every map | `r_bloom 2` |

**A config saved by an older version keeps its values.** Kingpin saves most of these settings in `main/config.cfg`. If
an older version of this renderer saved, for example, `r_gunnear 1` there (older versions
used those as defaults), those values stay in force. In the same
way a config saved by a version before 1.2.0 holds `gl_pow2 1` (the default then); `set gl_pow2 0` and `vid_restart`
give images at their own size. To get the original look, whatever the config holds, paste this into the console:

```
set vid_nativefs 0
set gl_pow2 1
set gl_round_down 1
set gl_maxtexsize 256
set r_gunnear 4
set r_post 0
set r_bloom 0
set r_worldshader 0
set gl_tex_clarity 0
set gl_anisotropy 1
set r_directional_lighting 1
set r_gunflashlight 0
set r_lightkeephue 0
set r_glowpulse 0
set r_alphalightmaps 0
set r_picblend 0
set r_dewobble 0
set gl_shadowstyle 0
set gl_multisample 0
set s_reverb 1
vid_restart
```

## Turning the extras off

To check your work against the stock look, these cvars switch the replacement features off: `r_gltf 0` (no glTF models;
glTF-only models then fail to load), `r_md3 0` (no MD3 models), `r_hires 0` (no hires/ textures or models), `r_pbr 0` (PBR materials drawn with the
retail shading), `r_dewobble 0` (model vertices exactly as stored) and `gl_tex_clarity 0` (no clarity). Use `vid_restart` after changing `r_hires`,
`r_dewobble` and the clarity cvars.
