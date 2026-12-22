import Entry from '../../components/Entry';
import { milestones, TYPES } from '../../lib/data';

export const metadata = { title: 'AI milestones', description: 'Safety research, policy, compute and capability milestones on the road to more general AI – logged as they happen.' };

export default function Milestones() {
  return (<main className="sec"><div className="w" style={{ maxWidth: 900 }}>
    <div className="label">{TYPES.join(' · ')}</div>
    <h1 className="page-title">Milestones</h1>
    <ol className="log" style={{ borderTop: '2px solid var(--rule)' }}>{milestones.map(m => <Entry key={m.id} e={{ kind: 'milestone', date: m.date, item: m }} />)}</ol>
  </div></main>);
}
