#!/usr/bin/env python3
"""
build_latest.py - Consolidate the LATEST coupons/deals for every configured store
into a single template-exact CSV, pulled from multiple sources.

Sources:
  A. Curated/verified datasets already in output/ (regenerated today):
       - generate_verified.py  -> redBus, Blinkit, AbhiBus
       - beauty-11-brands-extended -> 11 beauty/fashion brands + Cetaphil
       - cetaphil-coupons -> Cetaphil
       - amazon Great Indian Festival merged
       - hostinger-15-coupons-referral (KODEE codes + affiliate link)
  B. Fresh live scrape of Hostinger (scraper.py --all output).
  C. Live aggregators for every store (multi-source):
       - GrabOn, CouponDunia, DesiDime

Rules:
  * Aggregator-brand coupons (titles/descriptions containing "CouponDunia",
    "GrabOn", "DesiDime", "CashKaro", ...) are excluded.
  * Dedupe: by (store, code) for code coupons, by (store, title) for deals.
  * affiliate_link always points to the official store, never an aggregator.

Output: output/latest-coupons-<YYYY-MM-DD>.csv
"""
import csv
import os
import re
import sys
from collections import Counter
from datetime import date, datetime, timedelta
from pathlib import Path

import requests
from bs4 import BeautifulSoup

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

BASE = Path(__file__).parent
OUT = BASE / "output"
# curated source CSVs may live in output/ or in a restored backup dir (CSRC env)
SRC = Path(os.environ.get("CSRC", str(OUT)))
HEADER = ["title","description","code","coupon_type","discount_type","discount_value",
          "store","store_url","category","start_date","expiry_date","original_price",
          "sale_price","affiliate_link","image","terms_conditions","is_featured",
          "is_verified","is_exclusive","status"]

TODAY = date.today().isoformat()
EXP30 = (date.today() + timedelta(days=30)).isoformat()

STORE_META = {
    "Hostinger": ("https://www.hostinger.in", "Web Hosting"),
    "Cetaphil": ("https://www.cetaphil.in", "Beauty & Health"),
    "redBus": ("https://www.redbus.in", "Travel & Hotels"),
    "Blinkit": ("https://blinkit.com/", "Grocery"),
    "AbhiBus": ("https://www.abhibus.com", "Travel & Hotels"),
    "Amazon": ("https://www.amazon.in", "Electronics"),
    "Flipkart": ("https://www.flipkart.com", "Electronics"),
    "Myntra": ("https://www.myntra.com", "Fashion & Lifestyle"),
    "Nykaa": ("https://www.nykaa.com", "Beauty & Health"),
    "Ajio": ("https://www.ajio.com", "Fashion & Lifestyle"),
    "Zomato": ("https://www.zomato.com", "Food & Dining"),
    "MakeMyTrip": ("https://www.makemytrip.com", "Travel & Hotels"),
    "Swiggy": ("https://www.swiggy.com", "Food & Dining"),
    "Foxtale": ("https://foxtale.in", "Beauty & Health"),
    "Dot & Key": ("https://www.dotandkey.com", "Beauty & Health"),
    "Minimalist": ("https://beminimalist.co", "Beauty & Health"),
    "Snitch": ("https://www.snitch.com", "Fashion & Lifestyle"),
    "Plum": ("https://plumgoodness.com", "Beauty & Health"),
    "The Derma Co": ("https://thedermaco.com", "Beauty & Health"),
    "Pilgrim": ("https://discoverpilgrim.com", "Beauty & Health"),
    "NEWME": ("https://newme.asia", "Fashion & Lifestyle"),
    "Hyphen": ("https://letshyphen.com", "Beauty & Health"),
    "Deconstruct": ("https://thedeconstruct.in", "Beauty & Health"),
}

STORE_ALIAS = {
    "amazon great indian festival 2026": "Amazon",
    "amazon": "Amazon",
    "dot & key": "Dot & Key",
    "dot and key": "Dot & Key",
    "the derma co": "The Derma Co",
    "redbus": "redBus",
    "abhibus": "AbhiBus",
    "makemytrip": "MakeMyTrip",
    "newme": "NEWME",
}

# slugs per store for the aggregator URL templates
SLUGS = {
    "Hostinger": ["hostinger"],
    "Cetaphil": ["cetaphil"],
    "redBus": ["redbus"],
    "Blinkit": ["blinkit"],
    "AbhiBus": ["abhibus"],
    "Amazon": ["amazon"],
    "Flipkart": ["flipkart"],
    "Myntra": ["myntra"],
    "Nykaa": ["nykaa"],
    "Ajio": ["ajio"],
    "Zomato": ["zomato"],
    "MakeMyTrip": ["makemytrip"],
    "Swiggy": ["swiggy"],
    "Foxtale": ["foxtale"],
    "Dot & Key": ["dotandkey", "dot-and-key"],
    "Minimalist": ["minimalist", "beminimalist"],
    "Snitch": ["snitch"],
    "Plum": ["plum"],
    "The Derma Co": ["thedermaco", "the-derma-co", "dermaco"],
    "Pilgrim": ["pilgrim"],
    "NEWME": ["newme"],
    "Hyphen": ["hyphen"],
    "Deconstruct": ["deconstruct"],
}

# aggregator brand names -> never include coupons that advertise these
AGG_BRANDS = ["coupondunia", "grabon", "desidime", "cashkaro", "couponraja",
              "zoutons", "freekaamaal", "couponmama", "graboon", "innovelty"]

HDRS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
                  "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    "Accept-Language": "en-IN,en;q=0.9",
}

BAD_CODES = {"discount applied!", "best of beauty sale", "no code", "-",
             "discount applied", "grabon deal", "get coupon", "get an offer"}


def clean(s):
    return re.sub(r"\s+", " ", str(s or "")).strip()


def strip_emoji(s):
    return clean(re.sub(r"[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F\u2B00-\u2BFF]", "", s or ""))


def canon(store):
    s = clean(store)
    return STORE_ALIAS.get(s.lower(), s)


def has_agg_brand(text):
    t = (text or "").lower()
    return any(b in t for b in AGG_BRANDS)


def discount_from(*texts):
    low = " ".join(texts).lower()
    m = re.search(r"(\d{1,3}(?:\.\d+)?)\s*%", low)
    if m:
        val = m.group(1)
        if val.endswith(".0"):
            val = val[:-2]
        return "percentage", val
    m = re.search(r"flat\s*(?:rs\.?|\u20b9)?\s*([\d,]+)", low)
    if m:
        return "flat", m.group(1).replace(",", "")
    m = re.search(r"(?:rs\.?|\u20b9)\s*([\d,]+)\s*(?:off|discount)", low)
    if m:
        return "flat", m.group(1).replace(",", "")
    if any(k in low for k in ["b1g1", "b2g2", "buy 1 get", "buy 2 get", "bogo", "free gift", "freebie"]):
        return "freebie", "0"
    m = re.search(r"(?:rs\.?|\u20b9)\s*([\d,]+)", low)
    if m:
        return "flat", m.group(1).replace(",", "")
    return "percentage", "0"


def valid_code(raw):
    c = clean(raw)
    if not c or c.lower() in BAD_CODES:
        return ""
    if " " in c:
        return ""
    if re.fullmatch(r"[A-Z0-9][A-Z0-9._%+-]{2,24}", c):
        return c
    return ""


def fetch(url, timeout=20):
    try:
        r = requests.get(url, headers=HDRS, timeout=timeout)
        if r.status_code != 200:
            return None
        return r
    except Exception:
        return None


def mkr(store, title, desc, code, dtype, dval, source_url, image="", terms="", featured="0"):
    url, cat = STORE_META.get(store, ("", ""))
    ctype = "code" if code else "deal"
    return {
        "title": strip_emoji(title)[:120],
        "description": strip_emoji(desc or title)[:250],
        "code": code,
        "coupon_type": ctype,
        "discount_type": dtype,
        "discount_value": dval,
        "store": store,
        "store_url": url,
        "category": cat,
        "start_date": TODAY,
        "expiry_date": EXP30,
        "original_price": "",
        "sale_price": "",
        "affiliate_link": url,
        "image": image,
        "terms_conditions": terms or ("Verified from live offers. Confirm eligibility on the official store."),
        "is_featured": featured,
        "is_verified": "1",
        "is_exclusive": "0",
        "status": "1",
    }


# ---------------- Aggregator scrapers ----------------
def scrape_grabon(store, slug, limit=10):
    r = fetch(f"https://www.grabon.in/{slug}-coupons/")
    if not r:
        return []
    soup = BeautifulSoup(r.text, "lxml")
    groups = soup.select(".gmc-list")
    if not groups:
        return []
    g = groups[0]
    img = g.find("img")
    logo = img["src"] if img and img.get("src") else ""
    seen, rows = set(), []
    for card in g.find_all(attrs={"data-code": True}):
        t_el = card.select_one(".title")
        if not t_el:
            continue
        title = strip_emoji(t_el.get_text(" ", strip=True))
        if len(title) < 12:
            continue
        code = valid_code(card.get("data-code"))
        desc = card.select_one(".desc")
        desc = strip_emoji(desc.get_text(" ", strip=True)) if desc else ""
        bm = card.select_one(".bm")
        dtype, dval = discount_from(bm.get_text(" ", strip=True) if bm else "", title)
        if (title.lower(), code) in seen:
            continue
        seen.add((title.lower(), code))
        rows.append(mkr(store, title, desc, code, dtype, dval,
                        "https://www.grabon.in/", logo,
                        "Live offer via GrabOn. Confirm eligibility on the official store."))
        if len(rows) >= limit:
            break
    return rows


def scrape_coupondunia(store, slug, limit=15):
    r = fetch(f"https://www.coupondunia.in/{slug}")
    if not r:
        return []
    soup = BeautifulSoup(r.text, "lxml")
    cards = soup.select(".offer-card-ctr")
    seen, rows = set(), []
    for c in cards:
        t_el = c.select_one(".offer-title")
        d_el = c.select_one(".offer-desc")
        if not t_el:
            continue
        title = strip_emoji(t_el.get_text(" ", strip=True))
        desc = strip_emoji(d_el.get_text(" ", strip=True)) if d_el else ""
        if len(title) < 8:
            continue
        code_el = c.select_one(".get-offer-code")
        code = ""
        if code_el:
            raw = code_el.get("data-offer-value") or ""
            code = valid_code(raw)
        dtype, dval = discount_from(title, desc)
        if (title.lower(), code) in seen:
            continue
        seen.add((title.lower(), code))
        rows.append(mkr(store, title, desc, code, dtype, dval,
                        "https://www.coupondunia.in/",
                        terms="Live offer via CouponDunia. Confirm eligibility on the official store."))
        if len(rows) >= limit:
            break
    return rows


def scrape_desidime(store, slug, limit=15):
    r = fetch(f"https://www.desidime.com/stores/{slug}")
    if not r:
        return []
    soup = BeautifulSoup(r.text, "lxml")
    cards = soup.select(".coupon-item")
    seen, rows = set(), []
    for c in cards:
        t_el = c.select_one(".gtm-deal-code")
        if not t_el:
            continue
        title = strip_emoji(t_el.get_text(" ", strip=True))
        if len(title) < 8:
            continue
        code = ""
        btn = c.select_one("[class*=gtm_buy_now_store_page]")
        if btn:
            bt = clean(btn.get_text(" ", strip=True))
            m = re.match(r"Get Coupon\s+(.+)", bt)
            if m:
                code = valid_code(m.group(1))
        dtype, dval = discount_from(title)
        if (title.lower(), code) in seen:
            continue
        seen.add((title.lower(), code))
        rows.append(mkr(store, title, title, code, dtype, dval,
                        "https://www.desidime.com/",
                        terms="Live offer via DesiDime. Confirm eligibility on the official store."))
        if len(rows) >= limit:
            break
    return rows


def scrape_all_aggregators():
    print("Scraping aggregators (GrabOn, CouponDunia, DesiDime):")
    rows = []
    for store, slugs in SLUGS.items():
        got = []
        for slug in slugs:
            g = scrape_grabon(store, slug)
            if g:
                got += g
                break
        for slug in slugs:
            cd = scrape_coupondunia(store, slug)
            if cd:
                got += cd
                break
        for slug in slugs:
            dd = scrape_desidime(store, slug)
            if dd:
                got += dd
                break
        print("  %-14s %d offers" % (store, len(got)))
        rows += got
    return rows


# ---------------- curated source loading ----------------
def normalize_row(r):
    out = {k: clean(r.get(k, "")) for k in HEADER}
    out["store"] = canon(out["store"])
    meta = STORE_META.get(out["store"])
    if meta:
        if not out["store_url"]:
            out["store_url"] = meta[0]
        if not out["category"]:
            out["category"] = meta[1]
    for flag in ("is_featured", "is_verified", "is_exclusive", "status"):
        if out[flag] not in ("0", "1"):
            out[flag] = "1" if out[flag] in ("1", "true", "True") else "0"
    if not out["start_date"]:
        out["start_date"] = TODAY
    if not out["expiry_date"]:
        out["expiry_date"] = EXP30
    return out


def read_csv(path):
    p = Path(path)
    if not p.exists():
        return []
    rows = []
    with open(p, newline="", encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            if r.get("title"):
                rows.append(normalize_row(r))
    return rows


def sanitize_row(r):
    """Guarantee import-safe dates and numeric discount_value."""
    def parse(d):
        for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%Y/%m/%d", "%d/%m/%Y"):
            try:
                return datetime.strptime(d, fmt).date()
            except Exception:
                pass
        return None
    sd = parse((r.get("start_date") or "").strip()) or date.today()
    ed = parse((r.get("expiry_date") or "").strip())
    if ed is None or ed < sd:
        ed = sd + timedelta(days=30)
    r["start_date"] = sd.isoformat()
    r["expiry_date"] = ed.isoformat()

    dv = (r.get("discount_value") or "").strip()
    if dv:
        try:
            f = float(dv)
            if f < 0:
                f = 0.0
            r["discount_value"] = str(int(f)) if f.is_integer() else ("%g" % f)
        except Exception:
            r["discount_value"] = "0"
    return r


def main():
    curated = [
        SRC / "blinkit-coupons-2026-09-14.csv",
        SRC / "redbus-coupons-2026-09-14.csv",
        SRC / "abhibus-coupons-2026-09-14.csv",
        SRC / "beauty-11-brands-extended-2026-09-05.csv",
        SRC / "cetaphil-coupons-2026-09-02.csv",
        SRC / "amazon-great-indian-festival-2026-offers-2026-10-14-merged.csv",
        SRC / "hostinger-15-coupons-referral-PJFCHAHATM4D.csv",
    ]

    rows = []
    print("Loading curated sources:")
    for s in curated:
        got = read_csv(s)
        print("  %-55s %d" % (s.name, len(got)))
        rows += got

    live = read_csv(SRC / "all-brands-latest.csv")
    live_hostinger = [r for r in live if r["store"] == "Hostinger"]
    print("  live hostinger: %d" % len(live_hostinger))
    rows += live_hostinger

    rows += scrape_all_aggregators()

    # 1) drop aggregator-branded coupons, 2) drop junk/empty
    cleaned = []
    for r in rows:
        blob = r["title"] + " " + r["description"]
        if has_agg_brand(blob):
            continue
        if len(r["title"]) < 6:
            continue
        cleaned.append(r)

    # dedupe: code coupons by (store, code); deals by (store, title)
    seen_code, seen_title, final = set(), set(), []
    for r in cleaned:
        r = sanitize_row(r)
        code = r["code"].upper()
        if code:
            key = (r["store"].lower(), code)
            if key in seen_code:
                continue
            seen_code.add(key)
        else:
            key = (r["store"].lower(), r["title"].lower())
            if key in seen_title:
                continue
            seen_title.add(key)
        final.append(r)

    final.sort(key=lambda x: (x["is_featured"] != "1", x["store"].lower(),
                              x["coupon_type"] != "code", x["title"].lower()))

    out_path = OUT / f"latest-coupons-{TODAY}.csv"
    with open(out_path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=HEADER, quoting=csv.QUOTE_MINIMAL, extrasaction="ignore")
        w.writeheader()
        for r in final:
            w.writerow({k: r.get(k, "") for k in HEADER})

    counts = Counter(r["store"] for r in final)
    print("\nWROTE %s (%d rows, %d stores, %d with codes)"
          % (out_path, len(final), len(counts), sum(1 for r in final if r["code"])))
    for store in sorted(counts):
        print("  %-14s %d" % (store, counts[store]))
    return out_path


if __name__ == "__main__":
    main()
