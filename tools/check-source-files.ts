import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const roots = ['apps/api', 'apps/mobile', 'packages', 'tools'];
const forbidden: string[] = [];
for (const root of roots) {
  for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
    const path = resolve(entry.parentPath, entry.name);
    if (/(?:node_modules|dist|generated|\.expo)(?:\/|$)/.test(path)) continue;
    if (entry.isFile() && /\.(?:c?js|mjs|jsx)$/.test(entry.name)) forbidden.push(path);
  }
}
if (forbidden.length) throw new Error('Fontes JavaScript proibidas:\n' + forbidden.join('\n'));
console.log('Fontes do produto: somente TypeScript.');
