import { SITE_URL, LOCALES } from './config'
import { localePath } from './format'

export const abs = (locale, path = '/') => SITE_URL + localePath(locale, path)
export function meta({ locale, path, title, description, image }) {
  const languages = Object.fromEntries(LOCALES.map((l) => [l, abs(l, path)]))
  languages['x-default'] = abs('en', path)
  return {
    title, description,
    alternates: { canonical: abs(locale, path), languages },
    openGraph: { title, description, url: abs(locale, path), siteName: 'Yondo Experiences', type: 'website', locale: { en: 'en_AE', ar: 'ar_AE', ru: 'ru_RU' }[locale], images: [{ url: image || `${SITE_URL}/og.jpg` }] },
    twitter: { card: 'summary_large_image', title, description, images: [image || `${SITE_URL}/og.jpg`] },
  }
}
export function orgLd(settings) {
  const c = settings.contact
  return {
    '@context': 'https://schema.org', '@type': 'TravelAgency', '@id': `${SITE_URL}/#org`, name: settings.brand.name, legalName: settings.brand.legal_name,
    url: SITE_URL, logo: `${SITE_URL}/icon-512.png`, image: `${SITE_URL}/og.jpg`, email: c.email, telephone: c.phone,
    address: { '@type': 'PostalAddress', streetAddress: c.address, addressCountry: 'AE' }, areaServed: { '@type': 'Country', name: 'United Arab Emirates' },
    openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '00:00', closes: '23:59' },
    contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', telephone: c.phone, email: c.email, availableLanguage: ['English', 'Arabic', 'Russian'] },
    sameAs: c.instagram ? [`https://www.instagram.com/${c.instagram}/`] : [], priceRange: 'AED',
  }
}
export const crumbLd = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.label, item: it.url })) })
export const faqLd = (items) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) })
