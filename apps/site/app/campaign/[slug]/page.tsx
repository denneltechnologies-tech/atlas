import type { Metadata } from 'next';
import CampaignLandingClient from '@/components/CampaignLandingClient';
import { apiGet, TourPublic } from '@/lib/api';
import {
  DEFAULT_CAMPAIGN,
  findStaticCampaign,
  tourToCampaignOffer,
} from '@/lib/campaigns';

export const revalidate = 60;

async function resolveOffer(slug: string) {
  const staticMatch = findStaticCampaign(slug);
  if (staticMatch) return staticMatch;

  try {
    const tour = await apiGet<TourPublic>(`/public/tours/${encodeURIComponent(slug)}`);
    if (tour) return tourToCampaignOffer(tour);
  } catch {
    // Fallback to default flagship campaign if slug is not in live DB
  }

  return DEFAULT_CAMPAIGN;
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const offer = await resolveOffer(params.slug);
  return {
    title: `${offer.campaignName} | Exclusive Offer — Sunseekers Tours`,
    description: offer.subtitle,
  };
}

export default async function CampaignSlugPage({
  params,
}: {
  params: { slug: string };
}) {
  const offer = await resolveOffer(params.slug);
  return <CampaignLandingClient offer={offer} />;
}
