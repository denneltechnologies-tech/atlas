export interface FuguPricingTier {
  doubleOccupancy?: string;
  singleOccupancy?: string;
  flatRate?: string;
}

export interface FuguPackage {
  id: 'platinum' | 'gold' | 'silver' | 'bronze' | 'copper';
  name: string;
  shortLabel: string;
  travelMode: 'Travel by Air' | 'Travel by Land';
  duration: string;
  dates: string;
  startDateIso: string;
  endDateIso: string;
  route: string;
  accentColor: string;
  badgeBg: string;
  flyerImage: string;
  hasOccupancy: boolean;
  inclusions: string[];
  pricing: {
    min10: FuguPricingTier;
    min20: FuguPricingTier;
  };
}

export const FUGU_CAMPAIGN_NAME = 'Fugu Experience Tamale 2026';
export const FUGU_ENQUIRY_PHONES = [
  { display: '020 204 4102', tel: '+233202044102' },
  { display: '055 839 9101', tel: '+233558399101' },
  { display: '020 204 4108', tel: '+233202044108' },
];
export const FUGU_WHATSAPP_NUMBER = '233558399101';

export const FUGU_PACKAGES: FuguPackage[] = [
  {
    id: 'platinum',
    name: 'Platinum Package',
    shortLabel: 'Platinum (Air)',
    travelMode: 'Travel by Air',
    duration: '5 Days 4 Nights',
    dates: '17 – 21 December, 2026',
    startDateIso: '2026-12-17',
    endDateIso: '2026-12-21',
    route: 'Accra – Tamale – Accra',
    accentColor: '#fbbf24',
    badgeBg: 'rgba(251, 191, 36, 0.16)',
    flyerImage: '/fugu/platinum.jpg',
    hasOccupancy: true,
    inclusions: [
      'Return Flight (Accra – Tamale – Accra)',
      '4 Nights Accommodation in a 3-Star Hotel',
      'Transportation in an Air-Conditioned Vehicle',
      'Investment Fashion and Gala Day',
      'Grand Culture & Economic Parade',
      'Visit to Mole National Park & Larabanga Mosque',
    ],
    pricing: {
      min10: {
        doubleOccupancy: 'GHC 11,925',
        singleOccupancy: 'GHC 12,365',
      },
      min20: {
        doubleOccupancy: 'GHC 10,723',
        singleOccupancy: 'GHC 11,163',
      },
    },
  },
  {
    id: 'gold',
    name: 'Gold Package',
    shortLabel: 'Gold (6 Days)',
    travelMode: 'Travel by Land',
    duration: '6 Days 5 Nights',
    dates: '16 – 21 December, 2026',
    startDateIso: '2026-12-16',
    endDateIso: '2026-12-21',
    route: 'Accra – Kumasi – Tamale – Accra',
    accentColor: '#f59e0b',
    badgeBg: 'rgba(245, 158, 11, 0.18)',
    flyerImage: '/fugu/gold.jpg',
    hasOccupancy: true,
    inclusions: [
      '5 Nights Accommodation in a 3-Star Hotel',
      'Transportation in an Air-Conditioned Vehicle',
      '1 Day in Kumasi',
      'Visit Kintampo Waterfalls & Bunso Ecopark',
      'Investment Fashion and Gala Day',
      'Grand Culture & Economic Parade',
      'Visit to Mole National Park, Larabanga Mosque & more',
    ],
    pricing: {
      min10: {
        doubleOccupancy: 'GHC 8,662',
        singleOccupancy: 'GHC 9,392',
      },
      min20: {
        doubleOccupancy: 'GHC 7,270',
        singleOccupancy: 'GHC 8,040',
      },
    },
  },
  {
    id: 'silver',
    name: 'Silver Package',
    shortLabel: 'Silver',
    travelMode: 'Travel by Land',
    duration: '5 Days 4 Nights',
    dates: '17 – 21 December, 2026',
    startDateIso: '2026-12-17',
    endDateIso: '2026-12-21',
    route: 'Accra – Tamale – Accra',
    accentColor: '#cbd5e1',
    badgeBg: 'rgba(203, 213, 225, 0.16)',
    flyerImage: '/fugu/silver.jpg',
    hasOccupancy: true,
    inclusions: [
      '4 Nights Accommodation in a 3-Star Hotel',
      'Transportation in an Air-Conditioned Vehicle',
      'Investment Fashion and Gala Day',
      'Grand Culture & Economic Parade',
      'Visit to Mole National Park & Larabanga Mosque',
    ],
    pricing: {
      min10: {
        doubleOccupancy: 'GHC 7,502',
        singleOccupancy: 'GHC 7,942',
      },
      min20: {
        doubleOccupancy: 'GHC 6,620',
        singleOccupancy: 'GHC 6,600',
      },
    },
  },
  {
    id: 'bronze',
    name: 'Bronze Package',
    shortLabel: 'Bronze',
    travelMode: 'Travel by Land',
    duration: '5 Days 4 Nights',
    dates: '17 – 21 December, 2026',
    startDateIso: '2026-12-17',
    endDateIso: '2026-12-21',
    route: 'Accra – Tamale – Accra',
    accentColor: '#e08e45',
    badgeBg: 'rgba(224, 142, 69, 0.18)',
    flyerImage: '/fugu/bronze.jpg',
    hasOccupancy: true,
    inclusions: [
      '4 Nights Accommodation in a 3-Star Hotel',
      'Transportation in an Air-Conditioned Vehicle',
      'Investment Fashion and Gala Day',
      'Grand Culture & Economic Parade',
      'Visit to Mole National Park & Larabanga Mosque',
    ],
    pricing: {
      min10: {
        doubleOccupancy: 'GHC 6,226',
        singleOccupancy: 'GHC 6,446',
      },
      min20: {
        doubleOccupancy: 'GHC 4,944',
        singleOccupancy: 'GHC 5,164',
      },
    },
  },
  {
    id: 'copper',
    name: 'Copper Package',
    shortLabel: 'Copper',
    travelMode: 'Travel by Land',
    duration: '5 Days 4 Nights',
    dates: '17 – 21 December, 2026',
    startDateIso: '2026-12-17',
    endDateIso: '2026-12-21',
    route: 'Accra – Tamale – Accra',
    accentColor: '#c97b42',
    badgeBg: 'rgba(201, 123, 66, 0.18)',
    flyerImage: '/fugu/copper.jpg',
    hasOccupancy: false,
    inclusions: [
      'Transport in an Air-Conditioned Vehicle',
      'Investment Fashion and Gala',
      'Grand Culture & Economic Parade',
      'Visit Mole National Park & Larabanga Mosque',
    ],
    pricing: {
      min10: {
        flatRate: 'GHC 5,080',
      },
      min20: {
        flatRate: 'GHC 3,800',
      },
    },
  },
];

export function findFuguPackageIndex(slug?: string): number {
  if (!slug) return 0;
  const s = slug.trim().toLowerCase();
  const idx = FUGU_PACKAGES.findIndex((p) => p.id === s || s.includes(p.id));
  return idx >= 0 ? idx : 0;
}
