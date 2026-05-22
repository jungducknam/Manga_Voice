import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const distDir = 'dist';
const forbidden = /\b(?:new\s+)?Function\s*\(|\beval\s*\(/;

function walk(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const offenders = walk(distDir)
  .filter((path) => path.endsWith('.js'))
  .filter((path) => forbidden.test(readFileSync(path, 'utf8')));

if (offenders.length > 0) {
  console.error('MV3 unsafe dynamic code patterns found:');
  for (const offender of offenders) {
    console.error(`- ${offender}`);
  }
  process.exit(1);
}

console.log('No MV3 unsafe dynamic code patterns found.');
