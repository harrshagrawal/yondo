import Link from 'next/link'
import { getTexts, getSettings } from '@/lib/data'
import { Faq, JsonLd } from '@/components/Shell'
import { meta, faqLd, abs } from '@/lib/seo'
import { localePath as lp } from '@/lib/format'

export const revalidate = 60
export async function generateMetadata({ params }) {
  const { locale } = await params; const t = await getTexts(locale)
  return meta({ locale, path: '/how-booking-works', title: `${t('how.title')} | Yondo Experiences`, description: t('faq.a1') })
}
export default async function Page({ params }) {
  const { locale } = await params; const [t, s] = await Promise.all([getTexts(locale), getSettings()])
  const steps = [1, 2, 3, 4].map((i) => ({ t: t(`how.s${i}t`), d: t(`how.s${i}d`) }))
  const faqs = [1, 2, 3, 4, 5, 6].map((i) => ({ q: t(`faq.q${i}`), a: t(`faq.a${i}`) }))
  return (
    <div className="wrap pt-10 max-w-3xl">
      <h1 className="text-[2rem] font-extrabold md:text-[2.75rem]">{t('how.title')}</h1>
      <p className="mt-4 text-lg text-ink-soft leading-relaxed">{t('faq.a1')}</p>
      <ol className="mt-10 grid gap-8">
        {steps.map((st, i) => <li key={i} className="flex gap-5"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sun text-lg font-extrabold">{i + 1}</span><div><h2 className="text-xl font-bold">{st.t}</h2><p className="mt-1.5 text-ink-soft leading-relaxed">{st.d}</p></div></li>)}
      </ol>
      <div className="mt-10 rounded-xl border-[1.5px] border-ink p-6"><h2 className="font-bold text-lg">{t('scam.title')}</h2><p className="mt-2 leading-relaxed" dir="auto">{t('scam.text')} {t('trust.p2d', { phone: s.contact.phone, email: s.contact.email })}</p></div>
      <Link href={lp(locale, '/experiences')} className="btn btn-sun mt-8">{t('home.see_all')}</Link>
      <h2 className="mt-14 mb-5 text-2xl font-extrabold">{t('faq.title')}</h2>
      <Faq items={faqs} />
      <JsonLd data={faqLd(faqs)} />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'HowTo', name: t('how.title'), url: abs(locale, '/how-booking-works'), step: steps.map((st, i) => ({ '@type': 'HowToStep', position: i + 1, name: st.t, text: st.d })) }} />
    </div>
  )
}
