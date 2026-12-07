// Fails when a page still holds `!!!` admonitions, `.md` links or `{: ...}` attributes, which Starlight shows as plain text.
// Link and anchor checking is done by starlight-links-validator during `astro build`.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../src/content/' + 'docs', import.meta.url);
const rules = [
  [/^\s*(!!!|\?\?\?)\s/m, 'admonition (use :::note[Title] ... :::)'],
  [/\]\([^)\s]*\.md(#[^)\s]*)?\)/, 'link to a .md file (use the page route)'],
  [/\{:\s*[.#]/, 'attr_list syntax'],
];

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (p.endsWith('.md') || p.endsWith('.mdx')) yield p;
  }
}

let bad = 0;
for (const file of walk(root.pathname.replace(/^\/([A-Za-z]:)/, '$1'))) {
  const lines = readFileSync(file, 'utf8').split('\n');
  let fence = false;
  lines.forEach((line, i) => {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence;
    if (fence) return;
    for (const [re, why] of rules) {
      if (re.test(line)) {
        console.error(`${file}:${i + 1}: ${why}`);
        bad++;
      }
    }
  });
}
if (bad) {
  console.error(`${bad} problem(s)`);
  process.exit(1);
}
console.log('content check: ok');
