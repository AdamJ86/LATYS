// One idea, four seasons: the page scrolls, the year turns, and at each turn stands one sentence and what comes of it.
const PARTS = [
  { place: 'spring', step: 'Make it', say: 'Make me an app for runners.', does: 'Vicky asks what matters, draws up a plan and brings in the right people. They’re AI agents, each trained for one job. You can watch every one of them work.',
    sight: () => `<div class="crew"><div class="mk ui app">${drawApp({ kind: 'app', look: 'quiet' }, 'Paceline', KIND.app).match(/<div class="phone one p">[\s\S]*<\/div>/)[0]}</div><ul class="glass"><li><b>Iris</b><span>Done</span><p>Designed the first screen</p></li><li class="now"><b>Juno</b><span>Working</span><p>Drawing the way around the lake</p></li><li><b>Echo</b><span>Next</span><p>Tries it on a small phone</p></li></ul></div>` },
  { place: 'summer', step: 'Open it', say: 'Put it online, and set up payments.', does: 'The site goes up, the money goes to your own Stripe account, and a safe copy goes to GitHub. Each one waits for your yes. Go ahead, it’s your button.',
    sight: () => `<div class="yeses glass"><div><b>Put Paceline online</b><p>On your own Cloudflare account</p><button type="button" data-done="Online">Yes</button></div><div><b>Take $8 a month</b><p>Paid straight into your Stripe</p><button type="button" data-done="Open">Yes</button></div><div><b>Keep a safe copy</b><p>In your GitHub, private</p><button type="button" data-done="Saved">Yes</button></div><p class="hers" aria-live="polite">I’ll wait for you.</p></div>` },
  { place: 'autumn', step: 'Tell people', say: 'Plan launch week, and make a short film.', does: 'Posts that sound like you, fitted to each place and set on a calendar. A film of what you made, with its own music. You see all of it before anyone else does.',
    sight: () => `<div class="reel-week"><div class="film"><img src="house/photos/photo-lake.webp" alt="" decoding="async" /><img src="house/photos/photo-shore2.webp" alt="" decoding="async" /><img src="house/photos/photo-lake2.webp" alt="" decoding="async" /><b>Six easy kilometers.</b><b>Rain at five.</b><b>So go at four.</b></div><ul class="week glass"><li><b>Monday</b>Instagram, 9 am</li><li><b>Tuesday</b>LinkedIn, noon</li><li><b>Thursday</b>YouTube, the film</li><li><b>Friday</b>X, 4 pm</li></ul></div>` },
  { place: 'winter', step: 'Let it run', say: 'Every Monday, write me a report.', does: 'The jobs you’d do every week, done without being asked. Leave LATYS open, and on Monday morning the report is waiting on your PC.',
    sight: () => `<div class="monday"><div class="desk glass"><header><b>Monday’s report</b><time>8:02</time></header><article><h4>214 runs last week.</h4><p>Eleven people joined. Saturday was your best day yet.</p><div class="bars" aria-hidden="true">${[38, 52, 44, 61, 58, 100, 72].map((h, n) => `<i style="height:${h}%;--n:${n}"></i>`).join('')}</div></article><article><h4>One thing broke. It’s fixed.</h4><p>Echo found it on Friday, before anyone wrote in.</p></article></div></div>` },
]
const idea = {
  el: document.getElementById('can'), at: -1,
  size: (wide = Math.max(innerWidth, innerHeight * 2.35), small = 1920) => { const w = wide * Math.min(devicePixelRatio, 2); return w <= small ? '-s' : w <= 3072 ? '' : innerWidth * Math.min(devicePixelRatio, 2) > 4608 ? '-xl' : '-l' },
  open() {
    const s = this.el.querySelector('.stage'), steps = this.el.querySelector('.steps')
    PARTS.forEach((p, i) => {
      p.out = new Image(); p.out.className = 'sky-of'; p.out.alt = ''; p.out.decoding = 'async'; s.prepend(p.out)
      p.el = document.createElement('article'); p.el.className = 'part'; p.el.innerHTML = `<div><h3>${p.say}</h3><p class="does">${p.does}</p></div><div class="sight">${p.sight()}</div>`; s.append(p.el)
      p.b = document.createElement('button'); p.b.type = 'button'; p.b.textContent = p.step; p.b.onclick = () => scrollTo({ top: this.el.offsetTop + this.long() * (i + .5) / PARTS.length, behavior: calm ? 'auto' : 'smooth' }); steps.append(p.b)
    })
    s.append(steps)
    const box = this.el.querySelector('.yeses'), hers = ['One down.', 'Nearly there.', 'That’s everything. You’re open.']
    box.querySelectorAll('button').forEach((b) => (b.onclick = () => { b.textContent = b.dataset.done; b.disabled = true; b.parentElement.classList.add('done'); box.querySelector('.hers').textContent = hers[box.querySelectorAll('.done').length - 1] }))
    new IntersectionObserver(([e]) => { if (e.isIntersecting) this.fetch(0) }, { rootMargin: '900px' }).observe(this.el)
    let due = 0; const see = () => { due = 0; this.see() }; addEventListener('scroll', () => (due ||= requestAnimationFrame(see)), { passive: true }); addEventListener('resize', () => (due ||= requestAnimationFrame(see))); this.see()
  },
  long() { return this.el.offsetHeight - this.el.querySelector('.stage').offsetHeight },
  fetch(i) { const p = PARTS[i]; if (p && !p.out.getAttribute('src')) { p.out.src = `house/rooms/view-${p.place}${this.size()}.webp`; p.out.decode().catch(() => {}) } },
  see() {
    const r = this.el.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return
    const k = Math.min(.9999, Math.max(0, -r.top / this.long())) * PARTS.length, i = Math.floor(k)
    PARTS.forEach((p, n) => p.b.style.setProperty('--at', Math.min(1, Math.max(0, k - n))))
    if (!calm) PARTS[i].out.style.setProperty('--near', (1 + (k - i) * .035).toFixed(4))
    if (i === this.at) return; this.at = i; this.fetch(i); this.fetch(i + 1); if (i > 1) shore.fetch()
    PARTS.forEach((p, n) => { p.out.classList.toggle('on', n === i); p.el.classList.toggle('on', n === i); p.el.inert = n !== i; n === i ? p.b.setAttribute('aria-current', 'step') : p.b.removeAttribute('aria-current') })
  },
}
idea.open()

// The shore: every light is a service you may already use. Name, how far along the shore, how high among the trees, what you say, what comes of it.
const LAMPS = [
  ['GitHub', 5, .5, 'Push this to my GitHub.', 'Keeps a safe copy of your work'], ['Canva', 12.5, .9, 'Make a poster for this.', 'Finds your designs and makes new ones'], ['Framer', 9.5, .06, 'Change the headline on my site.', 'Works on your Framer sites'], ['Webflow', 18, .42, 'Add a blog post.', 'Reads and updates your Webflow sites'],
  ['Blender', 21, .02, 'Show me the scene from above.', 'Builds and inspects scenes, on this PC'], ['Supabase', 26, .78, 'How many people signed up?', 'Looks after your databases'], ['Cloudflare', 30.5, .3, 'Put this online.', 'Your site, where the world can see it'], ['Notion', 35.5, .66, 'Put this plan in Notion.', 'Finds, reads and writes your pages'],
  ['Stripe', 39.5, .04, 'Who paid me this week?', 'Sets up payments and looks things up'], ['Linear', 43, .42, 'Make an issue for this bug.', 'Reads your issues and adds new ones'], ['Zapier', 47.5, .74, 'Add this to my sheet.', 'Uses the apps you’ve linked in Zapier'], ['n8n', 50.5, .1, 'Run the newsletter one.', 'Finds and runs your automations'],
  ['PostHog', 55, .46, 'What do people click most?', 'Tells you how people use what you made'], ['Sentry', 59, .86, 'Fix the newest error.', 'Sees what’s breaking, and for whom'], ['Buffer', 62, .16, 'Write a post about this.', 'Puts your posts on the calendar'],
  ['Instagram', 67, .6, 'Post the poster on Friday.', 'Through your Buffer account'], ['TikTok', 71, .06, 'Send the short film there too.', 'Through your Buffer account'], ['YouTube', 75, .92, 'Put the film on my channel.', 'Through your Buffer account'], ['Facebook', 78, .36, 'Tell my page we open Saturday.', 'Through your Buffer account'], ['LinkedIn', 84, .7, 'Announce the launch.', 'Through your Buffer account'], ['Threads', 86.5, .1, 'Make a shorter one for Threads.', 'Through your Buffer account'], ['Bluesky', 91, .46, 'Say the same, but friendlier.', 'Through your Buffer account'], ['X', 95, .84, 'Write a thread about this.', 'Through your Buffer account'],
]
const shore = {
  el: document.getElementById('shore'), on: 8, own: false, seen: false, lit: LAMPS.map(() => 0), EDGE: .39,
  open() {
    const q = (s) => this.el.querySelector(s); this.c = q('canvas'); this.g = this.c.getContext('2d'); this.pic = q('.lake-night')
    const button = (l, i, cls) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = l[0]; b.onclick = () => this.choose(i, true); return b }
    this.tags = LAMPS.map((l, i) => { const b = button(l, i, 'lamp'); b.onpointerenter = (e) => { if (e.pointerType === 'mouse') this.choose(i, true) }; b.onfocus = () => this.choose(i, true); this.el.append(b); return b })
    this.words = LAMPS.map((l, i) => { const b = button(l, i, ''); q('.names').append(b); return b })
    this.dot = document.createElement('canvas'); this.dot.width = this.dot.height = 128; const d = this.dot.getContext('2d'), r = d.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,214,150,1)'); r.addColorStop(.09, 'rgba(255,190,112,.62)'); r.addColorStop(.3, 'rgba(255,158,74,.17)'); r.addColorStop(1, 'rgba(255,140,60,0)'); d.fillStyle = r; d.fillRect(0, 0, 128, 128)
    new ResizeObserver(() => this.fit()).observe(this.el)
    new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen) { this.fetch(); this.next = performance.now() + 5200; requestAnimationFrame((t) => this.frame(t)) } }, { rootMargin: '300px' }).observe(this.el)
    this.fit(); this.choose(this.on)
  },
  fetch() { if (!this.pic.getAttribute('src')) this.pic.src = `house/rooms/view-night${idea.size(this.wide, 1600)}.webp` },
  fit() {
    const w = (this.w = this.el.clientWidth), h = (this.h = this.el.clientHeight), phone = (this.phone = w <= 860), k = Math.min(devicePixelRatio, phone ? 2 : 1.5)
    this.c.width = w * k; this.c.height = h * k; this.g.setTransform(k, 0, 0, k, 0, 0)
    // the far shore stands at the same height in every window, and the view always covers it
    const edge = phone ? 330 : h * .43, iw = Math.max(w, 2.3467 * edge / this.EDGE, 2.3467 * (h - edge) / (1 - this.EDGE)), ih = iw / 2.3467; this.wide = iw
    Object.assign(this.pic.style, { width: iw + 'px', height: ih + 'px', left: (w - iw) * .46 + 'px', top: edge - ih * this.EDGE + 'px' }); this.edge = edge
    const tall = Math.min(h * .148, 230 * parseFloat(getComputedStyle(document.documentElement).fontSize) / 16); this.at = LAMPS.map((l) => [w * (phone ? .03 + l[1] * .0094 : .02 + l[1] * .0096), edge - 10 - (phone ? 62 : tall) * (1 - l[2])])
    this.tags.forEach((b, i) => { b.style.left = this.at[i][0] + 'px'; b.style.top = this.at[i][1] + 'px' }); this.draw(performance.now())
  },
  choose(i, own) {
    if (own) this.own = true; const first = !this.told; if (i === this.on && this.told) return; this.on = i; this.told = true
    ;[this.tags, this.words].forEach((l) => l.forEach((b, n) => b.setAttribute('aria-pressed', n === i)))
    const t = this.el.querySelector('.turn'), put = () => { t.querySelector('.say span').textContent = `“${LAMPS[this.on][3]}”`; t.querySelector('.what').textContent = `${LAMPS[this.on][0]}. ${LAMPS[this.on][4]}.`; t.classList.remove('away') }
    if (first || calm) { put(); if (calm) { this.lit = this.lit.map((_, n) => +(n === i)); this.draw(0) } return } t.classList.add('away'); clearTimeout(this.w8); this.w8 = setTimeout(put, 260)
  },
  frame(t) {
    if (!this.seen) return
    if (!calm) requestAnimationFrame((n) => this.frame(n))
    if (!this.own && t > this.next) { this.next = t + 4600; this.choose((this.on + 7) % LAMPS.length) }
    const dt = Math.min(60, t - (this.was ?? t)); this.was = t; this.lit = this.lit.map((v, i) => calm ? +(i === this.on) : v + ((i === this.on) - v) * (1 - Math.exp(-dt / 260))); this.draw(t)
  },
  draw(t) {
    const g = this.g, s = this.phone ? .7 : Math.min(1.5, Math.max(.85, this.h / 900)); if (!this.at) return; g.clearRect(0, 0, this.w, this.h); g.globalCompositeOperation = 'lighter'
    this.at.forEach(([x, y], i) => {
      const v = this.lit[i], beat = calm ? 1 : 1 + .05 * Math.sin(t / 700 + i * 2.1) + .03 * Math.sin(t / 173 + i), z = (34 + 78 * v) * s * beat
      g.globalAlpha = .62 + .38 * v; g.drawImage(this.dot, x - z, y - z, z * 2, z * 2); g.fillStyle = '#fff1d6'; g.beginPath(); g.arc(x, y, (1.5 + 1.5 * v) * s, 0, 7); g.fill()
      // its road of light on the water: a soft column, broken by small waves that widen as they come nearer
      const from = this.edge + (this.edge - y) * .55 + 4, long = (this.h - from) * (.26 + .5 * v), n = Math.round(26 + 44 * v), col = (9 + 26 * v) * s
      g.globalAlpha = .10 + .20 * v; g.drawImage(this.dot, x - col, from - long * .5, col * 2, long * 1.5)
      for (let j = 0; j < n; j++) {
        const q = j / n, yy = from + long * Math.pow(q, 1.3), a = calm ? 0 : t / 1000, sway = Math.sin(a * 1.5 + j * 1.31 + i * 3) * (1 + q * 11) * s + Math.sin(a * .7 + j * .47) * (1 + q * 8) * s, w2 = (9 + q * (16 + 46 * v)) * s * (.45 + .55 * Math.sin(j * 2.4 + i + a * 1.1) ** 2), h2 = (2.2 + q * 4.6) * s
        g.globalAlpha = (1 - q) ** 1.35 * (.26 + .52 * v); g.drawImage(this.dot, x + sway - w2, yy - h2, w2 * 2, h2 * 2)
      }
    }); g.globalAlpha = 1
  },
}
shore.open()
