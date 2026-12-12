import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';

// Use the production config and Rollup's resolved graph, including shared
// chunks. A clean checkout needs no dist/ or separately generated manifest.
const { output } = await build({ build: { write: false }, logLevel: 'warn' });
const chunks = output.filter((file) => file.type === 'chunk');
const byFile = new Map(chunks.map((chunk) => [chunk.fileName, chunk]));
const html = output.find((file) => file.fileName === 'index.html')?.source;
assert.equal(typeof html, 'string', 'missing index.html');

const startup = new Set();
function visit(fileName) {
  if (startup.has(fileName)) return;
  const chunk = byFile.get(fileName);
  assert(chunk, `unresolved startup script: ${fileName}`);
  startup.add(fileName);
  chunk.imports.forEach(visit);
}

for (const chunk of chunks) if (chunk.isEntry) visit(chunk.fileName);
for (const [tag] of html.matchAll(/<(?:script|link)\b[^>]*>/gi)) {
  if (!/^<script/i.test(tag) && !/\bmodulepreload\b/i.test(tag)) continue;
  const path = tag.match(/\b(?:href|src)=["']([^"']+)["']/i)?.[1];
  assert(path?.startsWith('./'), `expected relative module URL: ${tag}`);
  visit(path.slice(2));
}
assert(startup.size > 0);

const size = (chunk) => gzipSync(chunk.code).length;
const startupBytes = [...startup].reduce((sum, file) => sum + size(byFile.get(file)), 0);
console.log(`Startup JS: ${startupBytes} gzip bytes (${[...startup].join(', ')})`);

const dynamic = new Set(chunks.flatMap((chunk) => chunk.dynamicImports));
const acts = ['act1', 'act2', 'act3', 'act4'];
for (const act of acts) {
  const owners = chunks.filter((chunk) => chunk.moduleIds.some((id) => id.includes(`/src/data/${act}/`)));
  assert.equal(owners.length, 1, `expected one chunk for ${act}`);
  const [owner] = owners;
  assert.equal(owner.name, `data-${act}`);
  assert(dynamic.has(owner.fileName), `missing dynamic import for ${act}`);
  assert(!startup.has(owner.fileName), `${act} preloaded at startup`);
  for (const chunk of chunks) {
    assert(!chunk.imports.includes(owner.fileName), `${chunk.fileName} statically imports ${act}`);
  }
  console.log(`${act}: ${size(owner)} gzip bytes (startup with ${act}: ${startupBytes + size(owner)})`);
}

for (const file of startup) {
  for (const id of byFile.get(file).moduleIds) {
    assert(!/\/src\/(data\/(maps|tactician)\/|save\/|components\/(map|tactician)\/|components\/SaveSyncModal\.)/.test(id),
      `unexpected startup dependency: ${id}`);
  }
}
for (const name of ['ActMapView', 'TacticianView', 'SaveSyncModal']) {
  assert(chunks.some((chunk) => chunk.name === name && dynamic.has(chunk.fileName)), `missing lazy ${name}`);
}
