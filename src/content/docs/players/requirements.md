---
title: "Requirements"
description: "What the renderer needs from Windows and the graphics driver, and what it uses when present."
---

- **Windows.** The original `kingpin.exe` 1.21 and Community Kingpin's Windows x86 package are 32-bit and run on 32-bit
  and 64-bit Windows. The Windows x64 package needs 64-bit Windows and a 64-bit game library (see
  [Install](/players/install/#which-package)). The engine and renderer also run on x86-64 Linux: see
  [Linux](/players/linux/).
- **Kingpin: Life of Crime 1.21.** Community Kingpin plays its data. You need your own copy of the game.
- **An OpenGL 2.1 driver with GLSL 1.20.** This is the one hard requirement.
- **`SDL3.dll` beside Community Kingpin's `kingpin.exe`.** The release zip has it. The engine's window, keyboard, mouse
  and sound come from SDL3; a dedicated server needs the file too, though it opens no window. The renderer alone, in
  the original `kingpin.exe`, does not need it.

## What is required

At startup the renderer reads the driver's OpenGL and GLSL versions and loads the OpenGL 2.1 buffer, shader and
vertex-attribute functions by their core names. If the driver reports less than OpenGL 2.1, less than GLSL 1.20, or
one of those functions is missing, the game stops with:

```
OpenGL 2.1 with GLSL 1.20 is required; driver reports OpenGL X.Y, GLSL X.YY
```

Windows' own fallback OpenGL ("GDI Generic", OpenGL 1.1) does not meet this, and the game stops with that message: install
the graphics card maker's driver.

## What is optional

Everything else is detected and used when present. Without it, the renderer falls back as listed. The console shows
what was found at startup (lines beginning with `...`).

| Feature | Needs | Without it |
|---|---|---|
| Bloom and the post-processing frame (`r_post`, `r_bloom`) | OpenGL 3.0 or `GL_ARB_framebuffer_object` | Bloom is off, the frame is drawn as before. Console: `post effects: no framebuffer objects ...` |
| Smooth bloom levels | OpenGL 3.0 or `GL_ARB_texture_float` | Bloom uses 8-bit levels; faint glow may band. |
| Soft edges on effects | OpenGL 3.0 or `GL_ARB_framebuffer_object` | Soft effects are drawn with hard edges. Console: `soft effects: no framebuffer objects ...` |
| Anisotropic filtering (`gl_anisotropy`) | `GL_EXT_texture_filter_anisotropic` | The setting has no effect. |
| Multisample anti-aliasing (`gl_multisample`) | `WGL_ARB_multisample` | The ordinary pixel format is used; a warning is printed. |
| Vertical sync control (`gl_swapinterval`) | `WGL_EXT_swap_control` | The driver's own setting applies. |
| Adaptive vertical sync (`gl_swapinterval -1`) | `WGL_EXT_swap_control_tear` | Ordinary vertical sync (1) is used. Console: `gl_swapinterval -1 (adaptive) needs WGL_EXT_swap_control_tear, using 1` |
| PBR materials on replacement models (`r_pbr`) | At least 6 texture image units, 268 fragment uniform components, 14 varying floats and 15 vertex attributes | Those models are drawn with the classic shading. |
| Faster buffer uploads | OpenGL 3.0 or `GL_ARB_map_buffer_range` | Uploads use `glBufferSubData`; the picture is the same. |
| Multitexturing (`gl_ext_multitexture`) | `GL_ARB_multitexture` | The world is drawn with a separate lightmap pass. Map overlays, per-pixel world lighting (`r_worldshader`) and bloom are not available, and replacement models lose their metallic-roughness, emissive and custom environment images. The same happens with `gl_ext_multitexture 0`. |
| Point parameters (`gl_ext_pointparameters`) | `GL_EXT_point_parameters` | The `gl_particle_*` point-size settings are not applied. |

The renderer also checks for `GL_ARB_vertex_array_object`, `GL_ARB_draw_elements_base_vertex` and
`GL_ARB_instanced_arrays` (or the OpenGL version that includes them) and reports them, but the picture does not depend
on them.

In Community Kingpin's engine the window and its OpenGL context come from SDL3, which asks the driver for multisampling
and vertical sync itself; the `WGL_` extensions in the table apply to the renderer in the original `kingpin.exe`.

Images are uploaded at their own size (not rescaled to a power of two), which OpenGL 2.x supports; `gl_pow2 1`
rescales them as the original renderer did. Replacement images are uploaded up to the driver's maximum texture size,
but never above 4096 pixels on a side.
