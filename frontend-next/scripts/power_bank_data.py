"""Catalogue helpers for the power-bank content cluster.

Everything numeric in the generated guides comes from the deployed snapshot, so tables,
counts and FAQ answers match the listings on the Power Bank Deals hub.
"""
from pathlib import Path
import json
import re
import statistics

ROOT = Path(__file__).resolve().parents[1]
_snapshot = json.loads((ROOT / 'src/data/deployed-snapshot.json').read_text(encoding='utf-8'))
RAW = _snapshot['categories']['power-banks']['coupons']

_dates = sorted({m.group(1) for o in RAW for m in [re.search(r'checked (\d{4}-\d\d-\d\d)', o.get('description') or '')] if m})
CHECKED_ISO = _dates[-1] if _dates else '2026-10-21'
_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
CHECKED = f"{int(CHECKED_ISO[8:])} {_MONTHS[int(CHECKED_ISO[5:7]) - 1]} {CHECKED_ISO[:4]}"

MAGNETIC = re.compile(r'magnet|magsafe|qi2|\bmag\b|magclick|magflow', re.I)
WIRELESS = re.compile(r'wireless', re.I)
CABLE = re.compile(r'built-?in|retractable|with .{0,12}cable|c to c cable', re.I)


def inr(value):
    return f"₹{int(round(value)):,}"


def clean_name(title):
    name = re.sub(r' - .* Deal$', '', title)
    name = re.sub(r'\([^)]*\)', ' ', name)
    name = re.sub(r'\s+[–-]\s+[A-Za-z ]{3,12}(?= Power Bank)', '', name)
    return re.sub(r'\s+', ' ', name).strip()


def _capacity(title):
    m = re.search(r'([\d,]+)\s*mAh', title, re.I)
    return int(m.group(1).replace(',', '')) if m else 0


def _power(description):
    m = re.search(r'([\d.]+)W advertised power', description or '', re.I)
    return float(m.group(1)) if m else 0.0


OFFERS = []
for _o in RAW:
    if not _o.get('sale_price'):
        continue
    OFFERS.append(dict(
        id=_o['id'], brand=_o['store_name'], slug=_o['store_slug'], name=clean_name(_o['title']), title=_o['title'],
        cap=_capacity(_o['title']), power=_power(_o.get('description')), price=int(_o['sale_price']),
        mrp=int(_o['original_price']) if _o.get('original_price') else 0,
        magnetic=bool(MAGNETIC.search(_o['title'])), wireless=bool(WIRELESS.search(_o['title'])), cable=bool(CABLE.search(_o['title'])),
    ))


def families(offers=None):
    """Collapse colour/variant listings into one row per brand model."""
    groups = {}
    for o in (OFFERS if offers is None else offers):
        groups.setdefault((o['brand'], o['name'].lower()), []).append(o)
    result = []
    for rows in groups.values():
        best = min(rows, key=lambda r: r['price'])
        result.append(dict(
            brand=best['brand'], slug=best['slug'], name=best['name'], cap=max(r['cap'] for r in rows), power=max(r['power'] for r in rows),
            low=best['price'], high=max(r['price'] for r in rows), variants=len(rows), mrp=best['mrp'],
            magnetic=any(r['magnetic'] for r in rows), wireless=any(r['wireless'] for r in rows), cable=any(r['cable'] for r in rows),
        ))
    return sorted(result, key=lambda f: (f['low'], f['name']))


FAMILIES = families()
BRANDS = sorted({o['brand'] for o in OFFERS})
BRAND_SLUG = {o['brand']: o['slug'] for o in OFFERS}


def pw(value):
    return f"{value:g}W" if value else 'Not stated'


def cp(value):
    return f"{value:,}mAh" if value else 'Not stated'


def table(headers, rows):
    lines = ['| ' + ' | '.join(headers) + ' |', '| ' + ' | '.join('---' for _ in headers) + ' |']
    lines += ['| ' + ' | '.join(str(c) for c in row) + ' |' for row in rows]
    return '\n'.join(lines)


def fam_table(fams, limit=10, with_brand=True):
    headers = (['Brand'] if with_brand else []) + ['Model', 'Capacity', 'Listed power', 'Lowest listed price', 'Listings']
    rows = []
    for f in fams[:limit]:
        rows.append(([f['brand']] if with_brand else []) + [f['name'], cp(f['cap']), pw(f['power']), inr(f['low']), str(f['variants'])])
    return table(headers, rows)


def stats(offers):
    prices = [o['price'] for o in offers]
    return dict(n=len(offers), models=len(families(offers)), lo=min(prices), hi=max(prices), med=int(statistics.median(prices)),
                brands=sorted({o['brand'] for o in offers}))


def count(pred):
    return sum(1 for o in OFFERS if pred(o))


def by_brand(offers):
    out = {}
    for o in offers:
        out.setdefault(o['brand'], []).append(o)
    return out


def brand_min_table(offers, cols=('Brand', 'Listings', 'Lowest listed price')):
    rows = []
    for brand, items in sorted(by_brand(offers).items(), key=lambda kv: min(i['price'] for i in kv[1])):
        rows.append([brand, str(len(items)), inr(min(i['price'] for i in items))])
    return table(list(cols), rows)


def and_join(items):
    items = list(items)
    return items[0] if len(items) == 1 else ', '.join(items[:-1]) + ' and ' + items[-1]
