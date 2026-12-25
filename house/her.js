// Vicky, in the light of the place she stands in, with a soft lamp of her own on her face and shoulders. Her clips carry colour above and outline below, so any browser and any phone can play them; the graphics card puts the two together.
const S = 0.76, FEET = 712, BODY = 75, BELOW = 340
const CLIPS = { ibreath_1: 201, ibreath_2: 201, istill_1: 201, iglance: 193, tshort_1: 185, tshort_2: 201, tshort_3: 169, tshort_5: 204, tshort_10: 201, nod: 161, present_left_high: 169, hold_left: 217 }
const her = {
  c: document.getElementById('her'), vids: [], queue: [], turn: 0, talking: false, x: 1128, lit: null,
  play(name, cues = {}) {
    return new Promise((done) => {
      this.queue.push({ name, cues: Object.entries(cues).map(([f, fn]) => [Number(f), fn]), done })
      if (this.cur && (this.now?.quiet || this.now?.says)) this.cur.playbackRate = 2
      if (this.next?.job !== this.queue[0]) this.load(this.queue[0])
    })
  },
  idle() {
    const t = this.talking ? ['tshort_1', 'tshort_3', 'tshort_2', 'tshort_5', 'tshort_10'] : ['ibreath_1', 'ibreath_2', 'istill_1', 'ibreath_1', 'iglance']
    return { name: t[this.turn++ % t.length], cues: [], quiet: !this.talking, says: this.talking, done() {} }
  },
  load(job) {
    const v = this.next?.v ?? this.vids.find((x) => x !== this.cur && x !== this.old); if (!v) return
    v.src = `house/vicky/${job.name}.mp4`; v.load(); this.next = { v, job }
  },
  /** Her light goes from one place's to the next's. */
  light(place, ms) { this.la = this.lit ? this.mix() : PLACE[place]; this.lb = PLACE[place]; this.lt = performance.now(); this.lm = ms; this.lit = true },
  /** On a slow line the place can change before the first one is here: her film starts, from its first picture, when she has a light to stand in. */
  whenLit(fn) { if (this.lit) fn(); else setTimeout(() => this.whenLit(fn), 60) },
  mix() {
    const k = Math.min(1, (performance.now() - this.lt) / this.lm), a = this.la, b = this.lb; if (k >= 1 || a === b) return b
    const m = (x, y) => x + (y - x) * k, all = (n) => a[n].map((x, i) => m(x, b[n][i])); return { f: all('f'), tint: all('tint'), rim: all('rim'), side: all('side'), power: m(a.power, b.power) }
  },
  open() {
    const g = (this.g = this.c.getContext('webgl', { premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true })); if (!g) return
    this.make(); this.c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.gone = true; this.c.style.visibility = 'hidden'; document.body.classList.remove('here'); clearTimeout(this.lost); this.lost = setTimeout(() => this.gone && this.stand(), 1200) }); this.c.addEventListener('webglcontextrestored', () => { clearTimeout(this.lost); this.c.style.visibility = ''; if (this.stood) { this.stood.remove(); this.stood = null } this.make(); this.gone = false; document.body.classList.add('here') })
  },
  make() {
    const g = this.g
    const p = g.createProgram(), sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); g.attachShader(p, o) }
    sh(g.VERTEX_SHADER, `attribute vec2 a; varying vec2 u; void main(){ u = vec2(a.x*440.+440., (1.-a.y)*${(908 + BELOW) / 2}.); gl_Position = vec4(a,0.,1.); }`)
    sh(g.FRAGMENT_SHADER, `precision highp float; varying vec2 u; uniform sampler2D V; uniform vec3 f,tint,rim; uniform vec4 side; uniform float power;
      float A(vec2 p){ p=clamp(p,vec2(1.),vec2(879.,906.)); return clamp((texture2D(V,vec2(p.x/880.,.5+p.y/1816.)).r-.03)/.94,0.,1.); }
      vec4 at(vec2 p){ float a=A(p); if(a<=0.) return vec4(0.); vec3 c=texture2D(V,vec2(p.x/880.,min(p.y,906.)/1816.)).rgb;
        vec2 k=(p-vec2(470.,190.))/vec2(330.,430.); float o=smoothstep(.25,.75,dot(c,vec3(.213,.715,.072))); c=pow(c,vec3(mix(.80,.98,o)))*f.x*(1.+.05*exp(-dot(k,k))); c=clamp((clamp(c,0.,1.)-.5)*f.y+.5,0.,1.); c=clamp(mix(vec3(dot(c,vec3(.213,.715,.072))),c,f.z),0.,1.)*tint; c=1.-(1.-c)*(1.-side.rgb*side.a*2.*smoothstep(300.,640.,p.x));
        vec2 q=p-vec2(0.,5.); float b=A(q)*.16; for(int i=0;i<8;i++){ float t=float(i)*.7854; b+=A(q+vec2(cos(t),sin(t))*(mod(float(i),2.)<.5?3.2:5.4))*.105; }
        return vec4(mix(c,rim,clamp(1.-b,0.,1.)*power*.8),1.)*a; }
      void main(){ vec4 c=u.y<908.?at(u):vec4(0.); if(u.y>894.){ vec4 r=at(vec2(u.x,1803.-u.y))*.20*clamp(1.-(u.y-901.)/${BELOW}.,0.,1.); c+=r*(1.-c.a); } gl_FragColor=c; }`)
    g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0)
    g.bindTexture(g.TEXTURE_2D, g.createTexture()); for (const [a, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, v)
    this.u = Object.fromEntries(['f', 'tint', 'rim', 'side', 'power'].map((n) => [n, g.getUniformLocation(p, n)])); g.viewport(0, 0, 880, 908 + BELOW)
  },
  paint(v) {
    const L = this.mix(), g = this.g, d = (x) => x / 255; if (!g || this.gone) return
    g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, v)
    g.uniform3fv(this.u.f, L.f); g.uniform3fv(this.u.tint, L.tint.map(d)); g.uniform3fv(this.u.rim, L.rim.map(d)); g.uniform4fv(this.u.side, [...L.side.slice(0, 3).map(d), L.side[3]]); g.uniform1f(this.u.power, L.power); g.drawArrays(g.TRIANGLES, 0, 3)
    if (!this.sure) { const a = new Uint8Array(4); g.readPixels(462, 748, 1, 1, g.RGBA, g.UNSIGNED_BYTE, a); this.sure = true; if (!a[3]) this.stand() }
  },
  /** Where her film cannot be drawn, a picture of her stands in the same spot. */
  stand() { if (this.stood) return; const i = (this.stood = new Image()); i.src = 'house/vicky/still.webp'; i.alt = 'Vicky'; i.className = 'still'; i.style.transform = this.c.style.transform; this.c.after(i); document.body.classList.add('here') },
  start() {
    this.c.width = 880; this.c.height = 908 + BELOW; this.c.style.transform = `translate3d(${this.x - (537.2 - BODY) * S}px, ${FEET - 894.5 * S}px, 0) scale(${S})`; this.open(); if (!this.g) this.stand()
    const each = (v, fn) => (v.requestVideoFrameCallback ? v.requestVideoFrameCallback(fn) : requestAnimationFrame((t) => fn(t, { mediaTime: v.currentTime })))
    // (and if a clip will not play or stops half way, whatever waited for it goes ahead and she takes the next one)
    let was = -1, still = 0
    setInterval(() => { const v = this.cur; if (!v || this.resting || document.hidden || (v.paused && !v.error)) { still = 0; return } still = v.currentTime === was || v.error ? still + 1 : 0; was = v.currentTime; if (still > 2) { still = 0; v.onended?.() } }, 700)
    const go = () => {
      if (!this.next || (this.queue.length && this.next.job !== this.queue[0]) || (this.next.job.says && !this.talking)) this.load(this.queue[0] ?? this.idle())
      const { v, job } = this.next; this.next = null
      if (this.queue[0] === job) this.queue.shift()
      this.old = this.cur; this.cur = v; this.now = job
      const n = CLIPS[job.name]; let ended = false, first = true
      const end = () => { if (!ended && this.cur === v) { ended = true; job.cues.splice(0).forEach(([, fn]) => fn()); job.done(); setTimeout(go) } }
      v.onended = end; v.playbackRate = 1
      const tick = (_, m) => {
        if (this.cur !== v && (this.old !== v || this.live !== v)) return
        if (v.readyState < 2) return each(v, tick)
        const f = Math.round(m.mediaTime * 50); this.live = v; this.paint(v)
        if (first) { first = false; if (!this.gone) document.body.classList.add('here'); this.old = null; this.load(this.queue[0] ?? this.idle()) }
        while (job.cues.length && job.cues[0][0] <= f) job.cues.shift()[1]()
        if (f >= n - 3) end()
        if (f < n - 1) each(v, tick)
      }
      each(v, tick)
      // (a phone saving its battery refuses to play until it is touched: she stands there, still, until then)
      v.play().catch(() => { v.addEventListener('loadeddata', () => { this.paint(v); if (!this.gone) document.body.classList.add('here') }, { once: true }); addEventListener('pointerdown', () => v.play().catch(() => {}), { once: true }) })
    }
    for (let i = 0; i < 3; i++) { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; this.vids.push(v) }
    this.whenLit(go)
  },
  /** Out of sight, she rests. */
  rest(yes) { if (!this.cur || yes === this.resting) return; this.resting = yes; if (yes) this.cur.pause(); else this.cur.play().catch(() => {}) },
}
