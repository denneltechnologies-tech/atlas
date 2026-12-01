import type { Metadata } from 'next';
import './campaign.css';

export const metadata: Metadata = {
  title: 'Fugu Experience Tamale 2026 | Sunseekers Tours Official Packages',
  description:
    'Explore Sunseekers Tours official Fugu Experience Tamale 2026 packages — Platinum (Air), Gold, Silver, Bronze, and Copper. Direct CRM reservation & quote desk.',
};

export default function CampaignLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
