import { MetadataRoute } from 'next';
import { BN_PATHS } from '@/lib/langPaths';
import { CAMPAIGNS } from '@/lib/campaigns';
import { COMPARES } from '@/lib/compare';
import { client, POST_SLUGS_QUERY } from '@/lib/sanity';

export const revalidate = 3600;

const BASE_URL = 'https://arohon.co';
const LEGAL = ['/privacy', '/terms', '/terms-customers', '/terms-promo-code', '/terms-return-refund', '/terms-parcel', '/terms-food', '/terms-rental', '/terms-rewards', '/terms-merchants', '/community-guidelines'];

const url = (p: string) => BASE_URL + (p === '/' ? '' : p);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await client.fetch<{ slug: string; _updatedAt?: string }[]>(POST_SLUGS_QUERY);
  const paired = [...BN_PATHS, ...CAMPAIGNS.map((c) => `/promotion/${c.slug}`), ...COMPARES.map((c) => `/compare/${c.slug}`)];
  const withBn = paired.flatMap((p) => {
    const languages = { en: url(p), bn: url(p === '/' ? '/bn' : `/bn${p}`), 'x-default': url(p) };
    const priority = p === '/' ? 1 : p.split('/').length > 2 ? 0.8 : 0.9;
    return [
      { url: languages.en, changeFrequency: 'weekly' as const, priority, alternates: { languages } },
      { url: languages.bn, changeFrequency: 'weekly' as const, priority, alternates: { languages } },
    ];
  });
  const blog = [{ url: url('/blog'), changeFrequency: 'weekly' as const, priority: 0.8 }, ...posts.map((p) => ({ url: url(`/blog/${p.slug}`), lastModified: p._updatedAt, changeFrequency: 'monthly' as const, priority: 0.7 }))];
  return [...withBn, ...blog, ...LEGAL.map((p) => ({ url: url(p), changeFrequency: 'yearly' as const, priority: 0.3 }))];
}
