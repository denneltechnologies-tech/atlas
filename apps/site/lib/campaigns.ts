import type { TourPublic } from './api';

export interface CampaignTier {
  label: string;
  duration: string;
  priceHint: string;
  summary: string;
}

export interface CampaignFaq {
  q: string;
  a: string;
}

export interface CampaignOffer {
  slug: string;
  badge: string;
  campaignName: string;
  title: string;
  subtitle: string;
  heroImage: string;
  destination: string;
  serviceType: 'TOUR' | 'VEHICLE' | 'HOTEL' | 'FLIGHT' | 'GENERAL';
  offerTag: string;
  startingPrice: string;
  durationLabel: string;
  urgencyText: string;
  highlights: string[];
  inclusions: { title: string; desc: string }[];
  tiers: CampaignTier[];
  faqs: CampaignFaq[];
  websiteUrl: string;
}

export const MAIN_WEBSITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://sunseekers-site-69-62-106-189.sslip.io';

export const CAMPAIGN_OFFERS: CampaignOffer[] = [
  {
    slug: 'december-in-ghana',
    badge: 'LIMITED EARLY-BIRD CAMPAIGN',
    campaignName: 'December in Ghana 2026',
    title: 'Experience December in Ghana — VIP Curated Heritage & Festival Package',
    subtitle:
      'Skip the stress of planning. Enjoy VIP Kotoka Airport pickup, 4–5★ Accra & Cape Coast hotels, AfroFuture / Detty December access, heritage castles, and private air-conditioned transport with Ghana’s 33-year trusted tour operator.',
    heroImage:
      'https://sunseekerstours.com/wp-content/uploads/2026/08/Photo-by-Afronation-com-1024x576-1.jpeg',
    destination: 'Ghana (Accra, Cape Coast, Kumasi)',
    serviceType: 'TOUR',
    offerTag: 'Save up to 15% on Early-Bird Group & Solo Bookings',
    startingPrice: 'From $2,450 / person',
    durationLabel: '8 or 12 Days',
    urgencyText: 'Peak December hotel & festival allocations fill early — reserve your quote today.',
    highlights: [
      'VIP Kotoka International Airport Meet, Greet & Transfers',
      'Curated 4★ & 5★ Boutique Hotels in Accra & Cape Coast',
      'Cape Coast & Elmina Castles, Kakum Canopy Walk & Naming Ceremony',
      'Dedicated Chauffeur-Driven A/C Coach & 24/7 Local Concierge',
    ],
    inclusions: [
      {
        title: 'VIP Airport & Ground Logistics',
        desc: 'Private airport reception, baggage assistance, and Sunseekers-owned luxury coaches and SUVs throughout your stay.',
      },
      {
        title: 'Hand-Picked 4★ & 5★ Stays',
        desc: 'Prime locations in Accra (Airport Residential / Osu / Labadi) and coastal resorts in Cape Coast with daily breakfast.',
      },
      {
        title: 'Culture, Heritage & Nightlife',
        desc: 'Guided tours of Black Star Square, W.E.B. Du Bois Centre, Cape Coast Castle, Assin Manso, plus curated December festival nights.',
      },
      {
        title: 'Flexible Payment & Group Plans',
        desc: 'Lock in your spot with an initial deposit and convenient installment schedule tailored for solo travelers, couples, and diaspora groups.',
      },
    ],
    tiers: [
      {
        label: '12 Days / 11 Nights — Ultimate December in Ghana',
        duration: '12 Days',
        priceHint: 'Full Heritage + Festivals + Kumasi',
        summary: 'Accra, Cape Coast, Elmina, Kakum, Assin Manso & Ashanti Kingdom.',
      },
      {
        label: '8 Days / 7 Nights — December Essentials',
        duration: '8 Days',
        priceHint: 'Accra + Cape Coast Highlights',
        summary: 'Ideal for diaspora & festival travelers wanting culture plus nightlife.',
      },
      {
        label: 'Private / Custom Group Package (6+ Guests)',
        duration: 'Custom Dates',
        priceHint: 'Exclusive Group Discount',
        summary: 'Tailored itinerary, private guide, and dedicated executive coach.',
      },
    ],
    faqs: [
      {
        q: 'How fast will I receive my quotation after submitting this form?',
        a: 'Your request goes straight into Sunseekers CRM and is immediately assigned to a dedicated tour consultant. You will receive a personalized quote via email and WhatsApp within a few hours.',
      },
      {
        q: 'Can you assist with Ghana visa invitations and flights?',
        a: 'Yes! We provide official Sunseekers Tours visa support documentation for booked travelers and can include round-trip international flights in your quote.',
      },
      {
        q: 'Can I book as a solo traveler or bring a private family/corporate group?',
        a: 'Both! Join our scheduled December group departures or request a completely private itinerary for families, friends, or organizations.',
      },
    ],
    websiteUrl: `${MAIN_WEBSITE_URL}/tours/ghana`,
  },
  {
    slug: 'ghana-70-anniversary',
    badge: 'HISTORIC MILESTONE OFFER',
    campaignName: 'Ghana @ 70 Anniversary Tour',
    title: 'Celebrate Ghana @ 70 — Official Heritage & Independence Expedition',
    subtitle:
      'Witness Ghana’s historic 70th Independence milestone in style. Exclusive parades, royal palaces, coastal castles, and cultural galas seamlessly arranged end-to-end.',
    heroImage:
      'https://sunseekerstours.com/wp-content/uploads/2026/08/y17gwk3vvq_independence_day.jpg',
    destination: 'Ghana (Accra, Kumasi, Cape Coast)',
    serviceType: 'TOUR',
    offerTag: 'Priority Allocation for March Anniversary Departures',
    startingPrice: 'Custom & Group Rates Available',
    durationLabel: '6 Days / 5 Nights',
    urgencyText: 'Limited Independence week hotel rooms — lock in your itinerary early.',
    highlights: [
      'Independence Square & Historic Accra Landmarks Guided Experience',
      'Kwame Nkrumah Memorial Park & National Museum VIP Tour',
      'Cape Coast Castle & Kakum National Park Rainforest Walk',
      'Full-Service Airport Transfers, Hotels & Bilingual Tour Guides',
    ],
    inclusions: [
      {
        title: 'Independence Heritage Trail',
        desc: 'Curated historical briefings led by licensed Ghanaian historians across Accra and Cape Coast.',
      },
      {
        title: 'Executive Hospitality',
        desc: 'Carefully vetted 4★–5★ hotels with daily breakfast, welcome dinner, and cultural performances.',
      },
      {
        title: 'Dedicated Sunseekers Fleet',
        desc: 'Modern, fully insured air-conditioned coaches and SUVs operated by our in-house professional drivers.',
      },
      {
        title: 'End-to-End Concierge',
        desc: 'Visa support letters, airport fast-track coordination, and 24/7 Accra head-office backing.',
      },
    ],
    tiers: [
      {
        label: '6 Days / 5 Nights — Ghana @ 70 Signature',
        duration: '6 Days',
        priceHint: 'Accra & Cape Coast',
        summary: 'Flagship anniversary package covering Independence celebrations and heritage sites.',
      },
      {
        label: '9 Days / 8 Nights — Royal Ashanti Extension',
        duration: '9 Days',
        priceHint: 'Accra + Cape Coast + Kumasi',
        summary: 'Adds Manhyia Palace, Bonwire Kente weaving, and Lake Bosomtwe.',
      },
      {
        label: 'Diaspora & Delegation Group Package',
        duration: 'Custom',
        priceHint: 'Special Group Pricing',
        summary: 'Built for associations, churches, universities, and corporate delegations.',
      },
    ],
    faqs: [
      {
        q: 'Are flights included in the Ghana @ 70 package?',
        a: 'We quote land-only packages by default and can seamlessly add international flights from the US, UK, Europe, or Africa upon request.',
      },
      {
        q: 'Do you support diaspora associations and large delegations?',
        a: 'Yes — Sunseekers Tours has 33+ years of experience hosting international delegations, diplomatic groups, and diaspora homecomings.',
      },
    ],
    websiteUrl: `${MAIN_WEBSITE_URL}/tours/ghana`,
  },
  {
    slug: 'dubai-singapore',
    badge: 'INTERNATIONAL ESCAPE OFFER',
    campaignName: 'Dubai & Singapore Holiday Offer',
    title: 'Dubai, Singapore & Malaysia — All-Inclusive International Getaways',
    subtitle:
      'From Burj Khalifa & desert safaris to Universal Studios Singapore & Marina Bay Sands — let Sunseekers handle your flights, visas, hotels, and guided excursions.',
    heroImage:
      'https://sunseekerstours.com/wp-content/uploads/2026/07/Universal-Studios-Singapore.jpg',
    destination: 'Dubai / Singapore / Malaysia',
    serviceType: 'TOUR',
    offerTag: 'Flights + Visa Assistance + 4–5★ Hotels Included',
    startingPrice: 'Flexible Seasonal Packages',
    durationLabel: '6 to 8 Days',
    urgencyText: 'Request a tailored quote today for couples, families, or corporate incentive trips.',
    highlights: [
      'Round-Trip Flight Ticketing & Tourist Visa Processing Support',
      '4★ & 5★ City-Center Hotels with Daily Buffet Breakfast',
      'Guided City Tours, Desert Safari / Sentosa & Theme Park Passes',
      'Private Airport Pickups & Dedicated Sunseekers Travel Consultant',
    ],
    inclusions: [
      {
        title: 'Visa & Flight Coordination',
        desc: 'Stress-free visa guidance and competitive airline fares departing Accra or worldwide.',
      },
      {
        title: 'Curated Excursions',
        desc: 'Iconic experiences pre-booked — no waiting in lines or hidden resort fees.',
      },
      {
        title: 'Family & Honeymoon Ready',
        desc: 'Special room upgrades, romantic dinners, and kid-friendly itineraries available.',
      },
      {
        title: 'Corporate Incentive Travel',
        desc: 'Turnkey retreats and leadership conferences for Ghanaian and international teams.',
      },
    ],
    tiers: [
      {
        label: 'The Ultimate Dubai Experience (6 Days)',
        duration: '6 Days',
        priceHint: 'City Tour + Desert Safari + Dhow Cruise',
        summary: 'Dubai Marina, Burj Khalifa, Palm Jumeirah, and luxury desert dining.',
      },
      {
        label: 'Explore Singapore & Malaysia Twin-City (8 Days)',
        duration: '8 Days',
        priceHint: 'Two Iconic Countries, One Seamless Trip',
        summary: 'Gardens by the Bay, Universal Studios, and Kuala Lumpur Twin Towers.',
      },
      {
        label: 'Custom Honeymoon or Family Escape',
        duration: 'Flexible',
        priceHint: 'Tailored to Your Dates & Budget',
        summary: 'Choose Dubai, Singapore, Seychelles, Rwanda, or South Africa.',
      },
    ],
    faqs: [
      {
        q: 'Do you assist Ghanaian passport holders with Dubai and Singapore visas?',
        a: 'Yes, our travel desk guides you through every requirement and manages hotel/itinerary confirmations needed for visa approval.',
      },
      {
        q: 'Can I pay in GHS or USD?',
        a: 'Yes! We accept Ghana Cedis (GHS) via bank transfer or mobile money as well as USD payments.',
      },
    ],
    websiteUrl: `${MAIN_WEBSITE_URL}/tours/international`,
  },
  {
    slug: 'corporate-group',
    badge: 'CORPORATE & FLEET CHARTER',
    campaignName: 'Corporate Fleet & Executive Charter',
    title: 'Executive Vehicle Rentals, Tour Coaches & Corporate Travel in Ghana',
    subtitle:
      'Reliable chauffeur-driven 4x4 SUVs, executive minibuses, and 30–50 seater air-conditioned tour coaches backed by 24/7 dispatch from our Accra Head Office.',
    heroImage:
      'https://sunseekerstours.com/wp-content/uploads/2025/11/Black-star-square.png',
    destination: 'Accra & Nationwide Ghana',
    serviceType: 'VEHICLE',
    offerTag: 'Preferential Corporate Retainer & Multi-Day Rates',
    startingPrice: 'Instant Custom Fleet Quote',
    durationLabel: 'Daily, Weekly or Retainer',
    urgencyText: 'Need vehicles for a conference, delegation, or nationwide project? Get a fast quote.',
    highlights: [
      'Well-Maintained 4x4 Land Cruisers, Executive Vans & 30–50 Seater Coaches',
      'Vetted, Uniformed In-House Chauffeurs Trained in Defensive Driving',
      'Airport Protocol, Diplomatic Delegations, NGOs & Corporate Retreats',
      'Transparent Invoicing with Full Insurance & 24/7 Dispatch Support',
    ],
    inclusions: [
      {
        title: 'Owned & Inspected Fleet',
        desc: 'Every vehicle undergoes scheduled preventative maintenance and safety checks before dispatch.',
      },
      {
        title: 'Nationwide Coverage',
        desc: 'Accra, Kumasi, Takoradi, Cape Coast, Tamale, Ho, and cross-border West Africa charters.',
      },
      {
        title: 'Corporate Billing & Invoices',
        desc: 'Official VAT-compliant quotes and invoices directly from Sunseekers CRM.',
      },
      {
        title: 'Complete Event Logistics',
        desc: 'Combine vehicles with hotel blocks, conference transfers, and weekend executive excursions.',
      },
    ],
    tiers: [
      {
        label: 'Executive 4x4 SUV + Chauffeur',
        duration: 'Daily / Weekly',
        priceHint: 'VIP & Business Travel',
        summary: 'Toyota Land Cruiser / Prado with professional English-speaking chauffeur.',
      },
      {
        label: 'Executive Minibus (14–22 Seater)',
        duration: 'Daily / Multi-Day',
        priceHint: 'Teams & Delegations',
        summary: 'Air-conditioned Coaster / HiAce ideal for site visits and corporate groups.',
      },
      {
        label: 'Luxury Tour Coach (30–50 Seater)',
        duration: 'Event / Nationwide',
        priceHint: 'Conferences & Large Groups',
        summary: 'Reclining seats, PA system, luggage bay, and nationwide dispatch.',
      },
    ],
    faqs: [
      {
        q: 'Are drivers and fuel included in fleet quotes?',
        a: 'All rentals include a professional Sunseekers chauffeur. Quotes clearly itemize vehicle rate, driver allowance, and optional fuel arrangement so there are no surprises.',
      },
      {
        q: 'How soon can you dispatch a vehicle in Accra?',
        a: 'For urgent corporate requests, our dispatch desk can often arrange same-day or next-day pickup once confirmed.',
      },
    ],
    websiteUrl: `${MAIN_WEBSITE_URL}/car-rentals`,
  },
];

export const DEFAULT_CAMPAIGN = CAMPAIGN_OFFERS[0];

export function findStaticCampaign(slug: string): CampaignOffer | undefined {
  const normalized = slug.trim().toLowerCase();
  return CAMPAIGN_OFFERS.find(
    (c) =>
      c.slug === normalized ||
      (normalized.includes('december') && c.slug === 'december-in-ghana') ||
      (normalized.includes('70') && c.slug === 'ghana-70-anniversary') ||
      ((normalized.includes('dubai') || normalized.includes('singapore')) && c.slug === 'dubai-singapore') ||
      ((normalized.includes('fleet') || normalized.includes('corporate') || normalized.includes('car')) &&
        c.slug === 'corporate-group'),
  );
}

export function tourToCampaignOffer(tour: TourPublic): CampaignOffer {
  const destList = (tour.destinations ?? []).map((d) => d.destination.name).filter(Boolean);
  const destination = destList.length > 0 ? destList.join(', ') : 'Ghana & Beyond';
  const priceLabel =
    tour.basePrice != null
      ? `From ${tour.currency || 'USD'} ${Number(tour.basePrice).toLocaleString()} / person`
      : 'Custom Tailored Quote';

  return {
    slug: tour.slug,
    badge: 'FEATURED CAMPAIGN OFFER',
    campaignName: tour.name,
    title: tour.name,
    subtitle: tour.summary || tour.description?.slice(0, 220) || DEFAULT_CAMPAIGN.subtitle,
    heroImage: tour.coverImage || DEFAULT_CAMPAIGN.heroImage,
    destination,
    serviceType: 'TOUR',
    offerTag: `${tour.durationDays} Days Curated Package — Direct CRM Booking Desk`,
    startingPrice: priceLabel,
    durationLabel: `${tour.durationDays} Days`,
    urgencyText: tour.availabilityNote || 'Limited spots available — request your personalized quote now.',
    highlights:
      tour.highlights && tour.highlights.length > 0
        ? tour.highlights.slice(0, 4)
        : DEFAULT_CAMPAIGN.highlights,
    inclusions: DEFAULT_CAMPAIGN.inclusions,
    tiers: [
      {
        label: `${tour.name} — Standard Package`,
        duration: `${tour.durationDays} Days`,
        priceHint: priceLabel,
        summary: tour.summary || 'Complete guided itinerary with accommodation and transfers.',
      },
      {
        label: `${tour.name} — Private / VIP Upgrade`,
        duration: `${tour.durationDays} Days`,
        priceHint: 'Private Vehicle & Dedicated Guide',
        summary: 'Ideal for couples, families, or executive groups seeking maximum flexibility.',
      },
    ],
    faqs: DEFAULT_CAMPAIGN.faqs,
    websiteUrl: `${MAIN_WEBSITE_URL}/tours/${tour.slug}`,
  };
}
