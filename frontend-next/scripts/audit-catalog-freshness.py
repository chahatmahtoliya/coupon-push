"""Report catalog maintenance risks without changing offers or indexability.

This audits the local export snapshot, not Google indexing or merchant checkout.
An absent expiry is date-eligible inventory, never proof of an active promotion.
"""
import argparse
import csv
import datetime as dt
import json
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
PRIORITY_STORES = {
    'deconstruct', 'snitch', 'pilgrim', 'newme', 'foxtale', 'plum',
    'cetaphil-coupon-code', 'kapiva-coupon-code',
}


def date_value(value):
    if not value:
        return None
    return dt.date.fromisoformat(str(value)[:10])


def disabled(value):
    return str(value).strip().lower() in {'0', 'false', 'no'}


def source_is_valid(value):
    try:
        parsed = urlparse(value or '')
        return parsed.scheme in {'http', 'https'} and bool(parsed.hostname) and not parsed.username and not parsed.password
    except ValueError:
        return False


def audit_store(slug, data, today, max_age):
    coupons = data.get('coupons', [])
    eligible, expired, scheduled, inactive, invalid_dates = [], [], [], [], []
    for coupon in coupons:
        if disabled(coupon.get('status', 1)):
            inactive.append(coupon.get('id'))
            continue
        try:
            start = date_value(coupon.get('start_date'))
            end = date_value(coupon.get('expiry_date'))
            if start and end and end < start:
                raise ValueError('Expiry precedes start')
        except ValueError:
            invalid_dates.append(coupon.get('id'))
            continue
        if end and end < today:
            expired.append(coupon.get('id'))
        elif start and start > today:
            scheduled.append(coupon.get('id'))
        else:
            eligible.append(coupon)

    stale, missing_review, no_expiry, expiring, missing_source = [], [], [], [], []
    for coupon in eligible:
        cid = coupon.get('id')
        try:
            checked = date_value(coupon.get('checked_at'))
        except ValueError:
            checked = None
        if checked is None or checked > today:
            missing_review.append(cid)
        elif (today - checked).days > max_age:
            stale.append(cid)
        if not source_is_valid(coupon.get('source_url')):
            missing_source.append(cid)
        expiry = date_value(coupon.get('expiry_date'))
        if not expiry:
            no_expiry.append(cid)
        elif (expiry - today).days <= 7:
            expiring.append(cid)

    priority = slug in PRIORITY_STORES
    issues = []
    if not eligible:
        issues.append('empty_inventory')
    if stale:
        issues.append('review_overdue')
    if missing_review:
        issues.append('missing_or_invalid_review_date')
    if missing_source:
        issues.append('missing_or_invalid_source')
    if expiring:
        issues.append('expires_within_7_days')
    if invalid_dates:
        issues.append('invalid_offer_dates')
    return {
        'slug': slug, 'url': f'https://couponpush.com/store/{slug}/',
        'priority_store': priority, 'total': len(coupons),
        'date_eligible': len(eligible), 'expired': len(expired),
        'scheduled': len(scheduled), 'inactive': len(inactive),
        'review_overdue': len(stale), 'missing_review': len(missing_review),
        'missing_source': len(missing_source), 'unknown_expiry': len(no_expiry),
        'expiring_soon': len(expiring), 'issues': issues,
        'coupon_ids': {'expired': expired, 'review_overdue': stale,
                       'missing_review': missing_review, 'missing_source': missing_source,
                       'expiring_soon': expiring, 'invalid_dates': invalid_dates},
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--snapshot', type=Path, default=ROOT / 'src/data/deployed-snapshot.json')
    parser.add_argument('--output-dir', type=Path, default=ROOT.parent / 'output/seo')
    parser.add_argument('--as-of', type=dt.date.fromisoformat, default=dt.date.today())
    parser.add_argument('--max-review-age', type=int, default=7, help='Editorial policy in days, not a search-engine requirement')
    parser.add_argument('--strict', action='store_true', help='Exit 1 for priority-store maintenance blockers')
    args = parser.parse_args()
    if args.max_review_age < 0:
        parser.error('--max-review-age must be non-negative')
    snapshot = json.loads(args.snapshot.read_text(encoding='utf-8-sig'))
    aliases = json.loads((ROOT / 'src/data/store-redirects.json').read_text(encoding='utf-8'))
    stores = [audit_store(slug, data, args.as_of, args.max_review_age)
              for slug, data in snapshot['stores'].items() if slug not in aliases]
    stores.sort(key=lambda row: (not row['priority_store'], bool(row['date_eligible']), row['slug']))
    missing_priority = sorted(PRIORITY_STORES - {row['slug'] for row in stores})
    blockers = [row['slug'] for row in stores if row['priority_store'] and any(
        issue != 'expires_within_7_days' for issue in row['issues'])]
    summary = {
        'stores_checked': len(stores), 'empty_stores': sum(row['date_eligible'] == 0 for row in stores),
        'priority_empty_stores': [row['slug'] for row in stores if row['priority_store'] and row['date_eligible'] == 0],
        'priority_maintenance_blockers': blockers, 'missing_priority_stores': missing_priority,
    }
    report = {
        'as_of': args.as_of.isoformat(), 'source': str(args.snapshot.resolve()),
        'snapshot_captured_at': snapshot.get('capturedAt'),
        'store_refreshes': snapshot.get('storeRefreshes', {}),
        'max_review_age_days': args.max_review_age,
        'scope': 'Local snapshot only; no offer source or checkout revalidation. Unknown expiry is not evidence of freshness.',
        'summary': summary, 'stores': stores,
    }
    args.output_dir.mkdir(parents=True, exist_ok=True)
    prefix = args.output_dir / f'catalog-freshness-{args.as_of}'
    prefix.with_suffix('.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
    columns = [key for key in stores[0] if key != 'coupon_ids'] if stores else ['slug', 'issues']
    with prefix.with_suffix('.csv').open('w', newline='', encoding='utf-8-sig') as file:
        writer = csv.DictWriter(file, fieldnames=columns, extrasaction='ignore')
        writer.writeheader()
        for row in stores:
            writer.writerow({**row, 'issues': '; '.join(row['issues'])})
    print(json.dumps({**summary, 'report': str(prefix.with_suffix('.json'))}, indent=2))
    return int(args.strict and bool(blockers or missing_priority))


if __name__ == '__main__':
    raise SystemExit(main())
