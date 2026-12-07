// Minimal markdown: "## heading", "### heading", "- list item", blank-line paragraphs, [text](url).
function inline(text, key) {
  const parts = String(text).split(/(\[[^\]]+\]\((?:https?:\/\/|\/|mailto:)[^)\s]+\))/g)
  return parts.map((p, i) => { const m = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/); return m ? <a key={`${key}-${i}`} href={m[2]}>{m[1]}</a> : p })
}
export default function Rich({ text }) {
  const blocks = []; let list = null
  for (const raw of String(text || '').split('\n')) {
    const line = raw.trim()
    if (line.startsWith('- ')) { if (!list) { list = []; blocks.push({ ul: list }) } list.push(line.slice(2)); continue }
    list = null
    if (!line) continue
    if (line.startsWith('### ')) blocks.push({ h3: line.slice(4) })
    else if (line.startsWith('## ')) blocks.push({ h2: line.slice(3) })
    else blocks.push({ p: line })
  }
  return <div className="prose-yx">{blocks.map((b, i) => b.h2 ? <h2 key={i}>{b.h2}</h2> : b.h3 ? <h3 key={i}>{b.h3}</h3> : b.ul ? <ul key={i}>{b.ul.map((x, j) => <li key={j}>{inline(x, j)}</li>)}</ul> : <p key={i}>{inline(b.p, i)}</p>)}</div>
}
