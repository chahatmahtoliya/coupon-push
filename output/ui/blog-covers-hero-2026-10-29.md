# Featured blog hero and editorial covers

Added a featured first-order coupon article to the blog homepage, with a large cover, summary and Read the guide link. Replaced all 18 feed monograms and sidebar initials with topic-relevant local images. Removed decorative CP author dots and added visible covers to all 38 editorial articles. Enabled the previously hidden article-cover element in the shared blog stylesheet.

Imported six Unsplash photographs and reused five suitable existing project artworks. Sources and credits are in blog/assets/images/covers/SOURCES.md. Responsive full/thumbnail WebP assets total approximately 1.39 MB. Article image assignments are in article-covers.json; Open Graph and Article/BlogPosting images match the covers.

Validation: all 45 blog pages pass links, metadata, JSON-LD, export coverage, shared shell consistency, search/filter and calculator tests. Browser checks at 1440px, 900px and 390px pass hero visibility, cover decoding/visibility, all 18 thumbnails, hero-to-article navigation, nested article paths, topic filters, search and no horizontal overflow. No page errors or failed resources. Existing article titles, H1s, canonical URLs and reading text were compared with production and preserved on all 38 articles. Regression checks require a featured hero, feed cover images and article covers.

The static blog source, public assets and published export are synchronized. The inherited white editorial design and shared site navigation/footer remain in use.

Deployed commit 92ac91875 to origin/main. Cloudflare completed successfully. Live HTTP verification passed on all 38 editorial article URLs. Live browser checks at 1440px, 900px and 390px passed hero, images, article navigation, search and filters with no errors or failed resources.
