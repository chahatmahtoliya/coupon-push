"""Create CouponPush CSVs from the supplied historical festival PDF, without DB writes.

Run from any directory: python -B c-scrapper/export_amazon_festival_pdf.py
Requires PyMuPDF. Prices remain historical observations, not a live-price check.
"""
from pathlib import Path
from datetime import datetime
from decimal import Decimal
import csv
import hashlib
import json
import re
import unicodedata
import fitz

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'c-scrapper/Great-Indian-Festival-Offer-Collection-b4ce42d1.pdf'
OUT = ROOT / 'c-scrapper/output'
STEM = 'amazon-great-indian-festival-2026-offers-2026-10-14'
STORE = 'Amazon Great Indian Festival 2026'
STORE_URL = 'https://www.amazon.in/events/greatindianfestival/'
COLUMNS = next(csv.reader((ROOT / 'c-scrapper/coupon-import-template.csv').open(encoding='utf-8-sig', newline='')))
EXTENDED = next(csv.reader((ROOT / 'admin/templates/festival-offers-template.csv').open(encoding='utf-8-sig', newline='')))
REVIEW = {25: 'Exact Apple Watch variant and reliable MRP are missing.',
          37: 'Browse collection only; no actual offer amount or deal price supplied.',
          54: 'Launch banner only; product naming conflicts and no offer price.',
          55: 'Unresolved link: no readable product title or price.',
          56: 'Unresolved link: no readable product title or price.',
          57: 'Unresolved link: no readable product title or price.',
          58: 'Apparel search page only; no identifiable product or offer.'}
COLLECTIONS = {1, 4, 33, 36, 37, 40, 52, 58}
BRANDS = {
  2:'Tizum',3:'Haier',5:'LEGO',6:'Sony',7:'ZEBRONICS',8:'WHOOP',9:'Huawei',10:'Acer',11:'Sony',
  12:'Samsung',13:'Logitech',14:'ULTRAHUMAN',15:'LG',16:'boAt',17:'Lenovo',18:'Havells',
  19:'Mamaearth',20:'Enigmatic Woodworks',21:'Razer',22:'Boldfit',23:'ASUS',24:'Samsung',25:'Apple',
  26:'Larah by Borosil',27:'Niyara',28:'Bombay Shaving Company',29:'JBL',30:'Safari',31:'Fytika',
  32:'Amazon Basics',34:'OnePlus',35:'Samsung',38:'Orient Electric',39:'Solimo',41:'Crystal',
  42:'Park Avenue',43:'WHOOP',44:'Acer',45:'PowerMax',46:'Solimo',47:'Presto',48:'The Derma Co',
  49:'Philips',50:'Gesto',51:'Cosmic Byte',53:'Thomas Scott',54:'REDMI',58:'Arrow',
}
HOME = {1,3,18,20,26,27,35,38,39,40,41,47,50}
BEAUTY = {19,28,31,42,48}
FASHION = {22,30,32,33,37,53,58}
COUPONS = {10:'Extra INR 300 Prime coupon advertised',16:'Extra INR 250 coupon advertised',
           20:'Extra 2% coupon advertised'}

def money(value):
    return Decimal(value.replace(',', ''))

def number(value):
    return '' if value is None else f'{value:.2f}'

def key(title):
    return re.sub(r'[^a-z0-9]+', ' ', unicodedata.normalize('NFKD', title).encode('ascii','ignore').decode().lower()).strip()

def product_id(url):
    match = re.search(r'/(?:dp|gp/product)/([A-Z0-9]{10})(?:[/?]|$)', url, re.I)
    return match[1].upper() if match else ''

def write_csv(name, rows, columns):
    path = OUT / name
    with path.open('w', encoding='utf-8', newline='') as handle:
        writer = csv.DictWriter(handle, fieldnames=columns, extrasaction='ignore')
        writer.writeheader(); writer.writerows(rows)
    return path

def read_entries():
    doc = fitz.open(SOURCE)
    chunks = []
    for page_number, page in enumerate(doc, 1):
        text = re.sub(r'^\s*CouponPush[^\n]*Historical offer collection[^\n]*$', '', page.get_text(sort=True), flags=re.M)
        chunks.append((page_number, text))
    entries = []
    for page, text in chunks:
        matches = list(re.finditer(r'^(\d{2})\. (.+)$', text, flags=re.M))
        for index, match in enumerate(matches):
            body = text[match.end():matches[index+1].start() if index+1<len(matches) else len(text)]
            body = body.split('Coverage and source note')[0]
            date = re.search(r'Shared: (\d+ [A-Za-z]+ 2026) \| Merchant: Amazon',body)
            assert date, (page, match.group(1))
            links = re.findall(r'https://link\.amazon/[A-Za-z0-9]+', body)
            assert links, match.group(1)
            base = re.search(r'Recorded deal: ₹([\d,.]+)',body)
            mrp = re.search(r'M\.R\.P\.: ₹([\d,.]+)',body)
            entries.append({'id':int(match.group(1)), 'title':match.group(2).strip(), 'page':page,
                'date':datetime.strptime(date.group(1),'%d %B %Y').date().isoformat(),
                'links':links, 'body':' '.join(body.split()),
                'sale':money(base.group(1)) if base else None,'mrp':money(mrp.group(1)) if mrp else None})
    assert [e['id'] for e in entries] == list(range(1,59))
    assert len({url for e in entries for url in e['links']}) == 59
    return entries

def make_row(entry, title=None, sale=None, mrp=None, brand=None, camera=False):
    eid = entry['id']; title = title or entry['title']
    sale = entry['sale'] if sale is None and not camera else sale
    mrp = entry['mrp'] if mrp is None and not camera else mrp
    shared = entry['date']; latest = shared
    if eid == 28:
        sale=Decimal('949'); latest='2026-09-23'
    if eid == 32:
        sale=Decimal('759'); latest='2026-09-23'
    assert sale is None or sale > 0
    assert mrp is None or sale is None or mrp >= sale
    collection = eid in COLLECTIONS and not camera
    row = {column:'' for column in EXTENDED}
    row.update(title=title,code='',coupon_type='offer' if eid in COUPONS else 'deal',
        discount_type='flat' if sale is not None and mrp is not None else 'percentage',
        discount_value=number(mrp-sale) if sale is not None and mrp is not None else '0',
        store=STORE,store_url=STORE_URL,
        category='Home & Kitchen' if eid in HOME else 'Beauty & Health' if eid in BEAUTY else
          'Fashion & Lifestyle' if eid in FASHION else 'Sports & Fitness' if eid in {45,46} else
          'Toys & Games' if eid==5 else 'Electronics',
        original_price=number(mrp),sale_price=number(sale),affiliate_link=entry['links'][-1] if eid==11 else entry['links'][0],
        is_featured='0',is_verified='0',is_exclusive='0',status='0',
        brand=brand or BRANDS.get(eid,''),coupon_label=COUPONS.get(eid,''),includes_bank_offer='0')
    if mrp is None and not collection and not camera:
        # Carry an explicit recorded percentage without reverse-engineering a missing MRP.
        recorded = re.search(r'(?:recorded|Recorded|confirmation recorded) (\d+)% off', entry['body'])
        if recorded:
            row['discount_type']='percentage'; row['discount_value']=recorded.group(1)
    # The PDF gives observation dates, not campaign start/expiry dates or a live review date.
    # Leave those fields and verification_method blank rather than inventing them.
    notes = re.sub(r'^Shared: .*? \| Merchant: Amazon\s*', '', entry['body'])
    prefix = f'Historical observation from {latest}; not a live-price check. '
    if collection:
        prefix += 'Collection offer; product and variant prices vary. '
        row['original_price']=''; row['sale_price']=''
    if camera:
        prefix += 'Individual camera pick from the shared collection; destination is a collection, not a product-specific URL. '
    if eid==28:
        prefix += 'Latest supplied price INR 949 on 23 September replaces the 20 September INR 999 observation. '
    if eid==32:
        prefix += 'Latest supplied price INR 759 on 23 September replaces the unavailable INR 370.36 observation. '
    row['description']=prefix+notes
    row['terms_conditions']=(f'Source: {SOURCE.name}, page {entry["page"]}, entry {eid:02d}; originally shared {shared}. '
        'Recorded in the PDF compiled 14 October 2026; not currently verified or checkout tested. '
        'Confirm seller, exact variant, stock, price, coupons, card eligibility and expiry before activation. '
        'No expiry or campaign-start date was supplied. MRP is a reference price, not proof of a usual selling price. '
        'Conditional bank discounts, cashback and coupons are not deducted from sale_price. '
        + notes)
    if mrp is not None and sale is not None:
        row['terms_conditions']+=' discount_value is the arithmetic difference between the recorded MRP and recorded sale price, not a separate coupon.'
    return row

def main():
    OUT.mkdir(parents=True,exist_ok=True)
    entries = read_entries(); rows=[]; review=[]; lineage=[]
    for entry in entries:
        if entry['id'] in REVIEW:
            review.append({'pdf_entry':entry['id'],'pdf_page':entry['page'],'title':entry['title'],
                'shared_date':entry['date'],'recorded_price':number(entry['sale']),
                'link':entry['links'][0],'reason':REVIEW[entry['id']]})
            continue
        row=make_row(entry); rows.append(row)
        lineage.append({'title':row['title'],'pdf_entry':entry['id'],'pdf_page':entry['page'],'links':entry['links']})
        if entry['id']==52:
            picks = re.findall(r'((?:Sony|Canon) .+?) ₹([\d,]+), M\.R\.P\. ₹([\d,]+)',entry['body'])
            assert len(picks)==5, picks
            for title, sale, mrp in picks:
                title=title.lstrip(';, ')
                camera=make_row(entry,title,money(sale),money(mrp),title.split()[0],camera=True)
                rows.append(camera)
                lineage.append({'title':camera['title'],'pdf_entry':52,'pdf_page':entry['page'],'links':entry['links'],'collection_destination':True})
    assert len(rows)==56 and len(review)==7
    assert len({(row['store'],key(row['title']),row['code']) for row in rows})==len(rows)
    assert all(row['sale_price'] not in ('999.00','370.36') for row in rows if row['title'].startswith(('Bombay Shaving','Amazon Basics suit')))
    # Compare only the same store and exact normalized title or actual product ASIN.
    # Related model names and shared category-collection URLs are not duplicates.
    old=list(csv.DictReader((ROOT/'imports/festival-stores/amazon-great-indian-festival-2026-offers-extended.csv').open(encoding='utf-8-sig',newline='')))
    removed=[]; retained=[]
    for before in old:
        match=next((after for after in rows if before['store']==after['store'] and
            (key(before['title'])==key(after['title']) or (product_id(before['affiliate_link']) and product_id(before['affiliate_link'])==product_id(after['affiliate_link'])))),None)
        if match: removed.append({'old_title':before['title'],'replacement_title':match['title'],'reason':'Same store and normalized title or product ASIN'})
        else: retained.append(before)
    write_csv(STEM+'.csv',rows,COLUMNS)
    write_csv(STEM+'-extended.csv',rows,EXTENDED)
    write_csv(STEM+'-merged.csv',retained+rows,COLUMNS)
    write_csv(STEM+'-merged-extended.csv',retained+rows,EXTENDED)
    write_csv(STEM+'-needs-review.csv',review,list(review[0]))
    audit={'pdf':str(SOURCE.relative_to(ROOT)),'pdf_sha256':hashlib.sha256(SOURCE.read_bytes()).hexdigest(),
       'pdf_entries':58,'unique_supplied_links':59,'import_rows':len(rows),'represented_pdf_entries':51,
       'october_entries':18,'september_entries':33,'camera_picks_added':5,'review_only_entries':len(review),
       'old_baseline_rows':len(old),'old_duplicates_removed':removed,'old_distinct_rows_retained':len(retained),
       'merged_rows':len(retained)+len(rows),
       'superseded_observations':[{'entry':28,'old_price':'999.00','new_price':'949.00','latest_date':'2026-09-23'},
          {'entry':32,'old_price':'370.36','new_price':'759.00','latest_date':'2026-09-23'}],
       'source_repeat_handling':'Sony WH-1000XM5 kept once with the later supplied link; both URLs retained in notes. Other repeated drops already merged in PDF.',
       'duplicates_rule':'Same store + normalized exact title or product ASIN. Similar family names are insufficient. Camera picks may intentionally share their collection URL.',
       'new_rows_status':'0 (inactive historical observations pending review); existing distinct row statuses preserved in merged export.',
       'not_changed':['Original baseline CSVs','Live database','Website catalog','Frontend source'], 'lineage':lineage}
    (OUT/(STEM+'-audit.json')).write_text(json.dumps(audit,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps({k:v for k,v in audit.items() if k not in ['lineage','pdf_sha256']},ensure_ascii=True,indent=2))

if __name__=='__main__': main()
