'use client';

import { useEffect, useRef, useState } from 'react';
import Link from '@/components/common/SiteLink';
import type { Coupon } from '@/types';
import { getStorePath } from '@/lib/routes';
import { withProductPhoto } from '@/lib/power-bank-shopping';
import { trackClick } from '@/services/api';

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

function DealImage({ deal, resolveImage, size }: { deal: PricedDeal; resolveImage: (value?: string | null) => string | null; size: 'tile' | 'card' }) {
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
            {size === 'card' && <span className="cp-dl-badge">{deal.discountPct}% off</span>}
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
    const href = dealHref(deal);
    const external = /^https?:\/\//i.test(href);
    return (
        <a className="cp-dl-card" href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer sponsored' : undefined} onClick={() => void trackClick('coupon', deal.id)}>
            <DealImage deal={deal} resolveImage={resolveImage} size="card" />
            <div className="cp-dl-body">
                <StoreLine deal={deal} resolveImage={resolveImage} />
                <h3>{deal.title}</h3>
                <PriceLine deal={deal} />
                <span className="cp-dl-save">You save {inr(deal.saving)}</span>
            </div>
        </a>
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
            <DealImage deal={deal} resolveImage={resolveImage} size="tile" />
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
