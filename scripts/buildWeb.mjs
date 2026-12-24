// Builds the web version (a PWA without ads) into dist/web, ready to be served from /rosablock/.
//
//   npm run build:web                      build only
//   npm run build:web -- ../site/public    build, then replace <folder>/rosablock with the result
//
// The result holds the game, the privacy and support pages from docs/, and a service worker that
// lists every file the game needs, so it also works offline.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const OUT = join(ROOT, 'dist', 'web');
const NAME = 'rosablock';

rmSync(OUT, { recursive: true, force: true });
execFileSync('npx', ['expo', 'export', '--platform', 'web', '--output-dir', OUT], {
  cwd: ROOT,
  stdio: 'inherit',
  env: { ...process.env, WEB_BASE_URL: `/${NAME}` },
});
rmSync(join(OUT, 'metadata.json'), { force: true });
for (const page of ['privacy.html', 'support.html']) cpSync(join(ROOT, 'docs', page), join(OUT, page));

const listFiles = (folder) =>
  readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    return statSync(path).isDirectory() ? listFiles(path) : [path];
  });
const paths = listFiles(OUT).sort();

const code = paths.filter((path) => path.endsWith('.js')).map((path) => readFileSync(path, 'utf8')).join();
if (/ca-app-pub|googleMobileAds/i.test(code)) throw new Error('The web version must not contain ads.');

// Screenshots are only for the install dialog and link previews.
const files = paths
  .map((path) => relative(OUT, path).split(sep).join('/'))
  .filter((path) => !path.startsWith('screenshots/'))
  .map((path) => (path === 'index.html' ? './' : path));
const worker = readFileSync(join(ROOT, 'web', 'sw.js'), 'utf8');
const hash = createHash('sha256').update(worker);
for (const path of paths) hash.update(relative(OUT, path)).update(readFileSync(path));
const version = hash.digest('hex').slice(0, 12);
writeFileSync(
  join(OUT, 'sw.js'),
  worker.replace('__VERSION__', version).replace('__FILES__', JSON.stringify(files, null, 2)),
);
console.log(`Web version ${version}: ${files.length} files for offline play, in ${OUT}`);

const target = process.argv[2];
if (target) {
  if (!existsSync(target)) throw new Error(`No such folder: ${target}`);
  const place = resolve(target, NAME);
  rmSync(place, { recursive: true, force: true });
  cpSync(OUT, place, { recursive: true });
  console.log(`Copied to ${place}`);
}
