import Entry from '../components/Entry';
import { log, models, milestones, labs, weeks, SITE } from '../lib/data';

export default function Home() {
  const since = new Date(new Date(SITE.updated) - 30 * 864e5).toISOString().slice(0, 10);
  const m30 = models.filter(m => m.released >= since);
  const open30 = m30.filter(m => m.access === 'Open weights').length;
  const activeLabs = new Set(m30.map(m => m.lab)).size;
  const ms30 = milestones.filter(m => m.date >= since).length;
  const week = weeks[0];
  return (
    <main><div className="w">
      <section className="front">
        <div>
          <div className="sec-h"><h2>The log</h2><a href="/milestones/">All milestones →</a></div>
          <ol className="log">{log.slice(0, 14).map(e => <Entry key={e.kind + (e.item.slug || e.item.id)} e={e} />)}</ol>
        </div>
        <aside>
          <div className="panel">
            <h2>Last 30 days</h2>
            <dl className="figs">
              <div><dt>Models released</dt><dd>{m30.length}</dd></div>
              <div><dt>Of those open weights</dt><dd>{open30}</dd></div>
              <div><dt>Labs shipping</dt><dd>{activeLabs}</dd></div>
              <div><dt>Milestones logged</dt><dd>{ms30}</dd></div>
            </dl>
            <p>{labs.length} labs and {models.length} models on file. Benchmark figures as reported by the developers.</p>
          </div>
          {week && <div className="panel">
            <h2>This week</h2>
            <h3 style={{ fontSize: 22, margin: '6px 0 8px' }}><a href={`/weekly/${week.slug}/`} style={{ textDecoration: 'none' }}>{week.title}</a></h3>
            <p style={{ fontFamily: 'var(--serif)', fontSize: 16, color: 'var(--ink)' }}>{week.intro.split('\n\n')[0].slice(0, 260)}…</p>
          </div>}
          <div className="panel">
            <h2>Latest models</h2>
            <ol>{models.slice(0, 6).map(m => <li key={m.slug}><a href={`/models/${m.slug}/`}>{m.name}</a> <span className="soft">· {m.labObj?.name}</span></li>)}</ol>
          </div>
        </aside>
      </section>
    </div></main>
  );
}
