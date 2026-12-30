import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightLinksValidator from 'starlight-links-validator';
import { unified } from '@astrojs/markdown-remark';
import remarkHeadingIds from './plugins/heading-ids.mjs';
import remarkBaseLinks from './plugins/base-links.mjs';

const base = '/kp-docs';

export default defineConfig({
  site: 'https://kp-community.github.io',
  base,
  markdown: {
    processor: unified({
      remarkPlugins: [remarkHeadingIds, [remarkBaseLinks, { base }]],
      smartypants: false,
    }),
  },
  integrations: [
    starlight({
      title: 'Kingpin community docs',
      description:
        'Guides for Community Kingpin and kp-tools: install, settings, modding and the renderer interface for Kingpin: Life of Crime.',
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/kp-community' }],
      customCss: ['./src/styles/custom.css'],
      plugins: [
        // Fails the build on a broken internal link or anchor.
        starlightLinksValidator({ errorOnRelativeLinks: false }),
      ],
      sidebar: [
        {
          label: 'Players',
          items: [
            { label: 'Install', slug: 'players/install' },
            { label: 'Requirements', slug: 'players/requirements' },
            { label: 'Linux', slug: 'players/linux' },
            { label: 'Settings', slug: 'players/settings' },
            { label: 'Playing online', slug: 'players/online' },
            { label: 'Saved games', slug: 'players/saved-games' },
            { label: 'Watching demos', slug: 'players/demos' },
            { label: 'Screenshots', slug: 'players/screenshots' },
            { label: 'The original look', slug: 'players/original-look' },
            { label: 'Problem reports', slug: 'players/problem-reports' },
            { label: 'Troubleshooting', slug: 'players/troubleshooting' },
          ],
        },
        {
          label: 'Modding',
          items: [
            { label: 'Getting started', slug: 'modding/getting-started' },
            { label: 'How files are found', slug: 'modding/lookup' },
            { label: 'Properties (.props)', slug: 'modding/props' },
            { label: 'Models (glTF and MD3)', slug: 'modding/models' },
            { label: 'Animation (.frames)', slug: 'modding/animation' },
            { label: 'Textures', slug: 'modding/textures' },
            { label: 'Maps (QBSP)', slug: 'modding/maps' },
            { label: 'Effects', slug: 'modding/effects' },
            { label: 'Audio', slug: 'modding/audio' },
            { label: 'Casings (.eject)', slug: 'modding/casings' },
            { label: 'Map lighting', slug: 'modding/map-lighting' },
            { label: 'Map overlays (draft)', slug: 'modding/environment' },
            { label: 'Mods and online play', slug: 'modding/online' },
            { label: 'Writing a game DLL', slug: 'modding/game-dll' },
            { label: 'Wide levels (draft)', slug: 'modding/wide-movement' },
            { label: 'Movement modules', slug: 'modding/movement-modules' },
            { label: 'Movement values (draft)', slug: 'modding/move-values' },
            { label: 'Development cvars', slug: 'modding/cvars' },
            { label: 'The validator', slug: 'modding/validate' },
            { label: 'Map compilers', slug: 'modding/map-compilers' },
            { label: 'Tools', slug: 'modding/tools' },
            { label: 'Console messages', slug: 'modding/troubleshooting' },
          ],
        },
        {
          label: 'Server hosts',
          items: [{ label: 'Hosting a server', slug: 'server-hosts/hosting' }],
        },
        { label: 'Changelog', slug: 'changelog' },
      ],
    }),
  ],
});
