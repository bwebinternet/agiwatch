import { labs, modelsBy } from '../../lib/data';

export const metadata = { title: 'AI labs', description: 'Frontier AI labs, open-weights developers and safety institutes – with every model they have released.' };

export default function Labs() {
  const types = [...new Set(labs.map(l => l.type))].sort();
  return (<main className="sec"><div className="w">
    <div className="label">Register</div>
    <h1 className="page-title">AI labs</h1>
    {types.map(t => <section key={t} style={{ marginBottom: 36 }}>
      <div className="sec-h" style={{ marginBottom: 4 }}><h2>{t}</h2></div>
      <ul className="names">{labs.filter(l => l.type === t).map(l => <li key={l.slug}><a href={`/labs/${l.slug}/`}>{l.name}</a><span>{modelsBy(l.slug).length} models</span></li>)}</ul>
    </section>)}
  </div></main>);
}
