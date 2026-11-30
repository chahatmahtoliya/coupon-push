# Amazon festival PDF import — 14 October 2026

Source: [Great-Indian-Festival-Offer-Collection-b4ce42d1.pdf](../Great-Indian-Festival-Offer-Collection-b4ce42d1.pdf), compiled 14 October 2026. This is a local CSV preparation task; no live database or website catalog was changed.

## Files

| File | Rows | Use |
| --- | ---: | --- |
| `amazon-great-indian-festival-2026-offers-2026-10-14.csv` | 56 | New PDF offers in the exact standard 20-column coupon import format. |
| `amazon-great-indian-festival-2026-offers-2026-10-14-extended.csv` | 56 | Same offers plus the six optional festival columns. |
| `amazon-great-indian-festival-2026-offers-2026-10-14-merged.csv` | 64 | Standard-format local replacement inventory combining the new offers with the eight older, distinct products. |
| `amazon-great-indian-festival-2026-offers-2026-10-14-merged-extended.csv` | 64 | The combined inventory with optional festival fields. |
| `amazon-great-indian-festival-2026-offers-2026-10-14-needs-review.csv` | 7 | Incomplete/browse-only/launch entries kept outside the import inventory. This is a review list, not a coupon import file. |
| `amazon-great-indian-festival-2026-offers-2026-10-14-audit.json` | — | PDF hash, page/entry provenance, comparison rules, corrections and coverage. |

The original PDF contains 58 numbered entries and 59 supplied links. The import represents 51 entries: 18 October sale entries and 33 September entries. Five individually priced camera picks are also extracted from entry 52, producing 56 rows. They use the supplied camera collection link rather than invented product links; the CSV explains this. Their shared destination is intentional, not a duplicate.

## Duplicate handling

- The Sony WH-1000XM5 is included once. The later supplied link is its destination; both original links remain in its notes.
- The Bombay Shaving Company trimmer uses the later 23 September observation, INR 949, replacing INR 999 as its import price.
- Amazon Basics suit/coat covers use the later 23 September observation, INR 759, replacing the unavailable INR 370.36 as the import price.
- Other repeated drops were already merged in the PDF; no duplicate store/title/code keys remain in the new inventory.
- The previous eight-row festival file contains different products. None matches by normalized exact title or known product ASIN, so zero old inventory rows were removed. The merged file retains those eight rather than treating different ASUS models or different watches as duplicates.
- Two WHOOP entries remain separate because one specifies the One variant while the other does not; the source does not establish that they are identical. Short URLs were not resolved or checked live. Similar names alone are insufficient proof of the same product.

The originals under `imports/festival-stores/` remain available. Use one selected new inventory file, not both the standard and extended versions. For matching existing titles/codes in the admin importer, choose **Update**. That importer matches store + code, or store + exact title when there is no code. It does not delete records absent from an upload or recognize differently named products automatically.

## Price and publication rules

The PDF explicitly describes historical observations and does not establish current stock, price or offer validity. All 56 new rows use `status=0`, `is_verified=0`, blank checkout codes, and blank campaign start/expiry dates. Review them before setting `status=1`. The eight retained older rows preserve their existing flags in the merged files.

- Recorded base sale prices are retained. SBI discounts, Prime coupons and cashback remain conditional notes; they are not silently subtracted from `sale_price`.
- Where both MRP and a recorded sale price exist, `discount_value` is their exact arithmetic difference with `discount_type=flat`. The notes identify MRP as a reference price, not a usual selling price.
- Explicit recorded percentages are retained when the PDF gives a percentage but omits MRP. Missing list prices are not reverse-calculated.
- Collection-wide “up to” and “minimum” offers remain collection descriptions; no fixed per-product percentage is fabricated.
- Collection rows have no product price. The five camera picks have their individually recorded prices and MRP.
- Images are blank because the PDF supplies no product-image URLs. The existing frontend fallback can handle them.
- No live review date or checkout-verification method is invented. Page number, entry number, original shared date, alternate links and conditions are retained in the terms/audit.

## Entries held for review

Entries 25, 37 and 54–58 are excluded from the import inventory: an Apple Watch without an exact variant; a browse-only kurta collection; a conflicting REDMI launch banner without an offer price; three unresolved product links; and an Arrow search page without an identifiable product or deal. Their supplied links and available prices remain in the review CSV.

## Validation

All four inventory CSVs passed the repository's `readCouponImportCsv` and `validateCouponImportRows` functions without errors. Additional checks covered exact headers, row counts, unique store/title/code keys, nonnegative prices, MRP/sale consistency, discount arithmetic, superseded observations, bank-price separation and blank unknown dates/codes. This is import-format validation and reconciliation against the supplied PDF, not a live Amazon verification.

Recreate the files from the repository root:

```sh
python -B c-scrapper/export_amazon_festival_pdf.py
```

The script requires PyMuPDF and writes local files only. It does not connect to the database, update the website, remove the original source files or publish the offers.
