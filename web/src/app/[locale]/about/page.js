import { getTexts, getSettings } from '@/lib/data'
import { meta } from '@/lib/seo'

export const revalidate = 60
export async function generateMetadata({ params }) {
  const { locale } = await params; const [t, s] = await Promise.all([getTexts(locale), getSettings()])
  return meta({ locale, path: '/about', title: `${t('about.h1')}`, description: t('about.p1', { legal: s.brand.legal_name }) })
}
export default async function Page({ params }) {
  const { locale } = await params; const [t, s] = await Promise.all([getTexts(locale), getSettings()])
  const c = s.contact
  return (
    <div className="wrap pt-10 max-w-3xl">
      <h1 className="text-[2rem] font-extrabold md:text-[2.75rem]">{t('about.h1')}</h1>
      <p className="mt-5 text-lg leading-[1.75]">{t('about.p1', { legal: s.brand.legal_name })}</p>
      <p className="mt-4 text-lg leading-[1.75]">{t('about.p2')}</p>
      <dl className="mt-10 grid gap-x-10 gap-y-6 rounded-2xl bg-mist p-7 sm:grid-cols-2">
        <div><dt className="text-sm text-ink-soft">{t('footer.company')}</dt><dd className="font-bold">{s.brand.legal_name}</dd></div>
        {c.trade_licence ? <div><dt className="text-sm text-ink-soft">Trade licence</dt><dd className="font-bold">{c.trade_licence}{c.licence_issuer ? `, ${c.licence_issuer}` : ''}</dd></div> : null}
        <div><dt className="text-sm text-ink-soft">{t('contact.where')}</dt><dd className="font-bold">{c.address}</dd></div>
        <div><dt className="text-sm text-ink-soft">{t('contact.wa')}</dt><dd className="font-bold" dir="ltr">{c.phone}</dd></div>
      </dl>
      <h2 className="mt-12 text-2xl font-extrabold">{t('trust.title')}</h2>
      <dl className="mt-5 grid gap-6 sm:grid-cols-2">{[1, 2, 3, 4].map((i) => <div key={i}><dt className="font-bold">{t(`trust.p${i}t`)}</dt><dd className="mt-1 text-ink-soft leading-relaxed" dir="auto">{t(`trust.p${i}d`, { phone: c.phone, email: c.email })}</dd></div>)}</dl>
    </div>
  )
}
