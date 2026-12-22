import { models, modelMap, modelsBy, SITE } from '../../../lib/data';
import { date } from '../../../lib/format';

export const dynamicParams = false;
export const generateStaticParams = () => models.map(m => ({ slug: m.slug }));

export async function generateMetadata({ params }) {
  const { slug } = await params; const m = modelMap[slug];
  return { title: `${m.name} by ${m.labObj?.name}: release, access and benchmarks`,
    description: `${m.labObj?.name} released ${m.name} on ${date(m.released)}. ${m.kind}, ${m.access.toLowerCase()}. Key claims, reported benchmarks and sources.`,
    alternates: { canonical: `/models/${m.slug}/` } };
}

export default async function Model({ params }) {
  const { slug } = await params; const m = modelMap[slug];
  const family = modelsBy(m.lab).filter(x => x.slug !== m.slug).slice(0, 8);
  const ld = { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: m.name, applicationCategory: 'AI model',
    datePublished: m.released, creator: { '@type': 'Organization', name: m.labObj?.name, url: `${SITE.url}/labs/${m.lab}/` }, description: m.summary };
  return (<main>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <div className="w"><section className="prof">
      <div>
        <div className="label">{m.kind}</div>
        <h1>{m.name}</h1>
        <p className="lead">{m.summary}</p>
      </div>
      <dl className="facts">
        <div><dt>Developer</dt><dd><a href={`/labs/${m.lab}/`}>{m.labObj?.name}</a></dd></div>
        <div><dt>Released</dt><dd>{date(m.released)}</dd></div>
        <div><dt>Type</dt><dd>{m.kind}</dd></div>
        <div><dt>Access</dt><dd>{m.access}</dd></div>
      </dl>
    </section></div>
    <section className="sec"><div className="w" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))', gap: 44 }}>
      <div>
        {m.claims?.length > 0 && <><div className="sec-h" style={{ marginBottom: 4 }}><h2>What the developer claims</h2></div>
          <ol className="claims">{m.claims.map((c, n) => <li key={n}>{c}</li>)}</ol></>}
        {m.benchmarks?.length > 0 && <><div className="sec-h" style={{ marginTop: 32 }}><h2>Reported benchmarks</h2></div>
          <table className="tbl"><tbody>{m.benchmarks.map((b, n) => <tr key={n}><td>{b.name}</td><td style={{ textAlign: 'right', fontWeight: 700 }}>{b.score}</td></tr>)}</tbody></table>
          <p className="src">As reported by {m.labObj?.name}; not independently verified.</p></>}
        <p className="src" style={{ marginTop: 20 }}>Source: {m.sources.map((s, n) => <span key={n}>{n > 0 && ', '}<a href={s.url} rel="nofollow noopener">{s.publisher}</a></span>)}</p>
      </div>
      {family.length > 0 && <div>
        <div className="sec-h" style={{ marginBottom: 4 }}><h2>Other models by {m.labObj?.name}</h2></div>
        <ul className="names" style={{ columns: 1 }}>{family.map(f => <li key={f.slug}><a href={`/models/${f.slug}/`}>{f.name}</a><span>{date(f.released)}</span></li>)}</ul>
      </div>}
    </div></section>
  </main>);
}
