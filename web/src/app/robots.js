import { SITE_URL } from '@/lib/config'
// Search engines and AI assistants are all welcome on public pages.
export default function robots() {
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/partner', '/track', '/ar/track', '/ru/track', '/p/'] }], sitemap: `${SITE_URL}/sitemap.xml`, host: SITE_URL }
}
