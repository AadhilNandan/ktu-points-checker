import { useState } from 'react';
import { Check, Coffee, Copy } from 'lucide-react';
import { AUTHOR, SUPPORT } from '../config';

/** GitHub's mark, drawn here so nothing loads from another site. */
export function GitHubMark({ size = 17 }: { size?: number }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden="true" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

/** Who made it, and a quiet thank-you jar, above the footer. */
export function SupportNote() {
  const [copied, setCopied] = useState(false);
  const { buyMeACoffeeUrl: url, upiId, upiName, upiQr } = SUPPORT;
  const canSupport = Boolean(url || upiId);
  if (!canSupport && !AUTHOR.githubUrl) return null;

  const upiLink = upiId ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(upiName)}&cu=INR` : '';
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard blocked: the ID is visible to copy by hand */ }
  };

  return (
    <section className="no-print mx-auto max-w-6xl px-5 pb-8" aria-labelledby="support-h">
      <div className="flex flex-col gap-5 border-t-2 border-ink pt-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-stamp-soft text-stamp">
            <Coffee size={22} />
          </span>
          <div>
            <h2 id="support-h" className="display text-xl">{canSupport ? 'Buy me a coffee' : `Made by ${AUTHOR.name}`}</h2>
            <p className="mt-0.5 max-w-[46ch] text-sm text-ink-soft">
              {canSupport && 'This site is free, has no ads and never sees your certificates. If it saved you a trip to the handbook, a coffee keeps it running. '}
              Made by {AUTHOR.name}, a KTU student.
            </p>
            {AUTHOR.githubUrl && (
              <a href={AUTHOR.githubUrl} target="_blank" rel="noopener noreferrer" className="btn-line mt-3 px-3.5">
                <GitHubMark /> {AUTHOR.name} on GitHub
              </a>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          {url && (
            <a href={url} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <Coffee size={17} /> Buy me a coffee
            </a>
          )}
          {upiId && (
            <>
              <a href={upiLink} className="btn-line sm:hidden">Pay with UPI</a>
              {/* Laptops can't open a UPI app, so give them something to scan. */}
              {upiQr && (
                <figure className="hidden items-center gap-4 sm:flex">
                  <img src={upiQr} alt={`UPI QR code for ${upiId}`} width={152} height={171} className="rounded-md border border-paper-rule bg-white" />
                  <figcaption className="w-[11rem] text-sm text-ink-soft">
                    Scan with GPay, PhonePe, Paytm or any UPI app.
                    <button type="button" onClick={copy} className="btn-quiet -ml-3 mt-1 min-h-[40px] whitespace-nowrap px-3 text-sm" aria-label={`Copy UPI ID ${upiId}`}>
                      {copied ? <Check size={15} className="text-ok" /> : <Copy size={15} />} {copied ? 'Copied' : 'Copy UPI ID'}
                    </button>
                  </figcaption>
                </figure>
              )}
              <button type="button" onClick={copy} className={`btn-quiet ${upiQr ? 'sm:hidden' : ''}`} aria-label={`Copy UPI ID ${upiId}`}>
                {copied ? <Check size={16} className="text-ok" /> : <Copy size={16} />}
                <span className="font-semibold text-ink">{upiId}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
