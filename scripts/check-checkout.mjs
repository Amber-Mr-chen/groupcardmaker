import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const html = readFileSync('dist/pricing/index.html','utf8');
const controls = html.match(/<a\b[^>]*data-shipsite-checkout[^>]*>/g) || [];
for (const id of ['single','team','team-annual']) {
  const control = controls.find(tag => tag.includes(`data-product="${id}"`));
  assert.ok(control && !/\shref=/.test(control) && control.includes('aria-disabled="true"'),
    `${id} must wait for confirmed checkout readiness`);
}
