// Reads text from a certificate entirely inside the browser.
// - Digital PDFs: text is pulled straight out with PDF.js (fast and exact).
// - Scanned PDFs and photos: pages are rendered to a canvas and read with
//   Tesseract OCR running in a Web Worker. The OCR engine and English language
//   data are served from this site (public/tesseract), never from a CDN.
import * as pdfjs from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { createWorker, type Worker } from 'tesseract.js';

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface ReadProgress {
  stage: string;
  progress: number; // 0..1
}

export interface ReadResult {
  text: string;
  method: 'pdf-text' | 'ocr';
  pages: number;
  /** Image of the first page, for the preview. */
  previewUrl: string;
  /** Degrees the page had to be turned to read it. */
  rotated: 0 | 90 | 180 | 270;
  ms: number;
}

const MAX_PAGES = 3;
let workerPromise: Promise<Worker> | null = null;

/** Stop any OCR in progress. The next read starts a fresh worker. */
export async function cancelReading(): Promise<void> {
  const p = workerPromise;
  workerPromise = null;
  if (p) await p.then((w) => w.terminate()).catch(() => {});
}

function asset(path: string): string {
  return new URL(path, document.baseURI).href;
}

function getWorker(onProgress: (p: ReadProgress) => void): Promise<Worker> {
  if (!workerPromise) {
    workerPromise = createWorker('eng', 1, {
      workerPath: asset('tesseract/worker.min.js'),
      corePath: asset('tesseract/core'),
      langPath: asset('tesseract/lang'),
      gzip: true,
      // Keep the language data in the browser's own storage after first use.
      cacheMethod: 'write',
      logger: (m: { status: string; progress: number }) => {
        if (m.status === 'recognizing text') onProgress({ stage: 'Reading text', progress: m.progress });
        else onProgress({ stage: 'Loading the reader (first time only)', progress: m.progress });
      },
    }).catch((e) => {
      workerPromise = null;
      throw e;
    });
  }
  return workerPromise;
}

let currentProgress: (p: ReadProgress) => void = () => {};

function rotateCanvas(src: HTMLCanvasElement, deg: 90 | 180 | 270): HTMLCanvasElement {
  const c = document.createElement('canvas');
  const sideways = deg !== 180;
  c.width = sideways ? src.height : src.width;
  c.height = sideways ? src.width : src.height;
  const ctx = c.getContext('2d')!;
  ctx.translate(c.width / 2, c.height / 2);
  ctx.rotate((deg * Math.PI) / 180);
  ctx.drawImage(src, -src.width / 2, -src.height / 2);
  return c;
}

/** How readable an OCR result is: Tesseract's confidence, nudged up by common certificate words. */
function readability(text: string, confidence: number): number {
  const words = text.match(/\b[a-z]{2,}\b/gi) ?? [];
  const common = words.filter((w) =>
    /^(the|and|for|this|that|has|certificate|of|in|to|is|awarded|presented|participat\w*|completed?|completing|course|college|university|held|organi[sz]ed|conducted|on)$/i.test(w),
  ).length;
  return confidence + Math.min(30, common * 3);
}

export interface OcrResult {
  text: string;
  rotated: 0 | 90 | 180 | 270;
}

/**
 * Reads a canvas. Scans and phone photos are often sideways or upside down, which
 * OCR can't read, so when the first pass looks poor the other three turns are
 * tried and the most readable result wins.
 */
async function ocrCanvas(canvas: HTMLCanvasElement): Promise<OcrResult> {
  const worker = await getWorker((p) => currentProgress(p));
  const first = await worker.recognize(canvas);
  let best = { text: first.data.text, rotated: 0 as OcrResult['rotated'], score: readability(first.data.text, first.data.confidence) };
  if (best.score >= 75) return best;

  for (const deg of [90, 270, 180] as const) {
    currentProgress({ stage: `Page looks turned, trying it rotated ${deg}°`, progress: 0.5 });
    const r = await worker.recognize(rotateCanvas(canvas, deg));
    const score = readability(r.data.text, r.data.confidence);
    if (score > best.score) best = { text: r.data.text, rotated: deg, score };
    if (best.score >= 85) break;
  }
  return best;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('This image could not be opened.'));
    img.src = URL.createObjectURL(file);
  });
}

/** Scale an image so its long side is ~2000px: big enough for OCR, small enough to be quick. */
function imageToCanvas(img: CanvasImageSource, w: number, h: number): HTMLCanvasElement {
  const scale = Math.min(2.5, 2000 / Math.max(w, h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function canvasToUrl(canvas: HTMLCanvasElement): Promise<string> {
  return new Promise((resolve) =>
    canvas.toBlob((b) => resolve(b ? URL.createObjectURL(b) : ''), 'image/jpeg', 0.85),
  );
}

async function readPdf(file: File, onProgress: (p: ReadProgress) => void) {
  onProgress({ stage: 'Opening PDF', progress: 0.05 });
  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data }).promise;
  const pages = Math.min(pdf.numPages, MAX_PAGES);

  let text = '';
  const canvases: HTMLCanvasElement[] = [];
  for (let i = 1; i <= pages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    text += content.items.map((it) => ('str' in it ? it.str + (it.hasEOL ? '\n' : ' ') : '')).join('') + '\n';

    const base = page.getViewport({ scale: 1 });
    const scale = Math.min(3, 2000 / Math.max(base.width, base.height));
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    await page.render({ canvas, canvasContext: canvas.getContext('2d')!, viewport }).promise;
    canvases.push(canvas);
  }
  const previewUrl = await canvasToUrl(canvases[0]);

  // A complete text layer has plenty of letters. Some PDFs only have the filled-in
  // fields (name, date) as text and the rest as a picture, so OCR those too.
  const letters = (text.match(/[a-z]/gi) ?? []).length;
  if (letters >= 250) return { text, method: 'pdf-text' as const, pages, previewUrl, rotated: 0 as const };

  let ocrText = '';
  let rotated: OcrResult['rotated'] = 0;
  for (const c of canvases) {
    const r = await ocrCanvas(c);
    ocrText += r.text + '\n';
    rotated ||= r.rotated;
  }
  return { text: (letters ? text + '\n' : '') + ocrText, method: 'ocr' as const, pages, previewUrl, rotated };
}

export async function readCertificate(
  file: File,
  onProgress: (p: ReadProgress) => void,
): Promise<ReadResult> {
  const t0 = performance.now();
  currentProgress = onProgress;
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);

  if (isPdf) {
    const r = await readPdf(file, onProgress);
    return { ...r, ms: performance.now() - t0 };
  }
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a PDF or an image (JPG, PNG, WebP).');
  }
  onProgress({ stage: 'Opening image', progress: 0.05 });
  const img = await loadImage(file);
  const canvas = imageToCanvas(img, img.naturalWidth, img.naturalHeight);
  URL.revokeObjectURL(img.src);
  const previewUrl = await canvasToUrl(canvas);
  const r = await ocrCanvas(canvas);
  return { text: r.text, method: 'ocr', pages: 1, previewUrl, rotated: r.rotated, ms: performance.now() - t0 };
}
