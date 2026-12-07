'use client'
import { useEffect, useState } from 'react'

// Phone-only bar that keeps the price and the way to book in reach. It hides while the booking panel is on screen.
export default function BookBar({ label, sub, cta }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const el = document.getElementById('book'); if (!el) return
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting), { threshold: 0.05 })
    io.observe(el); return () => io.disconnect()
  }, [])
  return (
    <div id="bookbar" data-show={show} className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper px-4 py-3 lg:hidden transition-transform ${show ? 'translate-y-0' : 'translate-y-full'}`} aria-hidden={!show}>
      <div className="flex items-center justify-between gap-3">
        <p className="leading-tight"><span className="font-extrabold text-lg">{label}</span><span className="block text-[12px] text-ink-soft">{sub}</span></p>
        <a href="#book" tabIndex={show ? 0 : -1} className="btn btn-sun">{cta}</a>
      </div>
    </div>
  )
}
