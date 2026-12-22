import { weeks } from '../../lib/data';
import { date } from '../../lib/format';

export const metadata = { title: 'Weekly log', description: 'A short weekly summary of frontier AI: new models, safety research, policy and compute.' };

export default function Weekly() {
  return (<main className="sec"><div className="w" style={{ maxWidth: 900 }}>
    <div className="label">Digest</div>
    <h1 className="page-title">The weekly log</h1>
    <ol className="log" style={{ borderTop: '2px solid var(--rule)' }}>{weeks.map(wk => (
      <li key={wk.slug} className="entry">
        <div className="when"><b>{wk.slug.split('-w')[1]}</b><span>Week · {wk.slug.slice(0, 4)}</span></div>
        <div><h3><a href={`/weekly/${wk.slug}/`}>{wk.title}</a></h3><p className="soft">{wk.intro.split('\n\n')[0]}</p>
          <div className="meta">{date(wk.start)} – {date(wk.end)}</div></div>
      </li>))}</ol>
  </div></main>);
}
