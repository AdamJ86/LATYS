// The room: the place outside and in, and what she makes: it develops at her hand like a print, and hangs in the room when it is done.
const $ = (id) => document.getElementById(id), wait = (ms) => new Promise((r) => setTimeout(r, ms)), EASE = 'cubic-bezier(.2,.8,.2,1)'
const SIZE = { site: [770, 512], print: [360, 512], posts: [770, 512], card: [360, 226] }
const room = {
  el: document.querySelector('.room'), model: null, what: 'site', past: [], hung: [], run: 0, place: '', wanted: '', ease: 1,
  fit() {
    const w = this.el.clientWidth, h = this.el.clientHeight, phone = w <= 860
    const s = phone ? .56 : Math.max(Math.min(h / 900, w / 1240), h / 900 > w / 1240 ? w / 1240 : 0), dx = phone ? (720 - 1128) * s : Math.max(0, w * .0345 - w / 2 + 624 * s) /* (a narrow window: the words start under the name, never outside) */, dy = phone ? 268 + 450 * s - h / 2 : 0, set = (k, v) => this.el.style.setProperty(k, v)
    set('--s', s); set('--dx', dx + 'px'); set('--dy', dy + 'px'); set('--x0', 1128 - w / 2 / s + 'px'); set('--vw', w / s + 'px')
    // (a taller window than the stage: the picture grows about her feet until it covers it)
    const feet = h / 2 + dy + 262 * s, k = Math.max(1, feet / (712 * s), phone ? 0 : (h - feet) / (188 * s), w / (3200 * s)) // (on a phone the floor runs out below, into the dark)
    document.querySelectorAll('.set').forEach((e) => { e.style.setProperty('--s', s * k); e.style.setProperty('--dy', feet - h / 2 - 262 * s * k + 'px') })
    air.fit(w, h)
    const dense = DENSE && devicePixelRatio > 2.3, cut = !phone ? '' : (w <= 480 ? '-p' : '-t') + (dense ? '3' : ''), [cw, ch] = cut ? [PHONE[cut][1], 610] : [2664, 1135]; lake.part(cut)
    const c = $('lake'), W = Math.round(Math.min(5760, cw * s * k * Math.min(devicePixelRatio, cut && dense ? 2.5 : 2)) * this.ease), H = Math.round(W * ch / cw); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; lake.g?.viewport(0, 0, W, H) }
    // (where the view lies in the room, from the same numbers: measured on the screen it could still be the size before)
    const S = s * k, [cl, ct] = cut ? [PHONE[cut][0], -10] : [-612, -135]; lake.box = [w / 2 + dx + (cl - 720) * S, feet - 262 * S + (ct + ch - 450) * S, cw * S]
    this.at = [w, h]; lake.see(w, h)
  },
  /** One place gives way to another, outside first and then over everything in the room. */
  async turn(place, ms = 4200) {
    if (place === this.wanted) return
    if (calm) ms = 1
    this.wanted = place; document.querySelectorAll('.year button').forEach((b) => { const on = b.dataset.place === place; b.setAttribute('aria-pressed', on); if (on) b.parentElement.scrollTo({ left: b.offsetLeft - 60, behavior: calm || !this.place ? 'auto' : 'smooth' }) })
    const first = !this.place, pic = document.querySelector(`.house[data-place='${place}']`); if (!pic.getAttribute('src') || (pic.dataset.size in PHONE ? pic.dataset.size : '') !== lake.cut) this.wear(pic, first ? lake.cut || '-s' : this.size())
    await Promise.all([lake.need(place, first ? '-s' : undefined), pic.decode()]).catch(() => {}); if (place !== this.wanted) return
    if (first) { pic.style.transitionDuration = '.9s'; setTimeout(() => (pic.style.transitionDuration = ''), 1500) }
    this.place = place; document.body.dataset.place = place
    document.querySelectorAll('.house').forEach((h) => { h.style.zIndex = h.dataset.place === place ? 1 : 0 }); pic.classList.add('on')
    clearTimeout(this.after); this.after = setTimeout(() => document.querySelectorAll('.house').forEach((h) => h.classList.toggle('on', h.dataset.place === place)), first ? 0 : 3300)
    lake.turn(place, ms); air.turn(place); her.light(place, first ? 1 : ms * .8); this.sharpen()
  },
  size() { const w = 3200 * parseFloat(document.querySelector('.set').style.getPropertyValue('--s')) * Math.min(devicePixelRatio, 2); return lake.cut || (w <= 2560 ? '-s' : w <= 4096 ? '' : w <= 5760 ? '-l' : '-xl') },
  wear(pic, size) { pic.dataset.size = size || 'm'; pic.src = pic.dataset.src.replace('.webp', size + '.webp') },
  /** The pictures this window needs, fetched behind the light ones and put in their place when they are ready. */
  async sharpen() {
    const place = this.place, pic = document.querySelector(`.house[data-place='${place}']`), size = this.size(), rank = { '-s': 0, m: 1, '-l': 2, '-xl': 3 }, better = (a, b) => (a in PHONE || b in PHONE ? a !== b : rank[a] > rank[b]); if (!pic) return
    if (better(size || 'm', pic.dataset.size)) {
      // (it takes the light one's place only when it is drawn: never an empty room between them)
      const i = pic.cloneNode(); this.wear(i, size)
      i.decode().then(() => { if (!pic.isConnected || !better(i.dataset.size, pic.dataset.size) || (this.size() || 'm') !== i.dataset.size) return; i.className = pic.className; i.style.cssText = pic.style.cssText; pic.after(i); setTimeout(() => pic.remove(), 120) }).catch(() => {})
    }
    lake.need(place).catch(() => {})
  },
  async say(text) {
    const n = ++this.run, el = $('says'); if (!text) { el.textContent = ''; her.talking = false; return }
    el.replaceChildren(...text.split(' ').map((w) => { const s = document.createElement('span'); s.textContent = w + ' '; s.style.opacity = 0; return s })); her.talking = true; her.word()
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
  gesture(fn) { her.talking = false; return new Promise((r) => { let done = false; const go = () => { if (!done) { done = true; fn(); r() } }; her.play('show_right', { 45: go }); setTimeout(go, 7000) /* (her hand is there at picture 45) */ }) },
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
const grow = () => { room.fit(); clearTimeout(room.grown); room.grown = setTimeout(() => room.place && room.sharpen(), 400) }; addEventListener('resize', grow)
new ResizeObserver(() => { if (room.at && (room.at[0] !== room.el.clientWidth || room.at[1] !== room.el.clientHeight)) grow() }).observe(room.el) // (the room can change its size when the window does not)
let mx = 0, my = 0, px = 0, py = 0, seen = true
addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5 })
new IntersectionObserver(([e]) => { seen = e.isIntersecting; her.rest(!seen) }).observe(room.el)
const back_ = document.querySelector('.set.back'), beat = (now) => {
  requestAnimationFrame(beat); if (!seen) return
  // the water lies further away than the room: move, and it moves a little less
  const t = now / 1000; px += ((calm ? 0 : mx * -22 + Math.sin(t * .11) * 5) - px) * .035; py += ((calm ? 0 : my * -8) - py) * .035
  back_.style.setProperty('--px', px.toFixed(2) + 'px'); back_.style.setProperty('--py', py.toFixed(2) + 'px'); lake.frame(now); air.frame(now)
  // (a computer that cannot keep up: the water moves in every second picture, and after that is drawn a little smaller; each only stays if it helped)
  if (last_ && now - last_ < 400) {
    slow_ = slow_ * .97 + (now - last_) * .03; late_ = slow_ > 26 || was_ ? late_ + 1 : Math.max(0, late_ - 2)
    if (late_ > 150 && step_ < 2) {
      late_ = 0; const set = (on) => { if (step_ === 0) lake.every = on ? 2 : 1; else { room.ease = on ? .7 : 1; room.fit() } }
      if (!was_) { was_ = slow_; set(true) } else { if (slow_ > was_ * .85) { set(false); step_ = 2 } else step_++; was_ = 0 }
    }
  } last_ = now
}
let last_ = 0, slow_ = 16, late_ = 0, was_ = 0, step_ = 0
function open_(place) {
  const m = new Date().getMonth(), mine = place in PLACE ? place : m < 2 || m === 11 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn'
  document.querySelector('.year').replaceChildren(...Object.entries(PLACE).map(([k, p]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.place = k; b.textContent = p.name; b.onclick = () => room.turn(k); return b }))
  room.fit(); lake.open(); room.turn(mine).then(() => her.start()); requestAnimationFrame(beat)
}
