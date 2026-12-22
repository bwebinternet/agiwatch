import ModelTable from '../../components/ModelTable';
import { models, KINDS, ACCESS, labs } from '../../lib/data';

export const metadata = { title: 'AI model releases', description: 'Every major AI model release in one table – filter by lab, model type and access (API or open weights).' };

export default function Models() {
  const rows = models.map(m => ({ slug: m.slug, name: m.name, lab: m.lab, labName: m.labObj?.name, released: m.released, kind: m.kind, access: m.access }));
  return (<main className="sec"><div className="w">
    <div className="label">Register</div>
    <h1 className="page-title">AI model releases</h1>
    <ModelTable rows={rows} kinds={KINDS} access={ACCESS} labs={labs} />
  </div></main>);
}
