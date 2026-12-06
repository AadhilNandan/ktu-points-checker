// Copies the OCR engine, worker and English language data into public/ so the
// app never fetches anything from a CDN. Runs automatically after `npm install`.
import { cpSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const out = join(root, 'public', 'tesseract');
mkdirSync(join(out, 'core'), { recursive: true });
mkdirSync(join(out, 'lang'), { recursive: true });

cpSync(join(root, 'node_modules/tesseract.js/dist/worker.min.js'), join(out, 'worker.min.js'));

const coreDir = join(root, 'node_modules/tesseract.js-core');
for (const f of readdirSync(coreDir)) {
  if (f.endsWith('lstm.wasm.js')) cpSync(join(coreDir, f), join(out, 'core', f));
}

const lang = join(root, 'node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz');
if (!existsSync(lang)) throw new Error('English OCR data missing: run npm install');
cpSync(lang, join(out, 'lang', 'eng.traineddata.gz'));
console.log('OCR assets copied to public/tesseract');
