// Bundles each page into one HTML file that opens with a double-click.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import * as esbuild from 'esbuild';

const portrait = (name) => `data:image/png;base64,${fs.readFileSync(`art/portraits/${name}.png`).toString('base64')}`;

for (const [entry, page, file] of [['src/main.js', 'src/index.html', 'index.html'], ['src/cast.js', 'src/cast.html', 'cast.html']]) {
  const out = await esbuild.build({ entryPoints: [entry], bundle: true, minify: true, format: 'iife', write: false, target: 'es2022', loader: { '.glb': 'binary', '.ogg': 'binary', '.mp3': 'binary' } });
  const js = out.outputFiles[0].text.replaceAll('</script', '<\\/script');
  const html = fs.readFileSync(page, 'utf8')
    .replace(/__(ravana|makara|darani|kambili|chara|peshali)__/g, (_, name) => portrait(name))
    .replace('<!--BUNDLE-->', () => `<script>${js}</script>`);
  fs.writeFileSync(file, html);
  console.log(`${file} ${(html.length / 1024).toFixed(0)} KB`);
}

// dist/ is the game as an app: the web page that can be installed, and what the Android app wraps.
fs.mkdirSync('dist', { recursive: true });
const game = fs.readFileSync('index.html', 'utf8');
const head = `<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#2a1a17">
<link rel="apple-touch-icon" href="icon-192.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<script>if (!window.Capacitor && 'serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js');</script>
</head>`;
const app = game.replace('</head>', () => head);
fs.writeFileSync('dist/index.html', app);
const sizes = [192, 512];
for (const size of sizes) fs.copyFileSync(`art/icon-${size}.png`, `dist/icon-${size}.png`);
fs.writeFileSync('dist/manifest.webmanifest', JSON.stringify({
  name: 'Ravana: The Taking Back of Lanka', short_name: 'Ravana', start_url: './', display: 'fullscreen', orientation: 'landscape',
  background_color: '#2a1a17', theme_color: '#2a1a17',
  icons: sizes.map((size) => ({ src: `icon-${size}.png`, sizes: `${size}x${size}`, type: 'image/png' })),
}, null, 2));
// Keeps a copy on the device, so that it plays without a connection. A new build takes a new name.
const version = createHash('sha256').update(app).digest('hex').slice(0, 12);
fs.writeFileSync('dist/sw.js', `const CACHE = 'ravana-${version}';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', (e) => e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit ?? fetch(e.request))));
`);
console.log(`dist/ ${version}`);
