// Fails when a code file has more than 100 lines. Run: node scripts/check-lines.js
const { readdirSync, readFileSync, statSync } = require('node:fs');
const { join, extname } = require('node:path');

const LIMIT = 100;
const CODE = new Set(['.js', '.mjs', '.cjs', '.ts', '.tsx']);
const SKIP = new Set(['node_modules', '.git', 'coverage', 'docs']);

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* walk(path);
    else if (CODE.has(extname(path))) yield path;
  }
}

const root = process.argv[2] || process.cwd();
const long = [...walk(root)]
  .map((path) => [path, readFileSync(path, 'utf8').split('\n').length - 1])
  .filter(([, lines]) => lines > LIMIT);
long.forEach(([path, lines]) => console.error(`${path}: ${lines} lines (limit ${LIMIT})`));
if (long.length) process.exit(1);
console.log(`All code files are within ${LIMIT} lines.`);
