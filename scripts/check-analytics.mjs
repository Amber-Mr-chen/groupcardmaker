// Check what visitors receive, including scripts injected during export.
import { readdirSync, readFileSync } from 'node:fs';
const analytics = /googletagmanager\.com|google-analytics\.com|clarity\.ms|static\.cloudflareinsights\.com|plausible\.(?:io|shipsolo\.io)|\bgtag\s*\(|\bdataLayer\.push|\b_clck\b/i;
for (const file of readdirSync('dist', {recursive:true})) {
  if (!/\.(html|js|txt)$/.test(file)) continue;
  const hit = readFileSync(`dist/${file}`, 'utf8').match(analytics);
  if (hit) throw new Error(`Third-party analytics in ${file}: ${hit[0]}`);
}
