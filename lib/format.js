export const money = n => {
  if (n == null) return 'Undisclosed';
  if (n >= 1e9) return `$${(n / 1e9).toFixed(n % 1e9 ? 1 : 0)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(n % 1e6 >= 1e5 ? 1 : 0)}M`;
  return `$${Math.round(n / 1e3)}K`;
};
export const date = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const FLAGS = { US: 'United States', GB: 'United Kingdom', DE: 'Germany', FR: 'France', CA: 'Canada', IL: 'Israel', IN: 'India', CN: 'China', SG: 'Singapore', NL: 'Netherlands', SE: 'Sweden', CH: 'Switzerland', ES: 'Spain', JP: 'Japan', KR: 'South Korea' };
export const country = c => FLAGS[c] || c || '';
export const slugify = s => s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-');
