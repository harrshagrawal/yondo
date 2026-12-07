export default function NotFound() {
  return (
    <div className="wrap py-24 text-center">
      <img src="/mascot/point-up.webp" alt="" className="mx-auto h-40 w-auto" />
      <h1 className="mt-6 text-3xl font-extrabold">This page does not exist</h1>
      <p className="mt-3 text-ink-soft">The link may be old. Browse every ticket we sell instead.</p>
      <a href="/experiences" className="btn btn-sun mt-6">See all experiences</a>
    </div>
  )
}
