// Zloží src.html + geometria.js + ukazka.js + vendor/ do jedného offline súboru index.html (funguje aj dvojklikom z disku).
// Spustenie: node build.mjs
import fs from 'fs';

const dir = new URL('.', import.meta.url);
const read = f => fs.readFileSync(new URL(f, dir));
let n = 0;
const html = read('src.html').toString().replace(/"\.\/([\w.\/-]+\.js)"/g, (_, file) => {
  const buf = read(file);
  const b64 = 'data:text/javascript;base64,' + buf.toString('base64');
  const pct = 'data:text/javascript,' + encodeURIComponent(buf.toString()); // kratšie pre base64 wasm
  n++;
  return JSON.stringify(b64.length < pct.length ? b64 : pct);
});
const out = html.replace('<!doctype html>', '$&\n<!-- GENEROVANÉ z src.html príkazom `node build.mjs` – needituj ručne -->');
fs.writeFileSync(new URL('index.html', dir), out);
console.log(`index.html: ${n} knižníc, ${(out.length / 1e6).toFixed(2)} MB`);
