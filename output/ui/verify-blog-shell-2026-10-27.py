import json
from pathlib import Path
from playwright.sync_api import sync_playwright

OUTPUT = Path(__file__).parent
BASE = 'http://127.0.0.1:8767'
ARTICLE = '/blog/top-5-power-bank-deals-india'
results = []
with sync_playwright() as p:
    browser = p.chromium.launch()
    for width in (1440, 900, 390):
        page = browser.new_page(viewport={'width': width, 'height': 900}, device_scale_factor=1)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        for route in ('/', '/blog/', ARTICLE, '/blog/articles/myntra-first-order-coupon/'):
            response = page.goto(BASE + route, wait_until='domcontentloaded')
            assert response.status == 200, (route, response.status)
            page.evaluate('Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,4000))])')
            assert page.locator('header.cp-header').count() == 1
            assert page.locator('footer.cp-footer').count() == 1
            assert page.locator('.cp-header img').first.get_attribute('alt') == 'CouponPush'
            metrics = page.evaluate('''() => ({
              headerHeight: document.querySelector('.cp-header').getBoundingClientRect().height,
              headerBackground: getComputedStyle(document.querySelector('.cp-header')).backgroundColor,
              logoWidth: document.querySelector('.cp-header img').getBoundingClientRect().width,
              footerColumns: getComputedStyle(document.querySelector('.cp-footer-grid')).gridTemplateColumns,
              footerBackground: getComputedStyle(document.querySelector('.cp-footer')).backgroundColor,
              overflow: document.documentElement.scrollWidth > innerWidth,
              underlinedFooterLinks: [...document.querySelectorAll('.cp-footer a')].filter(a=>getComputedStyle(a).textDecorationLine.includes('underline')).length
            })''')
            assert not metrics['overflow'], (width, route, metrics)
            # The homepage export is refreshed at the end of the production build.
            if route != '/':
                assert metrics['underlinedFooterLinks'] == 0, (route, metrics)
                assert metrics['headerBackground'] == 'rgb(255, 255, 255)'
                for key in ('headerHeight', 'logoWidth', 'footerColumns', 'footerBackground'):
                    assert metrics[key] == homepage[key], (width, route, key, metrics[key], homepage[key])
                link = page.locator('.cp-footer-col a').first
                link.hover()
                assert link.evaluate("a=>getComputedStyle(a).textDecorationLine") == 'none'
            else:
                homepage = metrics
            if route == ARTICLE:
                assert page.locator('.article-pagination a').count() == 2
                page.evaluate('scrollTo(0,0)')
                page.screenshot(path=str(OUTPUT / f'blog-article-{width}-2026-10-27.png'))
                page.locator('.article-pagination').screenshot(path=str(OUTPUT / f'blog-navigation-{width}-2026-10-27.png'))
                page.locator('.cp-footer').screenshot(path=str(OUTPUT / f'blog-footer-{width}-2026-10-27.png'))
                if width == 1440:
                    page.locator('.nav-dropdown').hover()
                    page.wait_for_timeout(300)
                    menu_item = page.locator('.dropdown-item-v2').first
                    assert menu_item.is_visible()
                    assert menu_item.evaluate('''a => {
                      const r=a.getBoundingClientRect();
                      return a.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
                    }'''), 'Category dropdown is clipped or covered'
                    next_link = page.locator('.article-pagination a[rel=next]')
                    next_url = next_link.get_attribute('href')
                    next_link.click()
                    page.wait_for_url(BASE + next_url)
                    assert page.locator('.article-pagination a[rel=prev]').get_attribute('href') == ARTICLE
                    page.goto(BASE + ARTICLE, wait_until='domcontentloaded')
                    page.locator('#site-search').fill('power bank')
                    page.locator('.cp-search button').click()
                    page.wait_for_url('**/search/?q=power%20bank')
                else:
                    page.locator('.cp-menu-button').click()
                    drawer = page.locator('#mobile-navigation-dialog')
                    assert drawer.is_visible()
                    assert page.locator('.cp-menu-button').get_attribute('aria-expanded') == 'true'
                    assert page.evaluate('document.body.style.overflow') == 'hidden'
                    page.keyboard.press('Tab')
                    page.keyboard.press('Escape')
                    assert not drawer.is_visible()
                    assert page.locator('.cp-menu-button').evaluate('n=>n===document.activeElement')
            results.append({'width': width, 'route': route, **metrics})
        assert not errors, errors
        page.close()
    browser.close()
(OUTPUT / 'blog-shell-verification-2026-10-27.json').write_text(json.dumps(results, indent=2), encoding='utf-8')
print(f'Passed {len(results)} desktop/tablet/mobile page checks, header/footer parity, footer links, article navigation, search and mobile menu.')
