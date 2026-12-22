import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Copy regression snapshots: 162px and 192px in 216px of space at 320px.
// Re-measure on mobile before updating either snapshot.
const html = readFileSync('dist/sign/index.html', 'utf8');
const inputs = html.match(/<input\b[^>]*>/g) ?? [];
for (const [field, hint] of Object.entries({
  signinglink: 'Paste your signing link',
  name: 'Name to show on the card',
})) {
  const input = inputs.find(tag => tag.includes(`data-tool-input="${field}"`));
  assert.equal(input?.match(/placeholder="([^"]*)"/)?.[1], hint,
    `Check /sign/ ${field} placeholder fit at 320px before changing the snapshot`);
}
