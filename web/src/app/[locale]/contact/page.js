import { getTexts, getSettings } from '@/lib/data'
import { QuoteForm } from '@/components/Forms'
import { meta } from '@/lib/seo'
import { waLink } from '@/lib/format'
import { quoteLabels, kindLabels } from '@/lib/labels'

export const revalidate = 60
export async function generateMetadata({ params }) {
  const { locale } = await params; const t = await getTexts(locale)
  return meta({ locale, path: '/contact', title: `${t('contact.h1')} | Yondo Experiences`, description: t('contact.sub') })
}
export default async function Page({ params }) {
  const { locale } = await params; const [t, s] = await Promise.all([getTexts(locale), getSettings()])
  const c = s.contact
  return (
    <div className="wrap grid gap-10 pt-10 lg:grid-cols-[1fr_460px] lg:items-start">
      <div>
        <h1 className="text-[2rem] font-extrabold md:text-[2.75rem]">{t('contact.h1')}</h1>
        <p className="mt-4 text-lg text-ink-soft max-w-[52ch]">{t('contact.sub')}</p>
        <a href={waLink(c.whatsapp)} rel="noopener" className="btn btn-sun mt-6 text-[17px]"><span dir="ltr">{c.phone}</span></a>
        <dl className="mt-9 grid gap-5">
          <div><dt className="text-sm text-ink-soft">{t('contact.email')}</dt><dd className="font-bold"><a href={`mailto:${c.email}`} className="hover:underline">{c.email}</a></dd></div>
          <div><dt className="text-sm text-ink-soft">{t('contact.hours')}</dt><dd className="font-bold">{c.hours}</dd></div>
          <div><dt className="text-sm text-ink-soft">{t('contact.where')}</dt><dd className="font-bold">{s.brand.legal_name}<br />{c.address}</dd></div>
        </dl>
      </div>
      <QuoteForm L={quoteLabels(t)} kinds={kindLabels(t)} locale={locale} defaultKind="custom" />
    </div>
  )
}
