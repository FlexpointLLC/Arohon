import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/track/', '/studio', '/api/'] },
    sitemap: 'https://arohon.co/sitemap.xml',
    host: 'https://arohon.co',
  };
}
