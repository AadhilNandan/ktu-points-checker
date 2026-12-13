# KTU Points Checker

[Open the app](https://ktu-points-checker.vercel.app/) · [Sample certificates](samples) · [Matching tests](src/lib/analyze.test.ts)

Try the sample internship PDF first. Compare the proposed category and evidence requirements with the handbook before recording points.

A website that tells KTU students how many activity points a certificate is worth,
under the **KTU Activity Points Handbook, 2024 Scheme** (B.Tech, B.Des, BBA, BCA).

Drop in a certificate (PDF or photo). The site reads it, matches it to the handbook,
and shows the category, the points, the reasons, the proof KTU accepts and the limits.
A tracker adds up points per group with every cap applied.

**Everything runs on the user's device.** No server, no accounts, no uploads.

## How privacy is guaranteed
- PDFs are read with PDF.js; scanned PDFs and photos with Tesseract OCR (WebAssembly), both in the browser.
- The OCR engine and English language data are bundled from npm into `public/tesseract/`
  (see `scripts/copy-ocr-assets.mjs`), so nothing is fetched from a CDN.
- The production build injects a Content-Security-Policy with `connect-src 'self'`
  (see `vite.config.ts`), so the browser blocks any request to another server.
- The tracker is stored in `localStorage`; users can back it up to a JSON file.

## Develop
```
npm install      # also copies the OCR files into public/tesseract
npm run dev      # http://localhost:5173
npm test         # matching-engine tests
npm run build    # static site in dist/
npm run preview  # serve dist/ with the privacy CSP on
```

## Where things are
| File | What it does |
| --- | --- |
| `src/data/rules.ts` | Every handbook rule: points, levels, options, caps, proof, page numbers, keywords. Update this when KTU revises the handbook. |
| `src/lib/reader.ts` | On-device PDF text extraction and OCR. |
| `src/lib/analyze.ts` | Matches certificate text to a rule; detects level, prize, team, premier institute, test scores, hours and duration; explains why. |
| `src/lib/tracker.ts` | Totals with segment caps and the 40-per-group limit; targets for regular, lateral entry and PwD students. |
| `src/components/` | The screens: Check, My points, Handbook, Privacy. |
| `samples/` | Test certificates (made up). |

## Buy me a coffee

Put your links in `src/config.ts`: `buyMeACoffeeUrl` (e.g. `https://buymeacoffee.com/yourname`) and/or `upiId`. The section above the footer stays hidden while both are empty. They are plain links, so no third-party script loads.

## Deploy

`dist/` is a plain static site. `vercel.json` sets it up for Vercel:

- **From GitHub:** push this folder to a repository, then in Vercel choose *Add New → Project* and import it. The settings come from `vercel.json`.
- **From your computer:** `npx vercel` for a preview link, then `npx vercel --prod`.

The OCR files in `public/tesseract` are not committed; `npm ci` recreates them (postinstall). After the first deploy, open the preview link and check a photo certificate to confirm OCR loads.

## Limits
Suggestions only: the site can't verify a certificate is genuine or that a skilling course
is on KTU's approved list. The student's Senior Faculty Advisor (SFA) has the final say.
