# First traffic recovery batch

Prepared 21 October 2026. Six offers for the existing Deconstruct and Pilgrim stores. **Prepared locally; not imported, rebuilt or published.**

The six priority store pages Deconstruct, Snitch, Pilgrim, NEWME, Foxtale and Plum currently show no active offers and emit `noindex`. Their snapshot inventory expired on 5 October. Adding useful current inventory and rebuilding should let the existing indexability rules reassess these pages. Do not simply remove `noindex` from empty pages.

## Offer sources

- Deconstruct: [25% sale](https://thedeconstruct.in/collections/flat-25-off-sale) and [selected combos, up to 35% off](https://thedeconstruct.in/collections/combos). Two advertised deals; no public checkout code was confirmed. Dcoins are separate rewards, not an extra immediate cash discount.
- Pilgrim: [official product offer panel](https://discoverpilgrim.com/products/white-lotus-natural-face-mist-toner-with-camellia-witch-hazel). EXTRA10 above Rs.699, EXTRA15 above Rs.1500, EXTRA20 above Rs.3000, and BUY799 for two eligible products. These are alternatives with product restrictions; stacking is not confirmed. Some low-price pairs cost less individually than the Rs.799 bundle.

Sources reviewed on 21 October. No checkout was tested. No expiry was stated in these reviewed promotions, so expiry cells are blank. This does not mean the offers remain valid indefinitely. Recheck the source and selected basket before importing, then review weekly or sooner if a promotion changes.

## Import and publish

1. In Admin, confirm the existing store slugs are `deconstruct` and `pilgrim`, and that the Beauty & Health category resolves to `beauty-health`. Do not create duplicate stores.
2. Use `offers-with-evidence.csv` with the current extended importer and its source-field migration deployed. It has the existing standard 20 columns followed by the six supported optional columns. If the deployed importer supports only the standard template, use `offers-standard.csv`; source and review details remain in the description/terms, but structured evidence fields must be added in Admin later. **Import only one file.**
3. Run Bulk Import in Validate mode, then import with Update for matching store/code or store/title rows. Blank expiries are intentional; `is_verified=0` is intentional. The evidence label is merchant-advertised. Do not extend the expired October 5 inventory without rechecking it.
4. Confirm the API returns the imported rows. The audit environment received HTTP 403 from direct catalog API requests; this needs resolving for a full API refresh. This observation does not establish that all browser visitors receive 403.
5. From `frontend-next`, run `npm run build` after API access works. Avoid `build:snapshot` for this publication: it would reuse the old inventory. Inspect the source diff and generated export together before release, since the workspace has unrelated pending changes.
6. After deployment, confirm both pages contain current offers in initial HTML, use their existing canonical URLs, omit `noindex` when the content qualifies, and appear in `sitemap-stores.xml`. Confirm offer source links and review dates. URL Inspection reports Google's indexed version; it does not guarantee immediate recrawl.

Both files passed local header and field checks against the current templates. PHP is not installed in this environment, so the deployed importer's Validate mode remains necessary. No production data was changed.

## Freshness monitoring

Run `npm run seo:freshness` from `frontend-next`. It writes dated JSON and CSV reports under `output/seo/` and changes no offer data. `npm run seo:freshness -- --strict` exits 1 when a priority store is empty or needs evidence/date maintenance. Seven days is our editorial review policy, not a Google requirement. Unknown expiry is counted as date-eligible inventory, not verified availability.

This is a local-snapshot monitor. Refresh the catalog from the API before treating it as current production evidence. It preserves `capturedAt` and per-store refresh provenance in the report.
