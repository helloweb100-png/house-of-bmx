/* ==========================================================
   HOUSE OF BMX · script.js
   Motor de scroll propio (funciona en Chromium, Firefox y Zen),
   revelados a prueba de fallos, lightbox FLIP, carrusel, chispas.
   anime.js 3.2.2 es opcional: sin él todo cae a CSS.
   ========================================================== */
(function () {
  'use strict';
  window.__hob = 1;

  /* ---------- WhatsApp: único lugar del número ---------- */
  const WHATSAPP_NUMBER = "527773017674";
  const abrirWA = (texto) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(texto)}`;

  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const desktop = () => innerWidth >= 900;
  const hasAnime = () => typeof window.anime === 'function';

  if (!WHATSAPP_NUMBER) root.classList.add('no-wa');

  function openWA(msg) {
    if (!WHATSAPP_NUMBER) return;
    window.open(abrirWA(msg), '_blank', 'noopener');
  }

  /* ---------- Utilidades de texto ---------- */
  function splitChars(el) {
    const text = el.textContent.trim();
    el.textContent = '';
    let i = 0;
    text.split(/\s+/).forEach((w, k, arr) => {
      const wd = document.createElement('span');
      wd.className = 'wdh';
      for (const c of w) {
        const s = document.createElement('span');
        s.className = 'ch';
        s.style.setProperty('--i', i++);
        s.textContent = c;
        wd.appendChild(s);
      }
      el.appendChild(wd);
      if (k < arr.length - 1) el.appendChild(document.createTextNode(' '));
    });
  }

  function splitWords(el, cls, keyFn) {
    let n = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((ch) => {
        if (ch.nodeType === 3) {
          const parts = ch.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            const s = document.createElement('span');
            s.className = cls;
            s.style.setProperty('--i', n++);
            if (keyFn && keyFn(p)) s.classList.add('k');
            s.textContent = p;
            frag.appendChild(s);
          });
          ch.replaceWith(frag);
        } else if (ch.nodeType === 1 && ch.tagName !== 'BR') walk(ch);
      });
    };
    walk(el);
    return n;
  }

  $$('.ln[data-split]').forEach(splitChars);
  const KEYS = ['casa', 'rodando', 'taller', 'street', 'rampa', 'dirt'];
  const manifest = $('#manifest');
  let manifestWords = [];
  if (manifest) {
    splitWords(manifest, 'w', (p) => KEYS.includes(p.toLowerCase().replace(/[^a-záéíóúñ]/g, '')));
    manifestWords = $$('.w', manifest);
  }
  $$('[data-reveal="words"]').forEach((el) => {
    el.dataset.plain = el.textContent;
    splitWords(el, 'wd');
  });

  /* ---------- Relleno de marquesinas ---------- */
  function fillMarquees() {
    $$('.mq-track').forEach((t) => {
      let guard = 0;
      while (t.scrollWidth < innerWidth * 2.3 && guard++ < 4) {
        Array.from(t.children).forEach((c) => {
          const k = c.cloneNode(true);
          k.setAttribute('aria-hidden', 'true');
          t.appendChild(k);
        });
      }
    });
  }

  /* ---------- Cargador ---------- */
  const loader = $('#loader');
  let readyDone = false;
  function ready() {
    if (readyDone) return;
    readyDone = true;
    if (hasAnime() && !reduce) {
      root.classList.add('anime-hero');
      try {
        window.anime.set('.h1 .ch', { translateY: '105%' });
        root.classList.add('is-ready');
        window.anime({ targets: '.h1 .ch', translateY: ['105%', '0%'], delay: window.anime.stagger(28), duration: 900, easing: 'cubicBezier(.2,.8,.2,1)' });
      } catch (e) { root.classList.add('is-ready'); }
    } else root.classList.add('is-ready');
    setTimeout(startTip, 6000);
  }
  function runLoader() {
    const num = $('#ldNum'), bar = $('#ldBar'), txt = $('#ldTxt');
    const dur = reduce ? 400 : 1700;
    const steps = ['ENGRASANDO LA CADENA', 'APRETANDO TUERCAS', 'LISTO PARA RODAR'];
    const t0 = performance.now();
    let last = -1;
    function f(now) {
      const t = clamp((now - t0) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      const n = Math.round(e * 100);
      num.textContent = String(n).padStart(3, '0');
      bar.style.width = n + '%';
      const s = t < .4 ? 0 : t < .8 ? 1 : 2;
      if (s !== last) { txt.textContent = steps[s]; last = s; }
      if (t < 1) requestAnimationFrame(f);
      else finish();
    }
    function finish() {
      if (!loader) { ready(); return; }
      loader.classList.add('out');
      ready();
      setTimeout(() => { loader.style.display = 'none'; }, 650);
    }
    if (loader) requestAnimationFrame(f); else ready();
    setTimeout(() => { if (!readyDone) { if (loader) loader.style.display = 'none'; ready(); } }, 2300);
  }
  runLoader();

  /* ---------- Delegación WhatsApp ---------- */
  $$('a[data-wa]').forEach((a) => { if (WHATSAPP_NUMBER) a.href = abrirWA(a.dataset.wa); });
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-wa],[data-wa-item],[data-wa-ask],[data-wa-piece]');
    if (!t) return;
    e.preventDefault();
    if (t.dataset.wa) openWA(t.dataset.wa);
    else if (t.dataset.waItem) openWA(`Hola, me interesan ${t.dataset.waItem} que vi en la pared de House of BMX. ¿Qué tienen?`);
    else if (t.dataset.waAsk) openWA(`Hola, ¿sigue disponible: ${t.dataset.waAsk}?`);
    else if (t.dataset.waPiece) openWA(`Hola, me interesa una pieza de la bici Cult que se va por piezas: ${t.dataset.waPiece}.`);
  });

  /* ---------- Motor de scroll (--p, --v) ---------- */
  const scr = $$('[data-scrub]').map((el) => ({ el, mode: el.dataset.scrub, cur: null, tgt: 0 }));
  const hooks = {};
  let lastY = scrollY, vel = 0, lastProg = -1;
  const hdr = $('#hdr');
  const ease = reduce ? 1 : .12;

  function computeTarget(s, vh) {
    const r = s.el.getBoundingClientRect();
    if (s.mode === 'pin') {
      const den = r.height - vh;
      return den > 4 ? clamp(-r.top / den) : 1;
    }
    if (s.mode === 'out') return clamp(-r.top / Math.max(1, r.height));
    return clamp((vh - r.top) / (vh + r.height));
  }
  function tick() {
    const vh = innerHeight;
    for (const s of scr) {
      s.tgt = computeTarget(s, vh);
      if (s.cur === null) s.cur = s.tgt;
      else {
        s.cur += (s.tgt - s.cur) * ease;
        if (Math.abs(s.tgt - s.cur) < .0004) s.cur = s.tgt;
      }
      const val = s.cur.toFixed(4);
      if (s.val !== val) {
        s.val = val;
        s.el.style.setProperty('--p', val);
        const h = s.el.id && hooks[s.el.id];
        if (h) h(s.cur, s.el);
      }
    }
    const dy = scrollY - lastY; lastY = scrollY;
    vel += (clamp(dy * .5, -40, 40) - vel) * .12;
    if (Math.abs(vel) < .01) vel = 0;
    root.style.setProperty('--v', reduce ? 0 : vel.toFixed(2));
    requestAnimationFrame(tick);
  }

  /* hook: manifiesto */
  hooks['la-casa'] = (p) => {
    const n = manifestWords.length;
    const pp = clamp(p / .85);
    manifestWords.forEach((w, i) => w.classList.toggle('on', pp * n > i));
  };
  /* hook: terrenos (solo escritorio) */
  const terrCount = $('#terrCount');
  const terrDots = $$('.terr-hud .dots i');
  hooks['terrenos'] = (p) => {
    if (!desktop() || !terrCount) return;
    const i = Math.round(p * 2);
    terrCount.textContent = '0' + (i + 1) + '/03';
    terrDots.forEach((d, k) => d.classList.toggle('on', k === i));
  };
  /* hook: la pared */
  hooks['la-pared'] = (p, el) => el.classList.toggle('show', p > .55);
  /* hook: piezas */
  const pzCam = $('#pzCam');
  const pzSteps = $$('#pzSteps .step');
  const pzDots = $$('.pdot');
  let pzSeg = -2;
  hooks['piezas'] = (p) => {
    const seg = Math.min(6, Math.floor(p * 7));
    if (seg === pzSeg) return;
    pzSeg = seg;
    const idx = Math.max(0, seg - 1);
    pzSteps.forEach((s, i) => s.classList.toggle('on', i === idx));
    pzDots.forEach((d, i) => d.classList.toggle('on', seg > 0 && i === idx));
    if (!pzCam) return;
    if (seg === 0) {
      pzCam.style.setProperty('--z', 1); pzCam.style.setProperty('--ox', '50%'); pzCam.style.setProperty('--oy', '50%');
    } else {
      const d = pzDots[idx];
      pzCam.style.setProperty('--z', 2.3);
      pzCam.style.setProperty('--ox', d.style.left); pzCam.style.setProperty('--oy', d.style.top);
    }
  };
  pzDots.forEach((d) => d.addEventListener('click', () => {
    const sec = $('#piezas'); if (!sec) return;
    const i = +d.dataset.step;
    const top = sec.getBoundingClientRect().top + scrollY;
    const den = sec.offsetHeight - innerHeight;
    scrollTo({ top: top + ((i + 1.5) / 7) * den, behavior: 'smooth' });
  }));
  $$('#pzSteps .step').forEach((st) => st.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    const sec = $('#piezas'); const i = +st.dataset.i;
    const top = sec.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + ((i + 1.5) / 7) * (sec.offsetHeight - innerHeight), behavior: 'smooth' });
  }));
  requestAnimationFrame(tick);

  /* ---------- Header, progreso y navegación activa ---------- */
  const navLinks = $$('.nav a');
  const secIds = ['la-casa', 'terrenos', 'la-pared', 'llegadas', 'ofertas', 'taller', 'visitanos'];
  const secEls = secIds.map((id) => document.getElementById(id));
  const chainFill = $('#chainFill');
  let scTick = false;
  function onScroll() {
    if (scTick) return;
    scTick = true;
    requestAnimationFrame(() => {
      scTick = false;
      hdr.classList.toggle('solid', scrollY > 40);
      const max = document.documentElement.scrollHeight - innerHeight;
      const prog = max > 0 ? clamp(scrollY / max) : 0;
      if (prog !== lastProg) { lastProg = prog; hdr.style.setProperty('--prog', prog.toFixed(4)); }
      const mid = innerHeight * .4;
      secEls.forEach((s, i) => {
        if (!s) return;
        const r = s.getBoundingClientRect();
        const on = r.top <= mid && r.bottom > mid;
        navLinks[i] && navLinks[i].classList.toggle('act', on);
      });
      revealGeometry();
      if (tipEl && tipEl.classList.contains('show') && scrollY > 120) tipEl.classList.remove('show');
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { onScroll(); }, { passive: true });

  /* ---------- Menú móvil ---------- */
  const burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Revelados a prueba de fallos ---------- */
  const revEls = $$('[data-reveal]');
  function reveal(el) { el.classList.add('is-in'); if (io) io.unobserve(el); }
  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) reveal(en.target); });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    revEls.forEach((el) => io.observe(el));
  }
  function revealGeometry() {
    const vh = innerHeight;
    revEls.forEach((el) => {
      if (el.classList.contains('is-in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * .94 && r.bottom > 0) reveal(el);
    });
    countersCheck();
  }
  let rgRaf = 0;
  const rgReq = () => { if (rgRaf) return; rgRaf = requestAnimationFrame(() => { rgRaf = 0; revealGeometry(); }); };
  addEventListener('scroll', rgReq, { passive: true });
  addEventListener('resize', rgReq);
  setTimeout(revealGeometry, 2000);
  setTimeout(revealGeometry, 4500);
  addEventListener('load', () => { fillMarquees(); revealGeometry(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fillMarquees(); });
  fillMarquees();
  let rsz; addEventListener('resize', () => { clearTimeout(rsz); rsz = setTimeout(fillMarquees, 250); });

  /* ---------- Contadores 0 → 0N ---------- */
  const counters = $$('.num[data-count]');
  function countersCheck() {
    counters.forEach((c) => {
      if (c.dataset.done) return;
      const r = c.getBoundingClientRect();
      if (r.top < innerHeight * .92 && r.bottom > 0) {
        c.dataset.done = '1';
        const target = +c.dataset.count;
        const o = { v: 0 };
        const upd = () => { c.textContent = String(Math.round(o.v)).padStart(2, '0'); };
        if (hasAnime() && !reduce) window.anime({ targets: o, v: target, duration: 1100, easing: 'easeOutExpo', update: upd, complete: upd });
        else {
          const t0 = performance.now();
          (function f(n) { const t = clamp((n - t0) / 900); o.v = target * t; upd(); if (t < 1) requestAnimationFrame(f); })(t0);
        }
      }
    });
  }
  counters.forEach((c) => { if (!reduce) c.textContent = '00'; });

  /* ---------- Cursor y botones magnéticos ---------- */
  const cursor = $('#cursor');
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
  if (fine && cursor) {
    addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      const t = e.target;
      const z = t.closest && t.closest('[data-zoom]');
      const b = t.closest && t.closest('a,button,.btn,summary,input,select,textarea');
      cursor.classList.toggle('zoom', !!z && !b);
      cursor.classList.toggle('btn-c', !!b && !z);
    }, { passive: true });
    (function c() { cx += (mx - cx) * .2; cy += (my - cy) * .2; cursor.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(c); })();
    $$('.magnet').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        const dx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1) * 8;
        const dy = clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2), -1, 1) * 8;
        b.style.transform = `translate(${dx}px,${dy}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------- Hero: puntero, plato y tarjetas ---------- */
  const hero = $('#inicio');
  const gridEl = $('#heroGrid'), tiltEl = $('#platoTilt'), cardsEl = $('#cards');
  let nx = 0, ny = 0, sx = 0, sy = 0, heroVis = true;
  if (hero && 'IntersectionObserver' in window) new IntersectionObserver((e) => { heroVis = e[0].isIntersecting; }).observe(hero);
  addEventListener('pointermove', (e) => { nx = (e.clientX / innerWidth - .5) * 2; ny = (e.clientY / innerHeight - .5) * 2; }, { passive: true });
  (function heroLoop() {
    if (heroVis && !reduce) {
      sx += (nx - sx) * .06; sy += (ny - sy) * .06;
      gridEl && (gridEl.style.setProperty('--gx', (sx * 12).toFixed(2) + 'px'), gridEl.style.setProperty('--gy', (sy * 12).toFixed(2) + 'px'));
      tiltEl && (tiltEl.style.setProperty('--tx', (sx * 6).toFixed(2) + 'deg'), tiltEl.style.setProperty('--ty', (-sy * 6).toFixed(2) + 'deg'));
      cardsEl && (cardsEl.style.setProperty('--ry', (sx * 8).toFixed(2) + 'deg'), cardsEl.style.setProperty('--rx', (-sy * 6).toFixed(2) + 'deg'));
    }
    requestAnimationFrame(heroLoop);
  })();

  /* ---------- Chispas (canvas) ---------- */
  const cv = $('#sparks');
  if (cv && !reduce && cv.getContext) {
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, parts = [], vis = true;
    const N = innerWidth < 700 ? 30 : 60;
    const mk = (init) => ({
      x: Math.random() * W, y: init ? Math.random() * H : H + 10,
      r: .6 + Math.random() * 2, vy: .3 + Math.random() * .9, ph: Math.random() * 6.28,
      sp: .01 + Math.random() * .02, amp: .2 + Math.random() * .6,
      c: Math.random() < .6 ? '228,0,43' : '255,170,60'
    });
    function size() {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!parts.length) parts = Array.from({ length: N }, () => mk(true));
    }
    size(); addEventListener('resize', size);
    if ('IntersectionObserver' in window) new IntersectionObserver((e) => { vis = e[0].isIntersecting; }).observe(cv);
    let px = -999, py = -999;
    addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; }, { passive: true });
    (function draw() {
      if (vis && !document.hidden) {
        ctx.clearRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'lighter';
        parts.forEach((p, i) => {
          p.y -= p.vy; p.ph += p.sp;
          p.x += Math.sin(p.ph) * p.amp;
          const dx = p.x - px, dy = p.y - py, d = Math.hypot(dx, dy);
          if (d < 110 && d > 0) { p.x += (dx / d) * (110 - d) * .04; p.y += (dy / d) * (110 - d) * .04; }
          if (p.y < -10) parts[i] = mk(false);
          const a = (.35 + .65 * Math.abs(Math.sin(p.ph * 2))) * clamp(p.y / (H * .5), .15, 1);
          ctx.fillStyle = `rgba(${p.c},${a.toFixed(3)})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        });
      }
      requestAnimationFrame(draw);
    })();
  }

  /* ---------- La casa: chips por turnos ---------- */
  const casaChips = $$('#casaChips span');
  if (casaChips.length) {
    let ci = 0;
    setInterval(() => {
      ci = (ci + 1) % casaChips.length;
      casaChips.forEach((c, i) => c.classList.toggle('on', i === ci));
    }, 3000);
  }

  /* ---------- Carrusel de llegadas ---------- */
  const car = $('#car'), carTrack = $('#carTrack');
  if (car && carTrack) {
    const originals = Array.from(carTrack.children);
    originals.forEach((c) => {
      const k = c.cloneNode(true);
      k.setAttribute('aria-hidden', 'true');
      $$('button,a', k).forEach((b) => b.setAttribute('tabindex', '-1'));
      carTrack.appendChild(k);
    });
    let pos = 0, paused = false, dragging = false, moved = false, sx0 = 0, sl0 = 0, carVis = true, resumeT;
    const half = () => {
      const k = carTrack.children[originals.length];
      return k ? k.offsetLeft - carTrack.children[0].offsetLeft : 1;
    };
    if ('IntersectionObserver' in window) new IntersectionObserver((e) => { carVis = e[0].isIntersecting; }).observe(car);
    const pause = () => { paused = true; clearTimeout(resumeT); };
    const resume = (d = 0) => { clearTimeout(resumeT); resumeT = setTimeout(() => { paused = false; pos = car.scrollLeft; }, d); };
    car.addEventListener('pointerenter', pause);
    car.addEventListener('pointerleave', () => { if (!dragging) resume(0); });
    car.addEventListener('focusin', pause);
    car.addEventListener('focusout', () => resume(0));
    car.addEventListener('touchstart', pause, { passive: true });
    car.addEventListener('touchend', () => resume(2200), { passive: true });
    car.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      dragging = true; moved = false; sx0 = e.clientX; sl0 = car.scrollLeft; car.classList.add('drag');
      car.setPointerCapture(e.pointerId);
    });
    car.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - sx0;
      if (Math.abs(dx) > 4) moved = true;
      car.scrollLeft = sl0 - dx;
    });
    const endDrag = () => { if (!dragging) return; dragging = false; car.classList.remove('drag'); pos = car.scrollLeft; setTimeout(() => { moved = false; }, 50); };
    car.addEventListener('pointerup', endDrag);
    car.addEventListener('pointercancel', endDrag);
    car.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    $$('.pimg', carTrack).forEach((p) => {
      p.addEventListener('pointermove', (e) => {
        if (!fine) return;
        const r = p.getBoundingClientRect();
        p.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 8).toFixed(2) + 'deg');
        p.style.setProperty('--rx', ((-(e.clientY - r.top) / r.height + .5) * 8).toFixed(2) + 'deg');
      });
      p.addEventListener('pointerleave', () => { p.style.setProperty('--ry', '0deg'); p.style.setProperty('--rx', '0deg'); });
    });
    (function loop() {
      if (!reduce && carVis && !paused && !dragging) {
        if (Math.abs(car.scrollLeft - pos) > 2) pos = car.scrollLeft;
        pos += .6;
        const h = half();
        if (pos >= h) pos -= h;
        car.scrollLeft = pos;
      } else if (dragging || paused) {
        const h = half();
        if (car.scrollLeft >= h) { car.scrollLeft -= h; pos = car.scrollLeft; }
      }
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- Lightbox con FLIP ---------- */
  const lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  let lbList = [], lbIdx = 0, lbOpenIdx = -1, lbThumb = null;
  function buildList() {
    const seen = new Set(); lbList = [];
    $$('img[data-zoom]').forEach((im) => {
      if (im.closest('[aria-hidden="true"]')) return;
      const key = im.getAttribute('src');
      if (seen.has(key)) return;
      seen.add(key);
      lbList.push({ src: key, alt: im.alt, cap: im.dataset.caption || im.alt });
    });
  }
  function thumbRect(im) {
    const box = im.closest('.ph,.pimg,.panel-img,.oimg,.pared-frame,.tal-img,.crosshair') || im;
    return box.getBoundingClientRect();
  }
  function setLb(i) {
    lbIdx = (i + lbList.length) % lbList.length;
    const it = lbList[lbIdx];
    lbImg.src = it.src; lbImg.alt = it.alt; lbCap.textContent = it.cap;
  }
  async function openLb(im) {
    buildList();
    const key = im.getAttribute('src');
    const i = lbList.findIndex((x) => x.src === key);
    if (i < 0) return;
    lbThumb = im; lbOpenIdx = i;
    lb.hidden = false;
    root.style.overflow = 'hidden';
    lbImg.style.transition = 'none';
    setLb(i);
    try { await lbImg.decode(); } catch (e) { /* sigue */ }
    lbImg.style.transform = 'translate(-50%,-50%)';
    const fr = lbImg.getBoundingClientRect();
    const tr = thumbRect(im);
    if (!reduce && fr.width > 0) {
      const s = tr.width / fr.width;
      const dx = (tr.left + tr.width / 2) - (fr.left + fr.width / 2);
      const dy = (tr.top + tr.height / 2) - (fr.top + fr.height / 2);
      lbImg.style.transform = `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(${s})`;
      void lbImg.offsetWidth;
      lbImg.style.transition = '';
      requestAnimationFrame(() => { lbImg.style.transform = 'translate(-50%,-50%)'; });
    } else lbImg.style.transition = '';
    lb.classList.add('open');
    $('#lbClose').focus({ preventScroll: true });
  }
  function closeLb() {
    if (lb.hidden) return;
    lb.classList.remove('open');
    if (!reduce && lbIdx === lbOpenIdx && lbThumb && document.body.contains(lbThumb)) {
      const fr = lbImg.getBoundingClientRect(), tr = thumbRect(lbThumb);
      const s = tr.width / fr.width;
      const dx = (tr.left + tr.width / 2) - (fr.left + fr.width / 2);
      const dy = (tr.top + tr.height / 2) - (fr.top + fr.height / 2);
      lbImg.style.transform = `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(${s})`;
    } else lbImg.style.opacity = 0;
    setTimeout(() => { lb.hidden = true; lbImg.style.opacity = ''; root.style.overflow = ''; }, 520);
    if (lbThumb) lbThumb.focus && lbThumb.focus({ preventScroll: true });
  }
  function navLb(d) {
    setLb(lbIdx + d);
    lbImg.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(.96)' }, { opacity: 1, transform: 'translate(-50%,-50%)' }], { duration: 300, easing: 'ease-out' });
  }
  document.addEventListener('click', (e) => {
    const im = e.target.closest && e.target.closest('img[data-zoom]');
    if (im) openLb(im);
  });
  $('#lbClose').addEventListener('click', closeLb);
  $('#lbPrev').addEventListener('click', () => navLb(-1));
  $('#lbNext').addEventListener('click', () => navLb(1));
  $('.lb-bg').addEventListener('click', closeLb);
  $('#lbWa').addEventListener('click', () => openWA(`Hola House of BMX, me interesa esto que vi en su página: ${lbCap.textContent}`));
  addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'ArrowLeft') navLb(-1);
    else if (e.key === 'ArrowRight') navLb(1);
  });
  let tx0 = 0;
  lb.addEventListener('touchstart', (e) => { tx0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - tx0;
    if (Math.abs(dx) > 50) navLb(dx < 0 ? 1 : -1);
  }, { passive: true });

  /* ---------- FAQ con apertura animada ---------- */
  $$('.faq details').forEach((d) => {
    const sum = $('summary', d), ans = $('.ans', d);
    sum.addEventListener('click', (e) => {
      e.preventDefault();
      if (!d.classList.contains('o')) {
        d.open = true;
        void ans.offsetHeight;
        requestAnimationFrame(() => d.classList.add('o'));
      } else {
        d.classList.remove('o');
        const done = () => { if (!d.classList.contains('o')) d.open = false; };
        ans.addEventListener('transitionend', done, { once: true });
        setTimeout(done, 600);
      }
    });
  });

  /* ---------- Formulario → WhatsApp ---------- */
  const form = $('#form');
  if (form) {
    const nombre = $('#f-nombre'), inte = $('#f-int'), msg = $('#f-msg');
    const setErr = (el, t) => { el.parentElement.classList.toggle('bad', !!t); const s = $('.err', el.parentElement); if (s) s.textContent = t; };
    nombre.addEventListener('input', () => setErr(nombre, ''));
    inte.addEventListener('change', () => setErr(inte, ''));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      if (!nombre.value.trim()) { setErr(nombre, 'Dinos cómo te llamas para atenderte mejor.'); ok = false; }
      if (!inte.value) { setErr(inte, 'Elige qué andas buscando.'); ok = false; }
      if (!ok) { (nombre.value.trim() ? inte : nombre).focus(); return; }
      const extra = msg.value.trim();
      openWA(`Hola House of BMX, soy ${nombre.value.trim()}. Busco: ${inte.value}.${extra ? ' ' + extra : ''}`);
    });
  }

  /* ---------- Etiqueta del botón flotante ---------- */
  const tipEl = $('#waTip');
  function startTip() {
    if (!tipEl || !WHATSAPP_NUMBER) return;
    tipEl.classList.add('show');
    setTimeout(() => tipEl.classList.remove('show'), 7000);
  }

  /* ---------- Primer pase ---------- */
  onScroll();
  revealGeometry();
})();
