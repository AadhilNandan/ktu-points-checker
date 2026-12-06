import { AUTHOR, SUPPORT } from '../config';

const POINTS = [
  {
    title: 'Your certificate is read on your device',
    body: 'PDFs are opened with PDF.js and photos are read with Tesseract OCR. Both run inside your browser, so the file is never sent anywhere.',
  },
  {
    title: 'The site is blocked from sending data',
    body: 'The published site carries a Content-Security-Policy that only lets it talk to itself. Your browser refuses any request to another server.',
  },
  {
    title: 'Your list stays in this browser',
    body: 'My points is saved in your browser\'s local storage. There are no accounts and no database. Back up saves a copy as a file you keep.',
  },
  {
    title: 'No trackers, analytics or ads',
    body: 'No cookies, no analytics, and no fonts or scripts from other sites. Once the page has loaded, checking a certificate needs no internet.',
  },
  {
    title: 'The coffee link is just a link',
    body: 'Buy me a coffee and UPI open another site or your payment app only when you tap them. Nothing from those services loads on this page.',
  },
];

export function PrivacyView() {
  return (
    <div className="max-w-3xl">
      <h1 className="display text-4xl sm:text-5xl">Nothing leaves your device</h1>
      <p className="mt-3 max-w-[60ch] text-lg text-ink-soft">
        Certificates carry your name, your college and sometimes your register number. This site is built so they stay with you.
      </p>

      <dl className="mt-10 divide-y divide-paper-rule border-y border-paper-rule">
        {POINTS.filter((p) => SUPPORT.buyMeACoffeeUrl || SUPPORT.upiId || !p.title.startsWith('The coffee')).map(({ title, body }) => (
          <div key={title} className="grid gap-1 py-5 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-8">
            <dt className="display text-xl">{title}</dt>
            <dd className="text-ink-soft">{body}</dd>
          </div>
        ))}
      </dl>

      <h2 className="display mt-12 text-2xl">Check it yourself</h2>
      <p className="mt-2 max-w-[60ch] text-ink-soft">
        Open your browser's developer tools, go to the Network tab and check a certificate. No request leaves the site.
        The full code is public on{' '}
        <a href={AUTHOR.repoUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-stamp underline underline-offset-2">GitHub</a>, so anyone can read exactly what it does.
      </p>

      <h2 className="display mt-10 text-2xl">What this site can't do</h2>
      <p className="mt-2 max-w-[60ch] text-ink-soft">
        It suggests points from the handbook. It can't tell whether a certificate is genuine, or whether your college accepts it.
        Your Senior Faculty Advisor verifies everything and has the final say.
      </p>
    </div>
  );
}
