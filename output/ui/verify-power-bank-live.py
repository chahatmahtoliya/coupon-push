import json
import sys
from html.parser import HTMLParser
from urllib.error import HTTPError
from urllib.request import HTTPRedirectHandler, Request, build_opener

origin = 'https://couponpush.com'
target = origin + '/Power-Bank-Deals/'

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

class Page(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.in_head = False
        self.impact = []
        self.canonicals = []
        self.keywords = None
        self.h1 = 0
        self.feed(html)

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag == 'head': self.in_head = True
        if tag == 'meta' and attrs.get('name') == 'impact-site-verification':
            self.impact.append((self.in_head, attrs.get('value')))
        if tag == 'meta' and attrs.get('name') == 'keywords': self.keywords = attrs.get('content')
        if tag == 'link' and attrs.get('rel') == 'canonical': self.canonicals.append(attrs.get('href'))
        if tag == 'h1': self.h1 += 1

    def handle_endtag(self, tag):
        if tag == 'head': self.in_head = False

def fetch(path):
    request = Request(origin + path, headers={'User-Agent':'Mozilla/5.0 CouponPush release verification','Cache-Control':'no-cache'})
    try:
        response = build_opener(NoRedirect).open(request, timeout=45)
    except HTTPError as error:
        response = error
    with response:
        return response.status, dict(response.headers), response.read().decode('utf-8', errors='replace')

results = []
for path in ['/', '/Power-Bank-Deals/', '/category/power-banks/', '/power-bank-deals/', '/sitemap-categories.xml', '/categories/', '/blog/top-5-power-bank-deals-india']:
    status, headers, body = fetch(path)
    row = {'path':path, 'status':status}
    if path in ['/category/power-banks/', '/power-bank-deals/']:
        row['location'] = headers.get('Location') or headers.get('location')
        assert status == 301 and row['location'] == target, row
    else:
        assert status == 200, row
    if path == '/':
        page = Page(body)
        assert page.impact == [(True, 'bf4a5f51-71b4-42eb-902b-42d06ad4bbcf')], page.impact
        row['impact_verification_in_head'] = True
    if path == '/Power-Bank-Deals/':
        page = Page(body)
        assert page.canonicals == [target] and page.keywords == 'Power Bank Deals' and page.h1 == 1
        row['canonical'] = target
        row['keyword'] = page.keywords
    if path == '/sitemap-categories.xml':
        assert target in body and '/category/power-banks/' not in body
        row['new_url_in_sitemap'] = True
    if path in ['/categories/', '/blog/top-5-power-bank-deals-india']:
        assert '/Power-Bank-Deals/' in body and '/category/power-banks/' not in body
        row['new_internal_links'] = True
    results.append(row)

from datetime import datetime, timezone
report = {'status':'live_verified', 'commit':sys.argv[1], 'verified_at':datetime.now(timezone.utc).isoformat(), 'checks':results}
from pathlib import Path
Path('D:/Cpush/output/ui/power-bank-slug-live-2026-10-25.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps(report,indent=2))
