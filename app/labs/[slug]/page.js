import Entry from '../../../components/Entry';
import { labs, labMap, modelsBy, milestonesBy } from '../../../lib/data';
import { country, date } from '../../../lib/format';

export const dynamicParams = false;
export const generateStaticParams = () => labs.map(l => ({ slug: l.slug }));

export async function generateMetadata({ params }) {
  const { slug } = await params; const l = labMap[slug]; const n = modelsBy(slug).length;
  return { title: `${l.name}: models and milestones`, description: `${n} model release${n === 1 ? '' : 's'} by ${l.name}, plus research and policy milestones. Logged by AGI Watch.`, alternates: { canonical: `/labs/${slug}/` } };
}

export default async function Lab({ params }) {
  const { slug } = await params; const l = labMap[slug];
  const ms = modelsBy(slug);
  const log = [...ms.map(m => ({ kind: 'model', date: m.released, item: m })), ...milestonesBy(slug).map(m => ({ kind: 'milestone', date: m.date, item: m }))].sort((a, b) => b.date.localeCompare(a.date));
  return (<main>
    <div className="w"><section className="prof">
      <div><div className="label">{l.type}</div><h1>{l.name}</h1><p className="lead">{l.description || `Every model release and milestone from ${l.name} logged by AGI Watch.`}</p></div>
      <dl className="facts">
        <div><dt>Models logged</dt><dd>{ms.length}</dd></div>
        <div><dt>Latest release</dt><dd>{ms[0] ? `${ms[0].name}, ${date(ms[0].released)}` : '–'}</dd></div>
        <div><dt>Open-weights models</dt><dd>{ms.filter(m => m.access === 'Open weights').length}</dd></div>
        <div><dt>Country</dt><dd>{country(l.country)}</dd></div>
        {l.website && <div><dt>Website</dt><dd><a href={l.website} rel="nofollow noopener">{l.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</a></dd></div>}
      </dl>
    </section></div>
    <section className="sec"><div className="w">
      <div className="sec-h"><h2>Log</h2></div>
      <ol className="log">{log.map(e => <Entry key={e.kind + (e.item.slug || e.item.id)} e={e} />)}</ol>
    </div></section>
  </main>);
}
