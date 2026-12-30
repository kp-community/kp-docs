---
title: "Maps (QBSP)"
description: "The QBSP map layout: what it widens compared with the original IBSP layout, the limits that remain, and which players can load a level that uses it."
---

Community Kingpin loads two map layouts. **IBSP** is the layout of the original game (Kingpin 1.21, and Quake II before it).
**QBSP** is the same file with seven records widened, so a map is no longer held to the counts and ranges of 16-bit fields.
This page is the format's write-up for mappers and compiler authors, and says what a level in the new layout means for the
players who join it.

:::note[Who can load a QBSP map]
Kingpin 1.21 and the community patch cannot load a QBSP map. Community Kingpin loads it, but in
this release it is played on the machine that runs it (single player, or the host of a listen server) and, in builds made
with KPNP (the new network protocol being tested), by players who join over KPNP; every player who joins with the original network protocol (protocol 32)
is refused (see [Maps network clients can play](#network-limits) below, and
[Hosting a server](/server-hosts/hosting/#network-play)). A map that stays within the original counts and uses the IBSP
layout can be played over the network by everyone.
:::

## The header and the lumps { #header }

Both layouts start with the same 160-byte header: a four-byte identifier, a four-byte version, and 19 lump entries, each an
offset and a length in bytes from the start of the file. All numbers are little-endian.

| Layout | Identifier | Version |
|---|---|---|
| IBSP (original) | `IBSP` | 38 |
| QBSP | `QBSP` | 38 |

The identifier chooses the layout; the version is 38 for both. A file with another identifier or another version is refused.

The 19 lumps are the same in both layouts and in the same order:

| # | Lump | QBSP record |
|---|---|---|
| 0 | entities | text, as in IBSP |
| 1 | planes | as in IBSP |
| 2 | vertexes | as in IBSP |
| 3 | visibility | bytes, as in IBSP |
| 4 | nodes | **wider** |
| 5 | texinfo | as in IBSP |
| 6 | faces | **wider** |
| 7 | lighting | bytes, as in IBSP |
| 8 | leafs | **wider** |
| 9 | leaf faces | **wider** (32-bit numbers) |
| 10 | leaf brushes | **wider** (32-bit numbers) |
| 11 | edges | **wider** |
| 12 | surface edges | as in IBSP (32-bit already) |
| 13 | models | as in IBSP |
| 14 | brushes | as in IBSP |
| 15 | brush sides | **wider** |
| 16 | pop | bytes, as in IBSP |
| 17 | areas | as in IBSP |
| 18 | area portals | as in IBSP |

Kingpin's contents and surface flags are the original game's and are written as they are in IBSP; QBSP adds none. In both
layouts a lump must lie inside the file and hold a whole number of records; a map that breaks this is refused as
damaged.

## The seven widened records { #records }

"Short" is a 16-bit signed number, "ushort" a 16-bit unsigned one; every other number is 32 bits, and a float is a 32-bit
IEEE number. A field that is unsigned in QBSP and has a value above 2,147,483,647 makes the map damaged.

**Nodes** (IBSP record 28 bytes, QBSP 44):

| Field | IBSP | QBSP |
|---|---|---|
| plane number | int | int |
| children (two) | int; a negative value `-(leaf + 1)` is a leaf | the same |
| mins, maxs (for culling) | short, three each | float, three each |
| first face | ushort | unsigned int |
| number of faces | ushort | unsigned int |

**Leafs** (IBSP 28 bytes, QBSP 52):

| Field | IBSP | QBSP |
|---|---|---|
| contents | int | int |
| cluster | short | int; -1 is a leaf in no cluster (both layouts) |
| area | short | int |
| mins, maxs | short, three each | float, three each |
| first leaf face, number of leaf faces | ushort | unsigned int |
| first leaf brush, number of leaf brushes | ushort | unsigned int |

**Faces** (IBSP 20 bytes, QBSP 28):

| Field | IBSP | QBSP |
|---|---|---|
| plane number | ushort | unsigned int |
| side (0 is the plane's front, any other value its back) | short | int |
| first surface edge | int | int |
| number of edges | short | int |
| texinfo | short | int |
| light styles (four) | byte | byte |
| light offset | int; -1 is a face with no light samples | the same |

**Edges** (IBSP 4 bytes, QBSP 8): the two vertex numbers, ushort in IBSP and unsigned int in QBSP.

**Brush sides** (IBSP 4 bytes, QBSP 8):

| Field | IBSP | QBSP |
|---|---|---|
| plane number | ushort | unsigned int |
| texinfo | short | int; -1 is a side with no surface (both layouts) |

**Leaf faces** and **leaf brushes**: one face or brush number each, ushort (2 bytes) in IBSP and unsigned int (4 bytes) in
QBSP.

Every number that indexes something is checked against what it indexes before it is used, and so is every range (a first
index and a count): a value outside is a damaged map. A map that breaks one of these rules is refused with a message that
names the file, the lump and the reason; the game does not stop, and a client that is joining returns to the console. The
messages are on [Console messages](/modding/troubleshooting/#damaged-files).

## Limits { #limits }

Community Kingpin has no fixed limit on how many records a lump holds, in either layout (an IBSP map is still held to what
its 16-bit fields can number). The engine sizes what it needs from the map when it loads it:

- **Records per lump** (planes, nodes, leafs, faces, edges, brushes, brush sides, leaf faces, leaf brushes, texinfo,
  vertexes, surface edges): none beyond the file itself. The file's size and the memory of the machine bound them; a map the
  machine cannot hold is refused with a message instead of stopping the game: `not enough memory for map maps/NAME.bsp`, or
  `not enough video memory for map maps/NAME.bsp` when the graphics card cannot hold its lightmaps (see
  [Console messages](/modding/troubleshooting/)).
- **Visibility, lighting and entity text**: no limit for loading. The lighting lump is not limited to 2 MB. (Over the network, lighting is held to 8 MB; see [Maps network clients can play](#network-limits).)
- **A face's lightmap**: none of the engine's own. The light block and the lightmap pages are sized from the map's largest face
  lightmap when it loads, so a face is not held to the original game's 867 luxels or to a 128 by 128 page. A face's lightmap
  must fit one texture of the graphics card (4,096 luxels a side or more on any current card); a larger one is refused with
  `the lightmap of face N in maps/NAME.bsp is W by H luxels, more than the video driver's textures hold (M)`. A luxel is 16
  texels. For a mapper this means that a compiler setting that cuts faces larger than the default (`-subdivide` above 240, or
  `-nosubdivide`) loads, and larger faces mean fewer polygons. Such a map is played only on the machine that runs it (see
  [Maps network clients can play](#network-limits)).
- **Areas, clusters, and edges per face**: none of the engine's own; they are sized from the map. A cluster count is the highest cluster number any leaf uses, plus one.
- **The depth of the node tree**: none. A map whose nodes do not form a tree (a node with two parents, or a cycle) is refused
  as damaged.
- **Area portals**: none beyond the file. Saved games keep working: the portal block of a save holds the map's count, and at
  least the 1,024 entries that every earlier save holds.

What does remain is what the network protocols can carry:

- A level of **more than 256 areas** cannot be played by protocol 32 clients, because the original client holds the bits of 256 areas.
- A local game (your own client and server on the same machine) talks protocol 32 over the loopback address, and a protocol
  32 frame can carry area bits for **at most 2,040 areas**. On a map of more than 2,040 areas, your client hides the areas
  behind closed doors only for the first 2,040; the rest count as visible through doors. This can cost speed on such a map,
  never correctness: the picture is the same. A later release, with a local session over KPNP (the new network protocol,
  being tested), lifts it.
- In builds made with KPNP, a client that joins over KPNP receives the area bits in its snapshots, so the limit is the
  client's own: about 8,000 areas at a datagram of 1,200 bytes, fewer for a smaller one. If the snapshot does not fit in
  the client's limits, the connection is closed at its first update with `the snapshot needs more than the client's limits:
  record bytes N, part bytes M`.

Unchanged in this release: the counts of models, sounds, images and light styles, and 2,048 entities (a later release may
raise them); the four light styles of a face, which the format fixes; and the range of coordinates, plus and minus 4,096
units, which is the range of the original game's movement. **A map larger than that needs a
[wide level](/modding/wide-movement/)** (a draft in this release): a game library that asks the server for wide movement,
played over KPNP only. Without one, players are held to the original range.

### Maps network clients can play { #network-limits }

A map can be played over the network when the original game can load it. For Community Kingpin that means the map uses the IBSP layout, has at
most 256 areas, every lump is within the counts the original loaders take and is whole (inside the file, with no partial record),
and every face with a lightmap (not sky, not warped) has one below 128 luxels wide, at most 128 high and at most 867 luxels in
all, which is what the original game takes. The compiler's default `-subdivide 240` gives faces of 16 by 16 luxels.

| Lump | Most |
|---|---|
| planes | 65,524 |
| nodes, brush sides | 65,530 each |
| leafs, leaf brushes | 65,535 each |
| vertexes, leaf faces | 65,536 each |
| faces | 32,768 |
| models | 255 |
| edges | 128,000 |
| surface edges | 255,999 |
| texinfo | 8,192 |
| brushes | 8,191 |
| area portals | 256 |
| visibility | 1 MB |
| entity text | 256 KB |
| lighting | 8 MB |

Planes, nodes, leafs, brushes, brush sides and leaf brushes are a few short of the original limit because the game keeps a few entries of each for its own use.

The loaders themselves take any amount of lighting; only this test holds a map to 8 MB. The original game refuses a map of
more than 256 area portals ("Map has too many areas"), and its clients read a face number as a signed 16-bit value. A map
with a damaged lump (one that reaches past the end of the file, or ends in the middle of a record) can't be played over the
network either.

A QBSP map, or an IBSP map with more than 256 areas, a damaged lump, a count beyond one of these or a face lightmap beyond the original's, can't be played by protocol 32 clients. It is played on the machine that runs it and, in builds made with KPNP, over KPNP. What the server does about it is on
[Hosting a server](/server-hosts/hosting/#network-play); what a player sees is on [Playing online](/players/online/#network-play).

:::note[A map the original renderer cannot load]
The test reads the counts from the header and the size of each face's lightmap from the faces. A map within them that the original
renderer still cannot load (more than 128 lightmap pages, which Community Kingpin loads) counts as open, and an original client that joins stops with its renderer's
error. A dedicated server of the original game does the same with such a map today.
:::

## BSPX { #bspx }

Some compilers write a directory of extra lumps, named BSPX, after the 19 lumps. Community Kingpin reads the directory and
writes its entries' names to the log. The renderer reads two of the lumps: `LIGHTGRID_OCTREE`, a light grid that models are
lit from, and `DECOUPLED_LM`, a finer lightmap for each face (see [Map lighting](/modding/map-lighting/)). Every other lump
is ignored: a map with one loads, and the lump changes nothing in what is drawn or how the map plays. A directory that does
not lie inside the file is logged and ignored; it does not refuse the map. More BSPX lumps may be read in a later release,
one at a time.

## KPNP clients and the map format { #kpnp }

In builds made with KPNP, every KPNP client is Community Kingpin, which loads the QBSP layout, so this release does not
check the client's map format: there is no extension for it yet (a name for one, `KP_MAP_QBSP_V1`, is proposed in the
protocol's specification and is not built). It matters because a server sends a client the maps it lacks over KPNP
([Over KPNP](/modding/online/#kpnp-downloads)): a client that does not get the map, and does not have it, leaves with a message
that says so.
