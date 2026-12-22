# AGI Watch

Logbuch der KI-Spitzenforschung: jedes neue Frontier-Modell, die Labore dahinter und Meilensteine bei Sicherheit,
Regulierung und Rechenleistung. Englischsprachig, agiwatch.eu.

## Aufbau
- `data/site.json` – Labore, Modelle, Meilensteine, Wochenrückblicke. Wird von der Pipeline geschrieben.
- `app/` – Seiten (Next.js, statischer Export): Log (Start), `/models/[slug]/`, `/labs/[slug]/`, `/milestones/`, `/weekly/[slug]/`
- `pipeline/` – Python: `fetch_sources.py` (RSS) → `extract_entries.py` (Claude liest die Artikel aus) → `build_weekly.py`
- `pipeline/sources.json` – Liste der RSS-Feeds (Labor-Blogs und KI-News)
- `.github/workflows/inhalte.yml` – läuft täglich, committet neue Daten

Solange `site.sample` in `data/site.json` auf `true` steht, zeigt die Seite Beispieldaten mit Hinweisbanner und sperrt
Suchmaschinen aus. Der erste echte Pipeline-Lauf löscht die Beispieldaten und schaltet die Seite frei.

## Cloudflare Workers (Workers Builds, verbunden mit GitHub)
- Build-Befehl: `npx next build`, Deploy-Befehl: `npx wrangler deploy`
- Build-Variablen (Settings → Build → Variables and secrets): `NODE_VERSION=22`, `CONTACT_EMAIL`

## GitHub-Secret
- `ANTHROPIC_API_KEY` (Settings → Secrets and variables → Actions)
