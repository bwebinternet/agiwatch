const day = d => new Date(d + 'T12:00:00Z').getUTCDate();
const mon = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });

// One line of the log: a model release or a milestone
export default function Entry({ e }) {
  const x = e.item;
  const isModel = e.kind === 'model';
  return (
    <li className="entry">
      <div className="when"><b>{day(e.date)}</b><span>{mon(e.date)}</span></div>
      <div>
        <div>{isModel
          ? <><span className="tag m">Model</span><span className="label" style={{ color: 'var(--soft)' }}>{x.kind} · {x.access}</span></>
          : <><span className="tag">{x.type}</span></>}</div>
        <h3>{isModel
          ? <a href={`/models/${x.slug}/`}>{x.labObj?.name} releases {x.name}</a>
          : x.title}</h3>
        <p>{x.summary}</p>
        <div className="meta">
          {x.labObj && <><a href={`/labs/${x.labObj.slug}/`}>{x.labObj.name}</a> · </>}
          Source: {x.sources.map((s, n) => <span key={n}>{n > 0 && ', '}<a href={s.url} rel="nofollow noopener">{s.publisher}</a></span>)}
        </div>
      </div>
    </li>
  );
}
