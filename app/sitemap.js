import { SITE, models, labs, weeks } from '../lib/data';

export const dynamic = 'force-static';

export default function sitemap() {
  const u = p => `${SITE.url}${p}`;
  return [
    { url: u('/'), changeFrequency: 'daily', priority: 1 },
    { url: u('/models/'), changeFrequency: 'daily', priority: 0.9 },
    { url: u('/labs/'), changeFrequency: 'weekly', priority: 0.7 },
    { url: u('/milestones/'), changeFrequency: 'daily', priority: 0.8 },
    { url: u('/weekly/'), changeFrequency: 'weekly', priority: 0.6 },
    { url: u('/about/'), changeFrequency: 'monthly', priority: 0.3 },
    ...models.map(m => ({ url: u(`/models/${m.slug}/`), lastModified: m.released, changeFrequency: 'monthly', priority: 0.8 })),
    ...labs.map(l => ({ url: u(`/labs/${l.slug}/`), changeFrequency: 'weekly', priority: 0.7 })),
    ...weeks.map(w => ({ url: u(`/weekly/${w.slug}/`), lastModified: w.end, changeFrequency: 'monthly', priority: 0.5 })),
  ];
}
