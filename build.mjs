// Bundles each page into one HTML file that opens with a double-click.
import fs from 'node:fs';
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
