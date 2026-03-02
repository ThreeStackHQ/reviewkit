import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/dashboard', '/projects', '/analytics', '/feedback', '/settings', '/billing', '/api/'],
      },
    ],
    sitemap: 'https://reviewkit.threestack.io/sitemap.xml',
  }
}
