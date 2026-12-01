import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Sunseekers Tours | Memories of our Tours are Forever',
  description:
    'Sunseekers Tours - Premier travel and tour agency in Ghana. We offer curated tours across Ghana, international trips, hotel reservations, car rentals, and flight bookings.',
  keywords: 'Ghana tours, travel Ghana, international tours, Sunseekers Tours, Accra tourism, West Africa tours, hotel reservation, car rental Ghana',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#008744',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
