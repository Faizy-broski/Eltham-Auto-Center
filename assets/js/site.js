/* Eltham Auto Centre — homepage interactions
   Film: one continuous 16s sequence (4 supplied clips joined) drawn to <canvas> from WebP frames,
   scrubbed by scroll via GSAP ScrollTrigger. Everything degrades to static content without JS / with reduced motion. */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasGsap = !!(window.gsap && window.ScrollTrigger);
const filmOn = hasGsap && !reduce;
const root = document.documentElement;
root.classList.add(filmOn ? 'js-film' : 'no-film');
$('#yr').textContent = new Date().getFullYear();

/* ------------------------------------------------------------------ DATA */
/* Services adapted from the reference site's categories (oemperformance.co.uk).
   x / y = hotspot position on the chassis image, in % of its width / height. */
const SERVICES = [
  { id:'diag', name:'Diagnostics', x:44, y:63, cat:'Find the cause first',
    text:'Diagnostic testing pinpoints the fault before any part is replaced.',
    items:['Fault-code scanning and live-data analysis','Engine management and running faults','Electrical fault finding','Battery and charging checks'] },
  { id:'serv', name:'Servicing', x:36.3, y:47, cat:'Scheduled care',
    text:'Servicing that follows your vehicle\'s own schedule and oil specification.',
    items:['Engine oil and filters','Scheduled servicing','Brake-fluid replacement'] },
  { id:'eng', name:'Engine & timing', x:26.8, y:50, cat:'Engine repairs',
    text:'From timing work to full engine repairs, assessed properly before we start.',
    items:['Timing belts and timing chains','Engine-condition assessment','Oil leaks and engine repairs'] },
  { id:'susp', name:'Suspension & steering', x:64, y:54.7, cat:'Ride and handling',
    text:'Worn suspension and steering parts replaced to keep the car planted and predictable.',
    items:['Dampers and springs','Bushes and arms','Steering joints','Wheel bearings'] },
  { id:'brake', name:'Brakes', x:59.9, y:70, cat:'Stopping power',
    text:'Complete brake work, from pads to hydraulics.',
    items:['Brake discs and pads','Calipers and hoses','Brake fluid'] },
  { id:'cool', name:'Cooling system', x:18.4, y:67.4, cat:'Temperature control',
    text:'Cooling-system faults found and repaired before they become engine damage.',
    items:['Cooling-system repairs','Leak and overheating investigation'] },
  { id:'gear', name:'Gearbox', x:74, y:53, cat:'Drivetrain',
    text:'Gearbox servicing and, where needed, replacement.',
    items:['Gearbox servicing','Gearbox replacement'] },
  { id:'perf', name:'Performance & upgrades', x:89.3, y:52.7, cat:'Vehicle-specific',
    text:'Upgrades planned around your vehicle, with compatibility checked first.',
    items:['Performance brake discs and pads','Suspension and handling upgrades','Exhaust, intake and cooling upgrades'] },
  { id:'mobile', name:'Mobile mechanic', cat:'We come to you',
    text:'Mobile diagnostics and repair support at your home or workplace.',
    items:['On-location fault diagnosis','Battery testing and replacement','Routine servicing and repairs','Vehicle checks'] },
];

/* Our Work cards — main services. svc must match a SERVICES name (pre-selects it in the booking form) */
const WORK = [
  { name:'Diagnostics', svc:'Diagnostics', text:'Fault codes and live data are read before any part is changed.', img:'assets/img/poster-hero.webp', pos:'30% 58%' },
  { name:'Servicing', svc:'Servicing', text:'Oil, filters and fluids to your vehicle\'s own schedule and specification.', img:'assets/img/workshop-shop.webp', pos:'55% 45%' },
  { name:'Brakes & suspension', svc:'Brakes', text:'Discs, pads and calipers, dampers, springs and steering joints.', img:'assets/img/skeleton.webp', pos:'45% 62%' },
  { name:'Engine & timing', svc:'Engine & timing', text:'Timing belts and chains, oil leaks and engine repairs.', img:'assets/img/services-car.webp', pos:'34% 46%' },
];

/* Verified reviews only, e.g. { text:'…', name:'First name L.', source:'Google' } */
const REVIEWS = [];

/* ------------------------------------------------------------------ SMOOTH SCROLL */
let lenis = null;
if (filmOn && window.Lenis && !matchMedia('(pointer: coarse)').matches) {
  lenis = new Lenis({ duration: 1.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
if (hasGsap) gsap.registerPlugin(ScrollTrigger);

const goTo = (target, opts = {}) => {
  if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.4, ...opts });
  else {
    const y = typeof target === 'number' ? target : target.getBoundingClientRect().top + scrollY;
    scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }
};

/* ------------------------------------------------------------------ HEADER + MENU */
const hdr = $('#hdr');
const onScrollHdr = () => hdr.classList.toggle('is-solid', scrollY > 40);
addEventListener('scroll', onScrollHdr, { passive: true }); onScrollHdr();

const burger = $('#burger'), mnav = $('#mnav');
const setMenu = open => {
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  mnav.classList.toggle('is-open', open);
  mnav.setAttribute('aria-hidden', !open);
  hdr.classList.toggle('is-solid', open || scrollY > 40);
  if (lenis) open ? lenis.stop() : lenis.start();
  document.body.style.overflow = open ? 'hidden' : '';
};
burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));

$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href');
  if (a.hasAttribute('data-book') || id.length < 2) return;
  const t = $(id); if (!t) return;
  e.preventDefault();
  if (mnav.classList.contains('is-open')) setMenu(false);
  goTo(id === '#top' ? 0 : t);
}));

/* active nav link */
const navLinks = $$('.hdr__nav a');
const io = new IntersectionObserver(es => es.forEach(en => {
  if (!en.isIntersecting) return;
  navLinks.forEach(l => l.classList.toggle('is-on', l.getAttribute('href') === '#' + en.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
['top','about','services','mobile-mechanic','work','contact'].forEach(id => $('#' + id) && io.observe($('#' + id)));

/* ------------------------------------------------------------------ FILM */
if (filmOn) {
  const canvas = $('#filmCanvas'), ctx = canvas.getContext('2d');
  /* HD set: 1920px, 384 frames (24fps). Large screens load every frame; tablets and phones load every 2nd frame. */
  const small = innerWidth <= 1024;
  const SEQ = { dir: 'assets/seq/hd/', step: small ? 2 : 1 }; SEQ.n = Math.floor(384 / SEQ.step);
  const frames = new Array(SEQ.n);
  let W = 0, H = 0, dpr = 1, cur = 0, target = 0, prog = 0, lastDrawn = -1, geo = null, endE = 0, lastE = -1;

  /* progressive loading: coarse frames first, then fill the gaps */
  const order = [], seen = new Set();
  [32, 16, 8, 4, 2, 1].forEach(st => { for (let i = 0; i < SEQ.n; i += st) if (!seen.has(i)) { seen.add(i); order.push(i); } });
  if (!seen.has(SEQ.n - 1)) order.splice(1, 0, SEQ.n - 1);
  let qi = 0, active = 0;
  const pump = () => {
    while (active < 6 && qi < order.length) {
      const i = order[qi++]; active++;
      const img = new Image(); img.decoding = 'async';
      img.onload = () => { frames[i] = img; active--; if (i === 0 || Math.abs(i - cur) < 3) lastDrawn = -1; pump(); };
      img.onerror = () => { active--; pump(); };
      img.src = SEQ.dir + 'f' + String(i * SEQ.step + 1).padStart(3, '0') + '.webp';
    }
  };
  pump();

  const nearest = i => {
    if (frames[i]) return frames[i];
    for (let d = 1; d < SEQ.n; d++) { if (frames[i - d]) return frames[i - d]; if (frames[i + d]) return frames[i + d]; }
    return null;
  };

  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    lastDrawn = -1;
  };
  resize(); addEventListener('resize', resize);

  /* image → screen geometry; portrait screens get a recomposed, wider-than-screen strip instead of a hard cover crop */
  const geometry = (iw, ih, zoom) => {
    const portrait = W / H < 0.9;
    let s, dw, dh, dx, dy;
    if (portrait) { s = (W * 1.42 * zoom) / iw; dw = iw * s; dh = ih * s; dx = (W - dw) / 2 + W * 0.04; dy = H * 0.42 - dh / 2; }
    else {
      s = Math.max(W / iw, H / ih) * zoom; dw = iw * s; dh = ih * s; dx = (W - dw) / 2; dy = (H - dh) / 2;
      /* final chapter: camera pulls back and slides the car right, clearing a dark column on the left for the copy */
      if (endE > 0 && W >= 900) {
        const s2 = s * (1 - 0.28 * endE), dw2 = iw * s2, dh2 = ih * s2;
        const tx = W - dw2 * 0.985, ty = (H - dh2) / 2 + H * 0.03;
        dx = dx + (tx - dx) * endE; dy = dy + (ty - dy) * endE; dw = dw + (dw2 - dw) * endE; dh = dh + (dh2 - dh) * endE;
      }
    }
    return { dx, dy, dw, dh, portrait };
  };

  const draw = f => {
    const img = nearest(f); if (!img) return;
    const zoom = 1.07 - 0.07 * clamp((prog - 0.05) / 0.9);     // slow camera pull-back across the film
    geo = geometry(img.naturalWidth, img.naturalHeight, zoom);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#050606'; ctx.fillRect(0, 0, W, H);
    ctx.drawImage(img, geo.dx, geo.dy, geo.dw, geo.dh);
    if (geo.portrait) {   // feather the strip edges into the black stage
      const band = geo.dh * 0.28;
      let g = ctx.createLinearGradient(0, geo.dy, 0, geo.dy + band);
      g.addColorStop(0, '#050606'); g.addColorStop(1, 'rgba(5,6,6,0)');
      ctx.fillStyle = g; ctx.fillRect(0, geo.dy - 1, W, band);
      g = ctx.createLinearGradient(0, geo.dy + geo.dh - band, 0, geo.dy + geo.dh);
      g.addColorStop(0, 'rgba(5,6,6,0)'); g.addColorStop(1, '#050606');
      ctx.fillStyle = g; ctx.fillRect(0, geo.dy + geo.dh - band, W, band + 1);
    }
    if (!geo.portrait && endE > 0) {   // feather the moving frame's edges into the stage
      const fx = geo.dw * 0.16, fy = geo.dh * 0.18;
      ctx.globalAlpha = Math.min(1, endE * 1.4);
      let g = ctx.createLinearGradient(geo.dx, 0, geo.dx + fx, 0);
      g.addColorStop(0, '#050606'); g.addColorStop(1, 'rgba(5,6,6,0)');
      ctx.fillStyle = g; ctx.fillRect(geo.dx - 1, geo.dy, fx, geo.dh);
      g = ctx.createLinearGradient(0, geo.dy, 0, geo.dy + fy);
      g.addColorStop(0, '#050606'); g.addColorStop(1, 'rgba(5,6,6,0)');
      ctx.fillStyle = g; ctx.fillRect(geo.dx, geo.dy - 1, geo.dw, fy);
      g = ctx.createLinearGradient(0, geo.dy + geo.dh - fy, 0, geo.dy + geo.dh);
      g.addColorStop(0, 'rgba(5,6,6,0)'); g.addColorStop(1, '#050606');
      ctx.fillStyle = g; ctx.fillRect(geo.dx, geo.dy + geo.dh - fy, geo.dw, fy + 1);
      ctx.globalAlpha = 1;
    }
    canvas.style.backgroundImage = 'none';
  };

  /* chapter copy windows */
  const chaps = $$('.chap').map(el => ({ el, a: +el.dataset.from, b: +el.dataset.to }));
  const hero = $('#hero'), cue = $('#scrollcue'), rail = $('.film__rail'), railLis = $$('li', rail);

  /* callouts: positions are image-relative (checked against the last frame) */
  const CALLOUTS = [
    { t:'Engine', x:.69, y:.30, lx:-50, ly:-70, l:1 },
    { t:'Coilover suspension', x:.51, y:.355, lx:-60, ly:-80, l:1 },
    { t:'Brake disc & caliper', x:.455, y:.635, lx:-50, ly:110, l:1 },
    { t:'Radiator', x:.85, y:.52, lx:-20, ly:140, l:1 },
  ];
  const coWrap = $('#callouts');
  coWrap.innerHTML = CALLOUTS.map(c => `<div class="co${c.l ? ' co--l' : ''}" style="--lx:${c.lx}px;--ly:${c.ly}px"><svg width="1" height="1"><line x1="0" y1="0" x2="${c.lx}" y2="${c.ly + 14}" stroke="rgba(255,255,255,.55)" stroke-width="1"/></svg><i></i><span>${esc(c.t)}</span></div>`).join('');
  const coEls = $$('.co', coWrap);

  const tick = () => {
    cur += (target - cur) * 0.2;
    if (Math.abs(target - cur) < 0.01) cur = target;
    const fi = Math.round(cur);
    const et = clamp((prog - 0.74) / 0.12); const eTarget = et * et * (3 - 2 * et);   // smoothstep
    endE += (eTarget - endE) * 0.12; if (Math.abs(eTarget - endE) < 0.001) endE = eTarget;
    if (fi !== lastDrawn || Math.abs(endE - lastE) > 0.0005) { draw(fi); lastDrawn = fi; lastE = endE; }

    /* hero: drifts up and fades as the film starts */
    const h = clamp((prog - 0.008) / 0.07);
    hero.style.opacity = 1 - h; hero.style.transform = `translate3d(0,${-60 * h}px,0)`;
    hero.style.visibility = h >= 1 ? 'hidden' : 'visible';
    cue.style.opacity = 1 - clamp(prog / 0.02);

    for (const c of chaps) {
      const inn = clamp((prog - c.a) / 0.045), out = clamp((c.b - prog) / 0.045), v = Math.min(inn, out);
      c.el.style.opacity = v; c.el.style.visibility = v > 0.01 ? 'visible' : 'hidden';
      c.el.style.transform = `translate3d(0,${(1 - inn) * 40 - (1 - out) * 30}px,0)`;
    }

    const coV = (!geo || geo.portrait || W < 900) ? 0 : clamp((cur / (SEQ.n - 1) - 0.9) / 0.08);
    rail.style.opacity = clamp((prog - 0.06) / 0.04) * (1 - coV);
    let on = 0; railLis.forEach((li, i) => { if (prog + 0.02 >= +li.dataset.at) on = i; });
    railLis.forEach((li, i) => li.classList.toggle('is-on', i === on));

    if (geo) coEls.forEach((el, i) => {
      const c = CALLOUTS[i], d = clamp(coV * 1.6 - i * 0.18);
      el.style.opacity = d;
      el.style.transform = `translate3d(${geo.dx + c.x * geo.dw}px,${geo.dy + c.y * geo.dh}px,0)`;
    });
    requestAnimationFrame(tick);
  };

  ScrollTrigger.create({
    trigger: '.film', start: 'top top', end: 'bottom bottom',
    onUpdate: st => { prog = st.progress; target = clamp((prog - 0.05) / 0.9) * (SEQ.n - 1); },
  });
  requestAnimationFrame(tick);

  /* hero entrance */
  gsap.from('.hero__title .ln>span', { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: 0.12, delay: 0.15 });
  gsap.from(['.hero .label', '.hero__sub', '.hero__btns'], { opacity: 0, y: 20, duration: 1, ease: 'power3.out', stagger: 0.1, delay: 0.5 });
  gsap.from('.hdr__bar', { opacity: 0, y: -20, duration: 1, ease: 'power3.out', delay: 0.3 });

  /* ---------- chapter 4: workshop reveal ---------- */
  const mobile = innerWidth <= 640;
  const shopTl = gsap.timeline({ scrollTrigger: { trigger: '.shop', start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
  shopTl.fromTo('#shopFrame', { clipPath: mobile ? 'inset(34% 18% 34% 18% round 18px)' : 'inset(30% 34% 30% 34% round 24px)' },
                 { clipPath: mobile ? 'inset(14% 4% 14% 4% round 18px)' : 'inset(7% 5% 7% 5% round 24px)', ease: 'none', duration: 1 }, 0)
        .fromTo('#shopFrame img', { scale: 1.25 }, { scale: 1, ease: 'none', duration: 1 }, 0)
        .from('.shop__copy > *', { opacity: 0, y: 50, stagger: 0.08, duration: 0.35, ease: 'power2.out' }, 0.12);

  /* ---------- reveals + parallax ---------- */
  $$('.reveal').forEach(el => gsap.from(el, { opacity: 0, y: 48, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
  $$('.par img').forEach(img => gsap.fromTo(img, { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
  gsap.from('.svc__fig', { opacity: 0, scale: 0.96, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.svc__fig', start: 'top 80%' } });
}

/* ------------------------------------------------------------------ SERVICES */
{
  const fig = $('#svcFig'), stage = $('#svcStage'), card = $('#svcCard');
  stage.insertAdjacentHTML('beforeend', SERVICES.filter(s => s.x != null).map(s =>
    `<button class="hs" data-id="${s.id}" style="left:${s.x}%;top:${s.y}%" aria-label="${esc(s.name)}" aria-controls="svcCard"><i></i></button>`).join(''));
  $('#ftrSvc').insertAdjacentHTML('beforeend', SERVICES.map(s => s.id === 'mobile'
    ? `<a href="#mobile-mechanic">${esc(s.name)}</a>`
    : `<a href="#services">${esc(s.name)}</a>`).join(''));
  $('#bookSvc').innerHTML = '<option value="">Choose a service</option>' + SERVICES.map(s => `<option>${esc(s.name)}</option>`).join('') + '<option>Not sure — need advice</option>';

  let current = null;
  const place = s => {
    if (innerWidth <= 640) { card.style.left = card.style.top = ''; return; }
    const fw = stage.clientWidth, fh = stage.clientHeight, cw = card.offsetWidth, ch = card.offsetHeight;
    const px = s.x / 100 * fw, py = s.y / 100 * fh;
    const left = s.x < 55 ? px + 36 : px - cw - 36;
    card.style.left = clamp(left, 12, fw - cw - 12) + 'px';
    card.style.top = clamp(py - ch / 2, 12, Math.max(12, fh - ch - 12)) + 'px';
  };
  const show = id => {
    const s = SERVICES.find(x => x.id === id); if (!s || id === current) return;
    current = id;
    $$('.hs', fig).forEach(b => b.classList.toggle('is-on', b.dataset.id === id));
    card.classList.remove('is-on');
    card.innerHTML = `<small>${esc(s.cat)}</small><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p><ul>${s.items.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      <a class="btn btn--yellow btn--sm" href="#book" data-book data-svc="${esc(s.name)}">Book this service <span aria-hidden="true">→</span></a>`;
    place(s);
    requestAnimationFrame(() => card.classList.add('is-on'));
  };
  const hover = matchMedia('(hover:hover)').matches;
  fig.addEventListener('click', e => { const b = e.target.closest('.hs'); if (b) show(b.dataset.id); });
  if (hover) fig.addEventListener('mouseover', e => { const b = e.target.closest('.hs'); if (b) show(b.dataset.id); });
  fig.addEventListener('focusin', e => { const b = e.target.closest('.hs'); if (b) show(b.dataset.id); });
  show('diag');   // default service, centre of the car
  if (filmOn) gsap.from($$('.hs', fig), { opacity: 0, scale: 0, stagger: 0.07, duration: 0.6, ease: 'back.out(2)', scrollTrigger: { trigger: fig, start: 'top 65%' } });
  addEventListener('resize', () => { const s = SERVICES.find(x => x.id === current); if (s) place(s); });
}

/* ------------------------------------------------------------------ OUR WORK — GEARS + CARDS */
{
  const NB = 16, NS = 10, RB = 100, RS = RB * NS / NB, DEPTH = 18, ALPHA = -25;
  const BC = [-70, 14], SC = [BC[0] + (RB + RS) * Math.cos(ALPHA * Math.PI / 180), BC[1] + (RB + RS) * Math.sin(ALPHA * Math.PI / 180)];
  const gearPath = (n, rp, holes) => {
    const ro = rp + DEPTH / 2, rr = rp - DEPTH / 2, st = Math.PI * 2 / n, pts = [];
    for (let i = 0; i < n; i++) {
      const c = i * st;
      [[-0.5, rr], [-0.27, rr], [-0.15, ro], [0.15, ro], [0.27, rr]].forEach(([f, r]) => pts.push([Math.cos(c + f * st) * r, Math.sin(c + f * st) * r]));
    }
    const circ = (r, cx = 0, cy = 0) => `M${cx + r},${cy}a${r},${r} 0 1,0 ${-2 * r},0a${r},${r} 0 1,0 ${2 * r},0`;
    let d = 'M' + pts.map(p => p.map(v => v.toFixed(2)).join(',')).join('L') + 'Z' + circ(rp * 0.22);
    for (let k = 0; k < holes; k++) { const a = k * Math.PI * 2 / holes; d += circ(rp * 0.17, Math.cos(a) * rp * 0.55, Math.sin(a) * rp * 0.55); }
    return d;
  };
  const gB = $('#gearBig'), gS = $('#gearSmall');
  /* 3D gear: soft dark ground shadow, stacked edge layers for thickness, shaded face, bevel and hub; lighting stays fixed while the gear turns */
  const gear3d = (n, r, holes, face, edge, hubStroke) => {
    const d = gearPath(n, r, holes);
    let g = `<path data-r data-x="14" data-y="24" d="${d}" fill="#000" fill-rule="evenodd" opacity=".55" filter="url(#gShadow)"/>`;
    for (let k = 6; k >= 1; k--) g += `<path data-r data-x="${(k * 0.9).toFixed(1)}" data-y="${(k * 1.5).toFixed(1)}" d="${d}" fill="${edge}" fill-rule="evenodd"/>`;
    g += `<path data-r data-x="0" data-y="0" d="${d}" fill="${face}" fill-rule="evenodd" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/>`;
    g += `<g data-r data-x="0" data-y="0"><circle r="${r * 0.74}" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="3"/><circle r="${r * 0.74 - 2}" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="1"/>
      <circle r="${r * 0.3}" fill="url(#gHub)" stroke="${hubStroke}" stroke-width="2"/></g>`;
    return g;
  };
  gB.innerHTML = gear3d(NB, RB, 6, 'url(#gBig)', '#053a18', 'rgba(255,255,255,.35)');
  gS.innerHTML = gear3d(NS, RS, 4, 'url(#gSmall)', '#6e4f04', 'rgba(0,0,0,.3)');
  const layB = $$('[data-r]', gB), layS = $$('[data-r]', gS);
  const gradB = $('#gBig'), gradS = $('#gSmall');
  let spin = 0, scrollSpin = 0;
  const setGears = () => {
    const tb = spin + scrollSpin;
    const ts = ALPHA + 180 + (NB / NS) * (ALPHA - tb) - 180 / NS;   // keeps the teeth meshed
    gB.setAttribute('transform', `translate(${BC[0]} ${BC[1]})`);
    gS.setAttribute('transform', `translate(${SC[0].toFixed(2)} ${SC[1].toFixed(2)})`);
    layB.forEach(l => l.setAttribute('transform', `translate(${l.dataset.x} ${l.dataset.y}) rotate(${tb.toFixed(2)})`));
    layS.forEach(l => l.setAttribute('transform', `translate(${l.dataset.x} ${l.dataset.y}) rotate(${ts.toFixed(2)})`));
    gradB.setAttribute('gradientTransform', `rotate(${(-tb).toFixed(2)})`);
    gradS.setAttribute('gradientTransform', `rotate(${(-ts).toFixed(2)})`);
  };
  setGears();

  const cards = $('#wcards');
  cards.innerHTML = WORK.map(w => `<article class="wcard">
      <div class="wcard__img"><img src="${esc(w.img)}" alt="" loading="lazy" style="object-position:${esc(w.pos)}"></div>
      <div class="wcard__body"><h3>${esc(w.name)}</h3><p>${esc(w.text)}</p>
      <a href="#book" data-book data-svc="${esc(w.svc)}">Book ${esc(w.name.toLowerCase())} <span aria-hidden="true">→</span></a></div>
    </article>`).join('');
  const cardEls = $$('.wcard', cards);
  /* pointer tilt on cards */
  if (matchMedia('(hover:hover)').matches && !reduce) cardEls.forEach(c => {
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg'); c.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg'); c.style.setProperty('--mx', ((x + .5) * 100).toFixed(1) + '%'); });
    c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });

  const setHead = () => { const h = $('.work__head'); $('.work').style.setProperty('--headH', (h.offsetTop + h.offsetHeight + 28) + 'px'); };
  setHead(); addEventListener('resize', setHead);
  if (filmOn) {
    gsap.ticker.add((t, dt) => { spin += dt * 0.012; setGears(); });
    const mm = gsap.matchMedia();
    mm.add('(min-width: 901px)', () => {
      gsap.set(cardEls, { opacity: 0, y: 140, rotationX: -40, scale: .9, transformPerspective: 1200, transformOrigin: '50% 100%' });
      const tl = gsap.timeline({ scrollTrigger: { trigger: '.work', start: 'top top', end: 'bottom bottom', scrub: 0.8,
        onUpdate: st => { scrollSpin = st.progress * 720; } } });
      tl.to('#gearBigWrap', { x: -170, y: 20, scale: .7, opacity: .6, svgOrigin: `${BC[0]} ${BC[1]}`, duration: .3, ease: 'power2.inOut' }, .22)
        .to('#gearSmallWrap', { x: 160, y: -20, scale: .7, opacity: .6, svgOrigin: `${SC[0]} ${SC[1]}`, duration: .3, ease: 'power2.inOut' }, .22)
        .to('#gears', { opacity: .22, duration: .25 }, .4)
        .to('#workHint', { opacity: 0, duration: .1 }, .15)
        .to(cardEls, { opacity: 1, y: 0, rotationX: 0, scale: 1, duration: .32, stagger: .07, ease: 'power3.out' }, .42);
    });
    mm.add('(max-width: 900px)', () => {
      ScrollTrigger.create({ trigger: '.work', start: 'top bottom', end: 'bottom top', onUpdate: st => { scrollSpin = st.progress * 540; } });
      cardEls.forEach(c => gsap.from(c, { opacity: 0, y: 70, rotationX: -25, transformPerspective: 900, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 88%' } }));
    });
  }
}

/* ------------------------------------------------------------------ REVIEWS — vertical ticker */
{
  const box = $('#reviews');
  const sample = !REVIEWS.length;
  const items = sample ? [
    { text: 'Paste a genuine customer review here, word for word.', name: 'Customer name', source: 'Google' },
    { text: 'Reviews rotate automatically — add as many verified ones as you like.', name: 'Customer name', source: 'Google' },
    { text: 'Only use reviews you can verify, with the customer’s first name and initial.', name: 'Customer name', source: 'Google' },
  ] : REVIEWS;
  box.innerHTML = `<div class="rev__ticker${sample ? ' is-sample' : ''}" tabindex="0" aria-roledescription="carousel" aria-label="Customer reviews">
      <ul class="rev__list">${items.map((r, i) => `<li class="rev__item${i === 0 ? ' is-on' : ''}" aria-hidden="${i !== 0}"><blockquote>“${esc(r.text)}”</blockquote><p class="rev__by"><strong>${esc(r.name)}</strong><span>${esc(r.source)}</span></p></li>`).join('')}</ul>
      <div class="rev__dots">${items.map((_, i) => `<button type="button" aria-label="Review ${i + 1}" class="${i === 0 ? 'is-on' : ''}"></button>`).join('')}</div>
    </div>${sample ? '<p class="rev__note">Sample slots — replace with verified reviews in the REVIEWS list (site.js). No reviews have been invented.</p>' : ''}`;
  const lis = $$('.rev__item', box), dots = $$('.rev__dots button', box), tk = $('.rev__ticker', box);
  let cur = 0, timer = null;
  const go = n => {
    n = (n + lis.length) % lis.length; if (n === cur) return;
    const prev = lis[cur]; prev.classList.remove('is-on'); prev.classList.add('is-out'); prev.setAttribute('aria-hidden', 'true');
    setTimeout(() => prev.classList.remove('is-out'), 900);
    lis[n].classList.add('is-on'); lis[n].setAttribute('aria-hidden', 'false');
    dots.forEach((d, i) => d.classList.toggle('is-on', i === n)); cur = n;
  };
  const start = () => { if (!reduce && !timer) timer = setInterval(() => go(cur + 1), 2800); };
  const stop = () => { clearInterval(timer); timer = null; };
  dots.forEach((d, i) => d.addEventListener('click', () => { stop(); go(i); start(); }));
  tk.addEventListener('mouseenter', stop); tk.addEventListener('mouseleave', start);
  tk.addEventListener('focusin', stop); tk.addEventListener('focusout', start);
  tk.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') go(cur - 1); });
  new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? start() : stop()), { threshold: .3 }).observe(tk);
}

/* ------------------------------------------------------------------ MAP — isometric streets, car drives to the pin */
{
  const svg = $('#mapSvg'), cam = $('#mapCam');
  const K = 0.42, CO = Math.cos(Math.PI / 6), SI = Math.sin(Math.PI / 6);
  const P = (x, y, z = 0) => [(x - y) * CO * K, (x + y) * SI * K - z * K];
  const pts = a => a.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const quad = (a, fill, extra = '') => `<polygon points="${pts(a)}" fill="${fill}" ${extra}/>`;
  const rectG = (x0, y0, x1, y1, fill, extra) => quad([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], fill, extra);
  const box = (x, y, w, d, h, c, edge = 'rgba(31,179,80,.35)') =>
    quad([P(x + w, y, 0), P(x + w, y + d, 0), P(x + w, y + d, h), P(x + w, y, h)], c[1]) +
    quad([P(x, y + d, 0), P(x + w, y + d, 0), P(x + w, y + d, h), P(x, y + d, h)], c[2]) +
    quad([P(x, y, h), P(x + w, y, h), P(x + w, y + d, h), P(x, y + d, h)], c[0], `stroke="${edge}" stroke-width=".8"`);
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  const ROADS = [180, 500, 820], RW = 30;
  const BX = [[0, 150], [210, 470], [530, 790], [850, 1000]];
  const GAR = { x: 585, y: 372, w: 120, d: 86, h: 42 };          // the workshop
  const DEST = [645, 506];
  const ROUTE = [[180, 1000], [180, 830], [490, 830], [490, 510], DEST];

  let ground = rectG(-60, -60, 1060, 1060, '#071a0e');
  BX.forEach(([x0, x1]) => BX.forEach(([y0, y1]) => { ground += rectG(x0 + 4, y0 + 4, x1 - 4, y1 - 4, '#0d2616', 'stroke="rgba(31,179,80,.18)" stroke-width=".8"'); }));
  ROADS.forEach(r => { ground += rectG(-60, r - RW, 1060, r + RW, '#171d1a') + rectG(r - RW, -60, r + RW, 1060, '#171d1a'); });
  ROADS.forEach(r => {
    ground += `<polyline points="${pts([P(-60, r), P(1060, r)])}" stroke="rgba(255,255,255,.28)" stroke-width="1.2" stroke-dasharray="7 9" fill="none"/>`;
    ground += `<polyline points="${pts([P(r, -60), P(r, 1060)])}" stroke="rgba(255,255,255,.28)" stroke-width="1.2" stroke-dasharray="7 9" fill="none"/>`;
  });
  let lamps = '';
  ROADS.forEach(r => { for (let t = 40; t < 1000; t += 120) { const a = P(t, r - RW - 6), b = P(r - RW - 6, t);
    lamps += `<circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="1.6" fill="#ffd968"/><circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="7" fill="url(#lampGlow)"/>`;
    lamps += `<circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="1.6" fill="#ffd968"/><circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="7" fill="url(#lampGlow)"/>`; } });

  const nearRoute = (px, py) => { let best = { dist: 1e9, front: false };
    for (let i = 1; i < ROUTE.length; i++) { const a = ROUTE[i - 1], b = ROUTE[i], vx = b[0] - a[0], vy = b[1] - a[1], L2 = vx * vx + vy * vy;
      const t = Math.max(0, Math.min(1, ((px - a[0]) * vx + (py - a[1]) * vy) / L2)), qx = a[0] + vx * t, qy = a[1] + vy * t, dd = Math.hypot(px - qx, py - qy);
      if (dd < best.dist) best = { dist: dd, front: px + py > qx + qy }; }
    return best; };
  /* buildings: each block split into lots; the workshop takes its own lot */
  const blds = [];
  const PAL = [['#25302b', '#151b18', '#1d2521'], ['#2a3430', '#171e1b', '#202925'], ['#22302a', '#121916', '#1a2420']];
  BX.forEach(([x0, x1]) => BX.forEach(([y0, y1]) => {
    const cols = x1 - x0 > 200 ? 2 : 1, rows = y1 - y0 > 200 ? 2 : 1, lw = (x1 - x0) / cols, ld = (y1 - y0) / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const x = x0 + i * lw + 16, y = y0 + j * ld + 16, w = lw - 32 - rnd() * 22, d = ld - 32 - rnd() * 22;
      if (x < GAR.x + GAR.w && x + w > GAR.x && y < GAR.y + GAR.d && y + d > GAR.y) continue;
      let h = 28 + Math.floor(rnd() * 120); const c = PAL[Math.floor(rnd() * PAL.length)];
      /* keep the buildings between the viewer and the route low, so the car never disappears behind them */
      const nr = nearRoute(x + w / 2, y + d / 2);
      if (nr.dist < 230 && nr.front) h = 10 + Math.floor(rnd() * 14);
      let s = box(x, y, w, d, h, c);
      for (let f = 22; f < h - 8; f += 18) s += `<polyline points="${pts([P(x + w, y + 6, f), P(x + w, y + d - 6, f)])}" stroke="rgba(255,217,104,${(.08 + rnd() * .25).toFixed(2)})" stroke-width="1.4" stroke-dasharray="${2 + Math.floor(rnd() * 4)} 4" fill="none"/>`;
      blds.push({ depth: x + w / 2 + y + d / 2, s });
    }
  }));
  /* the workshop: brand green, lit sign */
  let gar = box(GAR.x, GAR.y, GAR.w, GAR.d, GAR.h, ['#12963f', '#0a5e2a', '#0c4a24'], 'rgba(255,255,255,.4)');
  gar += quad([P(GAR.x + 18, GAR.y + GAR.d, 6), P(GAR.x + GAR.w - 18, GAR.y + GAR.d, 6), P(GAR.x + GAR.w - 18, GAR.y + GAR.d, 30), P(GAR.x + 18, GAR.y + GAR.d, 30)], 'rgba(5,6,6,.6)', 'stroke="#f5c518" stroke-width=".8"');
  blds.push({ depth: GAR.x + GAR.w / 2 + GAR.y + GAR.d / 2, s: gar });
  blds.sort((a, b) => a.depth - b.depth);

  const dp = P(DEST[0], GAR.y + GAR.d + 6);
  const routeD = 'M' + ROUTE.map(p => P(p[0], p[1]).map(v => v.toFixed(1)).join(',')).join('L');
  cam.innerHTML = `<defs><radialGradient id="lampGlow"><stop offset="0" stop-color="#ffd968" stop-opacity=".55"/><stop offset="1" stop-color="#ffd968" stop-opacity="0"/></radialGradient>
      <radialGradient id="headGlow"><stop offset="0" stop-color="#fff6cf" stop-opacity=".9"/><stop offset="1" stop-color="#fff6cf" stop-opacity="0"/></radialGradient>
      <filter id="trailGlow"><feGaussianBlur stdDeviation="3"/></filter></defs>
    <g>${ground}</g>
    <path d="${routeD}" fill="none" stroke="rgba(245,197,24,.12)" stroke-width="3" stroke-linejoin="round"/>
    <path id="trailGlowP" d="${routeD}" fill="none" stroke="#f5c518" stroke-width="7" stroke-linejoin="round" filter="url(#trailGlow)" opacity=".6"/>
    <path id="trail" d="${routeD}" fill="none" stroke="#f5c518" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
    <g class="mpin-ring" transform="translate(${dp[0].toFixed(1)} ${dp[1].toFixed(1)})"><ellipse rx="30" ry="15"/><ellipse rx="30" ry="15"/></g>
    <g id="mapCity">${lamps}${blds.map((b, i) => `<g data-d="${b.depth.toFixed(0)}">${b.s}</g>`).join('')}<g id="mapCar"></g></g>
    <g class="mpin" id="mapPin" transform="translate(${dp[0].toFixed(1)} ${dp[1].toFixed(1)})">
      <line y1="0" y2="-62" stroke="#f5c518" stroke-width="2"/>
      <circle cy="-70" r="11" fill="#f5c518"/><circle cy="-70" r="4.5" fill="#0c0e0d"/>
      <g transform="translate(-186 -128)"><rect width="168" height="46" rx="10" fill="#fff"/><text x="14" y="20" font-family="Manrope,sans-serif" font-weight="600" font-size="14" fill="#121413">Eltham Auto Centre</text><text x="14" y="36" font-family="Inter,sans-serif" font-size="11" fill="#5b605d">406a Footscray Road</text></g>
    </g>`;
  const city = $('#mapCity'), car = $('#mapCar'), trail = $('#trail'), trailG = $('#trailGlowP'), pin = $('#mapPin');
  const bEls = $$('#mapCity > g[data-d]');
  const TL = trail.getTotalLength();
  [trail, trailG].forEach(t => { t.style.strokeDasharray = TL; t.style.strokeDashoffset = TL; });

  /* route geometry in map units */
  const segs = []; let total = 0;
  for (let i = 1; i < ROUTE.length; i++) { const a = ROUTE[i - 1], b = ROUTE[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push({ a, b, len, at: total }); total += len; }
  const at = dist => { const s = segs.find(g => dist <= g.at + g.len) || segs[segs.length - 1]; const f = Math.min(1, (dist - s.at) / s.len);
    return { x: s.a[0] + (s.b[0] - s.a[0]) * f, y: s.a[1] + (s.b[1] - s.a[1]) * f, dx: Math.sign(s.b[0] - s.a[0]), dy: Math.sign(s.b[1] - s.a[1]) }; };
  const drawCar = c => {
    const L = 34, Wd = 17, alongX = c.dx !== 0, w = alongX ? L : Wd, d = alongX ? Wd : L, x = c.x - w / 2, y = c.y - d / 2;
    const cw = alongX ? 16 : 13, cd = alongX ? 13 : 16;
    const hx = c.x + c.dx * (L / 2 + 16), hy = c.y + c.dy * (L / 2 + 16), hp = P(hx, hy);
    car.innerHTML = `<ellipse cx="${hp[0].toFixed(1)}" cy="${hp[1].toFixed(1)}" rx="20" ry="10" fill="url(#headGlow)"/>` +
      box(x, y, w, d, 9, ['#ffd54a', '#c99a0e', '#e0b10f'], 'rgba(255,255,255,.6)') +
      box(c.x - cw / 2 - c.dx * 3, c.y - cd / 2 - c.dy * 3, cw, cd, 16, ['#1b1f1d', '#0e1110', '#151917'], 'rgba(255,255,255,.35)');
    /* depth order: slot the car between the buildings it is behind and in front of */
    const cd2 = c.x + c.y; let before = null;
    for (const b of bEls) if (+b.dataset.d > cd2) { before = b; break; }
    if (car.nextSibling !== before) city.insertBefore(car, before);
  };

  /* camera: starts on the whole district, then follows the car and settles on the workshop */
  const C0 = P(500, 500), VC = [0, 240];
  let camS = 0.92, camX = C0[0], camY = C0[1], drift = 0;
  const applyCam = () => cam.setAttribute('transform', `translate(${(VC[0] - camS * camX).toFixed(2)} ${(VC[1] - camS * camY).toFixed(2)}) scale(${camS.toFixed(4)})`);
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const DUR = 7200;
  let t0 = null, raf = 0, done = false;
  const frame = now => {
    if (t0 === null) t0 = now;
    const t = Math.min(1, (now - t0) / DUR), e = ease(t), c = at(e * total), cp = P(c.x, c.y);
    drawCar(c);
    [trail, trailG].forEach(p => p.style.strokeDashoffset = TL * (1 - e));
    const follow = Math.min(1, t * 1.6) * .85, tS = 0.92 + 0.78 * ease(Math.min(1, t * 1.15));
    const tx = C0[0] + (cp[0] - 55 * t - C0[0]) * follow, ty = C0[1] + (cp[1] - 30 - C0[1]) * follow;
    camS += (tS - camS) * .06; camX += (tx - camX) * .06; camY += (ty - camY) * .06;
    if (t >= 1) { if (!done) { done = true; pin.classList.add('is-on'); svg.classList.add('is-done'); } drift += .006; camX += Math.sin(drift) * .12; camY += Math.cos(drift * .8) * .08; }
    applyCam();
    raf = requestAnimationFrame(frame);
  };
  const play = () => { cancelAnimationFrame(raf); t0 = null; done = false; pin.classList.remove('is-on'); svg.classList.remove('is-done'); camS = .92; camX = C0[0]; camY = C0[1]; raf = requestAnimationFrame(frame); };
  const finalState = () => { const c = at(total); drawCar(c); [trail, trailG].forEach(p => p.style.strokeDashoffset = 0); camS = 1.6; camX = P(...DEST)[0] - 55; camY = P(...DEST)[1] - 30; applyCam(); pin.classList.add('is-on'); };
  drawCar(at(0)); applyCam();
  if (reduce) finalState();
  else {
    let started = false;
    new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting && !started) { started = true; play(); }
      else if (!en.isIntersecting && started && done) { cancelAnimationFrame(raf); raf = 0; }
      else if (en.isIntersecting && done && !raf) raf = requestAnimationFrame(frame);
    }), { threshold: .35 }).observe(svg);
  }
  $('#mapReplay').addEventListener('click', () => reduce ? finalState() : play());
}

/* ------------------------------------------------------------------ BOOKING */
{
  const dlg = $('#book'), form = $('#bookForm'), msg = $('#bookMsg');
  let lastFocus = null;
  const open = svc => {
    lastFocus = document.activeElement; dlg.hidden = false; msg.textContent = '';
    if (svc) $('#bookSvc').value = svc;
    if (mnav.classList.contains('is-open')) setMenu(false);
    lenis && lenis.stop(); document.body.style.overflow = 'hidden';
    setTimeout(() => form.name.focus(), 30);
  };
  const close = () => { dlg.hidden = true; lenis && lenis.start(); document.body.style.overflow = ''; lastFocus && lastFocus.focus(); };
  document.addEventListener('click', e => { const b = e.target.closest('[data-book]'); if (b) { e.preventDefault(); open(b.dataset.svc); } });
  dlg.addEventListener('click', e => { if (e.target.closest('[data-close]')) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !dlg.hidden) close(); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.name.value.trim() || !form.phone.value.trim()) { msg.textContent = 'Please add your name and a phone number.'; (form.name.value.trim() ? form.phone : form.name).focus(); return; }
    msg.textContent = `Thanks, ${form.name.value.trim()}. This preview form is not connected yet — link it to the site's form handler before launch.`;
  });
}

/* ------------------------------------------------------------------ CONTACT FORM */
{
  const f = $('#contactForm'), m = $('#contactMsg');
  f.addEventListener('submit', e => {
    e.preventDefault();
    const miss = ['name', 'phone', 'msg'].find(k => !f[k].value.trim());
    if (miss) { m.textContent = 'Please add your name, a phone number and a short message.'; f[miss].focus(); return; }
    m.textContent = `Thanks, ${f.name.value.trim()}. This preview form is not connected yet — link it to the site's form handler before launch.`;
  });
}

if (hasGsap) addEventListener('load', () => ScrollTrigger.refresh());
}
