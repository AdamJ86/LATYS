// Vicky, in the light of the place she stands in, with a soft lamp of her own on her face and shoulders. Her clips carry colour above and outline below, so any browser and any phone can play them; the graphics card puts the two together.
// Two sizes of every film: 880 wide, and `-l`, 1320 wide, where she stands larger than that. All of one library, in a folder of its own: never beside films of another.
const S = 0.76, FEET = 712, BODY = 75, ROWS = 928, BELOW = 340, FILMS = 'house/her/', SET = '?v=2'
const QUIET = innerWidth <= 860 ? ['istill_1', 'ibreath_1'] : ['ibreath_1', 'ibreath_2', 'istill_1', 'ibreath_1', 'iglance'], TALK = ['talk_left_a', 'talk_right_a', 'mouth_test', 'talk_left_b', 'talk_right_b']
const her = {
  c: document.getElementById('her'), vids: [], queue: [], turn: 0, talking: false, x: 1128, lit: null,
  play(name, cues = {}) {
    return new Promise((done) => {
      this.may = false; this.queue.push({ name, cues: Object.entries(cues).map(([f, fn]) => [Number(f), fn]), done })
      if (this.cur && (this.now?.quiet || this.now?.says)) this.cur.playbackRate = 1.6 /* (a real person in a hurry, not a film run fast) */
      if (this.next?.job !== this.queue[0]) this.load(this.queue[0])
      if (this.still) { this.still = false; this.go() }
    })
  },
  idle() {
    const t = this.talking ? TALK : QUIET
    return { name: t[this.turn++ % t.length], cues: [], quiet: !this.talking, says: this.talking, done() {} }
  },
  /** With reduced motion she stands still. What a visitor presses may start one film, and then she stands still again: her hand or a nod where there is one, otherwise a few words. */
  stay() { this.still = true; if (!this.next) this.load(this.ahead()) },
  ahead() { return calm ? { name: 'show_right', cues: [], done() {} } : this.idle() },
  word() { if (calm) setTimeout(() => { if (this.may && this.still && !this.queue.length) this.play(TALK[this.turn++ % TALK.length]) }, 800) },
  again() { if (this.still && this.last && !this.gone) this.paint(this.last) },
  /** The film this window needs: never drawn larger than it is, and the light one on a slow line. */
  size() { const l = navigator.connection ?? {}, w = 880 * S * (parseFloat(this.c.closest('.room').style.getPropertyValue('--s')) || 1) * Math.min(devicePixelRatio, 2); return w <= 920 || l.saveData || /[23]g/.test(l.effectiveType ?? '') || !this.fast() ? '' : '-l' },
  /** Is the line good for the large films (6 Mbit a second)? The room's pictures, which came before her, say so: what a browser guesses is one low number until it has loaded something. */
  fast() {
    if (this.quick) return true
    const got = performance.getEntriesByType('resource').filter((e) => e.transferSize > 1e5 && e.responseEnd > e.responseStart), rate = (n, from, to) => n * 8 / 1000 / (to - from); if (!got.length) return true /* (all of it kept from the last visit) */
    return (this.quick = Math.max(rate(got.reduce((n, e) => n + e.transferSize, 0), Math.min(...got.map((e) => e.responseStart)), Math.max(...got.map((e) => e.responseEnd))), ...got.map((e) => rate(e.transferSize, e.responseStart, e.responseEnd))) > 8)
  },
  load(job) {
    if (calm && this.next?.job.name === job.name) { this.next.job = job; return }
    const v = this.next?.v ?? this.vids.find((x) => x !== this.cur && x !== this.old); if (!v) return
    v.src = `${FILMS}${job.name}${this.size()}.mp4${SET}`; v.load(); this.next = { v, job }
  },
  /** Her light goes from one place's to the next's. */
  light(place, ms) { this.la = this.lit ? this.mix() : PLACE[place]; this.lb = PLACE[place]; this.lt = performance.now(); this.lm = ms; this.lit = true; if (calm) setTimeout(() => this.again(), 40) },
  /** On a slow line the place can change before the first one is here: her film starts, from its first picture, when she has a light to stand in. */
  whenLit(fn) { if (this.lit) fn(); else setTimeout(() => this.whenLit(fn), 60) },
  mix() {
    const k = Math.min(1, (performance.now() - this.lt) / this.lm), a = this.la, b = this.lb; if (k >= 1 || a === b) return b
    const m = (x, y) => x + (y - x) * k, all = (n) => a[n].map((x, i) => m(x, b[n][i])); return { f: all('f'), tint: all('tint'), rim: all('rim'), side: all('side'), from: m(a.from, b.from), power: m(a.power, b.power) }
  },
  open() {
    const g = (this.g = this.c.getContext('webgl', { premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true })); if (!g) return
    this.make(); this.c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.gone = true; this.c.style.visibility = 'hidden'; document.body.classList.remove('here'); clearTimeout(this.lost); this.lost = setTimeout(() => this.gone && this.stand(), 1200) }); this.c.addEventListener('webglcontextrestored', () => { clearTimeout(this.lost); this.c.style.visibility = ''; if (this.stood) { this.stood.remove(); this.stood = null } this.make(); this.gone = false; this.again(); document.body.classList.add('here') })
  },
  make() {
    const g = this.g
    const p = g.createProgram(), sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); g.attachShader(p, o) }
    sh(g.VERTEX_SHADER, `attribute vec2 a; varying vec2 u; void main(){ u = vec2(a.x*440.+440., (1.-a.y)*${(ROWS + BELOW) / 2}.); gl_Position = vec4(a,0.,1.); }`)
    // (the light is the app's own, src/stage/places/herLit.ts: her clothes and hair lifted a little, a soft lamp on her face, the room's light on one side, and along her edge light added, much on hair and skin, little on dark cloth)
    sh(g.FRAGMENT_SHADER, `precision highp float; varying vec2 u; uniform sampler2D V; uniform vec3 f,tint,rim; uniform vec4 side; uniform float power,from;
      const vec3 Y=vec3(.213,.715,.072);
      float A(vec2 p){ p=clamp(p,vec2(1.),vec2(879.,${ROWS - 2}.)); return clamp((texture2D(V,vec2(p.x/880.,.5+p.y/${2 * ROWS}.)).r-.03)/.94,0.,1.); }
      vec4 at(vec2 p){ float a=A(p); if(a<=0.) return vec4(0.); vec3 c=texture2D(V,vec2(p.x/880.,min(p.y,${ROWS - 2}.)/${2 * ROWS}.)).rgb;
        vec2 k=(p-vec2(470.,190.))/vec2(330.,430.); c=pow(c,vec3(mix(.80,.98,smoothstep(.25,.75,dot(c,Y)))))*f.x*(1.+.05*exp(-dot(k,k))); c=clamp((clamp(c,0.,1.)-.5)*f.y+.5,0.,1.); c=clamp(mix(vec3(dot(c,Y)),c,f.z),0.,1.)*tint;
        float x=p.x-537.2; vec3 s=side.rgb*side.a*2.*clamp(mix((103.-x)/340.,(x+237.)/340.,from*.5+.5),0.,1.)*(.3+.7*smoothstep(.02,.4,dot(c,vec3(.33)))); c+=s-c*s;
        vec2 q=p-vec2(0.,5.); float b=A(q)*.16; for(int i=0;i<8;i++){ float t=float(i)*.7854; b+=A(q+vec2(cos(t),sin(t))*(mod(float(i),2.)<.5?3.2:5.4))*.105; }
        c+=rim*clamp(1.-b,0.,1.)*power*.8*(.12+.6*dot(c,Y))*(1.-c); return vec4(c,1.)*a; }
      void main(){ vec4 c=u.y<${ROWS}.?at(u):vec4(0.); if(u.y>894.){ vec4 r=at(vec2(u.x,1803.-u.y))*.20*clamp(1.-(u.y-901.)/${BELOW}.,0.,1.); c+=r*(1.-c.a); } gl_FragColor=c; }`)
    g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0)
    g.bindTexture(g.TEXTURE_2D, g.createTexture()); for (const [a, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, v)
    this.u = Object.fromEntries(['f', 'tint', 'rim', 'side', 'power', 'from'].map((n) => [n, g.getUniformLocation(p, n)])); this.wide = 0
  },
  paint(v) {
    const L = this.mix(), g = this.g, d = (x) => x / 255, w = v.videoWidth || v.naturalWidth, h = v.videoHeight || v.naturalHeight; if (!g || this.gone || !w) return
    // (only the two sizes she is made in: any other would be cut in the wrong place. The picture before stays, and where there is none, the still one)
    if ((w !== 880 && w !== 1320) || h !== 2 * ROWS * w / 880) { if (this.odd !== v.src) console.error(`${(this.odd = v.src)}: ${w}x${h} is not a size of hers`); if (!this.sure) this.stand(); return }
    if (w !== this.wide) { this.wide = w; this.c.width = w; this.c.height = Math.round((ROWS + BELOW) * w / 880); g.viewport(0, 0, w, this.c.height) }
    this.last = v; g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, v)
    g.uniform3fv(this.u.f, L.f); g.uniform3fv(this.u.tint, L.tint.map(d)); g.uniform3fv(this.u.rim, L.rim.map(d)); g.uniform4fv(this.u.side, [...L.side.slice(0, 3).map(d), L.side[3]]); g.uniform1f(this.u.power, L.power); g.uniform1f(this.u.from, L.from); g.drawArrays(g.TRIANGLES, 0, 3)
    if (!this.sure) { const a = new Uint8Array(4); g.readPixels(Math.round(462 * w / 880), Math.round(868 * w / 880), 1, 1, g.RGBA, g.UNSIGNED_BYTE, a); this.sure = true; if (!a[3]) this.stand(); else if (this.stood) { this.stood.remove(); this.stood = null } }
  },
  /** Where her film cannot be drawn, a picture of her stands in the same spot. */
  stand() { if (this.stood) return; const i = (this.stood = new Image()); i.src = FILMS + 'still.webp' + SET; i.alt = 'Vicky'; i.className = 'still'; i.style.width = '880px'; i.style.transform = this.c.style.transform; this.c.after(i); document.body.classList.add('here') },
  start() {
    this.c.style.width = '880px'; this.c.style.height = ROWS + BELOW + 'px'; this.c.style.transform = `translate3d(${this.x - (537.2 - BODY) * S}px, ${FEET - 894.5 * S}px, 0) scale(${S})`; this.open(); if (!this.g) this.stand()
    // (every film begins on this picture: she stands there while the first one is still on its way)
    const first = (size) => { const one = new Image(); one.src = `${FILMS}first${(this.worn = size)}.webp${SET}`; one.decode().then(() => this.whenLit(() => { if ((this.live && !this.still) || !this.g || this.gone) return; this.paint(one); document.body.classList.add('here') })).catch(() => calm && this.stand()) }
    if (calm) { for (const e of ['click', 'submit']) document.addEventListener(e, () => { this.may = true }, true); addEventListener('resize', () => { clearTimeout(this.grown); this.grown = setTimeout(() => { if (this.still && this.size() !== this.worn) first(this.size()) }, 400) }) }
    const each = (v, fn) => (v.requestVideoFrameCallback ? v.requestVideoFrameCallback(fn) : requestAnimationFrame((t) => fn(t, { mediaTime: v.currentTime })))
    // (and if a clip will not play or stops half way, whatever waited for it goes ahead and she takes the next one)
    // (a film still on its way over a slow line is no film that stopped, as long as more of it arrives)
    let was = '', still = 0
    setInterval(() => { const v = this.cur; if (!v || this.resting || document.hidden || (v.paused && !v.error)) { still = 0; return } const now = v.currentTime + '/' + (v.buffered.length ? v.buffered.end(v.buffered.length - 1) : 0), wait = v.readyState < 3 && !v.error; still = now === was || v.error ? still + 1 : 0; was = now; if (still > (wait ? 16 : 2)) { still = 0; v.onended?.() } }, 700)
    const go = (this.go = () => {
      if (calm && !this.queue.length) return this.stay()
      if (!this.next || (this.queue.length && this.next.job !== this.queue[0]) || (this.next.job.says && !this.talking)) this.load(this.queue[0] ?? this.idle())
      const { v, job } = this.next; this.next = null
      if (this.queue[0] === job) this.queue.shift()
      this.old = this.cur; this.cur = v; this.now = job
      let ended = false, first = true
      const end = () => { if (!ended && this.cur === v) { ended = true; job.cues.splice(0).forEach(([, fn]) => fn()); job.done(); setTimeout(go) } }
      v.onended = end; v.playbackRate = 1
      const tick = (_, m) => {
        if (this.cur !== v && (this.old !== v || this.live !== v)) return
        if (v.readyState < 2) return each(v, tick)
        const f = Math.round(m.mediaTime * 50), n = Math.round(v.duration * 50); this.live = v; this.paint(v)
        if (first) { first = false; if (!this.gone) document.body.classList.add('here'); this.old = null; this.load(this.queue[0] ?? this.ahead()) }
        while (job.cues.length && job.cues[0][0] <= f) job.cues.shift()[1]()
        if (f >= n - 3) end()
        if (f < n - 1) each(v, tick)
      }
      each(v, tick)
      // (a phone saving its battery refuses to play until it is touched: she stands there, still, until then)
      v.play().catch(() => { v.addEventListener('loadeddata', () => { this.paint(v); if (!this.gone) document.body.classList.add('here') }, { once: true }); addEventListener('pointerdown', () => v.play().catch(() => {}), { once: true }) })
    })
    for (let i = 0; i < 3; i++) { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; this.vids.push(v) }
    first(this.size()); this.whenLit(go)
  },
  /** Out of sight, she rests. */
  rest(yes) { if (!this.cur || yes === this.resting) return; this.resting = yes; if (this.still) return; if (yes) this.cur.pause(); else this.cur.play().catch(() => {}) },
}
