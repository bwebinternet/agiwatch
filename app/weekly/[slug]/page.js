import Entry from '../../../components/Entry';
import { weeks, modelMap, milestoneMap } from '../../../lib/data';
import { date } from '../../../lib/format';

export const dynamicParams = false;
export const generateStaticParams = () => weeks.map(w => ({ slug: w.slug }));

export async function generateMetadata({ params }) {
  const { slug } = await params; const wk = weeks.find(w => w.slug === slug);
  return { title: wk.title, description: wk.intro.slice(0, 155), alternates: { canonical: `/weekly/${wk.slug}/` } };
}

export default async function Week({ params }) {
  const { slug } = await params; const wk = weeks.find(w => w.slug === slug);
  const log = [...(wk.models || []).map(s => modelMap[s]).filter(Boolean).map(m => ({ kind: 'model', date: m.released, item: m })),
    ...(wk.milestones || []).map(i => milestoneMap[i]).filter(Boolean).map(m => ({ kind: 'milestone', date: m.date, item: m }))].sort((a, b) => b.date.localeCompare(a.date));
  return (<main className="sec"><div className="w" style={{ maxWidth: 900 }}>
    <div className="label">Week {wk.slug.split('-w')[1]} · {date(wk.start)} – {date(wk.end)}</div>
    <h1 className="page-title" style={{ marginBottom: 18 }}>{wk.title}</h1>
    <div className="prose">{wk.intro.split('\n\n').map((p, n) => <p key={n}>{p}</p>)}</div>
    <div className="sec-h" style={{ marginTop: 28 }}><h2>Logged this week</h2></div>
    <ol className="log">{log.map(e => <Entry key={e.kind + (e.item.slug || e.item.id)} e={e} />)}</ol>
  </div></main>);
}
