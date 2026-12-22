import { Mail } from '../../lib/contact';

export const metadata = { title: 'About', description: 'How AGI Watch logs model releases and milestones in frontier AI.' };

export default function About() {
  return (
    <main className="sec"><div className="w prose">
      <div className="label">About</div>
      <h1 style={{ fontSize: 56, margin: '12px 0 20px' }}>A logbook of frontier AI</h1>
      <p>AGI Watch keeps a daily record of how fast artificial intelligence is moving: every significant model release, the labs that build them, and the milestones in safety research, regulation and compute that shape where the field is heading.</p>
      <h2>How entries are made</h2>
      <p>Our pipeline reads lab announcements and technology news every morning. Each item is checked for what was actually released or decided, by whom and when, and written up in a short summary of our own with a link to the source. Reports of the same release are merged into one entry.</p>
      <h2>Limits</h2>
      <p>Capabilities and benchmark results are recorded as claimed by the developer and are not independently verified. We do not rank models or predict when AGI will arrive; we log what happens.</p>
      <h2>Who is behind it</h2>
      <p>AGI Watch is published by b.web.de Internet Solutions UG in Munich, Germany. Corrections and tips: <Mail />.</p>
    </div></main>
  );
}
