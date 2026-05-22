import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const distDir = 'dist';

function walk(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

for (const file of walk(distDir).filter((path) => path.endsWith('.js'))) {
  const original = readFileSync(file, 'utf8');
  const sanitized = original
    .replace(/Function\("r",\s*"regeneratorRuntime = r"\)\(([^)]+)\)/g, 'globalThis.regeneratorRuntime = $1')
    .replace(/new Function\("return this"\)\(\)/g, 'globalThis')
    .replace(/Function\("return this"\)\(\)/g, 'globalThis');

  if (sanitized !== original) {
    writeFileSync(file, sanitized);
  }
}
