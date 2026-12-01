import type { Metadata } from 'next';
import './campaign.css';

export const metadata: Metadata = {
  title: 'Exclusive Travel Offers | Sunseekers Tours Ghana',
  description:
    'Claim your exclusive Sunseekers Tours package quote — December in Ghana, Ghana @ 70 Anniversary, International Escapes, and Executive Fleet Charters.',
};

export default function CampaignLayout({ children }: { children: React.ReactNode }) {
  return <div className="lp-shell">{children}</div>;
}
