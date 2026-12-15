// Fastest Nested JSON Flattener to Dotted CSV
// Reads the single /input/<id>.in (MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR
// honoured), flattens nested objects with "."-joined keys, and writes
// /output/<id>.out as CSV: columns sorted by JS default string order,
// LF after every line, quoting only fields holding , " LF or CR.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const files = readdirSync(inDir);
let name = files[0];
for (let i = 0; i < files.length; i++) {
  if (files[i].endsWith('.in')) { name = files[i]; break; }
}
const rows = JSON.parse(readFileSync(inDir + '/' + name, 'utf8'));

const NEEDS_QUOTE = /[",\n\r]/;
function esc(s) {
  if (!NEEDS_QUOTE.test(s)) return s;
  return '"' + (s.indexOf('"') === -1 ? s : s.replaceAll('"', '""')) + '"';
}

const colSet = new Set();
const flatRows = new Array(rows.length);

function walk(obj, prefix, entries) {
  const keys = Object.keys(obj);
  // Hoist the prefix branch out of the per-key loop: one check per object
  // instead of one per key, and the dotted base is built only once.
  const base = prefix === '' ? '' : prefix + '.';
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const v = obj[k];
    const col = base + k;
    if (v !== null && typeof v === 'object') {
      if (Array.isArray(v)) {
        colSet.add(col);
        entries.push(col, esc(JSON.stringify(v)));
      } else {
        walk(v, col, entries);
      }
    } else {
      colSet.add(col);
      // null -> empty cell (column still named); number/boolean via String()
      // matches JSON.stringify for every JSON number (incl. -0, 1e+21, 1e-7).
      entries.push(col, v === null ? '' : typeof v === 'string' ? esc(v) : String(v));
    }
  }
}

for (let r = 0; r < rows.length; r++) {
  const entries = [];
  walk(rows[r], '', entries);
  flatRows[r] = entries;
}

const cols = Array.from(colSet);
cols.sort();
const n = cols.length;
const index = new Map();
for (let i = 0; i < n; i++) index.set(cols[i], i);

const parts = new Array(rows.length + 1);
const header = new Array(n);
for (let i = 0; i < n; i++) header[i] = esc(cols[i]);
parts[0] = header.join(',');

for (let r = 0; r < rows.length; r++) {
  const cells = new Array(n).fill('');
  const entries = flatRows[r];
  for (let i = 0; i < entries.length; i += 2) {
    cells[index.get(entries[i])] = entries[i + 1];
  }
  parts[r + 1] = cells.join(',');
}

const outName = name.endsWith('.in') ? name.slice(0, -3) + '.out' : name + '.out';
writeFileSync(outDir + '/' + outName, parts.join('\n') + '\n');
