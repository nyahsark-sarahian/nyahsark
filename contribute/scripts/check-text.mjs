import {readdirSync, readFileSync, statSync} from 'node:fs';
import {join} from 'node:path';

const roots = process.argv.slice(2);
const bad = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'evidence') continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (/\.(js|mjs|sql|md|json|jsonc|css|html|txt)$/.test(name)) check(path);
  }
}

function check(path) {
  const text = readFileSync(path, 'utf8');
  if (text.includes('\0')) bad.push(`${path}: nul`);
  text.split(/\n/).forEach((line, index) => {
    if (/[ \t]+$/.test(line)) bad.push(`${path}:${index + 1}: trailing-whitespace`);
    if (/^(<{7}|={7}|>{7})( |$)/.test(line)) bad.push(`${path}:${index + 1}: conflict-marker`);
  });
}

for (const root of roots) walk(root);
if (bad.length) {
  console.log(bad.slice(0, 80).join('\n'));
  process.exit(1);
}
console.log(`TEXT_OK ${roots.join(',')}`);
