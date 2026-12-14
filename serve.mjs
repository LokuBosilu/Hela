// Optional: serves the built game on this computer only.
import http from 'node:http';
import fs from 'node:fs';
http.createServer((req, res) => {
  const path = req.url.split('?')[0];
  // /app/ is the installable version in dist/.
  const inApp = /^\/app\/(index\.html|sw\.js|manifest\.webmanifest|icon-(192|512)\.png)?$/.exec(path);
  const page = inApp ? `./dist/${inApp[1] ?? 'index.html'}` : { '/': './index.html', '/cast': './cast.html' }[path];
  if (!page) { res.writeHead(404); return res.end(); }
  const type = { js: 'text/javascript', webmanifest: 'application/manifest+json', png: 'image/png' }[page.split('.').pop()] ?? 'text/html; charset=utf-8';
  res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  fs.createReadStream(new URL(page, import.meta.url)).pipe(res);
}).listen(4174, '127.0.0.1', () => console.log('http://127.0.0.1:4174'));
