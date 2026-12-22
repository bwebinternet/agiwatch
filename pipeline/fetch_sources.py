"""Step 1: read the RSS feeds and keep new items that look like funding news.

Writes pipeline/data/inbox.json (items still to be processed). Already seen URLs are remembered in seen.json.
"""
import hashlib, time, re, argparse
import feedparser
from common import DATA, load, save, ROOT

# Something happened: a release, a result, a rule, a deal on compute
EVENT = re.compile(r"\b(launch\w*|releas\w*|unveil\w*|introduc\w*|announc\w*|open[- ]sourc\w*|open weights|benchmark\w*|safety|alignment|evaluat\w*|regulat\w*|AI Act|law|bill|executive order|policy|data cent(er|re)s?|gpu|chips?|compute|cluster|model card|system card|paper|research)\b", re.I)
AI = re.compile(r"\b(ai|artificial intelligence|agi|machine learning|llm|model(s)?|gpt|gemini|claude|llama|mistral|deepseek|qwen|grok|frontier|agent(s|ic)?|reasoning|multimodal|neural)\b", re.I)
SKIP = re.compile(r"\b(rais(es|ed)|funding round|series [a-h]|seed round|deal of the day|best .* deals?|how to|review:)\b", re.I)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--days", type=int, default=4, help="only items from the last N days")
    a = ap.parse_args()
    feeds = load(ROOT / "pipeline" / "sources.json", {})["feeds"]
    seen = set(load(DATA / "seen.json", []))
    inbox = load(DATA / "inbox.json", [])
    known = {i["id"] for i in inbox}
    cutoff = time.time() - a.days * 86400
    added = 0
    for f in feeds:
        try:
            d = feedparser.parse(f["url"], agent="AGIWatchBot/1.0 (+https://agiwatch.eu/about/)")
        except Exception as e:  # noqa: BLE001
            print(f"! {f['name']}: {e}")
            continue
        for e in d.entries:
            url = e.get("link", "")
            iid = hashlib.sha1(url.encode()).hexdigest()[:16]
            if not url or iid in seen or iid in known:
                continue
            ts = e.get("published_parsed") or e.get("updated_parsed")
            if ts and time.mktime(ts) < cutoff:
                continue
            text = f"{e.get('title', '')} {re.sub('<[^>]+>', ' ', e.get('summary', ''))}"
            if not (EVENT.search(text) and AI.search(text)) or SKIP.search(e.get("title", "")):
                continue
            inbox.append({"id": iid, "url": url, "title": e.get("title", "").strip(), "publisher": f["name"],
                          "published": time.strftime("%Y-%m-%d", ts) if ts else None,
                          "teaser": re.sub(r"\s+", " ", re.sub("<[^>]+>", " ", e.get("summary", ""))).strip()[:1500]})
            known.add(iid)
            added += 1
        print(f"{f['name']}: {len(d.entries)} entries")
    save(DATA / "inbox.json", inbox)
    print(f"{added} new candidate items, {len(inbox)} in inbox")


if __name__ == "__main__":
    main()
