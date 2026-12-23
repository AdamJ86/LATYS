// The website opens in the house. Leave it alone and she makes something; type, and she makes yours.
let shown = 0, busy = false, touched = false
const chips = (list) => $('tries').replaceChildren(...list.map(([t, fn]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { touched = true; fn() }; return b }))
const LOOK = { clay: 'quiet', wax: 'open', stem: 'night', game: 'open', firm: 'open' }
async function type(text) { const i = $('ask'); i.value = ''; for (const c of text) { if (touched) return false; i.value += c; await wait(42 + Math.random() * 40) } await wait(500); return !touched }
async function show(kind) {
  if (busy) return
  busy = true; $('ask').value = ''; document.querySelector('.room').classList.add('busy')
  if (KIND[kind].place) room.turn(KIND[kind].place)
  room.model = { kind, look: LOOK[kind], name: '' }; room.past = []; room.say(`${KIND[kind].a}. I’d love to.`); await wait(600)
  await room.gesture(() => room.form('site')); await wait(3000)
  room.say('There it is. If you’d like it different, just say.'); $('ask').placeholder = 'Make it warmer'; editChips(); busy = false; shown++
}
const editChips = () => chips([['Make it warmer', () => edit('warmer')], ['Another photograph', () => edit('another photo')], ...(room.past.length ? [['Put it back', back]] : []), ['Make your own', () => { location.href = `try.html?place=${room.place}&idea=` + encodeURIComponent(KIND[room.model.kind].ask) }]])
async function edit(t) { if (busy) return; const a = asked(t); if (!a) return room.say('Try: warmer, larger, darker, another photo, or “call it” and a name.'); busy = true; await room.gesture(() => room.change(a[0])); room.say(a[1]); await wait(1500); editChips(); busy = false }
async function back() { if (busy) return; busy = true; await room.gesture(() => room.back()); room.say('Back the way it was.'); await wait(1500); editChips(); busy = false }
$('ask').addEventListener('pointerdown', () => { if (!shown && !busy) { touched = true; $('ask').value = '' } })
$('talk').onsubmit = (e) => {
  e.preventDefault(); touched = true; const t = $('ask').value.trim() || $('ask').placeholder; $('ask').value = ''
  const y = placeIn(t), k = meant(t)
  if (y && !k) { room.turn(y); room.say(PLACE[y].says) }
  else if (k && (!shown || !asked(t))) show(k)
  else if (shown) /put it back|undo/i.test(t) ? back() : edit(t)
  else room.say('On this page I know a potter, a candle maker, a florist, a game and a firm. In the app, any idea will do.')
}
const FRAMES = [['clay', 'quiet', 'site'], ['stem', 'open', 'print'], ['wax', 'night', 'print'], ['wax', 'open', 'site'], ['stem', 'quiet', 'posts'], ['game', 'open', 'site'], ['firm', 'quiet', 'print'], ['stem', 'night', 'site'], ['clay', 'open', 'card']]
$('frames').append(...FRAMES.map(([kind, look, what], i) => {
  const [w, h] = SIZE[what], f = document.createElement('div'); f.className = `frame f${i}${what === 'posts' ? ' loose' : ''}`; f.setAttribute('role', 'img'); f.setAttribute('aria-label', `${KIND[kind].name}: ${{ site: 'a website', print: 'a print', posts: 'three posts', card: 'a card' }[what]}`)
  f.innerHTML = `<div style="aspect-ratio:${w}/${h}"><span class="in" style="width:${w}px;height:${h}px">${made({ kind, look, name: '' }, what)}</span></div>`; return f
}))
const sizeFrames = () => document.querySelectorAll('.frame .in').forEach((n) => { n.style.transform = `scale(${n.parentElement.clientWidth / parseFloat(n.style.width)})` })
new ResizeObserver(sizeFrames).observe($('frames')); sizeFrames()
// Six panes of the same glass: open one and that is where she lives.
$('panes').replaceChildren(...Object.entries(PLACE).map(([k, p]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pane'; b.innerHTML = `<img src="house/places/pane-${k}.webp" alt="" loading="lazy" /><span>${p.name}</span>`; b.onclick = () => { touched = true; document.getElementById('top').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); room.turn(k); room.say(p.says) }; return b }))
open_(new URLSearchParams(location.search).get('place')); chips(Object.entries(KIND).map(([k, v]) => [v.a, () => show(k)]))
;(async () => { if (calm) return; await wait(4200); if (!touched && (await type('A website for my pottery studio'))) show('clay') })()
