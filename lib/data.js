import site from '../data/site.json';

export const SITE = site.site;
const bySlug = list => Object.fromEntries(list.map(x => [x.slug, x]));
export const labs = [...site.labs].sort((a, b) => a.name.localeCompare(b.name));
export const labMap = bySlug(site.labs);

export const models = [...site.models].sort((a, b) => b.released.localeCompare(a.released))
  .map(m => ({ ...m, labObj: labMap[m.lab] }));
export const modelMap = bySlug(models);
export const milestones = [...site.milestones].sort((a, b) => b.date.localeCompare(a.date))
  .map(m => ({ ...m, labObj: m.lab ? labMap[m.lab] : null }));
export const milestoneMap = Object.fromEntries(milestones.map(m => [m.id, m]));
export const weeks = [...site.weeks].sort((a, b) => b.start.localeCompare(a.start));

export const modelsBy = slug => models.filter(m => m.lab === slug);
export const milestonesBy = slug => milestones.filter(m => m.lab === slug);

// One combined, dated log of everything (newest first)
export const log = [
  ...models.map(m => ({ kind: 'model', date: m.released, item: m })),
  ...milestones.map(m => ({ kind: 'milestone', date: m.date, item: m })),
].sort((a, b) => b.date.localeCompare(a.date));

export const KINDS = [...new Set(models.map(m => m.kind))].sort();
export const ACCESS = [...new Set(models.map(m => m.access))].sort();
export const TYPES = [...new Set(milestones.map(m => m.type))].sort();
