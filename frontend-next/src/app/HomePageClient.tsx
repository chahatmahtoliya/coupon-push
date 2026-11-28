'use client';

import type { TouchEvent } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from '@/components/common/SiteLink';
import type { Coupon, HeroSlide, SeasonalOffer, Store } from '@/types';
import { couponsApi, heroSlidesApi, seasonalOffersApi, storesApi } from '@/services/api';
import { SeasonalBanner } from '@/components/features/SeasonalBanner';
import { TopTrendingCarousel } from '@/components/features/TopTrendingCarousel';
import { MaterialStoreCarousel } from '@/components/features/MaterialStoreCarousel';
import { DealBoard, DealRow, toPricedDeals, type PricedDeal } from '@/components/features/HomeDeals';
import { getCategoryPath, getStorePath } from '@/lib/routes';
import { festival2026 } from '@/data/amazon-festival-2026';
import { getHeroImage, heroMainSizes } from '@/lib/hero-images';
import { compareCouponsByNewest } from '@/lib/coupon-order';

interface HomePageClientProps {
    initialFeaturedCoupons: Coupon[];
    initialLatestCoupons: Coupon[];
    initialFeaturedStores: Store[];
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

// Category carousels on the homepage. Each mixes coupons from several stores in that category.
const categorySections = [
    { slug: 'power-banks', title: 'Power bank & charger deals', fetchLimit: 80 },
    { slug: 'electronics', title: 'Electronics & gadgets offers', fetchLimit: 150 },
    { slug: 'beauty-health', title: 'Beauty & health coupons', fetchLimit: 40 },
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
        <a href={target} target={isExternal(target) ? '_blank' : undefined} rel={isExternal(target) ? 'noopener noreferrer' : undefined} className={`cp-hero-slide${visual ? ' has-image' : ''}`} style={{ backgroundColor: asset?.backgroundColor }} aria-label={ariaLabel}>
            {visual && asset && <img className="cp-hero-slide-backdrop" src={useOriginal ? visual : asset.src} srcSet={useOriginal ? undefined : asset.srcSet} sizes={heroMainSizes} alt="" aria-hidden="true" loading={priority ? 'eager' : 'lazy'} decoding="async" />}
            {visual && asset && <img ref={checkLoadedImage} src={useOriginal ? visual : asset.src} srcSet={useOriginal ? undefined : asset.srcSet} sizes={heroMainSizes} width={asset.width} height={asset.height} alt={slide.alt_text || ariaLabel} loading={priority ? 'eager' : 'lazy'} decoding="async" fetchPriority={priority ? 'high' : 'auto'} onLoad={() => onImageLoad(visual)} onError={handleImageError} />}
            {hasOverlayContent && <div className="cp-hero-slide-copy">
                {slide.badge_text && <span>{slide.badge_text}</span>}
                {title && <h2>{title}</h2>}
                {description && <p>{description}</p>}
                {cta && <strong>{cta} <i className="fas fa-arrow-right" aria-hidden="true" /></strong>}
            </div>}
        </a>
    );
}

type HeroItem = { key: string; kind: 'slide'; slide: HeroSlide };

const HERO_INTERVAL_MS = 5000;

// Scroll-snap carousel: native swipe and momentum on touch; buttons and autoplay scroll the
// same track. A "page" is one snap position, and desktop shows two banners per page.
function HeroCarousel({ items, onImageError, onImageLoad }: { items: HeroItem[]; onImageError: (url: string) => void; onImageLoad: (url: string) => void }) {
    const rootRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const [page, setPage] = useState(0);
    const [pageCount, setPageCount] = useState(items.length);
    const [userPaused, setUserPaused] = useState(false);
    const [interacting, setInteracting] = useState(false);
    const [reducedMotion, setReducedMotion] = useState(false);
    const [inView, setInView] = useState(true);
    const [tabVisible, setTabVisible] = useState(true);
    const [cycle, setCycle] = useState(0);
    const canNavigate = pageCount > 1;
    const paused = userPaused || reducedMotion;
    const running = canNavigate && !paused && !interacting && inView && tabVisible;

    const stepWidth = useCallback(() => {
        const track = trackRef.current;
        const first = track?.firstElementChild as HTMLElement | null;
        if (!track || !first) return 0;
        return first.getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap) || 0);
    }, []);

    const measure = useCallback(() => {
        const track = trackRef.current;
        const step = stepWidth();
        if (!track || !step) return;
        const style = getComputedStyle(track);
        const visibleWidth = track.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0);
        const perView = Math.max(1, Math.floor((visibleWidth + (parseFloat(style.columnGap) || 0) + 1) / step));
        const pages = Math.max(1, items.length - perView + 1);
        const atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
        setPageCount(pages);
        setPage(atEnd ? pages - 1 : Math.min(pages - 1, Math.round(track.scrollLeft / step)));
    }, [items.length, stepWidth]);

    const goTo = useCallback((target: number) => {
        const track = trackRef.current;
        const step = stepWidth();
        if (!track || !step) return;
        const next = (target + pageCount) % pageCount;
        track.scrollTo({ left: next * step, behavior: reducedMotion ? 'auto' : 'smooth' });
        setPage(next);
        setCycle((value) => value + 1);
    }, [pageCount, reducedMotion, stepWidth]);

    useEffect(() => {
        const track = trackRef.current;
        if (!track) return;
        let frame = 0;
        const onScroll = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure); };
        // Watch the slides too: their width settles after styles and images load.
        const resize = new ResizeObserver(measure);
        resize.observe(track);
        Array.from(track.children).forEach((cell) => resize.observe(cell));
        track.addEventListener('scroll', onScroll, { passive: true });
        measure();
        return () => { cancelAnimationFrame(frame); resize.disconnect(); track.removeEventListener('scroll', onScroll); };
    }, [measure]);

    useEffect(() => {
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const updateMotion = () => setReducedMotion(motion.matches);
        const updateTab = () => setTabVisible(document.visibilityState === 'visible');
        updateMotion();
        updateTab();
        motion.addEventListener('change', updateMotion);
        document.addEventListener('visibilitychange', updateTab);
        const root = rootRef.current;
        const observer = root ? new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.4 }) : null;
        if (root && observer) observer.observe(root);
        return () => {
            motion.removeEventListener('change', updateMotion);
            document.removeEventListener('visibilitychange', updateTab);
            observer?.disconnect();
        };
    }, []);

    useEffect(() => {
        if (!running) return;
        const timer = window.setTimeout(() => goTo(page + 1), HERO_INTERVAL_MS);
        return () => window.clearTimeout(timer);
    }, [running, page, cycle, goTo]);

    return (
        <div
            ref={rootRef}
            className={`cp-hero-carousel${items.length === 1 ? ' is-single' : ''}`}
            role="region"
            aria-roledescription="carousel"
            aria-label="Featured offers"
            onPointerEnter={(event) => { if (event.pointerType === 'mouse') setInteracting(true); }}
            onPointerLeave={(event) => { if (event.pointerType === 'mouse') setInteracting(false); }}
            onFocusCapture={() => setInteracting(true)}
            onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setInteracting(false); }}
            onTouchStart={() => setInteracting(true)}
            onTouchEnd={() => { setInteracting(false); setCycle((value) => value + 1); }}
            onKeyDown={(event) => {
                if (!canNavigate || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
                event.preventDefault();
                goTo(page + (event.key === 'ArrowRight' ? 1 : -1));
            }}
        >
            <div ref={trackRef} className="cp-hero-track" aria-live={running ? 'off' : 'polite'}>
                {items.map((item, index) => (
                    <div key={item.key} className="cp-hero-cell" role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${items.length}`}>
                        <SlideHeroCard slide={item.slide} priority={index < 2} onImageError={onImageError} onImageLoad={onImageLoad} />
                    </div>
                ))}
            </div>
            {canNavigate && (
                <div className="cp-hero-controls">
                    <div className="cp-hero-pills">
                        {Array.from({ length: pageCount }, (_, index) => (
                            <button
                                key={index}
                                type="button"
                                className={`cp-hero-pill${index === page ? ' is-active' : ''}`}
                                aria-label={`Show featured offers ${index + 1} of ${pageCount}`}
                                aria-current={index === page ? 'true' : undefined}
                                onClick={() => goTo(index)}
                            >
                                {index === page && <span key={`${page}-${cycle}`} className={running ? 'is-running' : ''} style={{ animationDuration: `${HERO_INTERVAL_MS}ms` }} />}
                            </button>
                        ))}
                    </div>
                    <div className="cp-hero-buttons">
                        <button type="button" className="cp-hero-btn cp-hero-btn-pause" aria-label={paused ? 'Play featured offers' : 'Pause featured offers'} aria-pressed={paused} onClick={() => { if (reducedMotion) setReducedMotion(false); else setUserPaused((value) => !value); }}>
                            <i className={`fas ${paused ? 'fa-play' : 'fa-pause'}`} aria-hidden="true" />
                        </button>
                        <button type="button" className="cp-hero-btn cp-hero-btn-step" aria-label="Previous featured offers" onClick={() => goTo(page - 1)}><i className="fas fa-chevron-left" aria-hidden="true" /></button>
                        <button type="button" className="cp-hero-btn cp-hero-btn-step" aria-label="Next featured offers" onClick={() => goTo(page + 1)}><i className="fas fa-chevron-right" aria-hidden="true" /></button>
                    </div>
                </div>
            )}
        </div>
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
    const [popularCoupons, setPopularCoupons] = useState<Coupon[]>([]);
    const [categoryCoupons, setCategoryCoupons] = useState<Record<string, Coupon[]>>({});
    const [categorySeed, setCategorySeed] = useState(0);
    const [storeCoupons, setStoreCoupons] = useState<Record<StoreKey, Coupon[]>>({ amazon: props.initialAmazonCoupons, flipkart: props.initialFlipkartCoupons, ajio: props.initialAjioCoupons });
    const [heroSlides, setHeroSlides] = useState(props.initialHeroSlides);
    const [seasonalOffers, setSeasonalOffers] = useState(props.initialSeasonalOffers);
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
            couponsApi.getFeaturedFresh(16), storesApi.getAllFresh(),
            storesApi.getBySlugFresh('amazon'), storesApi.getBySlugFresh('flipkart'), storesApi.getBySlugFresh('ajio'),
        ]).then(([featured, allStores, amazon, flipkart, ajio]) => {
            if (!active) return;
            if (featured.status === 'fulfilled') setFeaturedCoupons(featured.value);
            if (allStores.status === 'fulfilled') setStores(allStores.value);
            setStoreCoupons(current => ({
                amazon: amazon.status === 'fulfilled' ? amazon.value.coupons : current.amazon,
                flipkart: flipkart.status === 'fulfilled' ? flipkart.value.coupons : current.flipkart,
                ajio: ajio.status === 'fulfilled' ? ajio.value.coupons : current.ajio,
            }));
        });
        // Deal pool and category strips sit below the fold. Two lanes keep the request burst small,
        // and each request gets one retry because the API host sheds occasional 500s.
        const belowFoldQueue: Array<{ label: string; load: () => Promise<Coupon[]>; apply: (data: Coupon[]) => void }> = [
            { label: 'deal pool', load: () => couponsApi.getPopularFresh(500), apply: setPopularCoupons },
            ...categorySections.map((section) => ({
                label: `${section.slug} coupons`,
                load: () => couponsApi.getByCategoryFresh(section.slug, section.fetchLimit),
                apply: (data: Coupon[]) => setCategoryCoupons((current) => ({ ...current, [section.slug]: data })),
            })),
        ];
        const loadNextCategory = async (): Promise<void> => {
            const task = belowFoldQueue.shift();
            if (!task || !active) return;
            for (let attempt = 0; attempt < 2 && active; attempt += 1) {
                try {
                    const data = await task.load();
                    if (active) task.apply(data);
                    break;
                } catch (error) {
                    if (attempt === 1) console.error(`Failed to load ${task.label}:`, error);
                    else await new Promise((resolve) => window.setTimeout(resolve, 800));
                }
            }
            return loadNextCategory();
        };
        void Promise.all([loadNextCategory(), loadNextCategory()]);
        return () => { active = false; window.removeEventListener('focus', refreshLatest); };
    }, []);

    // Shuffle carousels and deal picks once per page load so repeat visits see different stores.
    useEffect(() => setCategorySeed((Date.now() % 997) + 1), []);
    const categoryStrips = useMemo(() => categorySections
        .map((section) => ({ ...section, coupons: interleaveByStore(uniqueCoupons(categoryCoupons[section.slug] || []), CATEGORY_CAROUSEL_SIZE, categorySeed) }))
        .filter((section) => section.coupons.length >= CATEGORY_MIN_COUPONS), [categoryCoupons, categorySeed]);
    const renderCategoryStrip = (index: number) => {
        const section = categoryStrips[index];
        if (!section) return null;
        return <MaterialStoreCarousel key={section.slug} title={section.title} coupons={section.coupons} viewAllUrl={getCategoryPath(section.slug)} />;
    };
    const dealPool = useMemo(() => toPricedDeals([
        ...popularCoupons, ...Object.values(categoryCoupons).flat(),
        ...storeCoupons.amazon, ...storeCoupons.flipkart, ...storeCoupons.ajio,
        ...featuredCoupons, ...latestCoupons,
    ]), [popularCoupons, categoryCoupons, storeCoupons, featuredCoupons, latestCoupons]);
    const dealSections = useMemo(() => {
        // Ignore implausible drops (bad source data) and prefer deals with a product photo.
        const credible = dealPool.filter((deal) => deal.discountPct >= 5 && deal.discountPct <= 90);
        const byDiscount = [...credible].sort((a, b) => Number(Boolean(b.image)) - Number(Boolean(a.image)) || b.discountPct - a.discountPct);
        const lead = byDiscount.find((deal) => deal.image) || byDiscount[0];
        const used = new Set<number>(lead ? [lead.id] : []);
        const take = (candidates: PricedDeal[], count: number) => {
            const picked = interleaveByStore(candidates.filter((deal) => !used.has(deal.id)).slice(0, 40), count, categorySeed);
            picked.forEach((deal) => used.add(deal.id));
            return picked;
        };
        const board = take(byDiscount, 6);
        const underBudget = take([...credible].filter((deal) => deal.sale_price <= 999).sort((a, b) => b.discountPct - a.discountPct), 12);
        const bigTicket = take([...credible].filter((deal) => deal.sale_price >= 5000).sort((a, b) => b.saving - a.saving), 12);
        return { lead, board, underBudget, bigTicket };
    }, [dealPool, categorySeed]);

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
    const storePages = useMemo(() => chunks(stores.filter((store) => Boolean(imageUrl(store.logo))), storesPerPage), [stores, storesPerPage]);
    const maxStorePage = Math.max(0, storePages.length - 1);

    useEffect(() => setStorePage((page) => Math.min(page, maxStorePage)), [maxStorePage]);

    const markHeroFailed = useCallback((url: string) => setFailedHeroImages((current) => current.has(url) ? current : new Set(current).add(url)), []);
    const markHeroLoaded = useCallback(() => undefined, []);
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
        <section className="cp-hero" aria-label="Featured deals">
            {heroItems.length > 0 ? <HeroCarousel items={heroItems} onImageError={markHeroFailed} onImageLoad={markHeroLoaded} /> : <div className="cp-hero-empty"><p>Find offers from your favourite stores. Compare the terms before you shop.</p><Link href="/stores/">Browse stores and offers</Link></div>}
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

        {/* Best deals today: lead deal plus a store-diverse grid */}
        {dealSections.lead && dealSections.board.length >= 3 && <DealBoard lead={dealSections.lead} deals={dealSections.board} resolveImage={imageUrl} />}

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

        {dealSections.underBudget.length >= 4 && <DealRow id="cp-dl-budget" title="Deals under ₹999" note="Small spends with the biggest percentage off." deals={dealSections.underBudget} viewAllHref="/deals" resolveImage={imageUrl} />}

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


        {dealSections.bigTicket.length >= 4 && <DealRow id="cp-dl-big" title="Big-ticket deals" note="Phones, TVs and more over ₹5,000, ranked by how much you save." deals={dealSections.bigTicket} viewAllHref="/deals" resolveImage={imageUrl} />}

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
