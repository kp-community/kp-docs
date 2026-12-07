// Pages link to each other with site-root paths such as `/modding/textures/#sizes`. Markdown links
// do not get the site's base path from Astro, so this adds it. Links that already start with the
// base, and external links, are left alone.
import { visit } from 'unist-util-visit';

export default function remarkBaseLinks({ base }) {
  const prefix = base.replace(/\/+$/, '');
  return (tree) => {
    visit(tree, 'link', (node) => {
      const url = node.url;
      if (!url.startsWith('/') || url.startsWith('//')) return;
      if (url === prefix || url.startsWith(prefix + '/')) return;
      node.url = prefix + url;
    });
  };
}
