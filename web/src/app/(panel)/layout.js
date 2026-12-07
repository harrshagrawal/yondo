import '../globals.css'
export const metadata = { title: 'Yondo Experiences panel', robots: { index: false, follow: false }, icons: { icon: '/favicon.png' } }
export default function PanelLayout({ children }) {
  return (<html lang="en"><body className="bg-mist/60 min-h-screen">{children}</body></html>)
}
