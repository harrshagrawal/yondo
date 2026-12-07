import { getExperiences, getCategories, getPages } from '@/lib/data'
import { LOCALES } from '@/lib/config'
import { abs } from '@/lib/seo'

export const revalidate = 3600
export default async function sitemap() {
  const [exps, cats, pages] = await Promise.all([getExperiences(), getCategories(), getPages()])
  const slugOf = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const paths = [
    ['/', 1, 'daily'], ['/experiences', 0.9, 'daily'], ['/groups', 0.7, 'monthly'], ['/partners', 0.7, 'monthly'], ['/how-booking-works', 0.6, 'monthly'], ['/about', 0.5, 'monthly'], ['/contact', 0.5, 'monthly'], ['/guides', 0.5, 'weekly'],
    ...cats.map((c) => [`/explore/${c.slug}`, 0.8, 'daily']),
    ...[...new Set(exps.map((e) => slugOf(e.emirate)))].map((e) => [`/things-to-do/${e}`, 0.7, 'daily']),
    ...exps.map((e) => [`/experiences/${e.slug}`, 0.9, 'daily']),
    ...pages.map((p) => [p.kind === 'legal' ? `/legal/${p.slug}` : `/guides/${p.slug}`, p.kind === 'legal' ? 0.2 : 0.6, 'monthly']),
  ]
  return paths.flatMap(([path, priority, changeFrequency]) => LOCALES.map((l) => ({
    url: abs(l, path), lastModified: new Date(), changeFrequency, priority,
    alternates: { languages: Object.fromEntries(LOCALES.map((x) => [x, abs(x, path)])) },
  })))
}
