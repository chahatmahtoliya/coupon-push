<?php

/** Keep imported hosting offers in one catalog category. */
function hostingCategorySlugs()
{
    return [
        'hosting', 'web-hosting', 'cloud-hosting', 'wordpress-hosting',
        'vps-hosting', 'website-builder', 'ai-website-builder', 'agency-hosting',
        'ecommerce-hosting', 'business-email', 'email-marketing',
        'game-server-hosting', 'domain-registration',
    ];
}

function hostingMerchantSlugs()
{
    return [
        'hostinger', 'hostinger-india', 'godaddy', 'godaddy-india', 'go-daddy', 'namecheap', 'bluehost', 'hostgator',
        'siteground', 'dreamhost', 'bigrock', 'a2-hosting', 'a2hosting',
        'cloudways', 'digitalocean', 'vultr', 'ionos', 'contabo',
    ];
}

function canonicalImportCategory($category, $merchant = '')
{
    $slug = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower(trim($category))), '-');
    $merchantSlug = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower(trim($merchant))), '-');
    if (in_array($slug, hostingCategorySlugs(), true)
        || in_array($merchantSlug, hostingMerchantSlugs(), true)
        || $slug === 'server-and-hosting') {
        return 'Server and Hosting';
    }
    return $category;
}
