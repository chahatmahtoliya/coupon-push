import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { Workbook } from '@oai/artifact-tool';

const root = 'D:/Cpush';
const output = path.join(root, 'imports/hostinger-india-2026-10-23');
const checkedAt = '2026-10-23';
const base = 'https://www.hostinger.com/in';
const snapshot = JSON.parse(await fs.readFile(path.join(root, 'frontend-next/src/data/deployed-snapshot.json'), 'utf8'));
const existing = snapshot.stores.hostinger.store;
const storeHeader = (await fs.readFile(path.join(root, 'admin/templates/store-import-template.csv'), 'utf8')).split(/\r?\n/)[0].split(',');
const standardHeader = (await fs.readFile(path.join(root, 'admin/templates/coupon-import-template.csv'), 'utf8')).split(/\r?\n/)[0].split(',');
const evidenceHeader = [...standardHeader, 'brand', 'coupon_label', 'includes_bank_offer', 'source_url', 'checked_at', 'verification_method'];
const offers = [];
const research = [];

function add({title, description, category, source, percentage, originalRate, saleRate, months, renewalRate, terms, label, start = '', end = '', flatSaving, priceFields = true}) {
  const sourceUrl = base + source;
  const total = months ? Number((saleRate * months).toFixed(2)) : null;
  const regularTotal = months ? Number((originalRate * months).toFixed(2)) : null;
  const row = Object.fromEntries(evidenceHeader.map(h => [h, '']));
  Object.assign(row, {
    title, description: description + ' Official India page reviewed 23 October 2026; not checkout-tested.',
    coupon_type: 'deal', discount_type: flatSaving !== undefined ? 'flat' : 'percentage',
    discount_value: flatSaving ?? percentage, store: 'Hostinger', store_url: base + '/', category,
    start_date: start, expiry_date: end,
    original_price: priceFields && regularTotal !== null ? regularTotal : '',
    sale_price: priceFields && total !== null ? total : '',
    affiliate_link: sourceUrl,
    terms_conditions: terms + ' Prices exclude GST/applicable taxes. Confirm the selected term, final total and eligibility before payment. Source: ' + sourceUrl + (end ? ' Advertised domain campaign: 19 October to 14 December 2026.' : ' No offer end date was found in the reviewed plan card. Recheck availability.'),
    is_featured: 0, is_verified: 0, is_exclusive: 0, status: 1,
    brand: 'Hostinger', coupon_label: label, includes_bank_offer: 0,
    source_url: sourceUrl, checked_at: checkedAt, verification_method: 'merchant_advertised',
  });
  offers.push(row);
  research.push({title, source_url: sourceUrl, checked_at: checkedAt, category, currency: 'INR', original_rate: originalRate, sale_rate: saleRate, rate_unit: source.includes('domain') ? 'first year' : category === 'Business Email' ? 'per mailbox per month' : 'per month', introductory_term_months: months ?? null, original_term_total_inr: regularTotal, introductory_term_total_inr: total, totals_basis: months ? 'monthly rate multiplied by stated introductory term; excludes taxes' : 'not calculated: qualifying initial term / full-cart charge not established', renewal_rate_inr: renewalRate ?? null, advertised_percentage: percentage ?? null, terms: row.terms_conditions});
}

// Keep plan-specific claims tied to a reviewed Hostinger India product page.
for (const p of [
  {plan:'Single', discount:83, original:399, sale:69, renewal:289, source:'/web-hosting', category:'Web Hosting', detail:'One website and 10 GB SSD storage.'},
  {plan:'Premium', discount:80, original:679, sale:139, renewal:449, source:'/pricing', category:'Web Hosting', detail:'Three websites and a domain included for the first year.'},
  {plan:'Unlimited', discount:75, original:799, sale:199, renewal:649, source:'/', category:'Web Hosting', detail:'Unlimited websites, 50 GB NVMe storage and daily backups. Fair usage applies.'},
  {plan:'Cloud Startup', discount:65, original:1699, sale:599, renewal:1599, source:'/web-hosting', category:'Cloud Hosting', detail:'100 GB NVMe storage and daily/on-demand backups.'},
]) {
  add({title:`Hostinger ${p.plan}: ${p.discount}% off at Rs.${p.sale}/month on 48 months`,
    description:`${p.detail} Pay Rs.${(p.sale * 48).toLocaleString('en-IN')} upfront for 48 months. Renewal: Rs.${p.renewal}/month.`,
    category:p.category, source:p.source, percentage:p.discount, originalRate:p.original, saleRate:p.sale, months:48, renewalRate:p.renewal,
    terms:`48-month introductory purchase paid upfront. Published regular term total: Rs.${(p.original * 48).toLocaleString('en-IN')}. Renewal differs from the introductory rate.`, label:`${p.discount}% off | 48-month plan`});
}

for (const p of [
  {plan:'KVM 1', discount:64, original:1649, sale:599, renewal:999, cpu:1, ram:4, disk:50},
  {plan:'KVM 2', discount:63, original:2099, sale:779, renewal:1199, cpu:2, ram:8, disk:100},
  {plan:'KVM 4', discount:69, original:3499, sale:1099, renewal:2399, cpu:4, ram:16, disk:200},
  {plan:'KVM 8', discount:65, original:6199, sale:2199, renewal:4399, cpu:8, ram:32, disk:400},
]) {
  add({title:`Hostinger ${p.plan} VPS: ${p.discount}% off from Rs.${p.sale}/month`,
    description:`${p.cpu} vCPU, ${p.ram} GB RAM and ${p.disk} GB NVMe. Renews at Rs.${p.renewal}/month for two years.`,
    category:'VPS Hosting', source:'/vps-hosting', percentage:p.discount, originalRate:p.original, saleRate:p.sale, renewalRate:p.renewal,
    terms:'Advertised monthly equivalent, paid upfront. The reviewed card does not establish the introductory term or total. Confirm both at checkout.',
    label:`${p.discount}% off VPS | term-dependent`});
}

for (const p of [
  {plan:'Starter', discount:81, original:149, sale:29, renewal:69, storage:5},
  {plan:'Standard', discount:75, original:199, sale:49, renewal:119, storage:20},
  {plan:'Premium', discount:74, original:299, sale:79, renewal:179, storage:50},
]) {
  add({title:`Hostinger ${p.plan} Business Email: ${p.discount}% off at Rs.${p.sale}/mailbox/month`,
    description:`48-month term per mailbox with ${p.storage} GB email storage. Renews at Rs.${p.renewal}/mailbox/month on a 48-month term.`,
    category:'Business Email', source:'/business-email', percentage:p.discount, originalRate:p.original, saleRate:p.sale, months:48, renewalRate:p.renewal,
    terms:`One mailbox, 48 months. Term price fields are calculated totals for one mailbox. The separate third-mailbox promotion requires buying two qualifying annual mailboxes. Confirm that promotion's term and free duration separately.`,
    label:`${p.discount}% off email | per mailbox`});
}

add({title:'Hostinger Agency Startup: 50% off at Rs.2,499/month on 24 months',
  description:'Agency hosting for 100 websites. Initial term: Rs.59,976 before taxes, calculated as Rs.2,499 x 24. Renews at Rs.3,499/month.',
  category:'Agency Hosting', source:'/pro', percentage:50, originalRate:4999, saleRate:2499, months:24, renewalRate:3499,
  terms:'24-month purchase paid upfront. Includes 6 CPU cores, 12 GB RAM and 300 GB NVMe. Unlimited features are subject to fair usage.', label:'50% off | 24-month agency plan'});

add({title:'Hostinger Ecommerce: 60% off at Rs.399/month on a 12-month plan',
  description:'Sell physical and digital products. Includes a free .store domain for the first year. Renews at Rs.699/month.',
  category:'eCommerce Hosting', source:'/ecommerce', percentage:60, originalRate:999, saleRate:399, months:12, renewalRate:699,
  terms:'12-month plan. Calculated initial subscription total: Rs.4,788. The optional business-website add-on costs extra and is excluded. Hostinger advertises 0% transaction fees; check payment-provider charges separately. Fair usage applies.', label:'60% off | 12-month ecommerce plan'});

add({title:'Hostinger AI Automation Apps: 79% off at Rs.429/month on 24 months',
  description:'Choose a managed automation app, including OpenClaw, Hermes Agent or n8n. The 24-month rate renews at Rs.999/month.',
  category:'Hosting', source:'/ai-automation-apps', percentage:79, originalRate:1999, saleRate:429, months:24, renewalRate:999,
  terms:'24-month term. Calculated initial subscription total: Rs.10,296. One plan permits switching apps. Check AI-credit limits and any model/subscription costs for your selected setup.', label:'79% off | 24-month AI automation'});

add({title:'Hostinger Reach Starter: 61% off at Rs.129/month on 12 months',
  description:'Email marketing for 100 recipients and 200 emails/month. Pay Rs.1,548 for 12 months. The reviewed card lists renewal at Rs.129/month.',
  category:'Email Marketing', source:'/black-friday-email-marketing-deals', percentage:61, originalRate:329, saleRate:129, months:12, renewalRate:129,
  terms:'Uses the Starter plan card, rather than conflicting campaign hero prices. Includes no monthly AI credits. No website bundle is included. Recheck the selected term and current limits.', label:'61% off | 12-month Reach Starter'});

add({title:'Hostinger Agent: 33% off at Rs.599/month on 12 months',
  description:'AI business assistant plan with 1,000 credits/month. The 12-month rate renews at Rs.799/month.',
  category:'Hosting', source:'/hostinger-agent', percentage:33, originalRate:899, saleRate:599, months:12, renewalRate:799,
  terms:'12-month term. Calculated initial subscription total: Rs.7,188. Check included credits and integrations before purchase. This is separate from AI Automation Apps.', label:'33% off | 12-month Agent plan'});

for (const p of [
  {tld:'.in', original:899, sale:1},
  {tld:'.com', original:1499, sale:1},
  {tld:'.org', original:1749, sale:1},
  {tld:'.tech', original:6199, sale:679},
  {tld:'.co.in', original:799, sale:499},
  {tld:'.shop', original:3879, sale:99},
]) {
  add({title:`Hostinger ${p.tld} domain: advertised first year from Rs.${p.sale} (term conditions apply)`,
    description:`Sale page lists Rs.${p.sale} for the first year against Rs.${p.original}. Domain availability and registration-period conditions apply. This is not the full multi-year cart total.`,
    category:'Domain Registration', source:'/black-friday-domain-deals', flatSaving:p.original - p.sale, originalRate:p.original, saleRate:p.sale,
    terms:'First-year saving only. The parent campaign promotes ultra-low pricing on 3-year periods. Confirm the qualifying period, later-year charges and renewal rate in the domain checker. Full-cart price is unconfirmed; numeric total-price cells are blank.',
    label:`${p.tld} first-year offer | check term`, start:'2026-10-19', end:'2026-12-14', priceFields:false});
}

const store = {
  name:'Hostinger', slug:'hostinger', website_url:base + '/',
  // Retain the existing referral destination as a commercial link, never as offer evidence.
  affiliate_url:existing.affiliate_url || existing.website_url,
  category:'Web Hosting',
  short_description:'Compare Hostinger India Sale Season deals on web hosting, VPS, domains, business email and AI tools. Check the billing term, upfront payment and renewal rate.',
  description:'Find Hostinger India coupons, offers and Sale Season deals for hosting, domains, email and online business tools. Compare the advertised INR rate with the complete introductory term and renewal price. The offers in this update come from official Hostinger India pages reviewed on 23 October 2026. They are merchant-advertised deals; checkout savings have not been tested.',
  h1_suffix:'Coupons & Offers India - October 2026',
  meta_title:'Hostinger Coupons & Offers India (October 2026) | CouponPush',
  meta_description:'Compare Hostinger India Sale Season offers on hosting, VPS, domains and email. See upfront costs, billing terms and renewal prices before you buy.',
  about_content:'<h2>Hostinger India coupons and Sale Season offers</h2><p>Hostinger sells web hosting, VPS hosting, domains, business email and online business tools through its India website. This page brings together the published deals with the term and renewal information you need to compare them.</p><h3>Compare the full cost before choosing a plan</h3><p>A headline monthly hosting rate can be the full subscription price divided by its term. Check the amount payable today, the included features and the renewal rate. Domain promotions can advertise only the first year of a longer registration.</p><h3>Are these coupon codes or direct offers?</h3><p>The listings in this update are offers advertised on official Hostinger India pages, reviewed on 23 October 2026. No public checkout coupon code was established for these rows. Check the linked plan page and the final order summary for the current price.</p><p>Official sources: <a href="https://www.hostinger.com/in/black-friday">Sale Season offers</a>, <a href="https://www.hostinger.com/in/pricing">hosting prices</a>, <a href="https://www.hostinger.com/in/vps-hosting">VPS plans</a> and <a href="https://www.hostinger.com/in/black-friday-domain-deals">domain deals</a>.</p>',
  howto_content:'<ol><li>Choose an offer and read its billing-term and eligibility conditions.</li><li>Open the linked Hostinger India page and select the exact plan, mailbox count or domain registration period.</li><li>Check the full introductory charge, GST or applicable taxes, paid add-ons and renewal price in the order summary.</li><li>Confirm any free domain, mailbox or promotional extra is included for the stated duration.</li><li>Complete payment only after the displayed offer meets your needs.</li></ol>',
  terms_content:'<ul><li>Offers are merchant-advertised and were reviewed on 23 October 2026. They have not been checkout-tested.</li><li>Prices are in INR and exclude GST or applicable taxes unless the checkout states otherwise.</li><li>Monthly equivalent pricing may require a longer subscription paid upfront. Introductory rates and renewal rates can differ.</li><li>Business email rates are per mailbox. A free domain or mailbox can have a shorter included duration than the paid plan.</li><li>First-year domain pricing does not establish the full multi-year registration cost. Check the qualifying term, name availability and subsequent charges.</li><li>The official domain campaign states 19 October to 14 December 2026. This date range is not applied to unrelated hosting or email plans.</li><li>Offers can change. Blank expiry dates mean no end date was established from the reviewed listing.</li><li>No bank discount, exclusive saving or extra referral-code saving is asserted for these offers. Check fair usage, refund exclusions and the final order conditions on Hostinger before paying.</li></ul>',
  rating:existing.rating, is_featured:existing.is_featured ? 1 : 0, is_popular:0, status:1,
};

assert.equal(offers.length, 22);
assert.equal(new Set(offers.map(r => r.title)).size, offers.length);
const categoryNames = new Set(snapshot.categoriesPage.initialCategories.map(c => c.name));
for (const row of offers) {
  assert(categoryNames.has(row.category), 'Unknown existing category: ' + row.category);
  assert(row.source_url.startsWith(base + '/'));
  assert.equal(row.code, '');
  assert.equal(row.is_verified, 0);
  assert.equal(row.verification_method, 'merchant_advertised');
}
for (const [key, limit] of Object.entries({name:100, slug:100, short_description:255, h1_suffix:150, meta_title:255, meta_description:320})) {
  assert(Buffer.byteLength(String(store[key]), 'utf8') <= limit, key + ' too long');
}
assert.equal(existing.slug, store.slug);

const workbook = Workbook.create();
const jobs = [
  {sheet:'Store SEO', filename:'hostinger-store-seo.csv', header:storeHeader, rows:[store]},
  {sheet:'Offers with evidence', filename:'hostinger-offers-with-evidence.csv', header:evidenceHeader, rows:offers},
  {sheet:'Standard offers', filename:'hostinger-offers-standard.csv', header:standardHeader, rows:offers},
];
await fs.mkdir(output, {recursive:true});
for (const job of jobs) {
  const sheet = workbook.worksheets.add(job.sheet);
  const values = [job.header, ...job.rows.map(row => job.header.map(key => row[key] ?? ''))];
  sheet.getRangeByIndexes(0, 0, values.length, job.header.length).values = values;
}
workbook.recalculate();
const inspection = await workbook.inspect({kind:'table', range:"'Offers with evidence'!A1:F5", include:'values,formulas', maxChars:1800, tableMaxRows:5, tableMaxCols:6, tableMaxCellChars:100});
await fs.writeFile(path.join(root, 'output/hostinger-india-2026-10-23/artifact-inspection.ndjson'), inspection.ndjson, 'utf8');
function csvCell(value) {
  const text = String(value ?? '');
  assert(!/^[=+@\t\r]/.test(text), 'Unsafe spreadsheet formula prefix');
  return /[",\r\n]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text;
}
for (const job of jobs) {
  const sheet = workbook.worksheets.getItem(job.sheet);
  const values = sheet.getRangeByIndexes(0, 0, job.rows.length + 1, job.header.length).values;
  const csv = values.map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
  await fs.writeFile(path.join(output, job.filename), csv, 'utf8');
}
await fs.writeFile(path.join(root, 'output/hostinger-india-2026-10-23/research.json'), JSON.stringify({checked_at:checkedAt, source_scope:'Hostinger India official website only', offers:research},null,2), 'utf8');
console.log(JSON.stringify({directory:output, offers:offers.length, csv_files:jobs.map(j => j.filename), meta_title_length:store.meta_title.length, meta_description_length:store.meta_description.length, category_check:'all resolve to existing category names'}));
