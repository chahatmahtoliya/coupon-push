# Hostinger India store SEO and offer imports

Prepared on 23 October 2026 from **official Hostinger India pages only**. This package contains one store update and 22 merchant-advertised deals. The CSV files are prepared locally; no live store, database, existing offer or deployed frontend has been changed.

## Files

- `hostinger-store-seo.csv`: one row for the existing `hostinger` slug (store ID 10 in the local snapshot). Includes the page title, meta description, H1 suffix, short and full description, about section, redemption steps and terms.
- `hostinger-offers-with-evidence.csv`: 22 rows with the standard 20 offer fields and all six supported evidence fields. **Use this version with the current extended importer.**
- `hostinger-offers-standard.csv`: the same 22 rows in the original 20-column format for an older deployed importer. Sources and review details remain in the text fields. Import only one offer file.

## Offers included

| Group | Rows | Details |
| --- | ---: | --- |
| Web/cloud hosting | 4 | Single, Premium, Unlimited, Cloud Startup |
| VPS | 4 | KVM 1, KVM 2, KVM 4, KVM 8 |
| Business email | 3 | Starter, Standard, Premium |
| Agency hosting | 1 | Agency Startup |
| Ecommerce | 1 | 12-month ecommerce subscription |
| AI automation apps | 1 | 24-month managed automation subscription |
| Email marketing | 1 | 12-month Reach Starter |
| Hostinger Agent | 1 | 12-month Agent subscription |
| Domains | 6 | .in, .com, .org, .tech, .co.in, .shop |

## Store SEO update

Title: **Hostinger Coupons & Offers India (October 2026) | CouponPush**

Meta description: **Compare Hostinger India Sale Season offers on hosting, VPS, domains and email. See upfront costs, billing terms and renewal prices before you buy.**

H1 suffix: **Coupons & Offers India - October 2026**

The replacement copy removes the existing unrelated music-coupon phrase and unsupported claims about verified codes, daily checking and exclusive savings. It describes the reviewed merchant offers and their costs. The existing slug and stored rating of 4 are retained. That rating is existing CouponPush data, not a rating taken from Hostinger. `Web Hosting` resolves to an existing category. Standard template flags are `is_featured=0`, `is_popular=0`, `status=1`; check the intended merchandising settings when importing.

The existing Hostinger India referral destination from `website_url` is retained in the store CSV's `affiliate_url`; the public website field becomes `https://www.hostinger.com/in/`. This commercial destination is **not** an offer source and no additional referral discount is claimed. Offer links point directly to the official India product/campaign pages so readers can find the quoted plan.

## Pricing and evidence rules

- All quoted prices are INR. GST or applicable taxes are additional.
- `original_price` and `sale_price` contain **complete introductory-term totals**, never a monthly equivalent. Totals calculated from a stated monthly rate and term are identified in the description or terms. Web/cloud totals match the published 48-month totals. Business email totals are for **one mailbox over 48 months**.
- VPS cards establish a monthly equivalent and a two-year renewal term, but did not establish the introductory term in the reviewed text. Their total-price fields are intentionally blank. Do not infer a two-year introductory term from the renewal sentence.
- Domain cards quote **first-year rates**, not complete registration totals. Their total-price fields are blank. The parent campaign says ultra-low prices apply on three-year periods. The CSV requires checking the exact qualifying period, later-year charges and final cart total. Flat discount values represent only the first-year difference from the displayed reference price.
- The domain campaign FAQ explicitly states **19 October to 14 December 2026**. Only those six domain rows use these start/expiry dates. Other rows leave dates blank because an end date was not established from the reviewed plan cards. `checked_at=2026-10-23` is the observation date, not the sale start date.
- All rows use `coupon_type=deal`, blank `code`, `is_verified=0`, `is_exclusive=0`, and `verification_method=merchant_advertised`. No checkout was tested. A source review is not proof of a successfully redeemed discount.
- No third-party coupon codes, fabricated sale deadlines, bank discounts, free months of hosting, student-only prices, or historical blog prices were used to create these offers. The separate advertised mailbox promotion is described only as a conditional extra; its free duration is not assumed.
- Hostinger Reach banners and the detailed cards show inconsistent prices. This package uses the **Starter card: Rs.129/month, Rs.1,548 for 12 months**, not the Rs.89 parent-banner rate or Rs.149 hero rate. Grow/Pro bundle-dependent rates are excluded.
- Hosting/website-builder variations of the same Premium and Unlimited plan are represented once. No duplicate rows were added merely because the same plan appears on another landing page.

## Official source register

Every source below is on Hostinger's India site. The source URL is also attached to every offer row.

- [India home and Unlimited plan](https://www.hostinger.com/in/)
- [Web hosting cards, Single and Cloud Startup](https://www.hostinger.com/in/web-hosting)
- [Premium and hosting term/tax information](https://www.hostinger.com/in/pricing)
- [Sale Season campaign and cross-product offers](https://www.hostinger.com/in/black-friday)
- [VPS plan cards](https://www.hostinger.com/in/vps-hosting)
- [Business email plan cards](https://www.hostinger.com/in/business-email)
- [Agency Startup plan](https://www.hostinger.com/in/pro)
- [Ecommerce subscription](https://www.hostinger.com/in/ecommerce)
- [AI automation app terms and rates](https://www.hostinger.com/in/ai-automation-apps)
- [Reach Starter card](https://www.hostinger.com/in/black-friday-email-marketing-deals)
- [Hostinger Agent plan](https://www.hostinger.com/in/hostinger-agent)
- [Domain prices and campaign dates](https://www.hostinger.com/in/black-friday-domain-deals)
- [.in first-year and renewal context](https://www.hostinger.com/in/tld/in-domain)

## Import order

1. Recheck the official price cards immediately before import, especially the qualifying term for low first-year domain prices.
2. In Admin > Bulk Import Stores, validate `hostinger-store-seo.csv`, then import with **Update** for the existing `hostinger` slug. Avoid creating a second Hostinger store. The store importer retains the existing logo.
3. In Admin > Bulk Import Coupons, validate **one** offer CSV, then import using **Update** for matching rows. The extended file requires the six evidence columns and their database migration to be deployed. If only the legacy importer is available, use the standard version and add structured evidence in Admin later.
4. Existing offers do not automatically disappear when a new CSV is imported. The local snapshot contains older undated rows 15, 20, 23, 24 and 25, including `BLACKFRIDAY`, `COUPONSPAGE`, `HASPECIAL` and `HOSTADVICEVPS`. These codes were not established by this official-only research. Review and deactivate unsupported listings in Admin before publishing this batch. Rows 375-379 already have an October 2 expiry in the snapshot; do not extend them without new evidence. The prepared CSV does not alter these old rows by ID.
5. Refresh the frontend catalog from the API and rebuild after import. A snapshot-only build would not fetch these new rows. Review the Hostinger page's initial HTML, canonical URL, offer sources and indexability before publishing.

The CSVs are UTF-8 with CRLF line endings and follow the repository's importer headers. Static validation checks header order, row width, required fields, supported enums, dates, field lengths, numeric totals, source scope, unique titles and existing category names. PHP is not installed in this environment, so the deployed importer's Validate mode remains a required import check.
