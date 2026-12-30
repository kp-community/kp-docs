---
title: "Console messages"
description: "Console messages from the engine and the renderer about your mod files, what they mean and how to fix them."
---

This page lists the console messages that your mod files, a server, a start-up or the graphics driver can cause, what they mean and how to fix them. Lines marked (server) appear in a server's console. For a game that does not start or looks wrong without a mod, see [Troubleshooting](/players/troubleshooting/). Messages marked **(developer)** print only with `developer 1`. The others always print.

## Images

| Message | Meaning and fix |
|---|---|
| `GL_FindImage: can't decode PATH: REASON` | the PNG or JPEG is damaged, unsupported, or larger than 8192 pixels on a side. The next candidate (and finally the original) is used. |
| `GL_FindImage: can't load NAME` | the original `.wal` texture that a map or model names is not in any game directory, so there is nothing to show (and no original to replace). Check the name. |
| `GL_FindImage: X ignored, Y comes from a higher-priority game directory` **(developer)** | the [rank rule](/modding/lookup/#the-game-directory-rank-rule). Move the replacement to the original's directory or a higher one. |
| `GL_FindImage: X ignored: JPEG cannot replace Y, which has alpha` **(developer)** | save a PNG with alpha instead. |
| `GL_FindImage: warning: X has alpha, the original Y has none` (or `X has no alpha, the original Y has alpha`) **(developer)** | the replacement changes how the model or surface is drawn. See [alpha rules](/modding/lookup/#alpha-rules). |
| `gl_maxtexsize 256 from config.cfg ignored once: the default is now 4096. Set it again to keep a limit.` | your old config saved the 1999 limit (128 or 256). It is replaced by 4096 once, on a machine with at least 128 MB of memory. |

My texture does not change: check the name and extension (`b.png` beside `b.tga`, lower case), the directory rank, and run `vid_restart`.

## Models

| Message | Meaning and fix |
|---|---|
| `Mod_ForName: replacement for X rejected: REASON (using the original)` | the replacement file was refused. The reason is one of the lists on [Models](/modding/models/) and [Animation](/modding/animation/#skeletal-limits). |
| `... node 'N' has M morph targets (one per frame), the original F frames: give one target per frame, or a weights animation` | the target count of a morph-target file must equal the original's frame count, unless a `weights` animation drives the frames. See [Morph frames](/modding/models/#morph-frames). |
| `... the replacement has 1 frame (no morph targets, no weights animation), the original N` | the file has no morph targets and no animation, but the original has several frames. |
| `... the replacement has N frames, the original M (give range lines in X.frames, or one frame per game frame)` | an MD3 replacement must have the original's frame count, or map its frames with `range` lines. |
| `... too many vertices (limit 32768)` | reduce the mesh. |
| `... required extension X is not supported` | export without that extension, or without compression. |
| `... the original has N sub-objects but M part(s) of the replacement have no sub-object number (...)` | give each part a number: `extras.kingpin.subobject` on the primitive or its material, or end the material name in `.sub<N>`. See [Extras keys](/modding/models/#extras-keys). |
| `... the file has N materials, the limit is 64` / `... the file has N animation clips, the limit is 64` | reduce the count. |
| `ignored: ... image 'X' (SLOT of material 'M'): PATH not found (drawn without it)` | the model's image file is not there, so that texture is left out and the material shows its factors alone. Put the file at PATH (beside the model, or by a relative `uri`), or embed PNG or JPEG data in the `.glb` (Blender: Format glTF Binary, images Automatic). |
| `... is image/webp: only PNG and JPEG are supported` | the model is refused: save the image as PNG or JPEG, or embed PNG or JPEG data in the `.glb`. |
| `... unknown key extras.kingpin.X` / `... must be a whole number` | fix the key in the extras. The known keys are on [Models](/modding/models/#extras-keys). |
| `... material 'X': its normalTexture needs shading = pbr: set extras.kingpin.shading to "pbr" on the material (or shading = pbr in the .props), or remove the map` (or `occlusionTexture needs`) | normal and occlusion maps are drawn only by [PBR materials](/modding/models/#pbr). Opt the material in, or export without the map. |
| `... morph target N has TANGENT deltas but the primitive has no TANGENT` | export the tangents too (Blender: *Data > Mesh > Tangents*), or export the shape keys without tangent deltas. |
| `pbr materials: not available (REASON): drawn with retail shading` and `Mod_ForName: X: its pbr materials are drawn with retail shading (REASON)` **(developer)** | the graphics driver lacks what the pbr shader needs (the reason names it), or `r_pbr` is 0. Pbr materials are drawn as if they had no `shading = pbr`. Nothing to fix in the model. |
| The dents of a normal map look like bumps (lit from the wrong side) | the map is DirectX / -Y. glTF and the engine read OpenGL / +Y up. Invert the map's green channel, or re-bake with Blender's default swizzle. |
| A pbr metal is almost black on an actor (directional lighting) | between its lights it only has the ambient highlight, whose level is `lighting ambient` (0.05). Raise `lighting ambient` in the model's `.props`, or lower `metallic`. |
| `FILE: deprecated: extras key "kingpin_subobject" is deprecated (removed in the next format version): write extras.kingpin.subobject` | the old flat key still works. Move it into `extras.kingpin`. |
| `... frame mapping names the clip 'X', which the file does not have` | the clip name in a `range` line is wrong. Names are matched without case. |
| `... frame mapping: 'X' ends at T s, the clip is S s long` | the `END` time is longer than the clip. |
| `... frame mapping: frame N is in two ranges` | ranges overlap. |
| `X: warning: sfx entry N dropped, no vertex to attach it to` | an emitter could not be placed. |
| `X: warning: sfx entry N attached D units from the original attachment point` | the nearest vertex is far from the original point. Add an `emitter_N` empty. |
| `Mod_ForName: hires/X rejected: its frame count differs from the original's (using the original)` | a `hires/` model must match the original's frames. |
| `Mod_ForName: animation declaration for X rejected: REASON (the model loads without it)` | fix the `.frames` line the reason names. |
| `Mod_ForName: X: skin = embedded / PATH, but no material has a base-colour image ... and no usable PATH: the original's skin is used` | the glTF has no embedded colour image and the path did not load. |
| `Mod_ForName: X: skin PATH: no such image (the embedded image is used)` | wrong path in `skin = PATH`. |
| `Mod_ForName: X: env PATH: no such image (the engine's reflection map is used)` / `reflection PATH: ...` | the named image is missing on a material with retail shading. The engine's map is used. |
| `NAME: env PATH: no such file` / `skin N PATH: ...` / `mr texture PATH: ...` | the named image is missing on a pbr material. The whole replacement is rejected (the original is drawn), or, for a glTF-only model, loading stops with an error. |
| `RMG_Upload: model too large for the GPU path (N MB), not drawn` | a model with more than 256 MB of vertex data is not drawn. |
| `MDX_GetObjectBounds: MDX file "X" is damaged` (server) | the `.mdx` is shorter than its header, or its hit boxes (`num_frames`, `ofs_bboxframes`) lie outside the file. The server uses simple collision for the model, as when the file is missing (`Unable to find MDX file`); either line is printed once per file and level. Re-export the model. |
| `MDX_GetObjectBounds: MDX file name "X" is too long` (server) | the game asked for the hit boxes of a model whose path is 64 characters or longer. The server uses simple collision for the model. Use a shorter folder or file name. |
| `WARNING: no room for skin S of MODEL` (server) | a model's skin names (`art_skins` of the actors that use it) share one 63-character list, and the map uses more different skins of that model than fit. The actor gets the model's first skin. The line is printed once per model and level, for the first skin that does not fit; later ones get the first skin too. Use fewer different skins of that model on the map. |

## Properties and effects

| Message | Meaning and fix |
|---|---|
| `FILE line N: REASON`, then `FILE rejected: N error(s), none of the file is applied` | a bad line in a `.props` file rejects the whole file. The reasons are listed on [Properties](/modding/props/#error-reporting). |
| `FILE: deprecated: the bare name is deprecated (removed in the next format version): rename it X` | the file `foo.props` is still read. Rename it as the line says, for example `foo.mdx.props`. |
| `FILE ignored: MODEL comes from a higher-priority game directory` | the `.props` is in a lower-ranked directory than the file it describes. |
| `FILE is larger than 64 KB (ignored)` | split or shorten the file. |
| `FILE line N: more than 256 lines` | too many lines. The rest of the file is not read. |
| `effect N: texture PATH not found (the original stays)` | wrong path in an effect's `texture`. |
| `FILE line N: lifetime applies to SFX sprite types only (line ignored here)` | `lifetime` only works for effect types 0 to 255. |
| `FILE line N: ramp applies to particle 50, 51 and 52 only (line ignored here)` | use `ramp` on those three particle types only. |
| `soft effects: ...: drawn hard` | the driver has no framebuffer objects, the depth framebuffer is incomplete, or the depth copy failed (a multisampled window can cause that). Soft effects are drawn without depth fading. |
| `soft effects: drawn hard while gl_ztrick is set` | `gl_ztrick` is 1. Set it to 0 to get soft effects. |
| `world lighting: CPU lightmap path (REASON)` | printed when `r_worldshader 1` is set or a map overlay is loaded: the driver lacks what the world shader needs (the reason names it), or the shader did not build. The world is lit by the CPU lightmap path, and `.props` shader values do not show for world surfaces. |
| `world lighting: the PROPS program did not build: texture .props are not drawn` | the shader for texture `.props` did not build. |

## Sound

| Message | Meaning and fix |
|---|---|
| `SND_RsInit: out of memory (N bytes)` (also `SND_RsPush`, `SND_RsFlush`, `S_ScaleSfxStereo`) | the game stops with this error: resampling a sound needed more memory than the game had left. Usually a very long sound file is the cause. Shorten it, or save it at the game's sound rate (`s_khz`). |
| `WARNING: the sound table is full (1536 sounds), NAME is not loaded` | the game holds up to 1536 different sound names until the next map, and more were played or registered (by the map, the game library, the server or a demo). No sound is played for that name and the game goes on; the next map frees the sounds it does not use. |

## Maps

| Message | Meaning and fix |
|---|---|
| `Mod_LoadLeafs: bad firstleafface number N (M faces) in maps/NAME.bsp` / `Mod_LoadLeafs: bad cluster number N in maps/NAME.bsp` | the map file is damaged: a leaf's face list runs past the end of the map's list, or a leaf names a visibility cluster the map does not have. The map is not loaded and you are disconnected. Get or compile the map again. |
| `map light grid: ignored: REASON` **(developer)** | the map's [light grid](/modding/map-lighting/#light-grids) is damaged and is not used: the map loads, and its models are lit from the floor under them, as on a map without a grid. Compile the map again. |
| `map fine lightmaps: N faces, M kept at 16 units (face F: REASON)` **(developer)** | M faces of the map have [fine lightmaps](/modding/map-lighting/#fine-lightmaps) that do not fit (too large for the video driver's textures, past the end of the map's lighting, or off the face), the first of them face F. They are drawn with their ordinary lightmaps, the other N faces with their fine ones. |
| `map fine lightmaps: ignored: REASON` **(developer)** | the map's fine lightmap lump is damaged and is not used: the map is drawn with its ordinary lightmaps. Compile the map again. |
| `map fine lightmaps: not used: the map has an overlay` / `not used: r_finelightmaps is 0` **(developer)** | the map has fine lightmaps, but it is drawn with its ordinary ones: a [map overlay](/modding/environment/) is made to meet those, or `r_finelightmaps` is 0. |
| `Mod_LoadBrushModel: not enough memory for map maps/NAME.bsp` | the map needs more memory than the renderer can reserve for it. The map is refused and you are disconnected; the game goes on. Split the map or reduce its faces and lighting. A map compiled with [fine lightmaps](/modding/map-lighting/#memory) needs more: `r_finelightmaps 0` draws it with its ordinary lightmaps, which is enough when the lightmap pages were what did not fit; if it is still refused, compile it with larger luxels. |
| `Mod_LoadBrushModel: the lightmap of face N in maps/NAME.bsp is W by H luxels, more than the video driver's textures hold (M)` | a face of the map has a lightmap larger than the largest texture this graphics card makes. The map is refused and you are disconnected; the game goes on. A mapper compiles the map with a smaller `-subdivide`, so that no face is so large. |
| `Mod_LoadBrushModel: not enough video memory for map maps/NAME.bsp` | the graphics driver ran out of video memory for the map's lightmaps: the map decides how many lightmap pages it has, and each takes video memory (four more with the world lighting shader, `r_worldshader`). The map is refused and you are disconnected; the game goes on and loads the next map as usual. Close other programs that use the graphics card, or turn `r_worldshader` off. A mapper can light fewer faces. A map compiled with [fine lightmaps](/modding/map-lighting/#memory) needs more: `r_finelightmaps 0` draws it with its ordinary lightmaps, which is enough when the lightmap pages were what did not fit; if it is still refused, compile it with larger luxels. |

## Damaged files { #damaged-files }

A damaged file is refused with a message instead of crashing the game. A map that is refused disconnects you; the game
goes on.

| Message | Meaning and fix |
|---|---|
| `MOD_LoadBmodel: ... in maps/NAME.bsp` (for example `bad plane number`, `funny lump size`, `the nodes of ... are not a tree`), `Map ...` (for example `Map node N has a bad child`, `Map has a funny visibility lump`), `Bad surface extents of face N in ...`, `... is shorter than a map's header` | the map file is damaged or cut short: a part of it lies outside the file, or a number in it points past what the map holds. Get or compile the map again. |
| `GL_SubdivideSurface: a vertex of a warped face is out of range` (also `a warped face is cut more than 39 times`), `Mod_LoadLeafs: bad contents of leaf N in maps/NAME.bsp`, `MOD_LoadBmodel: face N of maps/NAME.bsp belongs to more than one node` | the map file is damaged and is refused on purpose. Get or compile the map again. |
| `WARNING: PATH is 2 GB or more, or its length cannot be told: it is not used` | a file in the game's folders is too large to be read; the game goes on as if it were not there. A `.pak` that large is refused with `is too large and is not used`. |
| `Corrupt tga file NAME`, `LoadTGA: bad image size WxH in NAME` | the TGA picture is damaged, or larger than 8192 pixels on a side. A damaged player skin part is removed so that it is downloaded again. |
| `PCX file NAME was malformed` | the PCX picture is damaged or cut short. It is not shown. |
| `NAME is shorter than a sprite's header`, `NAME is shorter than its N frames`, `NAME has no frames` | the `.sp2` sprite is damaged. A sprite has 1 to 32 frames. A frame whose picture is missing is not drawn. |
| `WARNING: PAK has a directory outside the file` (also `is not a packfile`, `has too many files`, `has a file outside it`, `has a directory that is not a whole number of entries`, `has a directory that cannot be read`), each ending `and is not used` | the `.pak` file is damaged or is not a pak. The game starts without it. Replace or remove the file. |
| `Bad cinematic size WxH`, `Bad cinematic sound: ...`, `Bad cinematic frame...`, `Cinematic file is cut short` | the `.cin` file is damaged or cut short. The cinematic stops. |
| `WARNING: sound name too long, ignored: NAME`, `WARNING: empty sound name ignored` | a sound name of 64 characters or more, or an empty one, from the server, a demo or the game library. No sound is played for it. |

## Online

| Message | Meaning and fix |
|---|---|
| `Refusing to download FILE: the game does not download a file of that name or type` | the server named a file the client does not download (see [which files](/modding/online/#what-the-client-downloads)). |
| `Download of FILE failed: WHY` | a file fetched from a server arrived damaged or could not be written (over KPNP, the file's length or content did not match the server's list). The partial file is removed. Over KPNP WHY can also be `it could not be written` (disk full or not writable, or a file of that name was there, which is kept), `a file of that name is there now` (one appeared while it arrived; that one is kept), `its bytes on disk are not the server's`, `its name is too long`, `it is not a new model's` (a new-format model or its `.frames` or `.eject` whose model has an original in the server's list, or whose model could not be fetched) or `it could not be asked for`. See [Downloads](/players/online/#if-a-download-fails). |
| `Local maps/NAME.bsp differs from the server's: redownload keeps yours as a backup and fetches the server's` | over KPNP, the player's map of that name is not the server's, and the player leaves the server. `redownload` moves it to `maps/NAME.bsp.bak` and connects again, as over protocol 32; a map inside a PAK cannot be replaced. A mod's map or file that replaces a game file reaches players only inside the mod's PAK. See [`redownload`](/players/online/#redownload). Not printed when the server does not send the map (the game leaves with `needed file not held: maps/NAME.bsp`), nor while a [KPNP demo](/players/demos/) plays. |
| `KPNP: N of the level's files are not in its list (developer 1 names them)` (server) | the level's file list for KPNP clients leaves N files out (a name the protocol refuses, a name too long, no room, a file that cannot be read). With `developer 1`, `KPNP: PATH is not in the level's file list: REASON` names each. See [Hosting a server](/server-hosts/hosting/#kpnp-downloads). |
| `KPNP players need the map installed: its name cannot be listed` (server) | the map's name is one the protocol refuses, so the map is not in the list and a KPNP client without it leaves the server. |
| `the map maps/NAME.bsp is not installed`, `a file the level needs could not be written` | the game left a KPNP server over a file. See [The game leaves a server over a file](/players/troubleshooting/#kpnp-file-leave). |
| `PAK: N of M files ignored (not a type the game downloads)` | a downloaded `.pak` holds other types of file; only the downloadable types in it are used. |
| `could not write FILE.dl: the downloaded pak is not kept` | the game folder could not be written to. Check the folder's permissions and disk space. |
| `The server's game directory is not usable: REASON` | the server runs a mod whose folder name cannot be used (see [Mods and online play](/modding/online/#what-the-client-downloads)). You are disconnected. |
| `Not a usable game directory: REASON` | `game` was set to a name that cannot be a folder. The current game directory is kept. |
| `NAME can only be used locally: COMMAND` | the server sent a command or cvar only the player may use (such as `unbindall`, a diagnostic such as `r_bugreport` or `r_shot`, or a log setting); COMMAND is what it sent. It is not run. See [Commands a server sends](/modding/getting-started/#commands-a-server-sends). |
| `ALIAS_LOOP_COUNT` | an alias ran too many times in one pass of the command buffer, usually because it calls itself. That run and every later one are refused. For text from a server the limit is 15 runs (the 16th is refused); for your own console and config files the 1,024th is refused. See [Commands a server sends](/modding/getting-started/#commands-a-server-sends). |
| `Server bound KEY to "COMMAND"` | a server bound a key for its mod. When pressed it can only do what a server is allowed to. Your own binding comes back when you leave the server, and `config.cfg` keeps it. Bind the key yourself to replace the server's. See [Commands a server sends](/modding/getting-started/#commands-a-server-sends). |
| `WARNING: configstring N ignored` | the server named a file outside the game folders, or sent a value the client cannot use. That value is left empty. |
| `WARNING: configstring N cut to 63 characters` (server) | the game library set a configstring longer than its slot. It is cut. |
| `WARNING: name too long, no index: NAME...` (server) | the game library asked for a model, sound or picture name of 64 characters or more. It gets index 0. |
| `WARNING: FILE will not be offered for download` (server) | see [The download list](/modding/game-dll/#download-list). |
| `Rcon command too long.` (server) | the `rcon` command does not fit the server's buffer. It is not run. |
| `Line exceeded 1024 chars, discarded.` | a console or config line is too long. It is not run. |
| `setenv: value too long (N characters, at most 999)` | `setenv`'s value does not fit. The variable is left as it was. |

## Start-up

Messages about the graphics driver, the renderer, SDL3 and sound are on the players' [Troubleshooting](/players/troubleshooting/) page.

| Message | Meaning and fix |
|---|---|
| `basedir is too long: "..." has N characters, the limit is M` (also `cddir`, `game directory path`) | the engine keeps a game directory path in a 128-character buffer, and adds `/main` and `/pak0.pak`. Move the game to a shorter folder. |
| `command line argument N is too long (... the limit is 127)` | a single command line word (a `+set basedir` path, for example) must be shorter than 128 characters. |
| `basedir is too long for the game DLL: "..." has N characters ...` (when a map starts; also `cddir`) | the game DLL (stock or a mod's) builds names such as `BASEDIR/main/navdata/MAP.nav` and `BASEDIR/main/teammaps.lst` in 64-character buffers. The message gives the number of characters left for `basedir`. Start the server from the game folder without `+set basedir`, or use a shorter folder. |
| `game allows N entities, more than the protocol's 2048 (lower maxentities)` (when a map starts) | the game library allows more entities than the network protocol can send. Set `maxentities` to 2048 or less (the default); the next map uses it. |
