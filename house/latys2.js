// LATYS 2's own feed, the one the app reads. The page takes version, size and address from it, so the two never differ.
// No feed yet: this page says "soon", whatever release.js says.
window.latys2 = (async () => {
  const $$ = (s) => document.querySelectorAll(s), root = document.documentElement
  let d = null
  if (root.dataset.vicky === 'out') try {
    const r = await fetch('./latys2-latest.json', { cache: 'no-store' })
    if (r.ok) d = await r.json()
  } catch {}
  const good = d && /^\d+\.\d+\.\d+$/.test(d.version) && d.bytes > 0 && /^[0-9a-f]{64}$/.test(d.sha256) && d.url === `https://github.com/adamj86/LATYS/releases/download/latys2-${d.version}/LATYS2-setup.exe`
  if (!good) { root.dataset.vicky = 'soon'; return null }
  const put = (k, t) => $$(`[data-v2-${k}]`).forEach((e) => { e.textContent = t })
  put('version', d.version); put('size', `${Math.round(d.bytes / 1e6)} MB`); put('bytes', d.bytes.toLocaleString('en-US')); put('sha', d.sha256); put('notes', d.notes || '')
  $$('[data-v2-get]').forEach((a) => { a.href = d.url })
  $$('[data-v2-page]').forEach((a) => { a.href = `https://github.com/adamj86/LATYS/releases/tag/latys2-${d.version}` })
  return d
})()
