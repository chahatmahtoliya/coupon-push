'use client';

import { useEffect, useRef, useState } from 'react';
import Link from '@/components/common/SiteLink';
import type { Coupon } from '@/types';
import { getStorePath } from '@/lib/routes';
import { withProductPhoto } from '@/lib/power-bank-shopping';
import { trackClick } from '@/services/api';
import { OfferCard } from './OfferCard';
import { TrendingProductCard } from './TrendingProductCard';
import { CouponModal } from '@/components/common/CouponModal';

export type PricedDeal = Coupon & { original_price: number; sale_price: number; discountPct: number; saving: number };

const inr = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`;

// Keeps coupons that show a real price drop and have not expired.
export function toPricedDeals(coupons: Coupon[]): PricedDeal[] {
    const today = new Date().toISOString().slice(0, 10);
    const seen = new Set<number>();
    const deals: PricedDeal[] = [];
    for (const raw of coupons) {
        if (seen.has(raw.id)) continue;
        seen.add(raw.id);
        const original = Number(raw.original_price || 0);
        const sale = Number(raw.sale_price || 0);
        if (!(original > sale && sale > 0)) continue;
        if (raw.expiry_date && raw.expiry_date.slice(0, 10) < today) continue;
        const coupon = withProductPhoto(raw);
        deals.push({ ...coupon, original_price: original, sale_price: sale, saving: original - sale, discountPct: Math.round((1 - sale / original) * 100) });
    }
    return deals;
}

function dealHref(deal: PricedDeal) {
    return deal.affiliate_link || getStorePath(deal.store_slug);
}

function DealImage({ deal, resolveImage }: { deal: PricedDeal; resolveImage: (value?: string | null) => string | null }) {
    const product = resolveImage(deal.image);
    const logo = resolveImage(deal.store_logo);
    const [failed, setFailed] = useState<string[]>([]);
    const source = [product, logo].find((url): url is string => Boolean(url) && !failed.includes(url as string));
    const isLogo = Boolean(source && source === logo && source !== product);
    useEffect(() => setFailed([]), [product, logo]);
    return (
        <div className={`cp-dl-media${isLogo ? ' is-logo' : ''}${source ? '' : ' is-empty'}`}>
            {source
                ? <img src={source} alt="" loading="lazy" decoding="async" onError={() => setFailed((list) => [...list, source])} />
                : <span aria-hidden="true">{deal.store_name.slice(0, 1)}</span>}
        </div>
    );
}

function StoreLine({ deal, resolveImage }: { deal: PricedDeal; resolveImage: (value?: string | null) => string | null }) {
    const logo = resolveImage(deal.store_logo);
    const [hidden, setHidden] = useState(false);
    return (
        <span className="cp-dl-store">
            {logo && !hidden && <img src={logo} alt="" loading="lazy" decoding="async" onError={() => setHidden(true)} />}
            {deal.store_name}
        </span>
    );
}

function PriceLine({ deal }: { deal: PricedDeal }) {
    return (
        <div className="cp-dl-price">
            <strong>{inr(deal.sale_price)}</strong>
            <del aria-label={`MRP ${inr(deal.original_price)}`}>{inr(deal.original_price)}</del>
        </div>
    );
}

function DealCard({ deal, resolveImage }: { deal: PricedDeal; resolveImage: (value?: string | null) => string | null }) {
    return (
        <OfferCard
            dataId={deal.id}
            title={deal.title}
            image={resolveImage(deal.image)}
            logo={resolveImage(deal.store_logo)}
            storeName={deal.store_name}
            storeHref={getStorePath(deal.store_slug)}
            price={deal.sale_price}
            mrp={deal.original_price}
            pill={`${deal.discountPct}% off`}
            href={dealHref(deal)}
            onOpen={() => void trackClick('coupon', deal.id)}
        />
    );
}

// The board's lead tile: the biggest price drop of the day, set large.
function DealOfTheDay({ deal, resolveImage }: { deal: PricedDeal; resolveImage: (value?: string | null) => string | null }) {
    const href = dealHref(deal);
    const external = /^https?:\/\//i.test(href);
    return (
        <a className="cp-dl-lead" href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer sponsored' : undefined} onClick={() => void trackClick('coupon', deal.id)}>
            <div className="cp-dl-lead-copy">
                <span className="cp-dl-lead-tag">Deal of the day</span>
                <p className="cp-dl-lead-pct"><span>{deal.discountPct}%</span> off</p>
                <StoreLine deal={deal} resolveImage={resolveImage} />
                <h3>{deal.title}</h3>
                <PriceLine deal={deal} />
                <span className="cp-dl-lead-cta">Get this deal <i className="fas fa-arrow-right" aria-hidden="true" /></span>
            </div>
            <DealImage deal={deal} resolveImage={resolveImage} />
        </a>
    );
}

export function DealBoard({ lead, deals, resolveImage }: { lead: PricedDeal; deals: PricedDeal[]; resolveImage: (value?: string | null) => string | null }) {
    return (
        <section className="cp-dl-section cp-dl-board-section" aria-labelledby="cp-dl-best-title">
            <div className="cp-dl-head">
                <div>
                    <h2 id="cp-dl-best-title">Best deals today</h2>
                    <p>The biggest price drops across stores right now.</p>
                </div>
                <Link href="/deals" className="cp-dl-viewall">View all deals</Link>
            </div>
            <div className="cp-dl-board">
                <DealOfTheDay deal={lead} resolveImage={resolveImage} />
                <div className="cp-dl-grid">
                    {deals.map((deal) => <DealCard key={deal.id} deal={deal} resolveImage={resolveImage} />)}
                </div>
            </div>
        </section>
    );
}

export function DealRow({ id, title, note, deals, viewAllHref, resolveImage }: { id: string; title: string; note: string; deals: PricedDeal[]; viewAllHref: string; resolveImage: (value?: string | null) => string | null }) {
    const trackRef = useRef<HTMLDivElement>(null);
    const [edges, setEdges] = useState({ start: true, end: false });
    useEffect(() => {
        const track = trackRef.current;
        if (!track) return;
        const update = () => setEdges({ start: track.scrollLeft < 4, end: track.scrollLeft > track.scrollWidth - track.clientWidth - 4 });
        update();
        track.addEventListener('scroll', update, { passive: true });
        const resize = new ResizeObserver(update);
        resize.observe(track);
        return () => { track.removeEventListener('scroll', update); resize.disconnect(); };
    }, [deals.length]);
    // When the picks change (more data arrived), start the row from the beginning again.
    const dealKey = deals.map((deal) => deal.id).join(',');
    useEffect(() => { trackRef.current?.scrollTo({ left: 0 }); }, [dealKey]);
    const step = (direction: number) => {
        const track = trackRef.current;
        if (!track) return;
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        track.scrollBy({ left: direction * track.clientWidth * 0.85, behavior: reduce ? 'auto' : 'smooth' });
    };
    return (
        <section className="cp-dl-section" aria-labelledby={`${id}-title`}>
            <div className="cp-dl-head">
                <div>
                    <h2 id={`${id}-title`}>{title}</h2>
                    <p>{note}</p>
                </div>
                <div className="cp-dl-head-actions">
                    <Link href={viewAllHref} className="cp-dl-viewall">View all</Link>
                    <button type="button" className="cp-dl-step" aria-label={`Scroll ${title} back`} disabled={edges.start} onClick={() => step(-1)}><i className="fas fa-chevron-left" aria-hidden="true" /></button>
                    <button type="button" className="cp-dl-step" aria-label={`Scroll ${title} forward`} disabled={edges.end} onClick={() => step(1)}><i className="fas fa-chevron-right" aria-hidden="true" /></button>
                </div>
            </div>
            <div ref={trackRef} className="cp-dl-row">
                {deals.map((deal) => <DealCard key={deal.id} deal={deal} resolveImage={resolveImage} />)}
            </div>
        </section>
    );
}

export type FeedSection = { slug: string; tab: string; coupons: Coupon[]; href: string };

const FEED_PAGE = 10;
const FEED_MAX = 30;

// Category feed: tabs switch the category, the grid shows its offers, and
// "Show more" reveals another row of results before linking to the category page.
export function CategoryDealFeed({ sections }: { sections: FeedSection[] }) {
    const [activeSlug, setActiveSlug] = useState(sections[0]?.slug);
    const [visible, setVisible] = useState(FEED_PAGE);
    const [selected, setSelected] = useState<Coupon | null>(null);
    const active = sections.find((section) => section.slug === activeSlug) || sections[0];
    const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
    if (!active) return null;
    const shown = active.coupons.slice(0, visible);
    const canShowMore = visible < Math.min(active.coupons.length, FEED_MAX);

    const select = (slug: string) => { setActiveSlug(slug); setVisible(FEED_PAGE); };
    const onTabKey = (event: React.KeyboardEvent, index: number) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        const next = (index + (event.key === 'ArrowRight' ? 1 : -1) + sections.length) % sections.length;
        select(sections[next].slug);
        tabRefs.current[next]?.focus();
    };
    const openCoupon = (coupon: Coupon) => {
        if (coupon.code && coupon.code.trim()) { setSelected(coupon); return; }
        void trackClick('coupon', coupon.id);
        window.open(coupon.affiliate_link || coupon.store_website_url || getStorePath(coupon.store_slug), '_blank', 'noopener,noreferrer');
    };

    return (
        <section className="cp-dl-section cp-feed" aria-labelledby="cp-feed-title">
            <div className="cp-dl-head">
                <div>
                    <h2 id="cp-feed-title">Deals by category</h2>
                    <p>Pick a category to see its latest offers.</p>
                </div>
            </div>
            <div className="cp-feed-tabs" role="tablist" aria-label="Deal categories">
                {sections.map((section, index) => (
                    <button
                        key={section.slug}
                        ref={(node) => { tabRefs.current[index] = node; }}
                        type="button"
                        role="tab"
                        id={`cp-feed-tab-${section.slug}`}
                        aria-selected={section.slug === active.slug}
                        aria-controls="cp-feed-panel"
                        tabIndex={section.slug === active.slug ? 0 : -1}
                        className={`cp-feed-tab${section.slug === active.slug ? ' is-active' : ''}`}
                        onClick={() => select(section.slug)}
                        onKeyDown={(event) => onTabKey(event, index)}
                    >
                        {section.tab}
                        <span className="cp-feed-count">{section.coupons.length}</span>
                    </button>
                ))}
            </div>
            <div id="cp-feed-panel" role="tabpanel" aria-labelledby={`cp-feed-tab-${active.slug}`} className="cp-feed-panel">
                <div className="cp-feed-grid">
                    {shown.map((coupon) => <TrendingProductCard key={coupon.id} coupon={coupon} onCouponClick={openCoupon} />)}
                </div>
                <div className="cp-feed-more">
                    {canShowMore
                        ? <button type="button" className="cp-feed-more-btn" onClick={() => setVisible((count) => count + FEED_PAGE)}>Show more {active.tab.toLowerCase()} deals</button>
                        : <Link href={active.href} className="cp-feed-more-btn">See all {active.tab.toLowerCase()} offers</Link>}
                </div>
            </div>
            <CouponModal coupon={selected} isOpen={Boolean(selected)} onClose={() => setSelected(null)} />
        </section>
    );
}
