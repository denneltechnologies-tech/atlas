import FuguLandingClient from '@/components/FuguLandingClient';

export const revalidate = 60;

export default function CampaignHomePage() {
  return <FuguLandingClient initialIndex={0} />;
}
