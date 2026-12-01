import type { Metadata } from 'next';
import CampaignLandingClient from '@/components/CampaignLandingClient';
import { DEFAULT_CAMPAIGN } from '@/lib/campaigns';

export const revalidate = 60;

export const metadata: Metadata = {
  title: `${DEFAULT_CAMPAIGN.campaignName} | Exclusive Offer — Sunseekers Tours`,
  description: DEFAULT_CAMPAIGN.subtitle,
};

export default function CampaignHomePage() {
  return <CampaignLandingClient offer={DEFAULT_CAMPAIGN} />;
}
