import csv
import json
import re
from collections import Counter
from datetime import date
from decimal import Decimal
from pathlib import Path
from urllib.parse import urlsplit

root = Path('D:/Cpush')
folder = root / 'imports/hostinger-india-2026-10-23'
report_folder = root / 'output/hostinger-india-2026-10-23'
snapshot = json.loads((root / 'frontend-next/src/data/deployed-snapshot.json').read_text(encoding='utf-8'))
categories = {c['name'] for c in snapshot['categoriesPage']['initialCategories']}

def load(filename, headers):
    target = folder / filename
    with target.open(encoding='utf-8-sig', newline='') as stream:
        reader = csv.reader(stream, strict=True)
        rows = list(reader)
    assert rows[0] == headers, (filename, 'header order')
    assert all(len(row) == len(headers) for row in rows), (filename, 'row width')
    assert b'\r\n' in target.read_bytes(), (filename, 'CRLF')
    for row in rows[1:]:
        for cell in row:
            assert not cell.startswith(('=', '+', '-', '@', '\t', '\r')), (filename, 'formula prefix')
    return [dict(zip(headers, row)) for row in rows[1:]]

def php_columns(path, const):
    text = (root / path).read_text(encoding='utf-8')
    body = re.search(r'const ' + const + r' = \[(.*?)\];', text, re.S).group(1)
    return re.findall(r"'([^']+)'", body)

store_columns = php_columns('admin/includes/store-import.php', 'STORE_IMPORT_COLUMNS')
offer_columns = php_columns('admin/includes/coupon-import.php', 'COUPON_IMPORT_COLUMNS')
extended_columns = php_columns('includes/festival-store-fields.php', 'COUPON_FESTIVAL_COLUMNS')
stores = load('hostinger-store-seo.csv', store_columns)
offers = load('hostinger-offers-with-evidence.csv', offer_columns + extended_columns)
standard = load('hostinger-offers-standard.csv', offer_columns)
assert len(stores) == 1 and len(offers) == len(standard) == 22
store = stores[0]
assert store['slug'] == 'hostinger'
assert store['rating'] == str(snapshot['stores']['hostinger']['store']['rating'])
assert store['category'] in categories
assert 1 <= Decimal(store['rating']) <= 5
assert all(store[key] for key in ['name', 'slug', 'website_url', 'category', 'short_description', 'description', 'h1_suffix', 'meta_title', 'meta_description', 'about_content', 'howto_content', 'terms_content'])
for key, limit in {'name':100, 'slug':100, 'category':100, 'website_url':255, 'affiliate_url':500, 'short_description':255, 'h1_suffix':150, 'meta_title':255, 'meta_description':320}.items():
    assert len(store[key].encode()) <= limit, key
assert '8th street' not in ' '.join(store.values()).lower()
assert 'verified promo' not in ' '.join(store.values()).lower()

by_title = {}
for row, legacy in zip(offers, standard):
    assert {key:row[key] for key in offer_columns} == legacy
    assert row['title'] not in by_title
    by_title[row['title']] = row
    assert row['title'] and len(row['title'].encode()) <= 255
    assert row['store'] == 'Hostinger' and row['category'] in categories
    assert row['coupon_type'] == 'deal' and row['code'] == ''
    assert row['discount_type'] in ('flat', 'percentage')
    assert Decimal(row['discount_value']) >= 0
    if row['discount_type'] == 'percentage':
        assert Decimal(row['discount_value']) <= 100
    for key in ['is_featured', 'is_verified', 'is_exclusive', 'status', 'includes_bank_offer']:
        assert row[key] in ('0', '1')
    assert row['is_verified'] == row['is_exclusive'] == row['includes_bank_offer'] == '0'
    assert row['verification_method'] == 'merchant_advertised'
    assert row['checked_at'] == '2026-10-23'
    for key in ['source_url', 'affiliate_link', 'store_url']:
        parsed = urlsplit(row[key])
        assert parsed.scheme == 'https' and parsed.netloc == 'www.hostinger.com'
        assert parsed.path.startswith('/in/')
    assert row['source_url'] in row['terms_conditions']
    for key in ['original_price', 'sale_price']:
        assert not row[key] or Decimal(row[key]) >= 0
    for key in ['start_date', 'expiry_date', 'checked_at']:
        if row[key]:
            assert date.fromisoformat(row[key]).isoformat() == row[key]
    if row['category'] == 'Domain Registration':
        assert row['start_date'] == '2026-10-19' and row['expiry_date'] == '2026-12-14'
        assert row['original_price'] == row['sale_price'] == ''
        assert 'first year' in row['title'] and '3-year' in row['terms_conditions']
    else:
        assert row['start_date'] == row['expiry_date'] == ''
    if row['category'] == 'VPS Hosting':
        assert row['original_price'] == row['sale_price'] == ''

# Independent checks of term-total serialization and the observed plan values.
expected_totals = [
    (399 * 48, 69 * 48), (679 * 48, 139 * 48), (799 * 48, 199 * 48), (1699 * 48, 599 * 48),
    (None, None), (None, None), (None, None), (None, None),
    (149 * 48, 29 * 48), (199 * 48, 49 * 48), (299 * 48, 79 * 48),
    (4999 * 24, 2499 * 24), (999 * 12, 399 * 12), (1999 * 24, 429 * 24),
    (329 * 12, 129 * 12), (899 * 12, 599 * 12),
    *[(None, None)] * 6,
]
for row, (regular, intro) in zip(offers, expected_totals):
    assert (Decimal(row['original_price']) if row['original_price'] else None) == regular
    assert (Decimal(row['sale_price']) if row['sale_price'] else None) == intro

results = {
    'result':'passed', 'store_rows':len(stores), 'offer_rows':len(offers),
    'source_scope':'www.hostinger.com/in/ only for all offer URLs',
    'checked_at':'2026-10-23',
    'categories':dict(Counter(row['category'] for row in offers)),
    'checks':['repository PHP constant headers', 'CSV parse and column counts', 'legacy/extended equality', 'unique titles', 'required SEO fields and length limits', 'existing store slug and rating', 'existing category names', 'types, flags and enums', 'dates and domain campaign scope', 'no formula prefixes', 'independent introductory term totals', 'official India source links on every row'],
    'native_php_importer':'not run: PHP unavailable; use deployed Validate mode before import',
    'publication':'not imported or published',
}
(report_folder / 'validation.json').write_text(json.dumps(results,indent=2),encoding='utf-8')
print(json.dumps(results,indent=2))
