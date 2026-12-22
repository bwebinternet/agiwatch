'use client';
import { useMemo, useState } from 'react';

const fmt = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export default function ModelTable({ rows, kinds, access, labs }) {
  const [k, setK] = useState(''); const [a, setA] = useState(''); const [l, setL] = useState(''); const [q, setQ] = useState('');
  const list = useMemo(() => rows.filter(r => (!k || r.kind === k) && (!a || r.access === a) && (!l || r.lab === l) &&
    (!q || `${r.name} ${r.labName}`.toLowerCase().includes(q.toLowerCase()))), [rows, k, a, l, q]);
  return (<>
    <div className="filters">
      <input type="search" placeholder="Model or lab" value={q} onChange={e => setQ(e.target.value)} aria-label="Search" />
      <select value={l} onChange={e => setL(e.target.value)} aria-label="Lab"><option value="">All labs</option>{labs.map(x => <option key={x.slug} value={x.slug}>{x.name}</option>)}</select>
      <select value={k} onChange={e => setK(e.target.value)} aria-label="Type"><option value="">All types</option>{kinds.map(x => <option key={x}>{x}</option>)}</select>
      <select value={a} onChange={e => setA(e.target.value)} aria-label="Access"><option value="">Any access</option>{access.map(x => <option key={x}>{x}</option>)}</select>
    </div>
    <div className="tbl-wrap"><table className="tbl">
      <thead><tr><th>Released</th><th>Model</th><th>Lab</th><th>Type</th><th>Access</th></tr></thead>
      <tbody>{list.map(r => <tr key={r.slug}>
        <td className="d">{fmt(r.released)}</td><td><a href={`/models/${r.slug}/`}>{r.name}</a></td>
        <td><a href={`/labs/${r.lab}/`} style={{ fontWeight: 500 }}>{r.labName}</a></td><td>{r.kind}</td><td>{r.access}</td></tr>)}</tbody>
    </table></div>
    <p className="soft" style={{ fontSize: 14 }}>{list.length} of {rows.length} models</p>
  </>);
}
