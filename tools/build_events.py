#!/usr/bin/env python3
"""Build events.json for Masar.

Sources
  - Nager.Date  : Egypt public holidays (dates change every year)      -> type "eg"
  - un.org      : UN international days (fixed month-day, official)     -> type "world"
  - events/promo.json : marketing moments we curate ourselves           -> type "promo"
Arabic names come from events/world_ar.json (title map); anything missing keeps its English name.
Hijri based moments are marked estimated until the official announcement.
"""
import json, re, sys, datetime, urllib.request, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
UA = "Mozilla/5.0 (compatible; MasarEvents/1.0; +https://brandflow-deploy.github.io/masar-app/)"
YEAR = datetime.date.today().year


def get(url, timeout=30):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read().decode("utf-8", "ignore")


EG_AR = {
    "Sham El-Nessim": "شم النسيم",
    "Eid Al-Adha": "عيد الأضحى",
    "Eid Al-Fitr": "عيد الفطر",
    "Islamic New Year": "رأس السنة الهجرية",
    "Prophet Muhammad's Birthday": "المولد النبوي",
    "Christmas Day (Orthodox)": "عيد الميلاد المجيد",
    "Labour Day": "عيد العمال",
    "Armed Forces Day": "عيد القوات المسلحة",
    "Sinai Liberation Day": "عيد تحرير سيناء",
    "June 30 Revolution": "ثورة 30 يونيو",
    "Revolution Day": "عيد ثورة 23 يوليو",
    "Revolution Day 2011 / National Police Day": "عيد الثورة 25 يناير",
    "Coptic Easter": "عيد القيامة",
    "Prophet Muhammad's Birthday (Tentative Date)": "المولد النبوي",
}


def egypt_holidays(years):
    out = []
    for y in years:
        try:
            data = json.loads(get(f"https://date.nager.at/api/v3/PublicHolidays/{y}/EG"))
        except Exception as e:  # keep the old file if the API is down
            print(f"nager {y} failed: {e}", file=sys.stderr)
            continue
        for h in data:
            out.append({
                "d": h["date"], "type": "eg", "src": "nager",
                "ar": EG_AR.get(h.get("name",""), EG_AR.get(h.get("localName",""), h.get("localName") or h.get("name"))),
                "en": h.get("name") or h.get("localName"),
                "est": "tentative" in (h.get("name", "") + h.get("localName", "")).lower(),
            })
    return out


ROW = re.compile(r'views-field-title.*?<a href="[^"]*">(.*?)</a>.*?content="(\d{4})-(\d{2})-(\d{2})', re.S)


SKIP = re.compile(r"(week|decade|year|index|observance of|international year)", re.I)


def un_days(ar_map):
    try:
        html = get("https://www.un.org/en/observances/list-days-weeks", timeout=40)
    except Exception as e:
        print(f"un failed: {e}", file=sys.stderr)
        return []
    seen, out, skipped = set(), [], []
    for title, _y, m, d in ROW.findall(html):
        name = re.sub(r"<[^>]+>", "", title).strip()
        name = re.sub(r"\s+", " ", name)
        key = (m, d, name.lower())
        if not name or key in seen or SKIP.search(name):
            continue
        if name not in ar_map:          # kept for review, not shipped
            skipped.append({"d": f"{YEAR}-{m}-{d}", "en": name})
            continue
        seen.add(key)
        out.append({"d": f"{YEAR}-{m}-{d}", "type": "world", "src": "un",
                    "ar": "", "en": name, "est": False})
    (ROOT / "events" / "untranslated.json").write_text(
        json.dumps(sorted(skipped, key=lambda x: x["d"]), ensure_ascii=False, indent=1), encoding="utf-8")
    return out


def load_json(rel, default):
    p = ROOT / rel
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else default


def promo_items():
    """Marketing moments: fixed rules plus Hijri dates that are always estimates."""
    rules = load_json("events/promo.json", {"fixed": [], "computed": [], "hijri": []})
    out = []
    for it in rules.get("fixed", []):
        out.append({"d": f"{YEAR}-{it['md']}", "type": "promo", "src": "ours",
                    "ar": it["ar"], "en": it.get("en", it["ar"]), "est": False})
    for it in rules.get("computed", []):
        d = compute_rule(it["rule"], YEAR)
        if d:
            out.append({"d": d, "type": "promo", "src": "ours",
                        "ar": it["ar"], "en": it.get("en", it["ar"]), "est": False})
    for it in rules.get("hijri", []):
        d = hijri_date(it, YEAR)
        if d:
            out.append({"d": d, "type": "promo", "src": "ours",
                        "ar": it["ar"], "en": it.get("en", it["ar"]), "est": True})
    return out


def compute_rule(rule, year):
    if rule == "black_friday":
        nov = datetime.date(year, 11, 1)
        thu = [nov + datetime.timedelta(days=i) for i in range(30)]
        fourth = [d for d in thu if d.weekday() == 3][3]
        return (fourth + datetime.timedelta(days=1)).isoformat()
    if rule == "back_to_school":
        return f"{year}-09-01"
    if rule == "mid_year_sale":
        return f"{year}-07-15"
    return None


def hijri_date(item, year):
    try:
        try:
            from hijridate import Hijri, Gregorian
        except Exception:
            from hijri_converter import Hijri, Gregorian
    except Exception:
        return None
    try:
        g = Hijri(item["hy"], item["hm"], item.get("hd", 1)).to_gregorian()
    except Exception:
        return None
    return g.isoformat() if g.year == year else None


def main():
    years = [YEAR, YEAR + 1]
    ar_map = load_json("events/world_ar.json", {})
    items = egypt_holidays(years) + un_days(ar_map) + promo_items()
    for it in items:
        if not it.get("ar") and it["en"] in ar_map:
            it["ar"] = ar_map[it["en"]]
        if not it.get("ar"):
            it["ar"] = it["en"]
    # a holiday that runs several days in a row shows once, on its first day
    first_day = {}
    for it in sorted(items, key=lambda x: x["d"]):
        first_day.setdefault((it["ar"].strip(), it["d"][:4]), it["d"])
    # dedupe on date + arabic name, and one row per holiday run
    seen, out = set(), []
    for it in sorted(items, key=lambda x: (x["d"], x["type"])):
        if it["type"] == "eg" and it["d"] != first_day.get((it["ar"].strip(), it["d"][:4])):
            continue
        k = (it["d"], it["ar"].strip())
        if k in seen:
            continue
        seen.add(k)
        out.append(it)
    payload = {
        "updated": datetime.date.today().isoformat(),
        "sources": ["Nager.Date (Egypt)", "un.org/en/observances", "Masar curated"],
        "count": len(out),
        "items": out,
    }
    (ROOT / "events.json").write_text(json.dumps(payload, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"events.json: {len(out)} items, updated {payload['updated']}")


if __name__ == "__main__":
    main()
