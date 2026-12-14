// Optional: serves the built game on this computer only.
import http from 'node:http';
import fs from 'node:fs';
http.createServer((req, res) => {
  const page = { '/': './index.html', '/cast': './cast.html' }[req.url.split('?')[0]];
  if (!page) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  fs.createReadStream(new URL(page, import.meta.url)).pipe(res);
}).listen(4174, '127.0.0.1', () => console.log('http://127.0.0.1:4174'));
