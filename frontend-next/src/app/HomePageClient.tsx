'use client';

import type { TouchEvent } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from '@/components/common/SiteLink';
import type { Coupon, Deal, HeroSlide, SeasonalOffer, Store } from '@/types';
import { couponsApi, dealsApi, heroSlidesApi, seasonalOffersApi, storesApi, trackClick } from '@/services/api';
import { SeasonalBanner } from '@/components/features/SeasonalBanner';
import { TopTrendingCarousel } from '@/components/features/TopTrendingCarousel';
import { MaterialStoreCarousel } from '@/components/features/MaterialStoreCarousel';
import { getCategoryPath, getStorePath } from '@/lib/routes';
import { festival2026 } from '@/data/amazon-festival-2026';
import { getHeroImage, heroMainSizes } from '@/lib/hero-images';
import { compareCouponsByNewest } from '@/lib/coupon-order';

interface HomePageClientProps {
    initialFeaturedCoupons: Coupon[];
    initialLatestCoupons: Coupon[];
    initialFeaturedStores: Store[];
    initialFeaturedDeals: Deal[];
    initialAmazonCoupons: Coupon[];
    initialFlipkartCoupons: Coupon[];
    initialAjioCoupons: Coupon[];
    initialHeroSlides: HeroSlide[];
    initialSeasonalOffers: SeasonalOffer[];
}

type StoreKey = 'amazon' | 'flipkart' | 'ajio';

const storeSections: Array<{ key: StoreKey; slug: string; fallbackName: string; title: string }> = [
    { key: 'amazon', slug: 'amazon', fallbackName: 'Amazon', title: 'Amazon offers & deals' },
    { key: 'flipkart', slug: 'flipkart', fallbackName: 'Flipkart', title: "Today's Top Flipkart Deals" },
    { key: 'ajio', slug: 'ajio', fallbackName: 'AJIO', title: "Today's Top AJIO Deals" },
];

const mediaBase = (process.env.NEXT_PUBLIC_MEDIA_URL || 'https://media.couponpush.com').replace(/\/$/, '');

const DEAL_POOL_SIZE = 40;
const DEAL_SLOTS = 4;
const DEAL_ROTATE_MS = 12000;

function seededRandom(seed: number) {
    let t = seed >>> 0;
    return () => {
        t = (t + 0x6D2B79F5) >>> 0;
        let r = Math.imul(t ^ (t >>> 15), 1 | t);
        r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
        return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
}

function shuffled<T>(items: T[], random: () => number): T[] {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

type StoreTagged = { id: number; store_slug?: string | null; store_name?: string | null; store_id?: number | null };

// Round-robins items across stores so no single store crowds a strip. Seed 0 keeps API
// order so the server render and first client render match; other seeds shuffle.
function interleaveByStore<T extends StoreTagged>(items: T[], count: number, seed = 0): T[] {
    const random = seededRandom(seed);
    const groups = new Map<string, T[]>();
    items.forEach((item) => {
        const key = item.store_slug || item.store_name || String(item.store_id || item.id);
        groups.set(key, [...(groups.get(key) || []), item]);
    });
    let queues = [...groups.values()];
    if (seed) queues = shuffled(queues, random).map((queue) => shuffled(queue, random));
    const picked: T[] = [];
    while (picked.length < count && queues.some((queue) => queue.length)) {
        for (const queue of queues) {
            const next = queue.shift();
            if (next && picked.length < count) picked.push(next);
        }
    }
    return picked;
}

const pickDiverseDeals = (deals: Deal[], count: number, seed: number) => interleaveByStore(deals, count, seed);

// Category carousels on the homepage. Each mixes coupons from several stores in that category.
const categorySections = [
    { slug: 'power-banks', title: 'Power bank & charger deals', fetchLimit: 150 },
    { slug: 'electronics', title: 'Electronics & gadgets offers', fetchLimit: 300 },
    { slug: 'beauty-health', title: 'Beauty & health coupons', fetchLimit: 80 },
    { slug: 'bus-tickets', title: 'Bus & travel offers', fetchLimit: 40 },
    { slug: 'server-and-hosting', title: 'Web hosting & server deals', fetchLimit: 40 },
] as const;
const CATEGORY_CAROUSEL_SIZE = 12;
const CATEGORY_MIN_COUPONS = 3;

function imageUrl(value?: string | null): string | null {
    if (!value) return null;
    if (value.startsWith('//')) return `https:${value}`;
    if (/^https?:\/\//i.test(value)) {
        try {
            const url = new URL(value);
            if ((url.hostname === 'couponpush.com' || url.hostname === 'www.couponpush.com')
                && url.pathname.startsWith('/uploads/')) {
                return `${mediaBase}${url.pathname}${url.search}`;
            }
        } catch {
            return value;
        }
        return value;
    }
    if (value.startsWith('/uploads/')) return `${mediaBase}${value}`;
    if (value.startsWith('uploads/')) return `${mediaBase}/${value}`;
    if (value.startsWith('/')) return value;
    try {
        const api = new URL(process.env.NEXT_PUBLIC_API_URL || 'https://api.couponpush.com/api');
        return `${api.origin}${value.startsWith('/') ? value : `/${value}`}`;
    } catch {
        return value;
    }
}

function isExternal(url: string): boolean {
    return /^https?:\/\//i.test(url);
}

function EmptyState({ label }: { label: string }) {
    return <div className="cp-empty-state"><i className="fas fa-circle-info" aria-hidden="true" /><span>{label}</span></div>;
}

function SlideHeroCard({ slide, priority = false, onImageError, onImageLoad }: { slide: HeroSlide; priority?: boolean; onImageError: (url: string) => void; onImageLoad: (url: string) => void }) {
    const target = slide.cta_url || '/deals/';
    const visual = imageUrl(slide.image);
    const [failedOptimizedUrl, setFailedOptimizedUrl] = useState<string | null>(null);
    const useOriginal = Boolean(visual && failedOptimizedUrl === visual);
    const asset = visual ? getHeroImage(visual) : null;
    const handleImageError = useCallback(() => {
        if (!visual) return;
        if (!useOriginal && asset?.src !== visual) setFailedOptimizedUrl(visual);
        else onImageError(visual);
    }, [visual, useOriginal, asset?.src, onImageError]);
    const checkLoadedImage = useCallback((node: HTMLImageElement | null) => {
        if (!visual || !node?.complete) return;
        if (node.naturalWidth > 0) onImageLoad(visual);
        else if (node.currentSrc) handleImageError();
    }, [visual, onImageLoad, handleImageError]);
    const title = slide.heading || (visual ? '' : slide.badge_text || 'Featured Deal');
    const description = slide.subheading || (visual ? '' : 'Fresh savings picked for you');
    const cta = slide.cta_label || (visual ? '' : 'Shop Now');
    const hasOverlayContent = Boolean(slide.badge_text || title || description || cta);
    const ariaLabel = [slide.badge_text, slide.heading, slide.subheading].filter(Boolean).join(': ') || 'View featured CouponPush deal';
    return (
        <a href={target} target={isExternal(target) ? '_blank' : undefined} rel={isExternal(target) ? 'noopener noreferrer' : undefined} className={`cp-hero-main cp-live-hero-card${visual ? ' has-image' : ''}`} style={{ backgroundColor: asset?.backgroundColor }} aria-label={ariaLabel}>
            {visual && asset && <img ref={checkLoadedImage} src={useOriginal ? visual : asset.src} srcSet={useOriginal ? undefined : asset.srcSet} sizes={heroMainSizes} width={asset.width} height={asset.height} alt={slide.alt_text || ariaLabel} loading={priority ? 'eager' : 'lazy'} decoding="async" fetchPriority={priority ? 'high' : 'auto'} onLoad={() => onImageLoad(visual)} onError={handleImageError} />}
            {hasOverlayContent && <div className="cp-live-hero-overlay">
                {slide.badge_text && <span>{slide.badge_text}</span>}
                {title && <h2>{title}</h2>}
                {description && <p>{description}</p>}
                {cta && <strong>{cta} <i className="fas fa-arrow-right" aria-hidden="true" /></strong>}
            </div>}
        </a>
    );
}

type HeroItem = { key: string; kind: 'slide'; slide: HeroSlide };

function HeroItemCard({ item, priority, onImageError, onImageLoad }: { item: HeroItem; priority?: boolean; onImageError: (url: string) => void; onImageLoad: (url: string) => void }) {
    return <SlideHeroCard slide={item.slide} priority={priority} onImageError={onImageError} onImageLoad={onImageLoad} />;
}

function HeroCarousel({ items, activeIndex, totalItems, canNavigate, isPaused, isRotationPaused, onNavigate, onTogglePause, onImageError, onImageLoad }: { items: HeroItem[]; activeIndex: number; totalItems: number; canNavigate: boolean; isPaused: boolean; isRotationPaused: boolean; onNavigate: (direction: number) => void; onTogglePause: () => void; onImageError: (url: string) => void; onImageLoad: (url: string) => void }) {
    const gesture = useRef<{ x: number; y: number } | null>(null);
    return (
        <div className="cp-hero-carousel" role="region" aria-roledescription="carousel" aria-label="Featured offers" onKeyDown={(event) => { if (canNavigate && ['ArrowLeft', 'ArrowRight'].includes(event.key)) { event.preventDefault(); onNavigate(event.key === 'ArrowRight' ? 1 : -1); } }}>
            <div className="cp-hero-motion-stage" onTouchStart={(event) => { const touch = event.touches[0]; gesture.current = touch ? { x: touch.clientX, y: touch.clientY } : null; }} onTouchCancel={() => { gesture.current = null; }} onTouchEnd={(event) => { const start = gesture.current; gesture.current = null; const touch = event.changedTouches[0]; if (!start || !touch || !canNavigate) return; const dx = start.x - touch.clientX; const dy = start.y - touch.clientY; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) onNavigate(dx > 0 ? 1 : -1); }}>
            {canNavigate && <>
                <button type="button" className="cp-hero-arrow cp-hero-arrow-prev" aria-label="Previous featured deals" onClick={() => onNavigate(-1)}><i className="fas fa-chevron-left" aria-hidden="true" /></button>
                <button type="button" className="cp-hero-arrow cp-hero-arrow-next" aria-label="Next featured deals" onClick={() => onNavigate(1)}><i className="fas fa-chevron-right" aria-hidden="true" /></button>
            </>}
                <div className="cp-hero-frame cp-hero-row" role="group" aria-label={`Featured offers starting at ${activeIndex + 1} of ${totalItems}`} aria-live={isRotationPaused ? 'polite' : 'off'}>
                    {items.map((item, index) => <HeroItemCard key={item.key} item={item} priority={index === 0} onImageError={onImageError} onImageLoad={onImageLoad} />)}
                </div>
                {canNavigate && <button type="button" className="cp-hero-pause" aria-label={isPaused ? 'Resume featured deals' : 'Pause featured deals'} aria-pressed={isPaused} onClick={onTogglePause}><i className={`fas ${isPaused ? 'fa-play' : 'fa-pause'}`} aria-hidden="true" /></button>}
            </div>
        </div>
    );
}

function BestDealCard({ deal }: { deal: Deal }) {
    const visual = imageUrl(deal.image);
    const [loaded, setLoaded] = useState(false);
    const [failed, setFailed] = useState(false);
    useEffect(() => { setLoaded(false); setFailed(false); }, [visual]);
    const hasImage = Boolean(visual && loaded && !failed);
    const target = deal.url || getStorePath(deal.store_slug);
    return (
        <a href={target} target={isExternal(deal.url || '') ? '_blank' : undefined} rel={isExternal(deal.url || '') ? 'noopener noreferrer' : undefined} className={`cp-deal-image-card cp-real-deal-card${hasImage ? '' : ' cp-real-deal-card-no-image'}`} onClick={() => void trackClick('deal', deal.id)}>
            {visual && !failed && <img className={loaded ? 'is-loaded' : ''} src={visual} alt="" loading="lazy" decoding="async" onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />}
            <div className="cp-real-deal-copy"><h3>{deal.title}</h3><p>{deal.description || deal.store_name}</p><span>Shop Now <i className="fas fa-arrow-right" aria-hidden="true" /></span></div>
        </a>
    );
}

function uniqueCoupons(coupons: Coupon[]): Coupon[] {
    const ids = new Set<number>();
    return coupons.filter((coupon) => !ids.has(coupon.id) && Boolean(ids.add(coupon.id)));
}

function chunks<T>(items: T[], size: number): T[][] {
    if (size <= 0) return [items];
    const result: T[][] = [];
    for (let index = 0; index < items.length; index += size) result.push(items.slice(index, index + size));
    return result;
}

export default function HomePageClient(props: HomePageClientProps) {
    const [featuredCoupons, setFeaturedCoupons] = useState(props.initialFeaturedCoupons);
    const [latestCoupons, setLatestCoupons] = useState(props.initialLatestCoupons);
    const [stores, setStores] = useState(props.initialFeaturedStores);
    const [deals, setDeals] = useState(props.initialFeaturedDeals);
    const [dealSeed, setDealSeed] = useState(0);
    const [categoryCoupons, setCategoryCoupons] = useState<Record<string, Coupon[]>>({});
    const [categorySeed, setCategorySeed] = useState(0);
    const [storeCoupons, setStoreCoupons] = useState<Record<StoreKey, Coupon[]>>({ amazon: props.initialAmazonCoupons, flipkart: props.initialFlipkartCoupons, ajio: props.initialAjioCoupons });
    const [heroSlides, setHeroSlides] = useState(props.initialHeroSlides);
    const [seasonalOffers, setSeasonalOffers] = useState(props.initialSeasonalOffers);
    const [heroIndex, setHeroIndex] = useState(0);
    const [heroPaused, setHeroPaused] = useState(false);
    const [heroInteracting, setHeroInteracting] = useState(false);
    const [heroReducedMotion, setHeroReducedMotion] = useState(false);
    const [loadedHeroImages, setLoadedHeroImages] = useState(() => new Set<string>());
    const [failedHeroImages, setFailedHeroImages] = useState(() => new Set<string>());
    const storesPerPage = 14;
    const [storePage, setStorePage] = useState(0);
    const [touchStart, setTouchStart] = useState<number | null>(null);

    useEffect(() => {
        let active = true;
        let latestRequest = 0;
        const refreshLatest = () => {
            const request = ++latestRequest;
            couponsApi.getLatestFresh(18).then((data) => {
                if (active && request === latestRequest) setLatestCoupons(data);
            }).catch((error) => console.error('Failed to refresh latest coupons:', error));
        };
        refreshLatest();
        window.addEventListener('focus', refreshLatest);
        heroSlidesApi.getActiveFresh().then((data) => {
            if (active) setHeroSlides(data);
        }).catch((error) => {
            console.error('Failed to load hero slides:', error);
        });
        seasonalOffersApi.getActiveFresh().then((data) => active && setSeasonalOffers(data)).catch((error) => console.error('Failed to refresh seasonal offers:', error));
        Promise.allSettled([
            couponsApi.getFeaturedFresh(16), storesApi.getAllFresh(), dealsApi.getFeaturedFresh(DEAL_POOL_SIZE),
            storesApi.getBySlugFresh('amazon'), storesApi.getBySlugFresh('flipkart'), storesApi.getBySlugFresh('ajio'),
        ]).then(([featured, allStores, featuredDeals, amazon, flipkart, ajio]) => {
            if (!active) return;
            if (featured.status === 'fulfilled') setFeaturedCoupons(featured.value);
            if (allStores.status === 'fulfilled') setStores(allStores.value);
            if (featuredDeals.status === 'fulfilled') setDeals(featuredDeals.value);
            setStoreCoupons(current => ({
                amazon: amazon.status === 'fulfilled' ? amazon.value.coupons : current.amazon,
                flipkart: flipkart.status === 'fulfilled' ? flipkart.value.coupons : current.flipkart,
                ajio: ajio.status === 'fulfilled' ? ajio.value.coupons : current.ajio,
            }));
        });
        categorySections.forEach(({ slug, fetchLimit }) => {
            couponsApi.getByCategoryFresh(slug, fetchLimit).then((data) => {
                if (active) setCategoryCoupons((current) => ({ ...current, [slug]: data }));
            }).catch((error) => console.error(`Failed to load ${slug} coupons:`, error));
        });
        return () => { active = false; window.removeEventListener('focus', refreshLatest); };
    }, []);

    // Reshuffle the deal strip on load and every few seconds so one store never fills it.
    useEffect(() => {
        setDealSeed(Date.now() % 2147483647 || 1);
        setCategorySeed((Date.now() % 997) + 1);
        const timer = window.setInterval(() => {
            if (document.visibilityState === 'visible') setDealSeed((seed) => (seed * 48271) % 2147483647 || 1);
        }, DEAL_ROTATE_MS);
        return () => window.clearInterval(timer);
    }, []);
    const categoryStrips = useMemo(() => categorySections
        .map((section) => ({ ...section, coupons: interleaveByStore(uniqueCoupons(categoryCoupons[section.slug] || []), CATEGORY_CAROUSEL_SIZE, categorySeed) }))
        .filter((section) => section.coupons.length >= CATEGORY_MIN_COUPONS), [categoryCoupons, categorySeed]);
    const renderCategoryStrip = (index: number) => {
        const section = categoryStrips[index];
        if (!section) return null;
        return <MaterialStoreCarousel key={section.slug} title={section.title} coupons={section.coupons} viewAllUrl={getCategoryPath(section.slug)} />;
    };
    const visibleDeals = useMemo(() => pickDiverseDeals(deals, DEAL_SLOTS, dealSeed), [deals, dealSeed]);

    const recentlyAddedCoupons = useMemo(() => uniqueCoupons(latestCoupons).sort(compareCouponsByNewest).slice(0, 18), [latestCoupons]);
    const recentlyAddedIds = useMemo(() => new Set(recentlyAddedCoupons.map((coupon) => coupon.id)), [recentlyAddedCoupons]);

    // Ranked top trending coupons, excluding the separate recently-added feed.
    const trendingCoupons = useMemo(() => {
        const sorted = uniqueCoupons([...featuredCoupons, ...latestCoupons])
            .filter((coupon) => !recentlyAddedIds.has(coupon.id))
            .sort((a, b) => {
                return (b.click_count || 0) - (a.click_count || 0);
            });
        const picked: Coupon[] = [];
        const storeKeys = new Set<string>();
        // First pass: unique stores
        sorted.forEach((coupon) => {
            const key = coupon.store_slug || coupon.store_name || String(coupon.store_id || coupon.id);
            if (picked.length < 18 && !storeKeys.has(key)) {
                storeKeys.add(key);
                picked.push(coupon);
            }
        });
        // Second pass: fill remaining
        sorted.forEach((coupon) => {
            if (picked.length < 18 && !picked.some((item) => item.id === coupon.id)) {
                picked.push(coupon);
            }
        });
        return picked;
    }, [featuredCoupons, latestCoupons, recentlyAddedIds]);

    const validHeroSlides = useMemo(() => heroSlides.filter((slide) => { const url = imageUrl(slide.image); return url && !failedHeroImages.has(url); }), [failedHeroImages, heroSlides]);
    const heroItems = useMemo<HeroItem[]>(() => validHeroSlides.map((slide) => ({ key: `slide-${slide.id}`, kind: 'slide', slide })), [validHeroSlides]);
    const visibleHeroItems = useMemo(() => heroItems.length === 0 ? [] : Array.from({ length: Math.min(3, heroItems.length) }, (_, offset) => heroItems[(heroIndex + offset) % heroItems.length]), [heroIndex, heroItems]);
    const storePages = useMemo(() => chunks(stores.filter((store) => Boolean(imageUrl(store.logo))), storesPerPage), [stores, storesPerPage]);
    const maxStorePage = Math.max(0, storePages.length - 1);

    useEffect(() => setHeroIndex(0), [heroItems.length]);
    const activeHeroUrl = imageUrl(visibleHeroItems[0]?.slide.image);
    const activeHeroLoaded = Boolean(activeHeroUrl && loadedHeroImages.has(activeHeroUrl));
    const heroRotationPaused = heroPaused || heroInteracting || heroReducedMotion || !activeHeroLoaded;
    useEffect(() => {
        const query = window.matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => setHeroReducedMotion(query.matches);
        update(); query.addEventListener('change', update);
        return () => query.removeEventListener('change', update);
    }, []);
    useEffect(() => { if (heroItems.length <= 1 || heroRotationPaused) return; const timer = window.setTimeout(() => setHeroIndex((index) => (index + 1) % heroItems.length), 4500); return () => window.clearTimeout(timer); }, [heroIndex, heroItems.length, heroRotationPaused]);
    useEffect(() => {
        if (!activeHeroLoaded || heroItems.length <= 1) return;
        const nextUrl = imageUrl(heroItems[(heroIndex + 1) % heroItems.length]?.slide.image);
        if (!nextUrl) return;
        const timer = window.setTimeout(() => {
            const asset = getHeroImage(nextUrl);
            const next = new window.Image();
            next.decoding = 'async'; next.fetchPriority = 'low';
            next.sizes = heroMainSizes;
            if (asset.srcSet) next.srcset = asset.srcSet;
            next.src = asset.src;
        }, 800);
        return () => window.clearTimeout(timer);
    }, [activeHeroLoaded, heroIndex, heroItems]);
    useEffect(() => setStorePage((page) => Math.min(page, maxStorePage)), [maxStorePage]);

    const markHeroFailed = useCallback((url: string) => setFailedHeroImages((current) => current.has(url) ? current : new Set(current).add(url)), []);
    const markHeroLoaded = useCallback((url: string) => setLoadedHeroImages((current) => current.has(url) ? current : new Set(current).add(url)), []);
    const goToStorePage = (page: number) => setStorePage(Math.max(0, Math.min(maxStorePage, page)));
    const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
        const end = event.changedTouches[0]?.clientX || 0;
        if (touchStart == null) return;
        const delta = touchStart - end; setTouchStart(null);
        if (Math.abs(delta) >= 35) goToStorePage(storePage + (delta > 0 ? 1 : -1));
    };

    return <>
        <h1 className="visually-hidden">Coupon Codes, Deals and Offers in India</h1>

        {/* Hero Banner Carousel */}
        <section className="cp-hero cp-shell" aria-label="Featured deals" onMouseEnter={() => setHeroInteracting(true)} onMouseLeave={() => setHeroInteracting(false)} onFocusCapture={() => setHeroInteracting(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHeroInteracting(false); }}>
            {visibleHeroItems.length > 0 ? <HeroCarousel items={visibleHeroItems} activeIndex={heroIndex} totalItems={heroItems.length} canNavigate={heroItems.length > 1} isPaused={heroPaused || heroReducedMotion} isRotationPaused={heroRotationPaused} onNavigate={(direction) => setHeroIndex((index) => direction > 0 ? (index + 1) % heroItems.length : (index - 1 + heroItems.length) % heroItems.length)} onTogglePause={() => { if (heroReducedMotion) setHeroReducedMotion(false); else setHeroPaused((paused) => !paused); }} onImageError={markHeroFailed} onImageLoad={markHeroLoaded} /> : <section className="cp-container"><p>Find offers from your favourite stores. Compare the terms before you shop.</p><Link href="/stores/">Browse stores and offers</Link></section>}
        </section>

        <nav className="cp-shell cp-home-deal-nav" aria-label="Explore deals">
            <Link href="/Power-Bank-Deals/" className="cp-home-deal-link">
                <i className="fas fa-battery-full" aria-hidden="true" />
                <span><strong>Power Bank Deals</strong><small>Compare brands, capacity and price</small></span>
                <i className="fas fa-arrow-right" aria-hidden="true" />
            </Link>
        </nav>

        {/* Newly added coupons use the same carousel without trending ranks. */}
        {recentlyAddedCoupons.length > 0 && (
            <TopTrendingCarousel
                coupons={recentlyAddedCoupons}
                title="Newly added coupons"
                viewAllLink="/coupons/?sort=latest"
                showPromoBanner={false}
                showRanks={false}
                resetOnUpdate
            />
        )}

        {/* Top Trending Section with Material UI Product Cards Carousel & More Trending Deals Banner */}
        {trendingCoupons.length > 0 && (
            <TopTrendingCarousel
                coupons={trendingCoupons}
                title="Top trending"
                viewAllLink="/coupons/?sort=popular"
                showPromoBanner={true}
            />
        )}

        {/* Category-wise carousels */}
        {renderCategoryStrip(0)}
        {renderCategoryStrip(1)}

        {/* Amazon Promo Codes Carousel */}
        {storeCoupons.amazon.length > 0 && (
            <MaterialStoreCarousel
                title="More ways to save: Amazon promo codes"
                coupons={storeCoupons.amazon}
                storeSlug="amazon"
                storeName="Amazon"
                storeLogo={storeCoupons.amazon[0]?.store_logo}
            />
        )}

        {/* Top Stores Section */}
        <section className="cp-section cp-shell cp-store-section">
            <div className="cp-section-head cp-section-head-inline"><h2>Top Stores</h2><Link href="/stores" className="cp-text-link">View all stores <i className="fas fa-arrow-right" aria-hidden="true" /></Link></div>
            {storePages.length > 0 ? <div className="cp-store-carousel" onTouchStart={(event) => setTouchStart(event.touches[0]?.clientX ?? null)} onTouchEnd={handleTouchEnd}>
                <button className="cp-store-nav cp-store-nav-prev" type="button" aria-label="Previous top stores" disabled={storePage === 0} onClick={() => goToStorePage(storePage - 1)}><i className="fas fa-chevron-left" aria-hidden="true" /></button>
                <div className="cp-store-viewport"><div className="cp-store-track" style={{ transform: `translateX(-${storePage * 100}%)` }}>{storePages.map((page, pageIndex) => <div key={pageIndex} className="cp-store-row">
                    {page.map((store) => <Link key={store.id} href={getStorePath(store.slug)} className="cp-store-card" aria-label={`${store.name} store`}><img src={imageUrl(store.logo) || '/placeholder-store.png'} alt={store.name} loading="lazy" decoding="async" onError={(event) => event.currentTarget.closest('.cp-store-card')?.classList.add('is-hidden')} /></Link>)}
                    {pageIndex === storePages.length - 1 && <Link href="/stores" className="cp-store-card cp-store-all" aria-label="View all stores"><span className="cp-grid-icon"><i /><i /><i /><i /></span></Link>}
                </div>)}</div></div>
                <button className="cp-store-nav cp-store-nav-next" type="button" aria-label="Next top stores" disabled={storePage >= maxStorePage} onClick={() => goToStorePage(storePage + 1)}><i className="fas fa-chevron-right" aria-hidden="true" /></button>
                {storePages.length > 1 && <div className="cp-store-dots" aria-label="Top store pages">{storePages.map((_, index) => <button key={index} type="button" className={index === storePage ? 'active' : ''} aria-label={`Show top stores page ${index + 1}`} onClick={() => goToStorePage(index)} />)}</div>}
            </div> : <EmptyState label="No featured stores returned from the backend." />}
        </section>

        {/* Seasonal Offers */}
        {seasonalOffers.length > 0 && <SeasonalBanner offer={seasonalOffers[0]} />}

        {/* Flipkart Deals Carousel */}
        {storeCoupons.flipkart.length > 0 && (
            <MaterialStoreCarousel
                title="Today's Top Flipkart Deals"
                coupons={storeCoupons.flipkart}
                storeSlug="flipkart"
                storeName="Flipkart"
                storeLogo={storeCoupons.flipkart[0]?.store_logo}
            />
        )}

        {renderCategoryStrip(2)}

        {/* Best Deals Today */}
        {deals.length > 0 && (
            <section className="cp-section cp-shell cp-best-deals">
                <div className="cp-section-head cp-section-head-inline"><h2>Best Deals Today</h2><Link href="/deals" className="cp-text-link">View all deals <i className="fas fa-arrow-right" aria-hidden="true" /></Link></div>
                <div className="cp-deal-strip">{visibleDeals.map((deal) => <BestDealCard key={deal.id} deal={deal} />)}</div>
            </section>
        )}

        {/* AJIO Deals Carousel */}
        {storeCoupons.ajio.length > 0 && (
            <MaterialStoreCarousel
                title="Today's Top AJIO Deals"
                coupons={storeCoupons.ajio}
                storeSlug="ajio"
                storeName="AJIO"
                storeLogo={storeCoupons.ajio[0]?.store_logo}
            />
        )}

        {categoryStrips.slice(3).map((_, offset) => renderCategoryStrip(3 + offset))}

        {/* Shopping guides: crawlable hub linking homepage authority into /blog/. */}
        <section className="cp-section cp-shell" aria-label="CouponPush shopping guides">
            <div className="cp-section-head cp-section-head-inline"><h2>Shopping guides &amp; first-order offers</h2><Link href="/blog/" className="cp-text-link">View all guides <i className="fas fa-arrow-right" aria-hidden="true" /></Link></div>
            <ul className="cp-guide-links">
                <li><Link href="/store/flipkart/#store-ui-earbuds-offers">Flipkart earbuds offers: compare coupons and bank prices</Link></li>
                <li><Link href="/store/amazon/#store-ui-headphone-offers">Amazon headphone offers: product coupons and checkout terms</Link></li>
                <li><Link href={festival2026.path}>Amazon Great Indian Festival 2026: early deals &amp; bank offers</Link></li>
                <li><Link href="/blog/first-order-coupons-india">First-order coupons in India: 13 new-user offers compared</Link></li>
                <li><Link href="/blog/diwali-sale-coupon-guide-2026">Diwali 2026 coupon guide: how festival offers stack</Link></li>
                <li><Link href="/blog/flipkart-big-billion-days-sale">Flipkart Big Billion Days 2026: dates &amp; bank offers</Link></li>
                <li><Link href="/blog/hostinger-coupon-code-india">Hostinger coupon code India: prices &amp; renewal rates</Link></li>
                <li><Link href="/blog/tools/savings-calculator">Savings calculator: estimate your checkout total</Link></li>
                <li><Link href="/blog/tools/emi-calculator">EMI calculator: compare financing vs paying upfront</Link></li>
            </ul>
        </section>
    </>;
}
