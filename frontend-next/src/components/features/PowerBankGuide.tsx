import Link from '@/components/common/SiteLink';
import { getPowerBankFaqs, POWER_BANK_BRAND_GUIDES, POWER_BANK_TOPIC_GUIDES } from '@/lib/power-bank-content';
import { capacity, listedPower, money } from '@/lib/power-bank-shopping';
import type { Coupon } from '@/types';

type Brand = { name: string; slug: string; count: number };

function budgetBands(offers: Coupon[]) {
    const priced = offers.filter(o => typeof o.sale_price === 'number' && o.sale_price > 0);
    return [
        { label: 'Under ₹1,000', count: priced.filter(o => o.sale_price! < 1000).length, href: '/blog/power-bank-deals-under-1000' },
        { label: '₹1,000 to ₹1,999', count: priced.filter(o => o.sale_price! >= 1000 && o.sale_price! < 2000).length, href: '/blog/power-bank-deals-under-2000' },
        { label: '₹2,000 to ₹2,999', count: priced.filter(o => o.sale_price! >= 2000 && o.sale_price! < 3000).length, href: '/blog/power-bank-deals-under-2000' },
        { label: '₹3,000 and above', count: priced.filter(o => o.sale_price! >= 3000).length, href: '/blog/premium-power-bank-deals-above-3000' },
    ];
}

function capacityBands(offers: Coupon[]) {
    const rows = [
        { label: 'Up to 8,000mAh', test: (c: number) => c > 0 && c <= 8000, href: '/blog/5000mah-mini-power-bank-deals-india' },
        { label: '10,000mAh', test: (c: number) => c === 10000 || c === 12000, href: '/blog/best-10000mah-power-bank-deals-india' },
        { label: '15,000 to 20,000mAh', test: (c: number) => c >= 15000 && c <= 20000, href: '/blog/20000mah-power-bank-deals-india' },
        { label: '25,000mAh and above', test: (c: number) => c >= 25000, href: '/blog/high-capacity-power-bank-deals-25000mah-and-above' },
    ];
    return rows.map(row => {
        const matches = offers.filter(o => typeof o.sale_price === 'number' && o.sale_price > 0 && row.test(capacity(o)));
        return { label: row.label, count: matches.length, from: matches.length ? Math.min(...matches.map(o => o.sale_price!)) : 0, href: row.href };
    });
}

export function PowerBankGuide({ offers, brands, onSelectBrand }: {
    offers: Coupon[];
    brands: Brand[];
    onSelectBrand: (slug: string) => void;
}) {
    const faqs = getPowerBankFaqs(offers, brands);
    const bands = budgetBands(offers);
    const caps = capacityBands(offers);
    const fastCount = offers.filter(o => listedPower(o) >= 20).length;
    return <section className="cp-power-bank-guide" aria-labelledby="power-bank-guide-title">
        <h2 id="power-bank-guide-title">How to compare power bank deals</h2>
        <p>A lower price is useful only when the charger fits your needs. Compare the exact model, capacity, charging output and included accessories before choosing a power bank offer. The listings above include prices and discounts advertised by the listed stores; confirm the final price and availability on the seller’s page.</p>
        <div className="cp-power-bank-guide-columns">
            <div><h3>Choose your capacity</h3><p>Compare 10,000mAh and 20,000mAh power banks by their dimensions and weight as well as capacity. A larger number alone does not tell you how many full phone charges to expect. Check the manufacturer’s specifications for the exact model.</p></div>
            <div><h3>Check charging compatibility</h3><p>Look for the output wattage, supported charging protocols and ports your phone or other device needs. A USB-C port may support input, output or both. Check whether a suitable cable is included in the price.</p></div>
            <div><h3>Compare the final price</h3><p>Check delivery charges, seller details, warranty and return terms. A bank offer, minimum order value or coupon may change the payable amount. Compare the same model and capacity across sellers, rather than relying on the discount percentage alone.</p></div>
        </div>

        <div className="cp-power-bank-bands">
            <h2>Power bank deals by budget</h2>
            <p>Pick a ceiling you will pay at checkout, then compare capacity and charging output inside it.</p>
            <ul>{bands.map(band => <li key={band.label}><Link href={band.href}>{band.label}</Link>: {band.count} {band.count === 1 ? 'listing' : 'listings'}</li>)}</ul>
            <h2>Power bank deals by capacity</h2>
            <p>Capacity decides how long the power bank lasts between recharges, but it also decides weight and size. The smaller the number, the easier it is to carry every day.</p>
            <ul>{caps.map(cap => <li key={cap.label}><Link href={cap.href}>{cap.label}</Link>: {cap.count} {cap.count === 1 ? 'listing' : 'listings'}{cap.from ? `, from ${money(cap.from)}` : ''}</li>)}</ul>
            <h2>Fast charging and special features</h2>
            <p>{fastCount} listings advertise 20W or more. Look for 22.5W for everyday fast charging, 65W or more if you want to charge a laptop, and a magnetic or built-in cable model if you dislike carrying a separate cable.</p>
        </div>

        {brands.length > 0 && <div className="cp-power-bank-brands"><h2>Explore power bank brands</h2><p>Narrow the current offers to a brand you want to compare, or open the brand guide for the full lineup, price range and buying notes.</p><div>{brands.map(brand => <button type="button" key={brand.slug} onClick={() => onSelectBrand(brand.slug)}>{brand.name}<span>{brand.count} offers</span></button>)}</div>
            <ul className="cp-power-bank-brand-guides">{brands.filter(brand => POWER_BANK_BRAND_GUIDES[brand.slug]).map(brand => <li key={brand.slug}><Link href={`/blog/${POWER_BANK_BRAND_GUIDES[brand.slug]}`}>{brand.name} power bank deals guide</Link></li>)}</ul></div>}

        <div className="cp-power-bank-faq" id="power-bank-faq"><h2>Power bank deals: common questions</h2>
            <p>Find a charger that fits your budget and the way you use your phone. Prices below reflect the current listings; the seller’s checkout determines the amount you pay.</p>
            {faqs.map(faq => <details key={faq.q}><summary>{faq.q}</summary><p>{faq.a}</p></details>)}
            <p>Charging references: <a href="https://www.anker.com/uk/blogs/power-banks/10000-vs-20000-power-bank">Anker’s capacity guide</a> and <a href="https://www.usb.org/sites/default/files/usb_type-c_language_product_and_packaging_guidelines_20230320.pdf">USB-IF’s USB-C guidance</a>.</p>
        </div>
        <nav className="cp-power-bank-related" aria-label="Related buying guides and shopping pages">
            {POWER_BANK_TOPIC_GUIDES.map(guide => <Link key={guide.slug} href={`/blog/${guide.slug}`}>{guide.label}</Link>)}
            <Link href="/category/electronics/">Explore electronics deals</Link><Link href="/deals/">Browse product deals</Link><Link href="/stores/">Find a store</Link>
        </nav>
    </section>;
}
