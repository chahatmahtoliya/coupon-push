import { capacity, listedPower, money } from '@/lib/power-bank-shopping';
import type { Coupon } from '@/types';

export type PowerBankFaq = { q: string; a: string };
export type PowerBankBrand = { name: string; slug: string; count: number };

/** Editorial guides under /blog/ that support the Power Bank Deals hub. */
export const POWER_BANK_BRAND_GUIDES: Record<string, string> = {
    ambrane: 'ambrane-power-bank-deals',
    lapcare: 'lapcare-power-bank-deals',
    'nu-republic': 'nu-republic-power-bank-deals',
    pebble: 'pebble-power-bank-deals',
    portronics: 'portronics-power-bank-deals',
    ptron: 'ptron-power-bank-deals',
    spigen: 'spigen-power-bank-deals',
    stuffcool: 'stuffcool-power-bank-deals',
    ugreen: 'ugreen-power-bank-deals',
    urbn: 'urbn-power-bank-deals',
    zebronics: 'zebronics-power-bank-deals',
};

export const POWER_BANK_TOPIC_GUIDES: { slug: string; label: string }[] = [
    { slug: 'how-to-choose-a-power-bank-india', label: 'How to choose a power bank' },
    { slug: 'power-bank-deals-under-1000', label: 'Power bank deals under ₹1,000' },
    { slug: 'power-bank-deals-under-2000', label: 'Power bank deals under ₹2,000' },
    { slug: 'premium-power-bank-deals-above-3000', label: 'Premium power banks above ₹3,000' },
    { slug: '5000mah-mini-power-bank-deals-india', label: '5,000mAh mini power banks' },
    { slug: 'best-10000mah-power-bank-deals-india', label: '10,000mAh power bank deals' },
    { slug: '20000mah-power-bank-deals-india', label: '20,000mAh power bank deals' },
    { slug: 'high-capacity-power-bank-deals-25000mah-and-above', label: '25,000mAh and above' },
    { slug: 'fast-charging-power-bank-deals-22-5w', label: 'Fast-charging 22.5W power banks' },
    { slug: '65w-laptop-power-bank-deals-india', label: '65W laptop power banks' },
    { slug: 'magnetic-wireless-power-bank-deals-india', label: 'Magnetic and wireless power banks' },
    { slug: 'power-bank-with-built-in-cable-deals-india', label: 'Power banks with a built-in cable' },
    { slug: 'power-bank-brands-compared-india', label: 'Power bank brands compared' },
    { slug: 'power-bank-mrp-vs-sale-price-india', label: 'MRP vs sale price: how big are the discounts?' },
    { slug: '10000mah-vs-20000mah-power-bank-deals', label: '10,000mAh vs 20,000mAh' },
    { slug: '20w-vs-30w-fast-charging-power-bank-deals', label: '20W vs 30W charging' },
    { slug: 'wireless-vs-wired-power-bank-deals', label: 'Wireless vs wired' },
    { slug: 'amazon-vs-flipkart-power-bank-deals', label: 'Brand store vs marketplace' },
];

export function powerBankBrands(offers: Coupon[]): PowerBankBrand[] {
    const map = new Map<string, PowerBankBrand>();
    for (const offer of offers) {
        const current = map.get(offer.store_slug);
        map.set(offer.store_slug, { name: offer.store_name, slug: offer.store_slug, count: (current?.count || 0) + 1 });
    }
    return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** Collapse colour/variant listings into one model name. */
function modelName(offer: Coupon) {
    return offer.title.replace(/ - .* Deal$/, '').replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
}

const median = (values: number[]) => {
    const sorted = [...values].sort((a, b) => a - b);
    return sorted.length ? sorted[Math.floor((sorted.length - 1) / 2)] : 0;
};

export function getPowerBankFaqs(offers: Coupon[], brands: PowerBankBrand[]): PowerBankFaq[] {
    const priced = offers.filter(o => typeof o.sale_price === 'number' && Number.isFinite(o.sale_price) && o.sale_price > 0);
    const cheapest = priced.reduce<Coupon | null>((low, o) => !low || o.sale_price! < low.sale_price! ? o : low, null);
    const cheapestName = cheapest?.title.replace(` - ${cheapest.store_name} Deal`, '');
    const under1000 = priced.filter(o => o.sale_price! < 1000);
    const codeCount = offers.filter(o => o.code?.trim()).length;
    const models = new Set(offers.map(o => `${o.store_slug}|${modelName(o)}`)).size;
    const highest = priced.reduce((max, o) => Math.max(max, o.sale_price!), 0);
    const magnetic = priced.filter(o => /magnet|magsafe|qi2|\bmag\b|magclick|magflow/i.test(o.title));
    const laptop = priced.filter(o => listedPower(o) >= 65);
    const tenK = priced.filter(o => capacity(o) === 10000).sort((a, b) => a.sale_price! - b.sale_price!)[0];
    const twentyK = priced.filter(o => capacity(o) === 20000).sort((a, b) => a.sale_price! - b.sale_price!)[0];
    const discounted = priced.filter(o => o.original_price && o.original_price > o.sale_price!);
    const avgDiscount = discounted.length ? Math.round(discounted.reduce((s, o) => s + (1 - o.sale_price! / o.original_price!), 0) / discounted.length * 100) : 0;
    const byBrand = new Map<string, { name: string; prices: number[] }>();
    for (const o of priced) {
        const entry = byBrand.get(o.store_slug) || { name: o.store_name, prices: [] };
        entry.prices.push(o.sale_price!);
        byBrand.set(o.store_slug, entry);
    }
    const brandStats = [...byBrand.values()].map(b => ({ name: b.name, min: Math.min(...b.prices), median: median(b.prices) }));
    const lowestBrand = [...brandStats].sort((a, b) => a.min - b.min)[0];
    const lowestMedian = [...brandStats].sort((a, b) => a.median - b.median)[0];
    const brandNames = brands.slice(0, 6).map(b => b.name).join(', ');

    return [
        { q: 'Which power bank should I buy for everyday phone use?', a: 'Start with a 10,000mAh model for commuting and everyday phone backup. Choose one with charging output compatible with your phone and a size you are comfortable carrying. A 20,000mAh model makes more sense if you regularly need extra reserve power or charge several devices.' },
        { q: 'How many power bank deals does CouponPush list?', a: offers.length ? `CouponPush currently lists ${offers.length} power bank offers from ${brands.length} brands, covering about ${models} distinct models. Many listings are colour or variant versions of the same model, so the number of different products is lower than the number of cards.${priced.length ? ` Listed prices run from ${money(cheapest!.sale_price!)} to ${money(highest)}.` : ''}` : 'No power bank offers are listed at the moment. Check again when new deals are added.' },
        { q: 'What is the lowest-priced power bank deal listed here?', a: cheapest ? `The lowest listed price is ${money(cheapest.sale_price!)} for the ${cheapestName}, sold by ${cheapest.store_name}. Use the ${cheapest.store_name} brand filter above to find its offers.` : 'No offers currently have a usable listed price. Open a deal to see the seller’s price before comparing options.' },
        { q: 'Are there power bank deals under ₹1,000?', a: under1000.length && cheapest ? `Yes. ${under1000.length} listed ${under1000.length === 1 ? 'offer is' : 'offers are'} below ₹1,000, starting at ${money(cheapest.sale_price!)}. The ${cheapestName} is one option within that budget. Include delivery charges when deciding whether an offer stays under ₹1,000.` : 'No offers below ₹1,000 are currently listed with a price. Compare the available prices above or check again when the listings change.' },
        { q: 'Which brand lists the cheapest power banks?', a: lowestBrand && lowestMedian ? `${lowestBrand.name} has the lowest single listed price (${money(lowestBrand.min)}). Across a whole range, ${lowestMedian.name} has the lowest middle price (${money(lowestMedian.median)}). The cheapest single model is not always the best value for a brand, so compare the exact capacity and charging output as well. Our power bank brands comparison guide shows every brand side by side.` : 'Brand price comparisons appear once priced offers are listed.' },
        { q: 'Which 10,000mAh and 20,000mAh power banks are cheapest?', a: tenK || twentyK ? `${tenK ? `The lowest listed 10,000mAh price is ${money(tenK.sale_price!)} (${tenK.store_name}).` : ''} ${twentyK ? `The lowest listed 20,000mAh price is ${money(twentyK.sale_price!)} (${twentyK.store_name}).` : ''} Compare weight, listed output and warranty as well, because the lowest price is not always the best fit.`.trim() : 'Capacity-specific prices appear once priced 10,000mAh and 20,000mAh offers are listed.' },
        { q: 'Is it worth paying more for a 20,000mAh power bank?', a: 'Yes, if you often run out of backup power, charge several devices or spend longer away from a socket. For occasional phone top-ups, a 10,000mAh model is usually easier to carry. Compare the actual weight and price difference before paying for capacity you may not use.' },
        { q: 'Is a 5,000mAh power bank enough?', a: 'A 5,000mAh power bank is a light emergency top-up. It is usually enough for part of a phone charge and is easy to carry in a pocket. If you use your phone heavily or want at least one full charge, a 10,000mAh model is the safer choice.' },
        { q: 'Which fast-charging power bank deals will work with my phone?', a: 'Choose a model whose output supports your phone’s charging protocol and required wattage, and use a compatible cable. Read the output specification: a headline wattage for recharging the power bank does not tell you how fast it charges your phone. Your phone’s charging specifications are the starting point.' },
        { q: 'Does a USB-C port guarantee fast charging?', a: 'No. USB-C describes the connector; it does not by itself guarantee USB Power Delivery or a particular charging speed. Look for the charging protocol and output wattage listed for that port, then match them to your device.' },
        { q: 'Are there magnetic or wireless power bank deals?', a: magnetic.length ? `${magnetic.length} listed offers are described as magnetic, MagSafe-style or Qi2 power banks. Check that your exact phone and case support magnetic attachment, and note that a listing’s wireless output is separate from its cable output.` : 'No magnetic or wireless power banks are currently listed. Check again when new deals are added.' },
        { q: 'Which power banks can charge a laptop?', a: laptop.length ? `${laptop.length} listings advertise 65W or more. A laptop needs a power bank whose USB-C port can deliver the wattage your laptop asks for. Check your laptop’s charger rating and the power bank’s per-port output before ordering; a listing’s headline wattage may be a combined figure.` : 'No listing currently advertises 65W or more. Check your laptop’s charger rating and compare it with a power bank’s per-port output.' },
        { q: 'Which brands have power bank deals on this page?', a: brands.length ? `There are currently offers from ${brands.length} ${brands.length === 1 ? 'brand' : 'brands'}, including ${brandNames}. Select a brand above to see its available models together, or read the brand guides linked below.` : 'No brands currently have offers in this category. Check again when new deals are added.' },
        { q: 'Where do I buy a power bank shown here?', a: 'Select “View deal” on its card to open the offer details and continue to the listed store. The store name on the card identifies where the offer applies. You place the order and pay on that seller’s website.' },
        { q: 'Do these power bank deals require a coupon code?', a: codeCount ? `There ${codeCount === 1 ? 'is' : 'are'} currently ${codeCount} ${codeCount === 1 ? 'offer' : 'offers'} with a listed code. Select “Get code” on those cards and apply the code at the seller’s checkout. Cards labelled “View deal” have no code listed.` : 'No coupon code is listed for the current offers. Select “View deal” to open a deal and continue to the store. Any separate bank or payment promotion follows the seller’s own conditions.' },
        { q: 'Can I use a coupon and a bank offer on the same purchase?', a: 'Only when the seller allows the two offers to be combined. Enter the coupon, select the eligible payment method, and look at the final order summary to see which savings apply. Cashback credited later should be counted separately from the amount you pay today.' },
        { q: 'How big are the discounts shown against the original price?', a: avgDiscount ? `Across the ${discounted.length} offers that show an original price, the average listed discount is about ${avgDiscount}%. That compares the sale price with the seller’s own listed original price (MRP), not with a tracked market price. Judge a deal by the final price of the exact model, not by the percentage off.` : 'Original prices are not listed for the current offers. Compare the final price of the exact model across sellers.' },
        { q: 'How do I tell whether a power bank deal actually saves money?', a: 'Compare the final price of the exact same model, capacity and variant across sellers. Include shipping and any conditions you must meet to receive the discount. A large percentage off an advertised original price is less useful than a lower total for the charger you actually need.' },
        { q: 'Why is the seller’s price higher than the price shown here?', a: 'A different colour or capacity, delivery charges, an expired promotion or a payment requirement can change the total. Match the variant to the listing and review the offer conditions. If the advertised saving no longer applies, use the seller’s current checkout price for your comparison.' },
        { q: 'How often are the prices on this page checked?', a: 'Each listing shows prices as last checked from the seller’s product page, and sellers can change prices, stock and promotions at any time. Treat the price here as a starting point and confirm it on the seller’s page before you pay.' },
        { q: 'What warranty should I look for when buying a discounted power bank?', a: 'Look for a stated manufacturer warranty period and a seller invoice, then check how to request service. A discount alone does not establish warranty coverage. Read the return or replacement policy separately so you know what happens if the product arrives faulty.' },
        { q: 'Can I carry a power bank on a flight in India?', a: 'Airlines and aviation regulators set the rules, so check your airline before you fly. As a general rule, spare lithium batteries such as power banks travel in cabin baggage rather than checked baggage, and capacity limits are measured in watt-hours (Wh), not mAh. A 10,000mAh bank at 3.7V is roughly 37Wh. Confirm the Wh rating printed on your power bank.' },
    ];
}
