import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const pagePath = resolve(scriptDirectory, '../app/dashboard/calls/page.tsx');
const source = await readFile(pagePath, 'utf8');

assert.match(source, /const selected = visibleCalls\[0\] \|\| null;/);
assert.doesNotMatch(source, /visibleCalls\[0\] \|\| calls\[0\]/);
assert.match(source, /selected\?\.id === call\.id/);
assert.match(source, /selected \? <[\s\S]*No call selected/);
assert.match(source, /Adjust the active filters or search term/);

console.log('calls inbox empty-selection guard: passed');
