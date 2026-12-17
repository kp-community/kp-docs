---
title: "Requirements"
description: "What Community Kingpin needs from your computer and its graphics driver, and what it uses when present."
---

- **Windows or Linux.** The Windows x86 package runs on 32-bit and 64-bit Windows. The Windows x64 package needs 64-bit
  Windows and a 64-bit game library (see [Install](/players/install/#which-package)). For x86-64 Linux, see
  [Linux](/players/linux/).
- **Kingpin: Life of Crime 1.21.** Community Kingpin plays its data. You need your own copy of the game.
- **An OpenGL 2.1 driver with GLSL 1.20.** This is the one hard requirement.

## What is required

At startup the game reads the driver's OpenGL and GLSL versions and loads the OpenGL 2.1 buffer, shader and
vertex-attribute functions by their core names. If the driver reports less than OpenGL 2.1, less than GLSL 1.20, or
one of those functions is missing, the game stops with:

```
OpenGL 2.1 with GLSL 1.20 is required; driver reports OpenGL X.Y, GLSL X.YY
```

Windows' own fallback OpenGL ("GDI Generic", OpenGL 1.1) does not meet this, and the game stops with that message: install
the graphics card maker's driver.

## What is optional

Everything else is detected and used when present. Without it, the game falls back as listed. The console shows
what was found at startup (lines beginning with `...`).

| Feature | Needs | Without it |
|---|---|---|
| Bloom and the post-processing frame (`r_post`, `r_bloom`) | OpenGL 3.0 or `GL_ARB_framebuffer_object` | Bloom is off, the frame is drawn as before. Console: `post effects: no framebuffer objects ...` |
| Smooth bloom levels | OpenGL 3.0 or `GL_ARB_texture_float` | Bloom uses 8-bit levels; faint glow may band. |
| Soft edges on effects | OpenGL 3.0 or `GL_ARB_framebuffer_object` | Soft effects are drawn with hard edges. Console: `soft effects: no framebuffer objects ...` |
| Anisotropic filtering (`gl_anisotropy`) | `GL_EXT_texture_filter_anisotropic` | The setting has no effect. |
| Multisample anti-aliasing (`gl_multisample`) | a driver that offers multisampling | The window is made without it; a warning is printed. |
| Vertical sync control (`gl_swapinterval`) | a driver that lets the game set it | The driver's own setting applies. |
| Adaptive vertical sync (`gl_swapinterval -1`) | a driver with adaptive sync (`WGL_EXT_swap_control_tear`, or `GLX_EXT_swap_control_tear` on Linux) | Ordinary vertical sync (1) is used, and the console says so. |
| PBR materials on replacement models (`r_pbr`) | At least 6 texture image units, 268 fragment uniform components, 14 varying floats and 15 vertex attributes | Those models are drawn with the classic shading. |
| Multitexturing (`gl_ext_multitexture`) | `GL_ARB_multitexture` | The world is drawn with a separate lightmap pass. Map overlays, per-pixel world lighting (`r_worldshader`) and bloom are not available, and replacement models lose their metallic-roughness, emissive and custom environment images. The same happens with `gl_ext_multitexture 0`. |
| Point parameters (`gl_ext_pointparameters`) | `GL_EXT_point_parameters` | The `gl_particle_*` point-size settings are not applied. |

Images are uploaded at their own size (not rescaled to a power of two); `gl_pow2 1` rescales them as the original game
did. Replacement images are uploaded up to the driver's maximum texture size, but never above 4096 pixels on a side.
