"""Step 2: let Claude read each inbox item and turn it into a log entry.

Two kinds of entries:
- model:     a new AI model was released (or opened up) by a lab
- milestone: something else that moves frontier AI: safety research, policy, compute, capability, benchmark

Results are merged into data/site.json. A second report of the same release adds a source instead of a duplicate.
Summaries are written by Claude in its own words (no quotes from the article).
"""
import argparse, datetime as dt, re
import requests
from bs4 import BeautifulSoup
from common import DATA, SITE_FILE, MODEL_EXTRACT, KINDS, ACCESS, TYPES, LAB_TYPES, load, save, slugify, claude, parse_json

PROMPT = """You keep the log of a website that records progress in frontier artificial intelligence.

Article title: {title}
Publisher: {publisher}
Published: {published}
Article text:
<<<
{text}
>>>

Classify the article:
- "model": it announces that a specific new AI model (or a major new version) was released, made available or opened up.
  Products that merely use someone else's model, app features, price changes and minor updates are NOT model releases.
- "milestone": it reports a concrete, notable event for frontier AI that is not a model release: published safety or
  alignment research, a law or regulation, a large compute or data-centre commitment (over $1B or 100k GPUs), a new
  capability record, a new major benchmark, or a significant research result from a leading lab.
- "none": anything else (opinion, funding rounds, product reviews, rumours, minor news, how-tos).

Reply with JSON only:
{{
 "kind": "model" | "milestone" | "none",
 "lab": "organisation that made the model or is the main actor (null for e.g. a government law)",
 "lab_type": one of {lab_types},
 "lab_country": "ISO 3166-1 alpha-2 code or null",
 "lab_website": "https://... or null",
 "date": "YYYY-MM-DD of the release or event",
 "model_name": "model name exactly as the lab writes it, without the lab name (only for kind=model). If several sizes or variants of one family are released together, give the family or flagship name once (e.g. 'Phonon', not 'Phonon 4.5M, Phonon 13M') and mention the variants in claims.",
 "model_kind": one of {kinds},
 "access": one of {access},
 "milestone_type": one of {types},
 "title": "for milestones: a short factual headline in your own words, max 12 words",
 "summary": "1-2 sentences in your own words on what happened and why it matters. Max 45 words. No quotes.",
 "claims": ["up to 3 key claims the developer makes, each max 15 words, own words"],
 "benchmarks": [{{"name": "benchmark name", "score": "score as reported, with unit"}}]
}}
Only use facts stated in the article. Use null or empty lists for anything not stated."""


def article_text(url, teaser):
    try:
        r = requests.get(url, timeout=20, headers={"User-Agent": "AGIWatchBot/1.0 (+https://agiwatch.eu/about/)"})
        r.raise_for_status()
        soup = BeautifulSoup(r.text, "html.parser")
        for t in soup(["script", "style", "nav", "header", "footer", "aside", "form"]):
            t.decompose()
        body = soup.find("article") or soup.body or soup
        text = re.sub(r"\s+", " ", body.get_text(" ")).strip()
        return text[:7000] if len(text) > 300 else teaser
    except Exception:  # noqa: BLE001
        return teaser


LEGAL = re.compile(r"[,\s]+(inc|incorporated|corp|corporation|ltd|limited|llc|gmbh|ag|sas|sa|plc)\.?$", re.I)


# Different spellings of the same organisation -> one lab page
LAB_ALIAS = {"meta-platforms": ("meta", "Meta"), "meta-ai": ("meta", "Meta"), "facebook": ("meta", "Meta"),
             "alphabet": ("google", "Google"), "google-ai": ("google", "Google"), "google-research": ("google", "Google"),
             "deepmind": ("google-deepmind", "Google DeepMind"), "mistral": ("mistral-ai", "Mistral AI"),
             "x-ai": ("xai", "xAI"), "deepseek-ai": ("deepseek", "DeepSeek"), "alibaba-cloud": ("alibaba", "Alibaba"),
             "qwen": ("alibaba", "Alibaba"), "microsoft-ai": ("microsoft", "Microsoft"), "amazon-web-services": ("amazon", "Amazon")}


def ensure_lab(site, rec):
    name = (rec.get("lab") or "").strip()
    while LEGAL.search(name):
        name = LEGAL.sub("", name).strip()
    if not name:
        return None
    slug = slugify(name)
    slug, name = LAB_ALIAS.get(slug, (slug, name))
    if rec.get("kind") == "model" and slug == "google":  # Gemini, Veo, Imagen etc. come from Google DeepMind
        slug, name = "google-deepmind", "Google DeepMind"
    lab = next((l for l in site["labs"] if l["slug"] == slug), None)
    if not lab:
        site["labs"].append({"slug": slug, "name": name, "type": rec.get("lab_type") if rec.get("lab_type") in LAB_TYPES else "Startup",
                             "country": rec.get("lab_country"), "website": rec.get("lab_website"), "description": ""})
    else:
        lab["website"] = lab.get("website") or rec.get("lab_website")
        lab["country"] = lab.get("country") or rec.get("lab_country")
    return slug


def words(s):
    return {w for w in re.findall(r"[a-z0-9]+", (s or "").lower()) if len(w) > 3}


def merge(site, rec, item):
    date = rec.get("date") or item.get("published") or dt.date.today().isoformat()
    source = {"title": item["title"], "url": item["url"], "publisher": item["publisher"]}
    lab = ensure_lab(site, rec)
    if rec["kind"] == "model":
        if not lab or not rec.get("model_name"):
            return "skipped"
        slug = slugify(f"{lab} {rec['model_name']}")
        m = next((x for x in site["models"] if x["slug"] == slug), None)
        if m:
            if source["url"] not in {s["url"] for s in m["sources"]}:
                m["sources"].append(source)
            m["claims"] = m.get("claims") or rec.get("claims") or []
            m["benchmarks"] = m.get("benchmarks") or rec.get("benchmarks") or []
            return "merged"
        site["models"].append({"slug": slug, "name": rec["model_name"].strip(), "lab": lab, "released": date,
                               "kind": rec.get("model_kind") if rec.get("model_kind") in KINDS else "Other model",
                               "access": rec.get("access") if rec.get("access") in ACCESS else "Product only",
                               "summary": rec["summary"], "claims": (rec.get("claims") or [])[:3],
                               "benchmarks": (rec.get("benchmarks") or [])[:8], "sources": [source]})
        return "new"
    # milestone: same type + same lab, same day (or within 5 days with a similar title) = same event
    mtype = rec.get("milestone_type") if rec.get("milestone_type") in TYPES else "Research"
    for x in site["milestones"]:
        days = abs((dt.date.fromisoformat(x["date"]) - dt.date.fromisoformat(date)).days)
        if x["type"] == mtype and x.get("lab") == lab and days <= 5:
            a, b = words(x["title"]) | words(x["summary"]), words(rec.get("title")) | words(rec.get("summary"))
            overlap = len(a & b) / min(len(a), len(b)) if a and b else 0
            if (lab and days <= 1 and overlap >= 0.25) or overlap >= 0.45:
                if source["url"] not in {s["url"] for s in x["sources"]}:
                    x["sources"].append(source)
                return "merged"
    site["milestones"].append({"id": f"{date}-{slugify(rec.get('title') or 'event')[:50]}", "date": date, "type": mtype,
                               "lab": lab, "title": rec.get("title") or item["title"], "summary": rec["summary"],
                               "sources": [source]})
    return "new"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--max", type=int, default=40, help="max articles per run (cost limit)")
    a = ap.parse_args()
    site = load(SITE_FILE, None)
    if site["site"].get("sample"):  # first real run: drop the placeholder data
        site.update(labs=[], models=[], milestones=[], weeks=[])
        site["site"]["sample"] = False
    inbox = load(DATA / "inbox.json", [])
    seen = load(DATA / "seen.json", [])
    stats = {"new": 0, "merged": 0, "skipped": 0, "error": 0}
    rest = []
    for n, item in enumerate(inbox):
        if n >= a.max:
            rest.append(item)
            continue
        try:
            text = article_text(item["url"], item.get("teaser", ""))
            reply = claude(PROMPT.format(title=item["title"], publisher=item["publisher"], published=item.get("published"),
                                         text=text, kinds=KINDS, access=ACCESS, types=TYPES, lab_types=LAB_TYPES),
                           MODEL_EXTRACT, 1000)
            rec = parse_json(reply) or {}
            if rec.get("kind") in ("model", "milestone") and rec.get("summary"):
                res = merge(site, rec, item)
                stats[res] += 1
                print(f"{'+' if res == 'new' else '~'} {rec['kind']}: {rec.get('lab')} {rec.get('model_name') or rec.get('title')}")
            else:
                stats["skipped"] += 1
            seen.append(item["id"])
        except Exception as e:  # noqa: BLE001 – keep the item for the next run
            stats["error"] += 1
            rest.append(item)
            print(f"! {item['url']}: {e}")
    site["site"]["updated"] = dt.date.today().isoformat()
    save(SITE_FILE, site)
    save(DATA / "inbox.json", rest)
    save(DATA / "seen.json", seen[-5000:])
    print(stats)


if __name__ == "__main__":
    main()
