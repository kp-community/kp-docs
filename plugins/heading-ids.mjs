// Gives every heading the id that the guide's pages have always used, so that existing
// `page#anchor` links keep working.
//
//  * `## Title { #my-id }` takes the id `my-id` and the `{ #my-id }` is removed from the text.
//  * A heading without an explicit id takes an id made from its text: ASCII only, punctuation
//    dropped, spaces and hyphens joined into one hyphen, lower case. A repeated id gets `_1`,
//    `_2`, ... added.
import { visit } from 'unist-util-visit';
import { toString } from 'mdast-util-to-string';

const EXPLICIT = /\s*\{\s*#([A-Za-z0-9_:.-]+)\s*\}\s*$/;

function slugify(text) {
  const ascii = text.normalize('NFKD').replace(/[^\x00-\x7f]/g, '');
  return ascii
    .replace(/[^\w\s-]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[-\s]+/g, '-');
}

export default function remarkHeadingIds() {
  return (tree) => {
    const used = new Set();
    visit(tree, 'heading', (node) => {
      let id;
      const last = node.children[node.children.length - 1];
      if (last && last.type === 'text') {
        const m = EXPLICIT.exec(last.value);
        if (m) {
          id = m[1];
          last.value = last.value.slice(0, m.index);
          if (last.value === '') node.children.pop();
        }
      }
      if (!id) id = slugify(toString(node)) || 'section';
      const base = id;
      for (let n = 1; used.has(id); n++) id = `${base}_${n}`;
      used.add(id);
      node.data = { ...(node.data || {}), hProperties: { ...(node.data?.hProperties || {}), id } };
    });
  };
}
