'use client';

import { useEffect, useState } from 'react';
import Link from '@/components/common/SiteLink';
import styles from './OfferCard.module.css';

export interface OfferCardProps {
    title: string;
    /** Product photo first, then store logo; failed or placeholder images fall through. */
    image?: string | null;
    logo?: string | null;
    storeName: string;
    storeHref?: string;
    /** Sale price and MRP when the offer is a priced product. */
    price?: number | null;
    mrp?: number | null;
    /** Shown in place of a price for coupons without one, e.g. "Flat ₹100 off". */
    offerText?: string;
    pill?: string;
    pillTone?: 'save' | 'code';
    rank?: number;
    /** Either a link target or a click handler for the card's main action. */
    href?: string;
    onSelect?: () => void;
    onOpen?: () => void;
    dataId?: number;
}

const inr = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`;
const isPlaceholder = (url?: string | null) => !url || /placeholder/i.test(url);

export function OfferCard({ title, image, logo, storeName, storeHref, price, mrp, offerText, pill, pillTone = 'save', rank, href, onSelect, onOpen, dataId }: OfferCardProps) {
    const usableLogo = isPlaceholder(logo) ? null : logo;
    const [failed, setFailed] = useState<string[]>([]);
    useEffect(() => setFailed([]), [image, usableLogo]);
    const source = [image, usableLogo].find((url): url is string => Boolean(url) && !failed.includes(url as string));
    const showingLogo = Boolean(source && source === usableLogo && source !== image);
    const external = Boolean(href && /^https?:\/\//i.test(href));
    const hasPrice = Boolean(price && price > 0);

    const label = rank ? `#${rank} ${title}` : title;
    const action = href
        ? <a className={styles.stretch} href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer sponsored' : undefined} onClick={onOpen} aria-label={label}><span className="visually-hidden">{label}</span></a>
        : <button type="button" className={styles.stretch} onClick={() => { onOpen?.(); onSelect?.(); }} aria-label={label}><span className="visually-hidden">{label}</span></button>;

    return (
        <article className={styles.card} data-coupon-id={dataId}>
            <div className={`${styles.media}${showingLogo ? ` ${styles.logo}` : ''}`}>
                {source
                    ? <img src={source} alt="" loading="lazy" decoding="async" onError={() => setFailed((list) => [...list, source])} />
                    : <span className={styles.letter} aria-hidden="true">{storeName.trim().slice(0, 1).toUpperCase() || '%'}</span>}
                {rank ? <span className={styles.rank} aria-hidden="true">#{rank}</span> : null}
            </div>
            <div className={styles.body}>
                <h3 className={styles.title}>{title}</h3>
                <div className={styles.priceRow}>
                    {hasPrice
                        ? <div className={styles.price}><strong>{inr(price!)}</strong>{mrp && mrp > price! ? <del aria-label={`MRP ${inr(mrp)}`}>{inr(mrp)}</del> : null}</div>
                        : <span className={styles.offerText}>{offerText || 'Special offer'}</span>}
                    {pill ? <span className={`${styles.pill}${pillTone === 'code' ? ` ${styles.code}` : ''}`}>{pill}</span> : null}
                </div>
                {storeHref
                    ? <Link href={storeHref} className={styles.store}>{usableLogo && !failed.includes(usableLogo) && <img src={usableLogo} alt="" loading="lazy" decoding="async" />}{storeName}</Link>
                    : <span className={styles.store}>{storeName}</span>}
            </div>
            {action}
        </article>
    );
}

export default OfferCard;
