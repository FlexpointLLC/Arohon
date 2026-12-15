import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { default: 'আরোহন', template: '%s | আরোহন' },
  // replaces the root openGraph as a whole, so the image and site name must be repeated here
  openGraph: { type: 'website', siteName: 'Arohon', locale: 'bn_BD', images: [{ url: '/og/arohon-ride-sharing-app-bangladesh.jpg', width: 1200, height: 630, alt: 'আরোহন, বাংলাদেশের রাইড শেয়ারিং প্ল্যাটফর্ম' }] },
};

export default function BnLayout({ children }: { children: React.ReactNode }) {
  return children;
}
