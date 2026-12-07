import { getTexts, getSettings } from '@/lib/data'
import { meta } from '@/lib/seo'
import { waLink } from '@/lib/format'

export const revalidate = 60
export async function generateMetadata({ params }) {
  const { locale } = await params; const t = await getTexts(locale)
  return meta({ locale, path: '/partners', title: `${t('partners.h1')} | Yondo Experiences`, description: t('partners.intro') })
}
export default async function Page({ params }) {
  const { locale } = await params; const [t, s] = await Promise.all([getTexts(locale), getSettings()])
  return (
    <div className="wrap pt-10">
      <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div>
          <h1 className="text-[2rem] leading-tight font-extrabold md:text-[2.75rem]">{t('partners.h1')}</h1>
          <p className="mt-4 text-lg text-ink-soft leading-relaxed max-w-[58ch]">{t('partners.intro')}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="/partner" className="btn btn-sun text-[17px]">{t('partners.open')}</a>
            <a href={waLink(s.contact.whatsapp, 'Hi Yondo, I would like to resell your tickets.')} rel="noopener" className="btn btn-line">{t('nav.whatsapp')}</a>
          </div>
          <p className="mt-4 text-sm text-ink-soft max-w-[58ch]">{t('partners.steps')}</p>
        </div>
        <img src="/mascot/phone-thumbs.webp" alt="" width="240" height="320" className="mx-auto h-64 w-auto lg:h-80" />
      </div>
      <dl className="mt-14 grid gap-8 md:grid-cols-3">
        {[1, 2, 3].map((i) => <div key={i} className="rounded-2xl bg-mist p-6"><dt className="text-lg font-bold">{t(`partners.b${i}t`)}</dt><dd className="mt-2 text-ink-soft leading-relaxed">{t(`partners.b${i}d`)}</dd></div>)}
      </dl>
    </div>
  )
}
