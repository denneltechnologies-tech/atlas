import type { Metadata } from 'next';
import FuguLandingClient from '@/components/FuguLandingClient';
import {
  FUGU_CAMPAIGN_NAME,
  FUGU_PACKAGES,
  findFuguPackageIndex,
} from '@/lib/fuguPackages';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const idx = findFuguPackageIndex(params.slug);
  const pkg = FUGU_PACKAGES[idx];
  return {
    title: `${pkg.name} — ${FUGU_CAMPAIGN_NAME} | Sunseekers Tours`,
    description: `${pkg.name} (${pkg.travelMode}, ${pkg.duration}, ${pkg.dates}) — ${pkg.route}. Book directly with Sunseekers Tours.`,
  };
}

export default function CampaignSlugPage({
  params,
}: {
  params: { slug: string };
}) {
  const initialIndex = findFuguPackageIndex(params.slug);
  return <FuguLandingClient initialIndex={initialIndex} />;
}
