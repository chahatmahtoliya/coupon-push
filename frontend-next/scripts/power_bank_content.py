"""Data-driven power-bank guides: one per brand, plus buying-topic guides, plus extensions for the original ten."""
import statistics
from power_bank_data import (OFFERS, FAMILIES, BRANDS, BRAND_SLUG, CHECKED, families, inr, pw, cp, table, fam_table, stats,
                             count, by_brand, and_join, brand_min_table)

ORIGIN = 'https://couponpush.com'
BRAND_SLUGS = {b: f"{BRAND_SLUG[b]}-power-bank-deals" for b in BRANDS}
EVIDENCE = (f'<h2 id="sources">How this guide was prepared</h2><p>Prices, capacities and listed power figures come from the CouponPush power bank catalogue, '
            f'which records the price shown on each brand\'s own product page. The catalogue was last checked on {CHECKED}. Listed power is the wattage the '
            'listing advertises; it is not a measured result, and a per-port rating may be lower. CouponPush has not run hands-on tests. Prices, stock and '
            'promotions change, so confirm the final amount on the seller\'s page. CouponPush may earn a commission when you buy through a link; see the '
            '<a href="https://couponpush.com/terms/">terms and affiliate disclosure</a>.</p>')


def link(slug, text):
    return f'[{text}]({ORIGIN}/blog/{slug})'


def lead(rows, n=1):
    return rows[:n]


def median_price(offers):
    return int(statistics.median(o['price'] for o in offers))


BRAND_MEDIANS = {b: median_price([o for o in OFFERS if o['brand'] == b]) for b in BRANDS}
RANKED = sorted(BRANDS, key=lambda b: BRAND_MEDIANS[b])

BRAND_TEXT = {
    'Ambrane': (
        'Ambrane has the widest capacity ladder in the catalogue, running from everyday 10,000mAh units up to 27,000, 40,000 and 50,000mAh models. Capsule, Powerlit and Stylo are the mainstream 10,000mAh and 20,000mAh lines. Aerosync and AerosynQ models carry Snap, Mount and Orbit names, so read each listing to see how it attaches, and Stellar and Stylo Max are the high-capacity models.',
        'Ambrane suits a shopper who wants a familiar budget brand with plenty of size choice. It is a sensible place to start for a first 10,000mAh purchase, and it is one of the few brands here that lists a power bank above 30,000mAh.',
        'Many Ambrane models appear in three or four colours at the same price, so count models rather than cards when comparing. The cheapest Capsule listing advertises a lower wattage than most 10,000mAh rivals, so compare listed power as well as price.'),
    'Lapcare': (
        'Lapcare lists the lowest-priced power banks in the catalogue and a long run of 10,000mAh models identified by LPB and LOX model codes. It also lists a few larger units, including 20,000mAh, 27,000mAh and 30,000mAh models.',
        'Lapcare is worth a look when the purchase price is your first filter. Its model codes make it easy to match a listing against the brand store or a retailer before you pay.',
        'The names are code-heavy and several models differ only slightly, so copy the exact model code when you compare sellers. Because the lowest prices are very low, check the listed power and warranty before assuming a bargain suits your phone.'),
    'Nu Republic': (
        'Nu Republic has the smallest selection of the brands we list: a handful of Powerpop models at 5,000mAh and 10,000mAh.',
        'A small range keeps the decision simple. It suits a shopper who likes the brand\'s styling and wants a compact power bank without sorting through dozens of models.',
        'With so few models you cannot compare variations within the brand, so compare the same capacity against Ambrane, pTron or Portronics before buying. Check the listed power on the exact Powerpop model, because the X-series names do not tell you the wattage.'),
    'Pebble': (
        'Pebble lists a compact Rapid range: Electra, Air, Fuel, Mag Pro, Nova and Boost models. They cover 10,000mAh and 20,000mAh options plus a higher-power Boost 65 model.',
        'Pebble suits a buyer who wants a design-led accessory from a familiar consumer-electronics brand and is willing to pay a little more than the cheapest budget lines. The Mag Pro is the brand\'s magnetic option.',
        'Two of the Rapid models do not state their capacity in the listing title, so open the listing and confirm the mAh figure before you compare. The Boost 65 name suggests 65W output; check the per-port rating before using it for a laptop.'),
    'Portronics': (
        'Portronics lists a broad range from 5,000mAh to 20,000mAh, with budget Luxcell models, MagClick and wireless 10,000mAh options, and higher-output Aero and Titan 20,000mAh units. It also lists a pricier Power Shutter Home model.',
        'Portronics is a good fit for shoppers who want options across budget and mid-range, including a magnetic 10,000mAh model at a mid-range price.',
        'The range mixes very different products under one brand, from sub-₹1,000 Luxcell units to a premium-priced home model. Make sure the listing you open is the capacity and format you intend to buy.'),
    'pTron': (
        'pTron concentrates on 10,000mAh and 20,000mAh power banks. The Dynamo series covers entry-level units, 12W Nitro, 18W Pro and 22.5W Nergy, Vortex, Spark, Arc and Classic models, with a Zip and Elite for 20,000mAh.',
        'pTron is a strong starting point for a budget 22.5W fast-charging 10,000mAh power bank. Its cheapest listings are among the lowest in the catalogue.',
        'The same Dynamo name appears with different wattages and very different prices, so read the wattage in the title. Several models are listed at more than one price across variants, which is a reason to open the exact listing before you decide.'),
    'Spigen': (
        'Spigen lists its ArcPack power banks in 5,000mAh, 10,000mAh and 20,000mAh sizes, with 22.5W and 30W versions, alongside 2-in-1, 3-in-1 and 5-in-1 wireless power banks.',
        'Spigen suits buyers who care about design and accessories from a phone-accessory brand and want a compact ArcPack or a multi-device wireless option.',
        'ArcPack variants of the same capacity are listed at very different prices, so a low headline price may belong to a different wattage or variant. Compare the exact variant and wattage before treating one listing as a deal on another.'),
    'Stuffcool': (
        'Stuffcool lists the broadest set of feature-led power banks: magnetic wireless Click and Aura models for iPhone, a Roam 20W wired model, and 65W and 100W built-in cable power banks in the Giga range.',
        'Stuffcool suits buyers who want a specific feature, such as magnetic charging, a built-in cable, or enough output for a laptop, rather than the lowest price.',
        'Feature-led models cost more than plain 10,000mAh units. Confirm the phone model and case you plan to use with a magnetic power bank, and check the laptop\'s required wattage before choosing a 65W or 100W model.'),
    'UGREEN': (
        'UGREEN sits at the premium end of the catalogue. Its range includes Nexode high-output power banks, MagFlow and MagFlow Air magnetic Qi2-style models, compact 5,000mAh units, and a 48,000mAh 300W power bank.',
        'UGREEN suits a buyer prepared to pay a premium for build, output and magnetic charging, and for a laptop-capable or portable-power-station style model.',
        'Prices here start well above the budget brands, so decide first whether the extra output or magnetic charging solves a problem you have. A 5,000mAh UGREEN costs far more than a 20,000mAh model from a budget brand.'),
    'URBN': (
        'URBN lists a large range of 10,000mAh, 20,000mAh, 25,000mAh and 27,000mAh power banks, including Nano and Ultra Link compact models, a 27,000mAh 22.5W compact unit, and a 25,000mAh 100W Mega Stack.',
        'URBN suits shoppers who want a wide choice of colours and sizes from a single brand, including a high-capacity compact option and a 100W model.',
        'Several URBN models are listed repeatedly at different prices, which can mean different variants, so open the exact listing. Choose a model by capacity and listed power, not by colour or name alone.'),
    'Zebronics': (
        'Zebronics lists a focused Energi range: EnergiSafe 10,000mAh units, EnergiTank and EnergiPod 20,000mAh models, and high-capacity and high-output options up to 50,000mAh and 100W.',
        'Zebronics suits buyers who want a mainstream electronics brand with a clear ladder of sizes and a few high-output models.',
        'One of the high-output listings has an unusual title, so confirm its specification on the seller\'s page. Compare the EnergiPod models by wattage, because the same size is sold with different output.'),
}


def brand_article(brand):
    offers = [o for o in OFFERS if o['brand'] == brand]
    fams = families(offers)
    st = stats(offers)
    lineup, suits, watch = BRAND_TEXT[brand]
    caps = sorted({o['cap'] for o in offers if o['cap']})
    cap_text = and_join([f"{c:,}mAh" for c in caps])
    rank = RANKED.index(brand) + 1
    cheapest = min(offers, key=lambda o: o['price'])
    ten = [f for f in fams if f['cap'] == 10000]
    twenty = [f for f in fams if f['cap'] == 20000]
    fast = sorted([f for f in fams if f['power']], key=lambda f: (-f['power'], f['low']))
    under1000 = count(lambda o: o['brand'] == brand and o['price'] < 1000)
    mag = [f for f in fams if f['magnetic']]
    cab = [f for f in fams if f['cable']]
    disc = [1 - o['price'] / o['mrp'] for o in offers if o['mrp'] and o['mrp'] > o['price']]
    avg = round(sum(disc) / len(disc) * 100) if disc else 0
    neighbours = [b for b in RANKED if b != brand]
    near = sorted(neighbours, key=lambda b: abs(BRAND_MEDIANS[b] - BRAND_MEDIANS[brand]))[:2]
    spread = [f for f in fams if f['high'] >= 1.3 * f['low']]
    slug = BRAND_SLUGS[brand]
    price_sentence = f"{brand} ranks number {rank} of {len(RANKED)} brands when we order them from lowest to highest middle price."
    bullets = [f"- Lowest listed price: {cheapest['name']} at {inr(cheapest['price'])}, with {pw(cheapest['power']) if cheapest['power'] else 'no stated wattage'} listed."]
    if ten:
        bullets.append(f"- Cheapest 10,000mAh model: {ten[0]['name']} from {inr(ten[0]['low'])}.")
    if twenty:
        bullets.append(f"- Cheapest 20,000mAh model: {twenty[0]['name']} from {inr(twenty[0]['low'])}.")
    if fast:
        bullets.append(f"- Highest listed power: {fast[0]['name']} at {pw(fast[0]['power'])}, from {inr(fast[0]['low'])}.")
    if mag:
        bullets.append(f"- Magnetic option: {mag[0]['name']} from {inr(mag[0]['low'])}.")
    if cab:
        bullets.append(f"- Built-in cable option: {cab[0]['name']} from {inr(cab[0]['low'])}.")
    spread_text = ''
    if spread:
        items = ', '.join(f"{f['name']} ({inr(f['low'])} to {inr(f['high'])})" for f in spread[:3])
        spread_text = f"## Why listings for the same model can differ in price\nSome {brand} models appear at more than one price: {items}. The difference can come from a different wattage, variant or seller listing, so open the exact listing and match the capacity and wattage before you call a price a deal.\n"
    near_rows = [[b, str(len([o for o in OFFERS if o['brand'] == b])), inr(min(o['price'] for o in OFFERS if o['brand'] == b)), inr(BRAND_MEDIANS[b])] for b in [brand] + near]
    body = f"""## What the {brand} lineup looks like
{lineup}
CouponPush currently lists {st['n']} {brand} power bank offers covering {st['models']} models across {cap_text}. Prices run from {inr(st['lo'])} to {inr(st['hi'])}, with a middle price of {inr(st['med'])}. {price_sentence}
## {brand} power banks compared
{fam_table(fams, 12, with_brand=False)}
Each row groups the colour and variant listings of one model, and the price shown is the lowest listed price for it. Listed power is what the listing advertises, not a measured figure.
## Which {brand} power bank fits which buyer
{suits}
{chr(10).join(bullets)}
{spread_text}## How {brand} pricing compares with its closest rivals
{table(['Brand', 'Listings', 'Lowest listed price', 'Middle listed price'], near_rows)}
Use the table as a starting point, not a verdict. A brand with a higher middle price can still list the best match for your needs, and a lower price is only useful if the model delivers the charging speed your phone needs.
## What to check before buying {'an' if brand == 'Ambrane' else 'a'} {brand} power bank
{watch}
- Match the exact model name or code, capacity and listed power against the seller\'s page.
- Confirm the wattage on the port you will use, because a headline figure can be a combined output.
- Check what is in the box, including whether a cable is included.
- Keep the invoice and read the warranty and return terms before you pay.
- Add delivery charges to the item price to see your real total."""
    faq = [
        (f"What is the cheapest {brand} power bank?", f"The lowest {brand} listing in the CouponPush catalogue is the {cheapest['name']} at {inr(cheapest['price'])}, as checked on {CHECKED}. Confirm the current price and variant on the seller\'s page before you buy."),
        (f"Which {brand} power bank sizes can I buy?", f"{brand} listings cover {cap_text}. {brand} has {st['models']} distinct models in our catalogue, listed as {st['n']} offers because some models come in several colours."),
        (f"Are there {brand} power bank deals under ₹1,000?", f"{under1000} of the {st['n']} {brand} listings are priced below ₹1,000." if under1000 else f"No {brand} listing is currently priced below ₹1,000; the lowest is {inr(st['lo'])}. Check the seller\'s page for changes."),
        (f"Does {brand} have fast-charging power banks?", (f"Yes. The highest listed power is {pw(fast[0]['power'])} on the {fast[0]['name']}. {sum(1 for f in fams if f['power'] >= 20)} of {st['models']} {brand} models list 20W or more. Match the wattage to your phone and check the port rating before buying.") if fast else f"The {brand} listings do not state a charging wattage. Check the seller\'s product page before you buy."),
        (f"Does {brand} sell magnetic or built-in cable power banks?", ("Yes. " + (f"Magnetic: {and_join([f['name'] for f in mag[:3]])}. " if mag else '') + (f"Built-in cable: {and_join([f['name'] for f in cab[:3]])}." if cab else '')) if (mag or cab) else f"No {brand} listing is described as magnetic or with a built-in cable. Check the seller\'s page if you need those features."),
        (f"How big are the {brand} discounts?", f"Across the {len(disc)} {brand} listings that show an original price, the average listed discount is about {avg}%. That compares each sale price with the brand\'s own listed original price (MRP), not with a tracked market price." if disc else f"The {brand} listings do not show an original price, so we cannot compare against an MRP."),
        (f"Is {brand} cheaper than {near[0]}?", f"By middle listed price, {brand} is at {inr(BRAND_MEDIANS[brand])} and {near[0]} is at {inr(BRAND_MEDIANS[near[0]])}. The cheaper brand is not always the better fit; compare the same capacity and listed power across both."),
        (f"Where do I buy a {brand} power bank from CouponPush?", f"Open the {brand} offers on the Power Bank Deals page and choose View deal. You continue to the brand\'s own store, where you check the price and place the order."),
    ]
    return dict(slug=slug, title=f"{brand} Power Bank Deals in India: Models, Prices and Guide",
                description=f"{st['n']} {brand} power bank listings from {inr(st['lo'])} to {inr(st['hi'])}. Compare {brand} models by capacity, listed charging power and price.",
                kind='Brand guide', keyword=f"{brand.lower()} power bank deals", sources=[], evidence=EVIDENCE,
                intro=f"This guide covers every {brand} power bank in the CouponPush catalogue: {st['models']} models and {st['n']} offers with prices from {inr(st['lo'])} to {inr(st['hi'])}. It explains how the lineup is organised, which model suits which buyer, and what to check before you pay.",
                answer=f"{brand} lists {st['n']} power bank offers from {inr(st['lo'])} to {inr(st['hi'])}. Start with the capacity you need ({cap_text}), then compare listed power and the exact variant.",
                table=(['Detail', f'{brand} in the catalogue'], [['Offers listed', str(st['n'])], ['Distinct models', str(st['models'])], ['Capacities', cap_text],
                       ['Lowest listed price', inr(st['lo'])], ['Middle listed price', inr(st['med'])], ['Highest listed price', inr(st['hi'])]]),
                body=body, faq=faq, related=[BRAND_SLUGS[b] for b in near] + ['power-bank-brands-compared-india'])


def themed(slug, title, description, kind, keyword, intro, answer, offers, sections, faq, related, note=None, limit=12, qt=None):
    fams = families(offers)
    st = stats(offers)
    default_table = (['Detail', 'In the catalogue'], [['Offers listed', str(st['n'])], ['Distinct models', str(st['models'])], ['Brands', str(len(st['brands']))],
                     ['Lowest listed price', inr(st['lo'])], ['Middle listed price', inr(st['med'])]])
    body = '\n'.join(sections(fams, st))
    return dict(slug=slug, title=title, description=description, kind=kind, keyword=keyword, sources=[], evidence=EVIDENCE, intro=intro, answer=answer,
                table=qt or default_table, body=body, faq=faq, related=related)


def _sel(pred):
    return [o for o in OFFERS if pred(o)]


def theme_articles():
    out = []
    o5 = _sel(lambda o: 0 < o['cap'] <= 8000)
    f5 = families(o5); s5 = stats(o5)
    out.append(themed('5000mah-mini-power-bank-deals-india', '5000mAh Mini Power Bank Deals in India: Prices and Who They Suit',
        'Compare 5,000mAh and other mini power bank deals in India by price, listed power and brand, and learn when a small power bank is enough.',
        'Capacity guide', '5000mah power bank deals',
        f"A 5,000mAh power bank is a pocket-sized top-up, not a full-day reserve. CouponPush lists {s5['n']} power banks of 8,000mAh or less across {len(s5['brands'])} brands, from {inr(s5['lo'])}. This guide shows what the small size gives you, what it costs and when a bigger unit is the better buy.",
        'Choose 5,000mAh when pocket size matters more than reserve. For a full phone charge or more, a 10,000mAh model is usually the safer choice.', o5,
        lambda fams, st: [
            '## What a 5,000mAh power bank can and cannot do',
            "A 5,000mAh power bank is rated for roughly the capacity of one modern phone battery before conversion losses, so you should expect part of a charge rather than a full one. That is enough to get through an evening, a delayed train or a navigation-heavy trip, but not a day of heavy use. If your phone has a 5,000mAh battery or larger, expect less than one full recharge.",
            '## Mini power banks in the catalogue', fam_table(fams, 12),
            f"Prices for these models run from {inr(st['lo'])} to {inr(st['hi'])}. The price gap is large because the group includes both plain budget units and premium magnetic models, so compare like with like.",
            '## Is the premium for a mini power bank worth it?',
            "Small size is the main reason to buy a 5,000mAh model, so judge the premium against that benefit. Some of the dearest mini listings are magnetic units made to attach to a phone. If you do not need magnetic attachment, a 10,000mAh budget model often costs less and holds twice the charge, though it is bulkier.",
            '## When to skip 5,000mAh', '- You use your phone heavily or play games on the go.', '- You want to charge a tablet, earbuds and a phone from one power bank.', '- You travel and may be away from a socket for a full day.',
            '## Checks before you buy', '- Confirm the capacity in the listing title; some Pebble models do not state it.', '- Check the listed power if you want a quick top-up.', '- Compare the price with a 10,000mAh model from a budget brand.'],
        [('Is a 5,000mAh power bank enough for a phone?', 'It is enough for a partial charge, and for light use it can get you through an evening. A 10,000mAh power bank is the safer choice if you want a full recharge.'),
         ('How many times can a 5,000mAh power bank charge a phone?', 'Usually less than one full charge, because some energy is lost as heat and voltage conversion and many phone batteries are around 5,000mAh. Treat any exact figure on a listing as a claim to check.'),
         ('Which brands list 5,000mAh power banks?', f"{and_join(sorted({o['brand'] for o in o5 if o['cap'] == 5000}))} list 5,000mAh models in the catalogue."),
         ('What is the cheapest mini power bank listed?', f"The lowest-priced power bank of 8,000mAh or less is the {min(o5, key=lambda o: o['price'])['name']} at {inr(s5['lo'])}, as checked on {CHECKED}."),
         ('Are 5,000mAh power banks allowed on flights?', 'Power banks usually travel in cabin baggage, and the limit is measured in watt-hours. A 5,000mAh power bank at 3.7V is roughly 18.5Wh, which is below common airline thresholds, but confirm your airline\'s rules before you fly.')],
        ['best-10000mah-power-bank-deals-india', 'how-to-choose-a-power-bank-india', 'magnetic-wireless-power-bank-deals-india']))

    o10 = _sel(lambda o: o['cap'] in (10000, 12000))
    s10 = stats(o10)
    out.append(themed('best-10000mah-power-bank-deals-india', '10000mAh Power Bank Deals in India: Compare Prices by Brand',
        'Compare 10,000mAh power bank deals in India by brand, price and listed charging power, with a buying checklist for everyday carry.',
        'Capacity guide', '10000mah power bank deals',
        f"A 10,000mAh power bank is the everyday default: it is small enough to carry daily and large enough to charge most phones about once or twice. CouponPush lists {s10['n']} 10,000mAh and 12,000mAh offers across {len(s10['brands'])} brands, from {inr(s10['lo'])} to {inr(s10['hi'])}.",
        f"For an everyday power bank, start at {inr(s10['lo'])} and decide how much extra output, magnetic charging or a built-in cable is worth to you.", o10,
        lambda fams, st: [
            '## The cheapest 10,000mAh models', fam_table(fams, 12),
            f"The middle listed price for this size is {inr(st['med'])}, so a price well above that should buy something specific, such as 22.5W or higher output, magnetic charging or a built-in cable.",
            '## Lowest listed 10,000mAh price by brand', table(['Brand', 'Listings', 'Lowest listed price'], [[b, str(len(v)), inr(min(i['price'] for i in v))] for b, v in sorted(by_brand(o10).items(), key=lambda kv: min(i['price'] for i in kv[1]))]),
            '## How to choose between 10,000mAh models',
            'Most 10,000mAh models look alike on paper, so the useful differences are listed power, extras and the price of the exact variant. Start with the wattage your phone can accept. A 22.5W model is a common choice for fast charging, while 10W to 12W units charge more slowly.',
            f"{sum(1 for o in o10 if o['power'] >= 22)} of the {st['n']} listings advertise 22W or more, and {sum(1 for o in o10 if o['power'] and o['power'] < 18)} advertise less than 18W. Check which side of that line a listing falls on before you compare prices.",
            '## When to choose 10,000mAh over 20,000mAh', '- You carry the power bank every day in a pocket or small bag.', '- You usually need one or two phone charges between sockets.', '- You want to keep weight and cost down.',
            '## Checks before you buy', '- Compare listed power, not just capacity.', '- Add delivery charges to the item price.', '- Keep the invoice for warranty claims.'],
        [('Is a 10,000mAh power bank enough?', 'For most people it is enough for one or two phone charges, which covers a normal day away from home. Choose 20,000mAh if you travel or charge several devices.'),
         ('What is the cheapest 10,000mAh power bank listed?', f"The lowest 10,000mAh or 12,000mAh price is the {min(o10, key=lambda o: o['price'])['name']} at {inr(s10['lo'])}, as checked on {CHECKED}."),
         ('Which 10,000mAh power banks have fast charging?', f"{sum(1 for f in families(o10) if f['power'] >= 20)} of {len(families(o10))} models list 20W or more, including many 22.5W options. Confirm the port rating on the seller\'s page."),
         ('Do 10,000mAh power banks come with a cable?', 'It depends on the model; some include a short cable and some are built around a built-in cable. Check the listing contents before you buy.'),
         ('How many phone charges does a 10,000mAh power bank give?', 'Roughly one to two full charges for a typical phone, because conversion losses mean you do not get the full rated capacity. The figure varies by phone and power bank.')],
        ['10000mah-vs-20000mah-power-bank-deals', '20000mah-power-bank-deals-india', 'power-bank-deals-under-1000']))

    o20 = _sel(lambda o: 15000 <= o['cap'] <= 20000)
    s20 = stats(o20)
    out.append(themed('20000mah-power-bank-deals-india', '20000mAh Power Bank Deals in India: Prices, Brands and Output',
        'Compare 20,000mAh power bank deals in India by price, brand and listed charging power, and learn when the extra capacity is worth it.',
        'Capacity guide', '20000mah power bank deals',
        f"A 20,000mAh power bank doubles the reserve of a standard 10,000mAh unit, at the cost of extra weight. CouponPush lists {s20['n']} offers from 15,000mAh to 20,000mAh across {len(s20['brands'])} brands, from {inr(s20['lo'])} to {inr(s20['hi'])}.",
        f"Start around {inr(s20['lo'])} for a basic 20,000mAh power bank and move up only for the output, size or features you will use.", o20,
        lambda fams, st: [
            '## 20,000mAh models in the catalogue', fam_table(fams, 14),
            f"The middle listed price is {inr(st['med'])}. Anything much higher usually reflects higher output, a built-in cable or a premium brand.",
            '## Who needs 20,000mAh', 'Choose this size if you spend long days away from a socket, travel regularly or charge more than one device. A 20,000mAh power bank also suits a household that shares one power bank. If you carry only a phone and recharge nightly, 10,000mAh is lighter and cheaper.',
            '## Output matters as much as capacity',
            f"{sum(1 for o in o20 if o['power'] >= 30)} of the {st['n']} listings advertise 30W or more. A large battery that charges slowly can be frustrating, so check the listed power. For laptops, look at the 65W guide.",
            '## Weight and size', 'Most 20,000mAh units are noticeably heavier than 10,000mAh models. Check the listed weight and dimensions against your bag before you order.',
            '## Checks before you buy', '- Confirm the real capacity in the title.', '- Compare listed power between models of the same size.', '- Check the input port so you can recharge it quickly.'],
        [('Is 20,000mAh worth it?', 'Yes, if you often run out of power, travel or share the power bank. If you only need a top-up, a 10,000mAh model is easier to carry.'),
         ('What is the cheapest 20,000mAh power bank listed?', f"The lowest 20,000mAh price is the {min([o for o in o20 if o['cap'] == 20000], key=lambda o: o['price'])['name']} at {inr(min(o['price'] for o in o20 if o['cap'] == 20000))}, as checked on {CHECKED}."),
         ('How many times can a 20,000mAh power bank charge a phone?', 'Roughly three to four charges for a typical phone after conversion losses, though the exact number depends on the phone battery and the power bank.'),
         ('Is a 20,000mAh power bank allowed on a plane?', '20,000mAh at 3.7V is roughly 74Wh, which is under the 100Wh threshold many airlines use for power banks in cabin baggage. Confirm the rating printed on your unit and your airline\'s rules.'),
         ('Which brand has the best 20,000mAh power bank?', 'There is no single best brand; compare listed power, size and price for the models that fit your use, and check the brand guides for details.')],
        ['10000mah-vs-20000mah-power-bank-deals', 'high-capacity-power-bank-deals-25000mah-and-above', '65w-laptop-power-bank-deals-india']))

    oh = _sel(lambda o: o['cap'] >= 25000)
    sh = stats(oh)
    out.append(themed('high-capacity-power-bank-deals-25000mah-and-above', 'High-Capacity Power Bank Deals: 25000mAh and Above in India',
        'Compare 25,000mAh to 50,000mAh power bank deals in India by price, listed output and brand, for camping, travel and multi-device charging.',
        'Capacity guide', '27000mah power bank deals',
        f"Power banks of 25,000mAh and above are for long trips and several devices rather than daily carry. CouponPush lists {sh['n']} such offers from {len(sh['brands'])} brands, from {inr(sh['lo'])} to {inr(sh['hi'])}.",
        'Buy a power bank above 25,000mAh only if you need the reserve, because the weight is real. Check the listed output so the extra capacity does not take hours to recharge.', oh,
        lambda fams, st: [
            '## High-capacity models in the catalogue', fam_table(fams, 14),
            '## What the extra capacity buys you', 'A larger battery lets you charge a phone several times, and charge a tablet or laptop as well. The trade-off is weight, size, price and recharge time. A 27,000mAh power bank can take many hours to refill from a slow adapter.',
            '## Check input and output', 'For a high-capacity unit, input speed matters. Look for USB-C input and a listed charging power that suits both your devices and your wall adapter. The 65W laptop guide covers high-output models.',
            '## Travel notes', 'Large power banks may exceed the watt-hour limit an airline allows. Capacity above about 27,000mAh at 3.7V approaches 100Wh, so check the Wh rating on the label and your airline\'s policy before you fly.',
            '## Checks before you buy', '- Compare weight and size, not only mAh.', '- Check the listed power and the recharge time.', '- Confirm the Wh rating if you plan to fly.'],
        [('What is the biggest power bank listed?', f"The largest capacity listed is {cp(max(o['cap'] for o in oh))}, and the highest-priced high-capacity listing is {inr(sh['hi'])}."),
         ('Is a 27,000mAh power bank worth it?', 'It is worth it if you need several phone charges or want to power a tablet or laptop. For daily carry it is heavier than most people need.'),
         ('Can a 50,000mAh power bank go on a flight?', 'Probably not without airline approval. A 50,000mAh unit at 3.7V is well above 100Wh, a limit many airlines apply. Always check the Wh rating and your airline\'s rules.'),
         ('How long does it take to recharge a 27,000mAh power bank?', 'It depends on the input wattage. A higher-wattage USB-C input is much faster than a basic one, so check the input specification on the listing.'),
         ('Which brands list 25,000mAh and larger power banks?', f"{and_join(sh['brands'])} list models of 25,000mAh or more in the catalogue.")],
        ['20000mah-power-bank-deals-india', '65w-laptop-power-bank-deals-india', 'how-to-choose-a-power-bank-india']))

    of = _sel(lambda o: 22 <= o['power'] <= 35)
    sf = stats(of)
    out.append(themed('fast-charging-power-bank-deals-22-5w', 'Fast Charging Power Bank Deals: 22.5W Models in India',
        'Compare 22.5W to 35W fast charging power bank deals in India by price and brand, and check what your phone can actually use.',
        'Feature guide', 'fast charging power bank deals',
        f"Most fast-charging power banks sold in India advertise 22.5W. CouponPush lists {sf['n']} offers advertising 22W to 35W across {len(sf['brands'])} brands, from {inr(sf['lo'])}. This guide shows how to read the figure and which models give the best price for it.",
        'A 22.5W power bank is enough for most phones. Pay for 30W or more only if your phone or tablet can accept it, and check the port rating, not just the headline.', of,
        lambda fams, st: [
            '## 22W to 35W power banks compared', fam_table(fams, 14),
            '## What 22.5W means for your phone', 'The figure is the maximum the power bank advertises. Your phone sets how fast it actually charges. A phone that accepts 18W will not charge faster from a 30W power bank, and charging cables and protocol support also decide the speed.',
            f"The middle listed price for these models is {inr(st['med'])}. A 22.5W model near the bottom of the range is a good value if your phone supports that speed.",
            '## Single-port and combined output', 'A headline wattage can be a combined total across several ports. Use the listing to find the output of the single port you will use, and be cautious if the listing does not say.',
            '## 22.5W vs higher output', 'Moving from 22.5W to 30W or more costs more and helps only with devices that can use it. For phones, 22.5W is usually enough; for tablets and some phones 30W or more helps. The 20W vs 30W guide covers the decision.',
            '## Checks before you buy', '- Match the wattage to your phone\'s fast-charging spec.', '- Use a suitable cable.', '- Confirm the port output when several ports are in use.'],
        [('Is 22.5W power bank fast charging?', 'Yes, 22.5W is a common fast-charging level for phones. Whether your phone reaches it depends on the phone\'s charging support and the cable.'),
         ('What is the cheapest 22.5W power bank listed?', f"The lowest-priced listing in the 22W to 35W group is the {min(of, key=lambda o: o['price'])['name']} at {inr(sf['lo'])}, as checked on {CHECKED}."),
         ('Will a 22.5W power bank charge my phone fast?', 'Check your phone maker\'s charging specifications for the wattage it accepts. Many phones accept less than 22.5W, in which case a 22.5W power bank is more than enough and the phone simply draws what it can use.'),
         ('Does fast charging damage the battery?', 'Phones manage charging speed themselves, and using a compatible power bank and cable is normal. Avoid damaged cables and poor-quality power banks.'),
         ('How many 22.5W power banks does CouponPush list?', f"{sf['n']} offers advertising 22W to 35W, covering {sf['models']} models from {len(sf['brands'])} brands.")],
        ['20w-vs-30w-fast-charging-power-bank-deals', 'best-10000mah-power-bank-deals-india', '65w-laptop-power-bank-deals-india']))

    ol = _sel(lambda o: o['power'] >= 65)
    sl = stats(ol)
    out.append(themed('65w-laptop-power-bank-deals-india', '65W Laptop Power Bank Deals in India: Models and Prices',
        'Compare 65W and higher power bank deals in India for laptops and tablets, with prices, capacity and checks for port output.',
        'Feature guide', '65w power bank for laptop',
        f"Some laptops can charge from a power bank, but only if the power bank can supply the wattage the laptop asks for. CouponPush lists {sl['n']} offers advertising 65W or more across {len(sl['brands'])} brands, from {inr(sl['lo'])}.",
        'For laptop charging, match your laptop charger\'s wattage to a power bank\'s single-port USB-C output. A 65W headline is not enough if only a lower figure is available on one port.', ol,
        lambda fams, st: [
            '## 65W and higher models in the catalogue', fam_table(fams, 14),
            '## Will it charge my laptop?', 'Check three things: the wattage on your laptop\'s original charger, whether the laptop charges over USB-C Power Delivery, and the single-port output of the power bank. A power bank under the laptop\'s requirement may charge slowly or not at all.',
            '## Capacity expectations', 'A laptop battery is far larger than a phone battery. A 20,000mAh power bank provides roughly 74Wh at 3.7V, so it can give a typical thin laptop around one partial charge. Plan for less than the rated capacity.',
            '## Multiple ports', 'High-output power banks often share the wattage between ports. If you plan to charge a laptop and a phone together, check the combined output on the listing.',
            '## Checks before you buy', '- Find your laptop charger\'s wattage.', '- Check the single-port output and USB-C PD support.', '- Use a cable rated for the wattage.'],
        [('Can a power bank charge a laptop?', 'Yes, if the laptop accepts USB-C charging and the power bank supplies enough wattage on one port. Check both specifications.'),
         ('What is the cheapest 65W power bank listed?', f"The lowest listing advertising 65W or more is the {min(ol, key=lambda o: o['price'])['name']} at {inr(sl['lo'])}, as checked on {CHECKED}."),
         ('Is 45W enough for a laptop?', 'It can be for efficient ultrabooks, but many laptops need 65W or more. Check your charger rating.'),
         ('Will a 100W power bank charge a gaming laptop?', 'Most gaming laptops need more than 100W, so a power bank will not fully power them. Check the laptop\'s required wattage.'),
         ('Can I take a laptop power bank on a plane?', 'A high-capacity power bank may exceed the airline watt-hour limit. Check the Wh rating on the label and your airline\'s rules.')],
        ['high-capacity-power-bank-deals-25000mah-and-above', 'power-bank-with-built-in-cable-deals-india', 'premium-power-bank-deals-above-3000']))

    om = _sel(lambda o: o['magnetic'] or o['wireless'])
    sm = stats(om)
    out.append(themed('magnetic-wireless-power-bank-deals-india', 'Magnetic and Wireless Power Bank Deals in India: Models and Prices',
        'Compare magnetic and wireless power bank deals in India by price, brand and capacity, and check phone and case compatibility first.',
        'Feature guide', 'magnetic power bank deals',
        f"Magnetic power banks snap onto the back of a compatible phone and charge wirelessly. CouponPush lists {sm['n']} magnetic or wireless offers across {len(sm['brands'])} brands, from {inr(sm['lo'])} to {inr(sm['hi'])}.",
        'Choose a magnetic power bank for convenience, not speed. Confirm that your exact phone and case support magnetic attachment, and check wired output separately.', om,
        lambda fams, st: [
            '## Magnetic and wireless models in the catalogue', fam_table(fams, 16),
            '## Magnetic charging explained', 'A magnetic power bank uses a ring of magnets to align with a compatible phone, which then charges wirelessly. Wireless charging is usually slower than a cable and produces more heat, so many buyers use a cable when they are in a hurry.',
            '## Check phone and case compatibility', 'Magnetic attachment depends on the phone having a magnetic ring or on a case that includes one. Check the manufacturer\'s compatibility information for your exact phone and case before you buy. Thick cases can weaken the hold.',
            '## Price versus plain power banks', f"The middle listed price for these models is {inr(st['med'])}, noticeably higher than a plain 10,000mAh power bank. Decide whether not carrying a cable is worth the premium.",
            '## Checks before you buy', '- Confirm the phone model and case.', '- Check the wireless and wired outputs separately.', '- Note the capacity; many magnetic models are 5,000mAh or 10,000mAh.'],
        [('Do magnetic power banks work with Android phones?', 'Only with phones or cases that include a compatible magnetic ring. Many Android phones need a magnetic case; check the maker\'s guidance.'),
         ('What is the cheapest magnetic power bank listed?', f"The lowest magnetic or wireless listing is the {min(om, key=lambda o: o['price'])['name']} at {inr(sm['lo'])}, as checked on {CHECKED}."),
         ('Is magnetic charging slower than a cable?', 'Usually yes. Wireless charging is typically slower than a cable and generates more heat, so check the listed wireless output.'),
         ('Does a magnetic power bank work with a case?', 'Often with a thin case, but a thick case or one without a magnetic ring can weaken or prevent attachment.'),
         ('What does Qi2 mean?', 'Qi2 is a wireless charging standard that adds a magnetic alignment system. A Qi2 power bank pairs with a Qi2 phone or a phone with a Qi2 case. Check the listing for the standard.')],
        ['wireless-vs-wired-power-bank-deals', 'premium-power-bank-deals-above-3000', '5000mah-mini-power-bank-deals-india']))

    oc = _sel(lambda o: o['cable'])
    sc = stats(oc)
    out.append(themed('power-bank-with-built-in-cable-deals-india', 'Power Banks With a Built-In Cable: Deals in India',
        'Compare power banks with a built-in USB-C cable in India by price, capacity and output, and check what happens if the cable fails.',
        'Feature guide', 'power bank with built in cable',
        f"A built-in cable removes the most common reason a power bank is useless: you forgot the cable. CouponPush lists {sc['n']} offers with a built-in cable across {len(sc['brands'])} brands, from {inr(sc['lo'])} to {inr(sc['hi'])}.",
        'Choose a built-in cable if you often forget cables and your devices use that connector. Check how you would charge if the cable were damaged.', oc,
        lambda fams, st: [
            '## Power banks with a built-in cable', fam_table(fams, 14),
            '## What you gain and what you give up', 'The cable is always with the power bank, which saves a separate purchase. The downside is that a damaged or incompatible cable can be hard to replace. Many models also have a normal port, so check whether you still have a fallback.',
            '## Match the connector', 'Check whether the cable is USB-C, Lightning or another type, and whether your devices use it. A USB-C cable suits most Android phones and many newer iPhones.',
            '## Output and price', f"The middle listed price for these models is {inr(st['med'])}. Built-in cable models in the catalogue include both 65W to 100W units and magnetic wireless models.",
            '## Checks before you buy', '- Confirm the connector type.', '- Check cable length and replaceability.', '- Check the output on the cable and the other ports.'],
        [('Are built-in cable power banks good?', 'They are convenient, but the cable is a weak point. They suit people who often forget a cable.'),
         ('What is the cheapest built-in cable power bank listed?', f"The lowest listing is the {min(oc, key=lambda o: o['price'])['name']} at {inr(sc['lo'])}, as checked on {CHECKED}."),
         ('Can I replace a built-in cable?', 'Usually not by yourself. Check the warranty and service route before you buy.'),
         ('Do built-in cable power banks charge laptops?', 'Some 65W to 100W models do. Check the listed power and your laptop\'s requirement.'),
         ('Which brands list built-in cable power banks?', f"{and_join(sc['brands'])} list models with a built-in cable in the catalogue.")],
        ['65w-laptop-power-bank-deals-india', 'magnetic-wireless-power-bank-deals-india', 'anker-nano-30w-power-bank-review-deals']))

    op = _sel(lambda o: o['price'] >= 3000)
    sp = stats(op)
    out.append(themed('premium-power-bank-deals-above-3000', 'Premium Power Bank Deals Above ₹3000 in India: Are They Worth It?',
        'Compare premium power bank deals above ₹3,000 in India by brand, capacity and listed output, and decide whether the premium is worth paying.',
        'Budget guide', 'premium power bank deals',
        f"Above ₹3,000 you are paying for output, build and features rather than capacity. CouponPush lists {sp['n']} offers at ₹3,000 or more across {len(sp['brands'])} brands, from {inr(sp['lo'])} to {inr(sp['hi'])}.",
        'Pay above ₹3,000 only for something specific, such as high laptop-class output, a built-in cable, Qi2 magnetic charging or a premium brand.', op,
        lambda fams, st: [
            '## Premium power banks in the catalogue', fam_table(fams, 14),
            '## What the premium buys', 'The extra cost generally pays for higher wattage, better build, Qi2 magnetic wireless charging, built-in cables and larger capacity. It does not automatically buy more capacity per rupee: budget brands list 20,000mAh models for far less.',
            '## When it is worth it', '- You need a laptop-class 65W or 100W power bank.', '- You want Qi2 magnetic charging for an iPhone.', '- You want a premium brand or a built-in cable.',
            '## When to skip it', 'If you want capacity for the lowest cost, a budget 20,000mAh model gives more reserve for much less. See the 20,000mAh guide.',
            '## Checks before you buy', '- Compare against a budget model of the same capacity.', '- Check warranty and service support.', '- Confirm the exact variant.'],
        [('Is a premium power bank worth it?', 'Only if you will use what it adds, such as high output, magnetic charging or a built-in cable. Otherwise a budget model is better value.'),
         ('What is the cheapest premium power bank listed?', f"The lowest listing at ₹3,000 or more is the {min(op, key=lambda o: o['price'])['name']} at {inr(sp['lo'])}, as checked on {CHECKED}."),
         ('Which brands list power banks above ₹3,000?', f"{and_join(sp['brands'])} list power banks at ₹3,000 or more."),
         ('Do premium power banks last longer?', 'Price does not guarantee lifespan. Check warranty terms and read independent reviews if available.'),
         ('Why are UGREEN power banks more expensive?', 'The listings include higher output, Qi2 magnetic models and larger units, which are priced above the budget brands. Compare the specification, not just the brand.')],
        ['magnetic-wireless-power-bank-deals-india', '65w-laptop-power-bank-deals-india', 'power-bank-brands-compared-india']))
    return out


def guides():
    out = []
    rows = []
    for b in RANKED:
        offers = [o for o in OFFERS if o['brand'] == b]
        s = stats(offers)
        caps = sorted({o['cap'] for o in offers if o['cap']})
        rows.append([b, str(s['n']), str(s['models']), inr(s['lo']), inr(BRAND_MEDIANS[b]), inr(s['hi']), f"{caps[0]:,} to {caps[-1]:,}mAh", pw(max(o['power'] for o in offers))])
    brand_table = table(['Brand', 'Listings', 'Models', 'Lowest', 'Middle', 'Highest', 'Capacity range', 'Top listed power'], rows)
    out.append(dict(slug='power-bank-brands-compared-india', title='Power Bank Brands Compared: Prices and Range in India',
        description='Compare power bank brands in India side by side by price range, capacity, listed charging power and special features.',
        kind='Comparison', keyword='best power bank brands in india', sources=[], evidence=EVIDENCE,
        intro=f"This guide compares the {len(BRANDS)} power bank brands in the CouponPush catalogue using the same fields for each: price range, capacity range and listed power. It uses {len(OFFERS)} offers as checked on {CHECKED}.",
        answer='Budget brands such as Lapcare, pTron and Portronics list the lowest prices, mid-range brands such as Ambrane and URBN offer wide ranges, and UGREEN sits at the premium end.',
        table=(['Question', 'Where to look'], [['Lowest price', RANKED[0]], ['Widest capacity range', 'Ambrane'], ['Premium end', 'UGREEN'], ['Feature-led models', 'Stuffcool']]),
        body=f"""## All brands side by side
{brand_table}
Brands are ordered from the lowest middle listed price to the highest. The middle price is the median across a brand\'s listings.
## How to use this comparison
Pick the capacity you need first, then use the table to see which brands cover it. A brand with a low minimum may only list one cheap model, so check the middle price as well.
## Budget brands
{and_join(RANKED[:4])} have the lowest middle prices. They suit shoppers who want 10,000mAh or 20,000mAh at a low cost.
## Mid-range brands
{and_join(RANKED[4:8])} sit in the middle, with a wider mix of capacities and features such as magnetic charging, built-in cables and higher output.
## Premium brands
{and_join(RANKED[8:])} list the highest prices, mostly for high output, Qi2 magnetic charging and larger units.
## Read the brand guides
Each brand has its own guide with models, prices and buying notes: {', '.join(f'[{b}]({ORIGIN}/blog/{BRAND_SLUGS[b]})' for b in BRANDS)}.
## What this comparison cannot tell you
It reflects listed prices and specifications, not build quality, battery life or after-sales service. Check reviews and the warranty before you buy.""",
        faq=[('Which power bank brand is the cheapest?', f"{RANKED[0]} has the lowest middle listed price in the catalogue ({inr(BRAND_MEDIANS[RANKED[0]])}), and {min(BRANDS, key=lambda b: min(o['price'] for o in OFFERS if o['brand']==b))} lists the single cheapest model."),
             ('Which brand has the most models?', f"{max(BRANDS, key=lambda b: len(families([o for o in OFFERS if o['brand']==b])))} lists the most distinct models."),
             ('Which brand is best for fast charging?', 'Several brands list 22.5W models; Stuffcool, UGREEN and Zebronics list higher-output options. Match the wattage to your device.'),
             ('Is a more expensive brand better?', 'Not necessarily. Compare capacity, listed power and warranty, not just the price.'),
             ('Are these prices up to date?', f"They were last checked on {CHECKED}. Confirm the current price on the seller\'s page.")],
        related=['how-to-choose-a-power-bank-india', 'premium-power-bank-deals-above-3000', 'power-bank-deals-under-1000']))

    discs = [(o, 1 - o['price'] / o['mrp']) for o in OFFERS if o['mrp'] and o['mrp'] > o['price']]
    avg = sum(d for _, d in discs) / len(discs)
    med = statistics.median(d for _, d in discs)
    half = sum(1 for _, d in discs if d >= 0.5)
    brows = []
    for b in BRANDS:
        d = [x for o, x in discs if o['brand'] == b]
        if d:
            brows.append([b, str(len(d)), f"{round(sum(d)/len(d)*100)}%", f"{round(max(d)*100)}%"])
    out.append(dict(slug='power-bank-mrp-vs-sale-price-india', title='Power Bank MRP vs Sale Price: How Big Are the Discounts in India?',
        description='We compared the original price and sale price of power banks listed in India to show how large the advertised discounts are and how to judge them.',
        kind='Data analysis', keyword='power bank discount mrp', sources=[], evidence=EVIDENCE,
        intro=f"Power bank listings often show a large percentage off an original price. We compared the sale price with the listed original price (MRP) for {len(discs)} offers in the CouponPush catalogue, checked on {CHECKED}.",
        answer=f"The average listed discount is about {round(avg*100)}%, and {half} of {len(discs)} offers show 50% or more off. A discount percentage shows how far a price is from the seller\'s own MRP, not how good the deal is.",
        table=(['Measure', 'Result'], [['Offers compared', str(len(discs))], ['Average listed discount', f"{round(avg*100)}%"], ['Median listed discount', f"{round(med*100)}%"], ['Offers at 50% or more', str(half)]]),
        body=f"""## What we measured
For each offer with an original price, we calculated the percentage between the sale price and the listed original price. The original price is the figure the brand shows on its own store; CouponPush has not tracked these prices over time, so we cannot say how long any original price was in force.
## Results by brand
{table(['Brand', 'Offers with an MRP', 'Average discount', 'Largest discount'], brows)}
## How to read these numbers
A high percentage can reflect a high MRP as much as a low price. The same 10,000mAh power bank can have very different MRPs across brands, so compare the sale price of equivalent models rather than the percentage.
## A better way to judge a deal
- Compare the final price of the same capacity and listed power across brands.
- Add delivery charges and subtract only discounts that apply today.
- Check the warranty and seller.
## Limits of this analysis
This is a snapshot, not a price history. It does not show whether any price was lower in the past or will change soon.""",
        faq=[('Are power bank MRP discounts real?', 'The percentages are calculated from the brand\'s own listed original price. They show the gap to that figure, not the gap to a tracked market price.'),
             ('What is a typical power bank discount?', f"The average across our listings is about {round(avg*100)}%, with a median of {round(med*100)}%."),
             ('Does a bigger discount mean a better deal?', 'No. Compare the final price of the exact model across sellers.'),
             ('Which brand shows the largest discounts?', f"{max(brows, key=lambda r: int(r[2][:-1]))[0]} has the highest average listed discount in this snapshot."),
             ('How often do these prices change?', 'Sellers can change prices at any time. Confirm the current price before you buy.')],
        related=['best-and-worst-power-bank-deals', 'power-bank-brands-compared-india', 'amazon-vs-flipkart-power-bank-deals']))

    out.append(dict(slug='how-to-choose-a-power-bank-india', title='How to Choose a Power Bank in India: Capacity, Ports and Charging Speed',
        description='A practical guide to choosing a power bank in India: how much capacity you need, what charging speed to look for, and what to check before buying.',
        kind='Buying guide', keyword='how to choose a power bank', sources=['pd', 'capacity'],
        intro=f"Choosing a power bank is mostly four decisions: capacity, charging speed, ports and budget. The CouponPush catalogue has {len(OFFERS)} power bank offers from {len(BRANDS)} brands, priced from {inr(min(o['price'] for o in OFFERS))}, and this guide shows how to narrow them down.",
        answer='Pick a capacity that matches how long you are away from a socket, a wattage your phone can accept, and the ports you need. Then compare the final price of equivalent models.',
        table=(['Decision', 'Typical choice', 'Look at'], [['Capacity', '10,000mAh for daily use', 'Weight and size'], ['Charging speed', '22.5W for most phones', 'Your phone\'s limit'], ['Ports', 'USB-C in and out', 'Cable included?'], ['Budget', 'Compare final price', 'Delivery and warranty']]),
        body=f"""## Step 1: choose a capacity
- Up to 8,000mAh: a pocket top-up. {count(lambda o: 0 < o['cap'] <= 8000)} listings.
- 10,000mAh: the everyday choice. {count(lambda o: o['cap'] in (10000, 12000))} listings.
- 15,000mAh to 20,000mAh: longer days and shared use. {count(lambda o: 15000 <= o['cap'] <= 20000)} listings.
- 25,000mAh and above: travel and multiple devices. {count(lambda o: o['cap'] >= 25000)} listings.
Capacity is the battery rating; you will not get all of it, because some energy is lost converting voltage. To estimate watt-hours, multiply mAh by 3.7 and divide by 1,000: a 10,000mAh bank is about 37Wh.
## Step 2: choose a charging speed
Match the power bank to your phone. {count(lambda o: o['power'] >= 20)} listings advertise 20W or more, and {count(lambda o: 22 <= o['power'] <= 35)} advertise 22W to 35W. Your phone decides how fast it charges, so a higher wattage helps only if the phone supports it. A USB-C connector does not guarantee Power Delivery; check the specification.
## Step 3: check the ports
Look for USB-C input so you can recharge quickly, and a USB-C output for modern phones. Some power banks have a built-in cable ({count(lambda o: o['cable'])} listings) and some are magnetic ({count(lambda o: o['magnetic'])} listings).
## Step 4: set your budget
{count(lambda o: o['price'] < 1000)} listings are under ₹1,000, {count(lambda o: 1000 <= o['price'] < 2000)} are between ₹1,000 and ₹1,999, {count(lambda o: 2000 <= o['price'] < 3000)} are between ₹2,000 and ₹2,999, and {count(lambda o: o['price'] >= 3000)} are ₹3,000 or more. Compare final prices after delivery.
## Step 5: check safety and support
Buy from a clear seller, keep the invoice, check the warranty and look for safety markings. Avoid listings with unclear specifications. Do not use a swollen or damaged power bank.
## Step 6: shortlist and compare
Use the brand guides to compare models inside your budget, and use the hub to filter by price and capacity.
## Common mistakes
- Buying the largest capacity without checking weight.
- Assuming USB-C means fast charging.
- Comparing percentage discounts instead of final prices.
- Ignoring the warranty.""",
        faq=[('How much capacity do I need?', '10,000mAh suits most daily use. Choose 20,000mAh for travel or sharing.'),
             ('What wattage should I look for?', '22.5W is enough for most phones. Check your phone\'s limit before paying for more.'),
             ('Are cheap power banks safe?', 'Safety depends on the product and seller, not only price. Buy from a clear seller, check certifications and keep the invoice.'),
             ('How do I calculate watt-hours?', 'Multiply mAh by 3.7 volts and divide by 1,000. A 20,000mAh power bank is about 74Wh.'),
             ('Should I buy from a brand store or a marketplace?', 'Either can work. Compare the final price, delivery and warranty terms. CouponPush currently links to brand stores.'),
             ('How long does a power bank last?', 'Battery lifespan depends on use and quality. Check the warranty period and avoid heat.')],
        related=['best-10000mah-power-bank-deals-india', 'fast-charging-power-bank-deals-22-5w', 'power-bank-brands-compared-india']))
    return out


def all_new():
    return [brand_article(b) for b in BRANDS] + theme_articles() + guides()


def spread_note():
    fs = sorted([f for f in FAMILIES if f['high'] > f['low']], key=lambda f: f['high'] / f['low'], reverse=True)[:5]
    return fs


def extensions():
    """Extra body sections, FAQs and related links for the original ten articles."""
    o1k = _sel(lambda o: o['price'] < 1000); f1k = families(o1k)
    o2k = _sel(lambda o: o['price'] < 2000)
    t10_22 = families(_sel(lambda o: o['cap'] == 10000 and 22 <= o['power'] <= 23))
    c10 = [min(x['price'] for x in OFFERS if x['cap'] == 10000), min(x['price'] for x in OFFERS if x['cap'] == 20000)]
    ext = {}
    ext['top-5-power-bank-deals-india'] = dict(
        body=f"""## Current listings to compare alongside the five
The five candidates above come from published specifications. If you want to see listed prices today, the CouponPush catalogue has {len(OFFERS)} offers. These 10,000mAh models list 22.5W:
{fam_table(t10_22, 8)}
Use these as price reference points, then match the exact model before you decide.""",
        faq=[('Are these five the cheapest power banks?', f"No. The cheapest listings in the catalogue start at {inr(min(o['price'] for o in OFFERS))}. This list is a shortlist by use case."),
             ('Where can I compare current prices?', 'Use the Power Bank Deals page to filter by price, capacity and brand.'),
             ('Is 10,000mAh enough?', 'For most daily use it is. See the 10,000mAh guide.'),
             ('Do I need 22.5W?', 'Only if your phone supports fast charging at that level.')],
        related=['best-10000mah-power-bank-deals-india', 'power-bank-brands-compared-india', 'how-to-choose-a-power-bank-india'])
    ext['10000mah-vs-20000mah-power-bank-deals'] = dict(
        body=f"""## What the catalogue shows
The lowest listed 10,000mAh price is {inr(c10[0])} and the lowest 20,000mAh price is {inr(c10[1])}, a difference of {inr(c10[1] - c10[0])} as checked on {CHECKED}. Compare the lowest price by brand:
{table(['Brand', 'Lowest 10,000mAh', 'Lowest 20,000mAh'], [[b, inr(min([o['price'] for o in OFFERS if o['brand']==b and o['cap']==10000] or [0])) if any(o['brand']==b and o['cap']==10000 for o in OFFERS) else '-', inr(min([o['price'] for o in OFFERS if o['brand']==b and o['cap']==20000] or [0])) if any(o['brand']==b and o['cap']==20000 for o in OFFERS) else '-'] for b in BRANDS])}
Where a brand lists both sizes, the table shows the premium you pay for double the capacity.""",
        faq=[('Which is cheaper per mAh?', '20,000mAh models usually cost less per mAh, but the total is higher. Only pay for capacity you will use.'),
             ('Is 20,000mAh heavy?', 'Noticeably heavier than 10,000mAh. Check the listed weight.'),
             ('Which brands list both sizes?', 'Most brands list both; see the table above or the brand guides.'),
             ('Can I fly with a 20,000mAh power bank?', '20,000mAh is roughly 74Wh, which is below a common 100Wh limit, but check your airline.')],
        related=['best-10000mah-power-bank-deals-india', '20000mah-power-bank-deals-india', 'how-to-choose-a-power-bank-india'])
    ext['xiaomi-power-bank-4i-10000mah-review-deals'] = dict(
        body=f"""## Comparable 10,000mAh models in the catalogue
The Xiaomi 4i is not currently in the CouponPush catalogue, but other 10,000mAh models advertise a similar 22.5W figure:
{fam_table(t10_22, 8)}
This is a price reference, not a substitute test. Check the specifications of the exact model.""",
        faq=[('Is the Xiaomi 4i in the CouponPush catalogue?', 'Not at the moment. See the 10,000mAh guide for models that are listed.'),
             ('What are alternatives to the Xiaomi 4i?', 'Models from pTron, Ambrane, URBN and other brands list 22.5W at 10,000mAh. See the 22.5W guide.'),
             ('Is 22.5W good?', 'It is a common fast-charging level for phones.'),
             ('Does this review include testing?', 'No. It is based on the published specification.')],
        related=['best-10000mah-power-bank-deals-india', 'fast-charging-power-bank-deals-22-5w', 'power-bank-brands-compared-india'])
    ext['anker-nano-30w-power-bank-review-deals'] = dict(
        body=f"""## Built-in cable models in the catalogue
Anker is not currently in the catalogue, but these power banks list a built-in cable:
{fam_table(families(_sel(lambda o: o['cable'])), 8)}
See the built-in cable guide for details.""",
        faq=[('Is Anker in the CouponPush catalogue?', 'Not at the moment.'),
             ('What are alternatives with a built-in cable?', 'Stuffcool, UGREEN and Spigen list built-in cable models; see the built-in cable guide.'),
             ('Is a built-in cable worth it?', 'It is convenient but a weak point if it fails.'),
             ('Does this review include testing?', 'No. It is based on the listing.')],
        related=['power-bank-with-built-in-cable-deals-india', 'premium-power-bank-deals-above-3000', 'best-10000mah-power-bank-deals-india'])
    ext['power-bank-deals-under-1000'] = dict(
        body=f"""## Power banks listed under ₹1,000
{len(o1k)} offers in the catalogue are priced under ₹1,000 across {len(stats(o1k)['brands'])} brands ({and_join(stats(o1k)['brands'])}), as checked on {CHECKED}:
{fam_table(f1k, 16)}
Prices include no delivery. Add delivery before you compare against your ₹1,000 limit. Many of these are 10,000mAh models; read the listed power, because the cheapest units charge more slowly.""",
        faq=[('How many power banks are under ₹1,000?', f"{len(o1k)} offers across {len(f1k)} models in our catalogue."),
             ('What is the cheapest power bank?', f"The lowest listing is {min(o1k, key=lambda o: o['price'])['name']} at {inr(min(o['price'] for o in o1k))}."),
             ('Are there 20,000mAh power banks under ₹1,000?', 'Check the table above; most under-₹1,000 listings are 10,000mAh or smaller.'),
             ('Do cheap power banks charge fast?', 'Some list 22.5W, but many list lower wattage. Check the listing.')],
        related=['best-10000mah-power-bank-deals-india', 'ptron-power-bank-deals', 'lapcare-power-bank-deals'])
    ext['power-bank-deals-under-2000'] = dict(
        body=f"""## Power banks listed under ₹2,000
{len(o2k)} of {len(OFFERS)} offers are priced under ₹2,000. Of these, {sum(1 for o in o2k if o['cap'] == 20000)} are 20,000mAh, {sum(1 for o in o2k if o['power'] >= 22)} list 22W or more and {sum(1 for o in o2k if o['magnetic'])} are magnetic. The lowest 20,000mAh listing under ₹2,000 is the {min([o for o in o2k if o['cap']==20000], key=lambda o: o['price'])['name']} at {inr(min(o['price'] for o in o2k if o['cap']==20000))}.
{fam_table(families([o for o in o2k if o['cap'] == 20000]), 10)}""",
        faq=[('How many power banks are under ₹2,000?', f"{len(o2k)} offers in our catalogue."),
             ('Can I get a 20,000mAh power bank under ₹2,000?', 'Yes, the table above lists 20,000mAh options.'),
             ('Can I get a magnetic power bank under ₹2,000?', f"{sum(1 for o in o2k if o['magnetic'])} listings are magnetic; see the magnetic guide."),
             ('What should I prioritise under ₹2,000?', 'Capacity and listed power, then extras.')],
        related=['20000mah-power-bank-deals-india', 'fast-charging-power-bank-deals-22-5w', 'premium-power-bank-deals-above-3000'])
    ext['20w-vs-30w-fast-charging-power-bank-deals'] = dict(
        body=f"""## What the catalogue shows
{sum(1 for o in OFFERS if 20 <= o['power'] < 30)} listings advertise 20W to under 30W and {sum(1 for o in OFFERS if 30 <= o['power'] < 65)} advertise 30W to under 65W. The lowest 20W-to-29W price is {inr(min(o['price'] for o in OFFERS if 20 <= o['power'] < 30))}; the lowest 30W-to-64W price is {inr(min(o['price'] for o in OFFERS if 30 <= o['power'] < 65))}.""",
        faq=[('Which is cheaper, 20W or 30W?', 'In our catalogue 30W models start higher. See the figures above.'),
             ('Is 22.5W between 20W and 30W?', 'Yes. 22.5W is the most common listed fast-charging level.'),
             ('Do I need 30W for a phone?', 'Only if the phone accepts it.'),
             ('Can I use a 30W power bank with a 20W phone?', 'Yes. The phone will draw what it can accept.')],
        related=['fast-charging-power-bank-deals-22-5w', '65w-laptop-power-bank-deals-india', 'how-to-choose-a-power-bank-india'])
    ext['wireless-vs-wired-power-bank-deals'] = dict(
        body=f"""## Magnetic and wireless models in the catalogue
{count(lambda o: o['magnetic'] or o['wireless'])} offers are magnetic or wireless, starting at {inr(min(o['price'] for o in OFFERS if o['magnetic'] or o['wireless']))}. A plain 10,000mAh model starts at {inr(min(o['price'] for o in OFFERS if o['cap'] == 10000))}. See the magnetic guide for the full list.""",
        faq=[('How much more is a magnetic power bank?', 'In our catalogue, magnetic models start well above plain 10,000mAh units. See the figures above.'),
             ('Is wireless charging slower?', 'Usually yes.'),
             ('Do I need a special case?', 'Many Android phones do. Check compatibility.'),
             ('Which brands list magnetic models?', 'Stuffcool, UGREEN, Portronics and Pebble list them.')],
        related=['magnetic-wireless-power-bank-deals-india', 'power-bank-with-built-in-cable-deals-india', 'premium-power-bank-deals-above-3000'])
    ext['amazon-vs-flipkart-power-bank-deals'] = dict(
        body=f"""## Brand store or marketplace?
Every offer in the CouponPush power bank catalogue ({len(OFFERS)} offers) links to a brand\'s own store rather than to Amazon or Flipkart. A brand store can offer the full range and manufacturer warranty; a marketplace can offer faster delivery or payment offers. Compare the delivered price, warranty terms and return policy on each.""",
        faq=[('Does CouponPush list Amazon power bank deals?', 'The power bank catalogue currently links to brand stores.'),
             ('Is a brand store safer?', 'Brand stores sell directly, which can simplify warranty claims, but check the policy on any seller.'),
             ('Which is cheaper?', 'It varies by model and time. Compare the final price.'),
             ('Can I use bank offers on brand stores?', 'Only where the store offers them.')],
        related=['power-bank-mrp-vs-sale-price-india', 'best-and-worst-power-bank-deals', 'how-to-choose-a-power-bank-india'])
    sp = spread_note()
    ext['best-and-worst-power-bank-deals'] = dict(
        body="## Price spreads we found in real listings\nThe same named model can be listed at very different prices. " + '; '.join(f"{f['name']} ({inr(f['low'])} to {inr(f['high'])})" for f in sp[:4]) + ". The gap may come from a different wattage, variant or listing, so match the exact variant before treating a price as a bargain.",
        faq=[('How do I spot a poor-value power bank deal?', 'Check whether the model, wattage and variant match, and compare the final price.'),
             ('Do the same models have different prices?', 'Yes, listings of the same name can differ. See the examples above.'),
             ('What should I check first?', 'The capacity and listed power.'),
             ('Is a big discount a red flag?', 'Not by itself. See the MRP analysis.')],
        related=['power-bank-mrp-vs-sale-price-india', 'how-to-choose-a-power-bank-india', 'power-bank-brands-compared-india'])
    return ext
