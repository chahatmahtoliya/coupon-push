import json
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path

release = Path(sys.argv[1])
frontend = release / 'frontend-next'
out = frontend / 'out'
canonical = 'https://couponpush.com/Power-Bank-Deals/'

class Page(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.canonical = []
        self.meta = {}
        self.h1 = 0
        self.summaries = 0
        self.in_head = False
        self.impact = []
        self.feed(html)

    def handle_starttag(self, tag, attributes):
        attributes = dict(attributes)
        if tag == 'head': self.in_head = True
        if tag == 'meta' and attributes.get('name') == 'impact-site-verification':
            self.impact.append((self.in_head, attributes.get('value')))
        if tag == 'link' and attributes.get('rel') == 'canonical':
            self.canonical.append(attributes.get('href'))
        if tag == 'meta':
            self.meta[attributes.get('name', attributes.get('property'))] = attributes.get('content')
        if tag == 'h1': self.h1 += 1
        if tag == 'summary': self.summaries += 1

    def handle_endtag(self, tag):
        if tag == 'head': self.in_head = False

html = (out / 'Power-Bank-Deals/index.html').read_text(encoding='utf-8')
page = Page(html)
assert page.canonical == [canonical]
assert page.meta['og:url'] == canonical
assert page.meta['keywords'] == 'Power Bank Deals'
assert page.h1 == 1 and '<h1>Power Bank Deals</h1>' in html
assert 'noindex' not in page.meta.get('robots', '')
old = subprocess.check_output(['git','show','HEAD:frontend-next/out/category/power-banks/index.html'], cwd=release).decode('utf-8')
assert page.summaries == Page(old).summaries >= 13
assert '/category/power-banks/' not in html
assert not (out / 'category/power-banks/index.html').exists()
sitemap = (out / 'sitemap-categories.xml').read_text(encoding='utf-8')
assert canonical in sitemap and '/category/power-banks/' not in sitemap
for category_alias in ('/category/power-banks', '/category/power-banks/'):
    assert f'{category_alias} /Power-Bank-Deals/ 301' in (out / '_redirects').read_text(encoding='utf-8')
old_files = subprocess.check_output(['git','ls-tree','-r','--name-only','HEAD','--','frontend-next/out'], cwd=release).decode().splitlines()
missing = [file for file in old_files if file.endswith('.html') and not (release / file).is_file()]
assert missing == ['frontend-next/out/category/power-banks/index.html'], missing
assert subprocess.check_output(['git','diff','--numstat','--','frontend-next/src/data/deployed-snapshot.json'], cwd=release) == b''
assert (out / 'canonical-origin.mjs').read_bytes() == (frontend / 'public/canonical-origin.mjs').read_bytes()
home = Page((out / 'index.html').read_text(encoding='utf-8'))
assert home.impact == [(True, 'bf4a5f51-71b4-42eb-902b-42d06ad4bbcf')], home.impact
result = {'status':'passed', 'canonical':canonical, 'keyword':page.meta['keywords'], 'preserved_faq_count':page.summaries, 'removed_html':missing, 'catalog_changed':False, 'old_url_redirect':301, 'impact_home_head_tag':True}
(Path('D:/Cpush/output/ui/power-bank-slug-export-check-2026-10-25.json')).write_text(json.dumps(result,indent=2),encoding='utf-8')
print(json.dumps(result,indent=2))
