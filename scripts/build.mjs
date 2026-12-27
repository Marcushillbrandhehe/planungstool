import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { fileURLToPath } from 'node:url';

const src = new URL('../src/', import.meta.url);
const output = new URL('../index.html', import.meta.url);
const read = url => readFileSync(url, 'utf8').replace(/\r\n/g, '\n');
const check = process.argv.includes('--check');
const files = new Set(readdirSync(src, { recursive: true })
  .map(name => name.replaceAll('\\', '/'))
  .filter(name => /\.(html|js|css)$/.test(name) && name !== 'index.html'));

// Die Vorlage legt die CSS-Reihenfolge und den gemeinsamen Skriptbereich fest.
// Jede Quelldatei ersetzt genau eine Zeile, einschließlich des Zeilenumbruchs.
const include = /^(?:<!-- include (views\/[\w/-]+\.html) -->|\/\* include ((?:js|css)\/[\w/-]+\.(?:js|css)) \*\/)\n/gm;
const html = read(new URL('index.html', src)).replace(include, (_, view, code) => {
  const name = view || code;
  if (!files.delete(name)) throw new Error('Fehlende oder doppelte Einbindung von ' + name);
  const content = read(new URL(name, src));
  if (name.endsWith('.js')) new Script(content, { filename: name });
  return content.endsWith('\n') ? content : content + '\n';
});
if (files.size) throw new Error('In src/index.html fehlen ' + [...files].join(', '));

const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)];
if (scripts.length !== 1) throw new Error('Genau ein gemeinsames PlayDo-Skript erwartet.');
new Script(scripts[0][1], { filename: 'index.html' });

if (check) {
  if (!readFileSync(output).equals(Buffer.from(html))) {
    console.error('index.html ist nicht aktuell. Bitte npm run build ausführen.');
    process.exitCode = 1;
  } else {
    console.log('Syntax und Einbindungen geprüft. index.html stimmt bytegenau mit dem Build überein.');
  }
} else {
  writeFileSync(output, html);
  console.log('Erstellt: ' + fileURLToPath(output));
}
