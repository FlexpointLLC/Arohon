import type { Metadata } from 'next';
import { ChallengeHub } from '@/components/challenges/Challenges';

export const metadata: Metadata = {
  title: 'Challenges: Build, Ship, Win',
  description: 'Open build challenges for developers and designers in Bangladesh. Ship an app, site or prototype, send the link and repo, and win prizes like GTA 6.',
  alternates: { canonical: '/challenges' },
  openGraph: { title: 'Arohon Challenges: Build, Ship, Win', url: '/challenges', images: [{ url: '/og/build-for-bangladesh-challenge-gta-6.jpg', width: 1200, height: 630, alt: 'Build for Bangladesh, an Arohon challenge. Two builders win GTA 6' }] },
  twitter: { card: 'summary_large_image', images: ['/og/build-for-bangladesh-challenge-gta-6.jpg'] },
};

export default function Page() {
  return (
    <main className="min-h-screen bg-[#FDFDFD] dark:bg-black">
      <ChallengeHub />
    </main>
  );
}
