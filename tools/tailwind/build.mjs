// Her sayfa için frontend/tw-<sayfa>.css üretir. Bir HTML veya sayfanın yüklediği
// betikte Tailwind sınıfı değiştirdiyseniz çalıştırıp çıktıyı da commit edin:
//   cd tools/tailwind && npm ci && npm run build
// Sınıf adlarını parçalardan birleştirmeyin ('bg-' + renk): derlemeye girmez.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const front = fileURLToPath(new URL('../../frontend/', import.meta.url));
const tailwindCli = here + 'node_modules/tailwindcss/lib/cli.js';
const sans = { sans: ['Inter', 'sans-serif'] };
const pages = {
  'coach-panel': { scripts: ['coach-live-hooks.js', 'coach-panel-plus.js', 'supabase-sync.js', 'panel-gate.js'] },
  'optical-reader': {},
  'parent-report': {},
  pricing: {},
  program: { scripts: ['supabase-sync.js', 'panel-gate.js'], extend: { fontFamily: sans } },
  student: {
    scripts: ['student-live-hooks.js', 'student-tools-plus.js', 'student-hub-plus.js', 'student-wrong-notebook.js', 'student-resources-share.js', 'supabase-sync.js', 'panel-gate.js'],
    extend: {
      fontFamily: sans,
      colors: { brand: { 50: '#eef2ff', 100: '#e0e7ff', 500: '#6366f1', 600: '#4f46e5', 700: '#4338ca' } },
    },
  },
};

fs.writeFileSync(here + '.input.css', '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n');
for (const [name, page] of Object.entries(pages)) {
  const config = {
    content: [`${name}.html`, ...(page.scripts || [])].map((file) => front + file),
    theme: { extend: page.extend || {} },
  };
  fs.writeFileSync(here + '.config.cjs', `module.exports = ${JSON.stringify(config)};\n`);
  execFileSync(process.execPath,
    [tailwindCli,
      '-c', here + '.config.cjs',
      '-i', here + '.input.css',
      '-o', `${front}tw-${name}.css`,
      '--minify',
    ],
    { stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, BROWSERSLIST_IGNORE_OLD_DATA: '1' } });
  console.log(`tw-${name}.css`, fs.statSync(`${front}tw-${name}.css`).size, 'bayt');
}
fs.rmSync(here + '.input.css');
fs.rmSync(here + '.config.cjs');
