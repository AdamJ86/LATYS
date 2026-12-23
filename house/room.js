// The room: the place outside and in, and what she makes: it develops at her hand like a print, and hangs in the room when it is done.
const $ = (id) => document.getElementById(id), wait = (ms) => new Promise((r) => setTimeout(r, ms)), EASE = 'cubic-bezier(.2,.8,.2,1)'
const SIZE = { site: [770, 512], print: [360, 512], posts: [770, 512], card: [360, 226] }
const room = {
  el: document.querySelector('.room'), model: null, what: 'site', past: [], hung: [], run: 0, place: '', wanted: '',
  fit() {
    const w = this.el.clientWidth, h = this.el.clientHeight, phone = w <= 860
    const s = phone ? .56 : Math.max(Math.min(h / 900, w / 1240), h / 900 > w / 1240 ? w / 1240 : 0), dx = phone ? (720 - 1128) * s : Math.max(0, w * .0345 - w / 2 + 624 * s) /* (a narrow window: the words start under the name, never outside) */, dy = phone ? 268 + 450 * s - h / 2 : 0, set = (k, v) => this.el.style.setProperty(k, v)
    set('--s', s); set('--dx', dx + 'px'); set('--dy', dy + 'px'); set('--x0', 1128 - w / 2 / s + 'px'); set('--vw', w / s + 'px')
    // (a taller window than the stage: the picture grows about her feet until it covers it)
    const feet = h / 2 + dy + 262 * s, k = Math.max(1, feet / (712 * s), phone ? 0 : (h - feet) / (188 * s), w / (3200 * s)) // (on a phone the floor runs out below, into the dark)
    document.querySelectorAll('.set').forEach((e) => { e.style.setProperty('--s', s * k); e.style.setProperty('--dy', feet - h / 2 - 262 * s * k + 'px') })
    air.fit(w, h)
    const c = $('lake'), W = Math.min(2560, Math.round(2664 * s * k * Math.min(devicePixelRatio, 1.5))); if (c.width !== W) { c.width = W; c.height = Math.round(W * 1135 / 2664); lake.g?.viewport(0, 0, c.width, c.height) }
  },
  /** One place gives way to another, outside first and then over everything in the room. */
  async turn(place, ms = 4200) {
    if (place === this.wanted) return
    if (calm) ms = 1
    this.wanted = place; document.querySelectorAll('.year button').forEach((b) => { const on = b.dataset.place === place; b.setAttribute('aria-pressed', on); if (on) b.parentElement.scrollTo({ left: b.offsetLeft - 60, behavior: calm || !this.place ? 'auto' : 'smooth' }) })
    const pic = document.querySelector(`.house[data-place='${place}']`); if (!pic.getAttribute('src')) pic.src = pic.dataset.src
    await Promise.all([lake.need(place), pic.decode()]).catch(() => {}); if (place !== this.wanted) return
    const first = !this.place; this.place = place; document.body.dataset.place = place
    document.querySelectorAll('.house').forEach((h) => { h.style.zIndex = h === pic ? 1 : 0 }); pic.classList.add('on')
    clearTimeout(this.after); this.after = setTimeout(() => document.querySelectorAll('.house').forEach((h) => h.classList.toggle('on', h === pic)), first ? 0 : 3300)
    lake.turn(place, ms); air.turn(place); her.light(place, first ? 1 : ms * .8)
  },
  async say(text) {
    const n = ++this.run, el = $('says'); if (!text) { el.textContent = ''; her.talking = false; return }
    el.replaceChildren(...text.split(' ').map((w) => { const s = document.createElement('span'); s.textContent = w + ' '; s.style.opacity = 0; return s })); her.talking = true
    for (const s of el.children) { if (n !== this.run) return; s.style.transition = 'opacity .5s'; s.style.opacity = 1; await wait(calm ? 0 : 66) }
    await wait(700); if (n === this.run) her.talking = false
  },
  /** Light passes from her hand outwards, and behind it the picture is there. */
  reveal(el, ms) {
    const W = el.parentElement.offsetWidth, m = 'linear-gradient(90deg, transparent 0 33.3%, #000 50%)'
    el.style.maskImage = m; el.style.maskSize = '300% 100%'; el.style.maskRepeat = 'no-repeat'
    const a = el.animate([{ maskPosition: '0% 0' }, { maskPosition: '100% 0' }], { duration: ms, easing: 'cubic-bezier(.5,.05,.25,1)' })
    $('ray').animate([{ transform: `translateX(${W}px)`, opacity: 0 }, { opacity: .9, offset: .12 }, { opacity: .8, offset: .78 }, { transform: 'translateX(0px)', opacity: 0 }], { duration: ms * .9, easing: 'cubic-bezier(.5,.05,.25,1)' })
    return a.finished.then(() => { el.style.maskImage = '' }).catch(() => {})
  },
  form(what = 'site') {
    this.what = what; const w = $('work'), sheet = $('sheet'); w.classList.toggle('print-on', what === 'print'); sheet.innerHTML = made(this.model, what); sheet.classList.add('bare'); void sheet.offsetWidth; sheet.classList.toggle('bare', what === 'posts'); w.classList.add('on')
    if (calm) return
    const f = sheet.firstElementChild; this.reveal(f, 2000)
    f.querySelectorAll('.ph').forEach((p) => p.animate([{ filter: 'brightness(2.1) contrast(.6) saturate(.2) blur(7px)' }, { filter: 'brightness(1) contrast(1) saturate(1) blur(0)' }], { duration: 2600, easing: 'ease-out' }))
    if (what !== 'posts') f.querySelectorAll('.p').forEach((p, i) => p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1300, delay: 1050 + i * 240, easing: 'ease', fill: 'backwards' }))
  },
  change(patch, keep = true) {
    if (keep) this.past.push({ ...this.model }); Object.assign(this.model, patch)
    const sheet = $('sheet'), old = sheet.firstElementChild, t = document.createElement('template'); t.innerHTML = made(this.model, this.what); const fresh = t.content.firstElementChild
    if (calm || !old) return sheet.replaceChildren(fresh)
    sheet.append(fresh); this.reveal(fresh, 1500).then(() => old.remove())
  },
  gesture(fn) { her.talking = false; return new Promise((r) => { let done = false; const go = () => { if (!done) { done = true; fn(); r() } }; her.play('present_left_high', { 25: go }); setTimeout(go, 5000) }) },
  back() { const p = this.past.pop(); if (p) { for (const k of Object.keys(this.model)) if (!(k in p)) delete this.model[k]; this.change(p, false) } return !!p },
  async hang() {
    const [w, h] = SIZE[this.what], tall = this.what === 'print', b = document.createElement('button'), m = { ...this.model }, what = this.what
    b.className = tall ? 'tall' : ''; b.title = `Open the ${{ site: 'website', print: 'print', posts: 'posts' }[what]}`; b.innerHTML = `<span class="in" style="width:${w}px;height:${h}px;transform:scale(${(tall ? 72 : 108) / w})">${made(m, what)}</span>`
    b.onclick = () => { this.model = { ...m }; this.past = []; this.onopen?.(); this.form(what) }
    $('hang').append(b); this.hung.push(what); const from = $('sheet').getBoundingClientRect(), to = b.getBoundingClientRect(), s = parseFloat(this.el.style.getPropertyValue('--s')); $('work').classList.remove('on')
    if (!calm) await b.animate([{ transform: `translate(${(from.x + from.width / 2 - to.x - to.width / 2) / s}px, ${(from.y + from.height / 2 - to.y - to.height / 2) / s}px) scale(${from.width / to.width})` }, { transform: 'none' }], { duration: 1500, easing: 'cubic-bezier(.6,.02,.15,1)' }).finished.catch(() => {})
  },
  clear() { $('work').classList.remove('on'); $('sheet').replaceChildren(); this.past = [] },
}
/** Which of the makers here someone means, from plain words. */
function meant(t) {
  t = t.toLowerCase()
  return /game|quest|steam|dungeon|puzzle/.test(t) ? 'game' : /launch|market|campaign|advert|\bads?\b|email|newsletter|social|\bposts?\b/.test(t) ? 'launch' : /pot|cera|clay|bowl|mug|cup/.test(t) ? 'clay' : /candle|wax|scent/.test(t) ? 'wax' : /flower|floris|stem|plant|branch|wedding|bouquet/.test(t) ? 'stem'
    : /saas|subscription|dashboard|cash|invoice|software|platform|startup/.test(t) ? 'saas' : /tool|track|inventory|stock|schedul|repair|jobs|boat|crm|booking|spreadsheet/.test(t) ? 'tool' : /\bapp\b|\bapps\b|phone|mobile|\brun|fitness/.test(t) ? 'app' : /website|\bsite\b|shop|store|page|studio|portfolio/.test(t) ? 'clay' : /consult|advis|account|agency|firm|company|business/.test(t) ? 'saas' : null
}
function asked(t) {
  const n = /(?:call it|name it|name is|called)\s+(.{2,26})/i.exec(t); if (n) return [{ name: n[1].replace(/\b\w/g, (c) => c.toUpperCase()).replace(/[.!]$/, '') }, 'That is its name now.']
  t = t.toLowerCase()
  if (/warm/.test(t)) return [{ warm: true }, 'Warmer, as if the sun came round.']
  if (/big|large/.test(t)) return [{ big: true }, 'Larger. It can carry the page.']
  if (/small/.test(t)) return [{ big: false }, 'Smaller, with more air around it.']
  if (/photo|picture|image/.test(t)) return [{ swap: !room.model.swap }, 'Here is another from the same table.']
  if (/no price|hide.*price|without.*price|take.*price/.test(t)) return [{ prices: false }, 'The prices are gone.']
  if (/price/.test(t)) return [{ prices: true }, 'The prices are back.']
  if (/dark|night/.test(t)) return [{ look: 'night' }, 'Darker, for the evening.']
  if (/open|full/.test(t)) return [{ look: 'open' }, 'The photograph fills it now.']
  if (/quiet|light|calm|simple/.test(t)) return [{ look: 'quiet' }, 'Quieter, with room to breathe.']
  return null
}
addEventListener('resize', () => room.fit())
let mx = 0, my = 0, px = 0, py = 0, seen = true
addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5 })
new IntersectionObserver(([e]) => { seen = e.isIntersecting; her.rest(!seen) }).observe(room.el)
const back_ = document.querySelector('.set.back'), beat = (now) => {
  requestAnimationFrame(beat); if (!seen) return
  // the water lies further away than the room: move, and it moves a little less
  const t = now / 1000; px += ((calm ? 0 : mx * -22 + Math.sin(t * .11) * 5) - px) * .035; py += ((calm ? 0 : my * -8) - py) * .035
  back_.style.setProperty('--px', px.toFixed(2) + 'px'); back_.style.setProperty('--py', py.toFixed(2) + 'px'); lake.frame(now); air.frame(now)
}
function open_(place) {
  const m = new Date().getMonth(), mine = place in PLACE ? place : m < 2 || m === 11 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn'
  document.querySelector('.year').replaceChildren(...Object.entries(PLACE).map(([k, p]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.place = k; b.textContent = p.name; b.onclick = () => room.turn(k); return b }))
  room.fit(); lake.open(); room.turn(mine).then(() => her.start()); requestAnimationFrame(beat)
}
