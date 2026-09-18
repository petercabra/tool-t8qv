// Lokálny pomocník: servíruje nástroj cez http a vie otvoriť hotové STL priamo v PrusaSliceri.
// Spustenie: node server.mjs   (alebo dvojklik na spustit.bat)
// Bez neho nástroj funguje tiež, len tlačidlo „Otvoriť v PrusaSliceri“ je vypnuté.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(dir, 'out'); // sem sa ukladajú STL pre PrusaSlicer
const port = 7777;

const SLICER = [
  process.env.PRUSASLICER,
  'C:/Program Files/Prusa3D/PrusaSlicer/prusa-slicer.exe',
  'C:/Program Files (x86)/Prusa3D/PrusaSlicer/prusa-slicer.exe',
  '/Applications/PrusaSlicer.app/Contents/MacOS/PrusaSlicer',
  '/usr/bin/prusa-slicer',
].find(p => p && fs.existsSync(p));

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.dxf': 'application/dxf', '.svg': 'image/svg+xml', '.pdf': 'application/pdf', '.md': 'text/markdown; charset=utf-8' };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');

  if (url.pathname === '/__alive') return res.end(SLICER ? 'ok' : 'no-slicer');

  if (url.pathname === '/open' && req.method === 'POST') {
    if (!SLICER) { res.statusCode = 500; return res.end('PrusaSlicer sa nenašiel, nastav premennú PRUSASLICER'); }
    const name = path.basename(decodeURIComponent(req.headers['x-name'] || 'model.stl')).replace(/[^\w.\- ]/g, '_');
    const file = path.join(out, name.endsWith('.stl') ? name : name + '.stl');
    const chunks = [];
    for await (const c of req) chunks.push(c);
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(file, Buffer.concat(chunks));
    spawn(SLICER, [file], { detached: true, stdio: 'ignore' }).unref();
    console.log('otvorené v PrusaSliceri:', file);
    return res.end(file);
  }

  // statické súbory projektu
  const file = path.join(dir, decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
  if (!file.startsWith(dir)) { res.statusCode = 403; return res.end('nie'); }
  fs.readFile(file, (e, data) => {
    if (e) { res.statusCode = 404; return res.end('nenájdené'); }
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    res.end(data);
  });
}).listen(port, '127.0.0.1', () => {
  const url = `http://127.0.0.1:${port}/index.html`;
  console.log(`Nástroj beží na ${url}`);
  console.log(SLICER ? `PrusaSlicer: ${SLICER}` : 'PrusaSlicer sa nenašiel – tlačidlo bude vypnuté');
  const open = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  spawn(open[0], open[1], { detached: true, stdio: 'ignore' }).unref();
});
