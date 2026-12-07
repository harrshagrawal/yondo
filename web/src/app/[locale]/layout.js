import '../globals.css'
import { notFound } from 'next/navigation'
import { LOCALES, SITE_URL } from '@/lib/config'
import { getSettings, getTexts, getCategories } from '@/lib/data'
import { Header, Footer, JsonLd, WhatsAppIcon, TrustStrip } from '@/components/Shell'
import { orgLd } from '@/lib/seo'
import { waLink } from '@/lib/format'

export const revalidate = 60
export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }))
export const metadata = { metadataBase: new URL(SITE_URL), icons: { icon: '/favicon.png', apple: '/apple-touch-icon.png' }, manifest: '/manifest.webmanifest' }
export const viewport = { themeColor: '#0b2b30', width: 'device-width', initialScale: 1 }

export default async function Layout({ children, params }) {
  const { locale } = await params
  if (!LOCALES.includes(locale)) notFound()
  const [settings, t, categories] = await Promise.all([getSettings(), getTexts(locale), getCategories()])
  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-3 focus:rounded focus:bg-sun focus:px-3 focus:py-2">Skip to content</a>
        <TrustStrip t={t} settings={settings} />
        <Header locale={locale} t={t} settings={settings} />
        <main id="main">{children}</main>
        <Footer locale={locale} t={t} settings={settings} categories={categories} />
        <a href={waLink(settings.contact.whatsapp)} rel="noopener" aria-label={t('nav.whatsapp')}
          className="wa-float fixed bottom-5 end-5 z-30 grid h-14 w-14 place-items-center rounded-full bg-[#1fa855] text-white shadow-lg lg:hidden"><WhatsAppIcon size={28} /></a>
        <JsonLd data={orgLd(settings)} />
        <JsonLd data={{ '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE_URL}/#site`, url: SITE_URL, name: settings.brand.name, publisher: { '@id': `${SITE_URL}/#org` }, inLanguage: locale,
          potentialAction: { '@type': 'SearchAction', target: `${SITE_URL}/experiences?q={search_term_string}`, 'query-input': 'required name=search_term_string' } }} />
      </body>
    </html>
  )
}
