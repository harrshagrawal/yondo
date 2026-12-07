// Unsplash photos take size parameters; uploaded photos are served as they are.
export function img(url, w = 800, h) {
  if (!url) return null
  if (url.includes('images.unsplash.com')) {
    const size = h ? `&w=${w}&h=${h}&fit=crop&crop=entropy` : `&w=${w}&fit=max`
    return `${url.split('?')[0]}?auto=format&q=70${size}`
  }
  return url
}
export function srcSet(url, widths, ratio) {
  if (!url || !url.includes('images.unsplash.com')) return undefined
  return widths.map((w) => `${img(url, w, ratio ? Math.round(w * ratio) : undefined)} ${w}w`).join(', ')
}
