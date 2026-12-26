# kp-docs

The documentation site for the kp-community projects around *Kingpin: Life of Crime* (1999, Quake II engine):

- [Community Kingpin](https://github.com/kp-community/Kingpin): the game engine and its OpenGL renderer, `ref_gl.dll` (GPL)
- [kp-tools](https://github.com/kp-community/kp-tools): modding tools (MIT)
- [kp-compilers](https://github.com/kp-community/kp-compilers): the map compilers `kpc-bsp`, `kpc-vis` and `kpc-light` (GPL)

The site has a part for each kind of reader: **Players** (install, settings, playing online, saved games, demos,
screenshots, the original look, problem reports, troubleshooting), **Modding** (the file formats, mods and online play,
writing a game DLL, development cvars, the validator, the map compilers and the tools), **Server hosts** (hosting a server), and the
**Changelog**. It describes Community Kingpin 1.22: one setup, `kingpin.exe`
and `ref_gl.dll` together.

It is built with [Astro](https://astro.build) and [Starlight](https://starlight.astro.build). The pages are Markdown files
in `src/content/docs`. Search is Pagefind, built into Starlight.

## Build and preview

You need Node.js 22.23.4 or newer.

```
npm ci            # install the exact versions in package-lock.json
npm run dev       # a live preview (the command prints the address)
npm run build     # build the site into dist/ (fails on a broken internal link or anchor)
npm run preview   # serve the built site (the command prints the address)
npm run check     # check the pages for leftover `!!!` or `.md` link syntax, then build with link validation
```

`npm run build` works offline after `npm ci`.

## Writing pages

- Asides use Starlight's syntax: `:::note[Title]` ... `:::` (also `tip`, `caution`, `danger`).
- A heading can carry an explicit id: `## Sizes { #sizes }`. A heading without one gets the id made from its text
  (see `plugins/heading-ids.mjs`), so older `page#anchor` links keep working.
- Link to another page with its route from the site root, for example `/modding/textures/#sizes`. The build adds the base path,
  and checks every internal link and anchor (`starlight-links-validator`).
- Each page has one audience: players, modders or server hosts. Put a piece of text on the page of the
  reader who needs it, and link to it from the others.
- The changelog has a line only for what players, modders or server hosts notice: one plain sentence that says what
  changed for the reader, in the right section and next to the related lines. Security fixes appear as advisory links
  only.

## Publishing

`.github/workflows/pages.yml` builds the site with `npm ci` and `npm run build` and deploys it with the GitHub Pages actions.

## Licences

- The documentation text is licensed under the [Creative Commons Attribution 4.0 International licence](LICENSE) (CC BY 4.0).
- Code examples in the pages, and the site's own source (configuration, plugins and scripts), are MIT: see
  [LICENSE-CODE](LICENSE-CODE).

*Kingpin: Life of Crime* is not included in or distributed with this site. The projects described here are not affiliated with
the makers or publishers of the game.
