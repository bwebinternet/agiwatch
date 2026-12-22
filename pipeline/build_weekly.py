"""Step 3: write the weekly log for every finished week (Mon–Sun) that does not have one yet.

Claude only sees the structured entries from data/site.json, so the text is entirely our own.
"""
import datetime as dt
from common import SITE_FILE, MODEL_WRITE, load, save, claude, parse_json

PROMPT = """You write the weekly summary of AGI Watch, a logbook of frontier AI. These entries were logged for the week
{start} to {end}:

New models:
{models}

Milestones:
{milestones}

Write JSON only:
{{"title": "headline, max 12 words, names the most important development",
  "intro": "2-3 short paragraphs separated by a blank line: the most significant releases, what changed in safety, policy or compute, and any pattern across labs. Sober and factual, no hype, no predictions about AGI timelines, only facts from the entries above. Present capability claims as the developer's claims."}}"""


def main():
    site = load(SITE_FILE, None)
    if site["site"].get("sample"):
        return
    today = dt.date.today()
    last_monday = today - dt.timedelta(days=today.weekday() + 7)
    have = {w["slug"] for w in site["weeks"]}
    labs = {l["slug"]: l["name"] for l in site["labs"]}
    for k in range(8):  # catch up on up to 8 missed weeks
        start = last_monday - dt.timedelta(weeks=k)
        end = start + dt.timedelta(days=6)
        y, wk, _ = start.isocalendar()
        slug = f"{y}-w{wk:02d}"
        if slug in have:
            continue
        s, e = start.isoformat(), end.isoformat()
        ms = [m for m in site["models"] if s <= m["released"] <= e]
        mi = [m for m in site["milestones"] if s <= m["date"] <= e]
        if len(ms) + len(mi) < 3:
            continue
        models = "\n".join(f"- {labs.get(m['lab'], m['lab'])} {m['name']} ({m['kind']}, {m['access']}): {m['summary']}" for m in ms) or "- none"
        miles = "\n".join(f"- [{m['type']}] {m['title']}: {m['summary']}" for m in mi) or "- none"
        out = parse_json(claude(PROMPT.format(start=s, end=e, models=models, milestones=miles), MODEL_WRITE, 1200))
        if not out:
            continue
        site["weeks"].append({"slug": slug, "start": s, "end": e, "title": out["title"], "intro": out["intro"],
                              "models": [m["slug"] for m in ms], "milestones": [m["id"] for m in mi]})
        print("weekly", slug, out["title"])
    save(SITE_FILE, site)


if __name__ == "__main__":
    main()
