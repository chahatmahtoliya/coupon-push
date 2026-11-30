import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Bricolage_Grotesque } from 'next/font/google';
import '@/styles/style.css';
import '@/styles/homepage.css';
import '@/styles/store-hero.css';
import '@/styles/seo.css';
import '@/styles/category-refresh.css';
import '@/styles/power-bank-shopping.css';
import { Footer, Header } from '@/components/layout';
import { ScrollToTop } from '@/components/common';
import { PartnerTracking } from '@/components/common/PartnerTracking';

export const metadata: Metadata = {
    metadataBase: new URL('https://couponpush.com'),
    title: {
        default: 'CouponPush - Best Coupons, Promo Codes & Deals 2026',
        template: '%s | CouponPush',
    },
    description:
        'Compare coupon codes and shopping offers in India. Browse stores, check offer conditions and find savings for your next order.',
    applicationName: 'CouponPush',
    authors: [{ name: 'CouponPush' }],
    keywords: ['coupon codes', 'promo codes', 'discount codes', 'deals', 'offers', 'coupons India'],
    robots: { index: true, follow: true },
    icons: {
        icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
        shortcut: '/icon.svg',
        apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
    },
    openGraph: {
        type: 'website',
        siteName: 'CouponPush',
        images: [{ url: '/assets/images/logo.png', alt: 'CouponPush' }],
    },
};

// Display face for headings and large numbers; body text stays in Satoshi.
// next/font self-hosts it at build time, so visitors never request Google.
const headline = Bricolage_Grotesque({ subsets: ['latin'], display: 'swap', variable: '--font-headline' });

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
    return (
        <html lang="en" data-scroll-behavior="smooth" className={headline.variable}>
            <head>
                <link rel="describedby" href="/llms.txt" type="text/plain" />
                <link rel="dns-prefetch" href="https://api.fontshare.com" />
                <link rel="dns-prefetch" href="https://cdnjs.cloudflare.com" />
                <link rel="dns-prefetch" href="https://cdn.jsdelivr.net" />
                <link rel="preconnect" href="https://api.fontshare.com" />
                <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=satoshi@300,400,500,700,900&f[]=clash-display@500,600,700&display=swap" />
                <link
                    rel="stylesheet"
                    href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css"
                />
                <link
                    rel="stylesheet"
                    href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
                />
                <meta name="mitgo-verification" content="baeeba74-8ae3-4835-8306-bbec73818051" />
                <meta name="impact-site-verification" {...{ value: 'bf4a5f51-71b4-42eb-902b-42d06ad4bbcf' }} />
                {/* Google AdSense. A plain tag (not next/script) so it ships in every page's static HTML. */}
                <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6305487706909409" crossOrigin="anonymous" />
            </head>
            <body>
                <div className="app">
                    <ScrollToTop />
                    <PartnerTracking />
                    <Header />
                    <main className="main-content">{children}</main>
                    <Footer />
                </div>
            </body>
        </html>
    );
}
