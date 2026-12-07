import Link from 'next/link'
import LocaleSwitch from './LocaleSwitch'
import { localePath as lp, waLink } from '@/lib/format'

export function WhatsAppIcon({ size = 18 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.300-.4.700-1.300.100-.200 0-.300 0-.500l-.800-1.800c-.200-.500-.400-.400-.600-.400h-.500c-.200 0-.500.100-.700.300-.900.900-1 2.100-.400 3.300a11 11 0 0 0 4.600 4.200c1.700.700 2.300.800 3.200.600.500-.100 1.500-.600 1.700-1.200.200-.600.200-1.100.100-1.200l-.400-.200Z"/></svg>)
}

export function Header({ locale, t, settings }) {
  const nav = [
    [lp(locale, '/experiences'), t('nav.experiences')],
    [lp(locale, '/groups'), t('nav.groups')],
    [lp(locale, '/partners'), t('nav.partners')],
    [lp(locale, '/track'), t('nav.track')],
  ]
  return (
    <header className="border-b border-line bg-paper sticky top-0 z-40">
      <div className="wrap flex items-center justify-between gap-4 h-16">
        <Link href={lp(locale, '/')} className="flex items-center gap-2.5 shrink-0" aria-label={settings.brand.name}>
          <img src="/mascot/head.webp" alt="" width="36" height="36" className="h-9 w-9 object-contain" />
          <span className="font-extrabold text-[17px] leading-none tracking-tight">Yondo<span className="font-medium text-ink-soft"> Experiences</span></span>
        </Link>
        <nav className="hidden lg:flex items-center gap-6 text-[15px] font-medium" aria-label="Main">
          {nav.map(([href, label]) => <Link key={href} href={href} className="hover:text-teal-deep">{label}</Link>)}
        </nav>
        <div className="hidden lg:flex items-center gap-3">
          <LocaleSwitch locale={locale} />
          <a href={waLink(settings.contact.whatsapp)} className="btn btn-primary !py-2.5 !px-4 text-sm" rel="noopener"><WhatsAppIcon />{t('nav.whatsapp')}</a>
        </div>
        <details className="lg:hidden relative">
          <summary className="list-none btn btn-line !py-2 !px-3 text-sm cursor-pointer">{t('nav.menu')}</summary>
          <div className="absolute end-0 mt-2 w-64 rounded-xl border border-line bg-paper p-3 shadow-lg flex flex-col gap-1">
            {nav.map(([href, label]) => <Link key={href} href={href} className="px-3 py-2.5 rounded-lg hover:bg-mist font-medium">{label}</Link>)}
            <a href={waLink(settings.contact.whatsapp)} className="btn btn-primary mt-2 text-sm" rel="noopener"><WhatsAppIcon />{t('nav.whatsapp')}</a>
            <div className="mt-2 pt-2 border-t border-line"><LocaleSwitch locale={locale} /></div>
          </div>
        </details>
      </div>
    </header>
  )
}

export function Footer({ locale, t, settings, categories }) {
  const c = settings.contact
  return (
    <footer className="bg-ink text-white mt-24">
      <div className="wrap py-14 grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <img src="/mascot/head.webp" alt="" width="40" height="40" className="h-10 w-10 object-contain" />
            <span className="font-extrabold text-lg">{settings.brand.name}</span>
          </div>
          <p className="mt-4 text-white/75 text-sm leading-relaxed max-w-xs">{settings.brand.legal_name}<br />{c.address}{c.trade_licence ? <><br />Trade licence {c.trade_licence}</> : null}</p>
          <a href={waLink(c.whatsapp)} className="btn btn-sun mt-5 text-sm" rel="noopener"><WhatsAppIcon />{c.phone}</a>
        </div>
        <div>
          <h2 className="font-bold mb-3">{t('footer.explore')}</h2>
          <ul className="space-y-2 text-sm text-white/80">
            {categories.map((cat) => <li key={cat.slug}><Link className="hover:text-sun" href={lp(locale, `/explore/${cat.slug}`)}>{cat.name[locale] || cat.name.en}</Link></li>)}
          </ul>
        </div>
        <div>
          <h2 className="font-bold mb-3">{t('footer.help')}</h2>
          <ul className="space-y-2 text-sm text-white/80">
            <li><Link className="hover:text-sun" href={lp(locale, '/how-booking-works')}>{t('nav.how')}</Link></li>
            <li><Link className="hover:text-sun" href={lp(locale, '/track')}>{t('nav.track')}</Link></li>
            <li><Link className="hover:text-sun" href={lp(locale, '/groups')}>{t('nav.groups')}</Link></li>
            <li><Link className="hover:text-sun" href={lp(locale, '/contact')}>{t('footer.contact')}</Link></li>
            <li><a className="hover:text-sun" href={`mailto:${c.email}`}>{c.email}</a></li>
          </ul>
        </div>
        <div>
          <h2 className="font-bold mb-3">{t('footer.company')}</h2>
          <ul className="space-y-2 text-sm text-white/80">
            <li><Link className="hover:text-sun" href={lp(locale, '/about')}>{t('footer.about')}</Link></li>
            <li><Link className="hover:text-sun" href={lp(locale, '/partners')}>{t('nav.partners')}</Link></li>
            <li><Link className="hover:text-sun" href={lp(locale, '/guides')}>{t('footer.guides')}</Link></li>
            <li><Link className="hover:text-sun" href={lp(locale, '/legal/terms')}>Terms</Link></li>
            <li><Link className="hover:text-sun" href={lp(locale, '/legal/privacy')}>Privacy</Link></li>
            <li><Link className="hover:text-sun" href={lp(locale, '/legal/refunds')}>Refunds</Link></li>
            {c.instagram ? <li><a className="hover:text-sun" href={`https://instagram.com/${c.instagram}`} rel="noopener">Instagram</a></li> : null}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="wrap py-6 text-xs text-white/60 leading-relaxed">
          <p className="max-w-3xl">{t('footer.disclaimer')}</p>
          <p className="mt-2">© {new Date().getFullYear()} {settings.brand.legal_name}. {t('footer.rights')}</p>
        </div>
      </div>
    </footer>
  )
}

export function JsonLd({ data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}

export function Faq({ items }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((f, i) => (
        <details key={i} className="group py-1">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-4 font-semibold text-[17px]">
            <span>{f.q}</span><span aria-hidden="true" className="mt-0.5 text-teal text-xl leading-none group-open:rotate-45 transition-transform">+</span>
          </summary>
          <p className="pb-5 text-ink-soft leading-relaxed max-w-[68ch]">{f.a}</p>
        </details>
      ))}
    </div>
  )
}

export function Crumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
      <ol className="flex flex-wrap gap-x-2 gap-y-1">
        {items.map((it, i) => (
          <li key={i} className="flex gap-2">
            {it.href ? <Link href={it.href} className="hover:text-teal-deep underline-offset-2 hover:underline">{it.label}</Link> : <span aria-current="page" className="text-ink">{it.label}</span>}
            {i < items.length - 1 ? <span aria-hidden="true">/</span> : null}
          </li>
        ))}
      </ol>
    </nav>
  )
}
