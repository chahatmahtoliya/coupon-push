'use client';

import type { Coupon } from '@/types';
import { trackClick } from '@/services/api';
import { getStorePath } from '@/lib/routes';
import { isCodeCoupon } from '@/utils/coupon';
import { withProductPhoto } from '@/lib/power-bank-shopping';
import { OfferCard } from './OfferCard';

export interface TrendingProductCardProps {
    coupon: Coupon;
    rank?: number;
    /** Kept for compatibility; position-based marketing labels are no longer shown. */
    badgeLabel?: string;
    badgeType?: 'top-pick' | 'exclusive' | 'popular' | 'super-save' | 'rank';
    onCouponClick?: (coupon: Coupon) => void;
}

const mediaBase = (process.env.NEXT_PUBLIC_MEDIA_URL || 'https://media.couponpush.com').replace(/\/$/, '');

function normalizeImageUrl(value?: string | null): string | null {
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

function offerSummary(coupon: Coupon): string {
    const value = Number(coupon.discount_value || 0);
    if (value > 0 && coupon.discount_type === 'percentage') return `${Math.round(value)}% off`;
    if (value > 0) return `Flat ₹${value.toLocaleString('en-IN')} off`;
    return isCodeCoupon(coupon) ? 'Coupon code' : 'Special offer';
}

export function TrendingProductCard({ coupon, rank, onCouponClick }: TrendingProductCardProps) {
    const withPhoto = withProductPhoto(coupon);
    const original = Number(coupon.original_price || 0);
    const sale = Number(coupon.sale_price || 0);
    const priced = sale > 0;
    const pct = original > sale && sale > 0 ? Math.round((1 - sale / original) * 100) : 0;
    const hasCode = isCodeCoupon(coupon);
    const pill = hasCode ? 'Code' : pct > 0 ? `${pct}% off` : undefined;
    const href = coupon.affiliate_link || coupon.store_website_url || getStorePath(coupon.store_slug);

    return (
        <OfferCard
            dataId={coupon.id}
            title={coupon.title}
            image={normalizeImageUrl(withPhoto.image)}
            logo={normalizeImageUrl(coupon.store_logo)}
            storeName={coupon.store_name || 'Store'}
            storeHref={coupon.store_slug ? getStorePath(coupon.store_slug) : undefined}
            price={priced ? sale : null}
            mrp={original > sale ? original : null}
            offerText={offerSummary(coupon)}
            pill={pill}
            pillTone={hasCode ? 'code' : 'save'}
            rank={rank}
            href={onCouponClick ? undefined : href}
            onSelect={onCouponClick ? () => onCouponClick(coupon) : undefined}
            onOpen={onCouponClick ? undefined : () => void trackClick('coupon', coupon.id)}
        />
    );
}

export default TrendingProductCard;
