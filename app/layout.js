// Fonts are self-hosted (no connection to Google Fonts)
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/source-serif-4/opsz.css';
import '@fontsource-variable/source-serif-4/opsz-italic.css';
import './globals.css';
import { SITE } from '../lib/data';

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: 'AGI Watch – a logbook of frontier AI', template: '%s | AGI Watch' },
  description: 'Every major AI model release, the labs behind them and the milestones in safety, policy and compute – logged daily.',
  openGraph: { siteName: 'AGI Watch', locale: 'en_GB', type: 'website' },
  twitter: { card: 'summary_large_image' },
};

// "Entry No." = day of the year, like a logbook page
const entryNo = d => { const t = new Date(d + 'T12:00:00Z'); return Math.floor((t - Date.UTC(t.getUTCFullYear(), 0, 0)) / 864e5); };
const long = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {SITE.sample && <div className="sample">Preview with sample data – all models, labs and events shown are fictional placeholders.</div>}
        <header className="mast"><div className="w">
          <a className="brand" href="/"><b>AGI Watch</b><span>A logbook of frontier artificial intelligence</span></a>
          <div className="mast-r">
            <div className="edition">Log {entryNo(SITE.updated)} · {long(SITE.updated)}</div>
            <nav><a href="/">Log</a><a href="/models/">Models</a><a href="/labs/">Labs</a><a href="/milestones/">Milestones</a><a href="/weekly/">Weekly</a></nav>
          </div>
        </div></header>
        {children}
        <footer className="foot"><div className="w">
          <div><b>AGI Watch</b><p>A logbook of frontier artificial intelligence, published from Munich. Updated every morning.</p></div>
          <div><b>Method</b><p>Entries are compiled from lab announcements and news reports, summarised in our own words and linked to their sources. Benchmark results are as reported by the developer.</p></div>
          <div><b>Legal</b><p><a href="/about/">About</a> · <a href="/imprint/">Imprint</a> · <a href="/privacy/">Privacy</a></p></div>
        </div></footer>
      </body>
    </html>
  );
}
