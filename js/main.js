(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const G = window.gsap, ST = window.ScrollTrigger;
  const body = document.body;
  const RING = 314;
  $('#year').textContent = new Date().getFullYear();

  /* ---------- contact form ---------- */
  const form = $('#contactForm'), note = $('#formNote'), CFG = window.SITE_CONFIG || {};
  const MAIL = CFG.EMAIL || 'lakshityaduvanshi.dev@gmail.com';
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const name = $('#cName').value.trim(), email = $('#cEmail').value.trim(), msg = $('#cMsg').value.trim();
    const btn = $('button[type=submit]', form);
    note.className = 'form-note';
    if (!name || !/^\S+@\S+\.\S+$/.test(email) || !msg) { note.classList.add('err'); note.textContent = 'Please fill in all fields with a valid email.'; return; }
    if ($('#cBot').checked) return;
    btn.disabled = true; note.textContent = 'Sending…';
    try {
      let url, payload, ok;
      if (CFG.FORMSPREE_ID) {
        url = 'https://formspree.io/f/' + CFG.FORMSPREE_ID;
        payload = { name, email, message: msg, _subject: 'New portfolio message from ' + name };
      } else if (CFG.FORM_ACCESS_KEY) {
        url = 'https://api.web3forms.com/submit';
        payload = { access_key: CFG.FORM_ACCESS_KEY, subject: 'New portfolio message from ' + name, from_name: 'Portfolio', name, email, message: msg };
      } else {
        url = 'https://formsubmit.co/ajax/' + MAIL;
        payload = { name, email, message: msg, _subject: 'New portfolio message from ' + name, _replyto: email, _template: 'table', _captcha: 'false' };
      }
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      ok = res.ok && (data.ok === true || data.success === true || data.success === 'true');
      if (!ok) throw new Error(data.message || data.error || 'failed');
      note.textContent = 'Thanks ' + name.split(' ')[0] + ', your message was sent.'; form.reset();
    } catch (err) {
      const href = `mailto:${MAIL}?subject=${encodeURIComponent('Portfolio enquiry from ' + name)}&body=${encodeURIComponent(msg + '\n\n— ' + name + ' (' + email + ')')}`;
      note.classList.add('err'); note.innerHTML = 'Could not send directly. <a href="' + href + '" style="text-decoration:underline">Click here to send via your email app</a>.';
      setTimeout(() => { location.href = href; }, 600);
    }
    finally { btn.disabled = false; }
  });

  /* ---------- mobile menu ---------- */
  const burger = $('#burger'), menu = $('#menu');
  const closeMenu = () => { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => { const o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', String(o)); });

  /* ---------- code card typing (works with or without GSAP) ---------- */
  const CODE = 'const dev = {\n  name: "Lakshit",\n  role: "Full Stack",\n  stack: ["React", "Node", "Postgres"],\n  shipped: 3,\n  hireMe: true,\n};';
  const hl = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/("[^"]*"?)/g, '<span class="s">$1</span>')
    .replace(/\b(const)\b/g, '<span class="k">$1</span>')
    .replace(/\b(\d+|true)\b(?![^<]*>)/g, '<span class="n">$1</span>');
  const codeEl = $('#codeTyped');
  if (reduce) codeEl.innerHTML = hl(CODE);
  else {
    let i = 0, dir = 1;
    (function type() {
      codeEl.innerHTML = hl(CODE.slice(0, i)) + '<span class="caret"></span>';
      if (dir === 1 && i === CODE.length) { dir = 0; return setTimeout(type, 3200); }
      if (dir === 0) { dir = 1; i = 0; return setTimeout(type, 500); }
      i++; setTimeout(type, CODE[i - 1] === '\n' ? 220 : 42);
    })();
  }

  /* ---------- typed role line ---------- */
  const typed = $('#typed'), phrases = ['full-stack web apps.', 'secure REST APIs.', 'PostgreSQL schemas.', 'AI-powered workflows.', 'products that ship.'];
  if (reduce) typed.textContent = phrases[0];
  else { let w = 0, c = 0, d = false;
    (function tick() {
      const word = phrases[w]; typed.textContent = word.slice(0, c);
      if (!d && c === word.length) { d = true; return setTimeout(tick, 1500); }
      if (d && c === 0) { d = false; w = (w + 1) % phrases.length; return setTimeout(tick, 300); }
      c += d ? -1 : 1; setTimeout(tick, d ? 28 : 65);
    })();
  }

  /* ---------- static fallback ---------- */
  const setStatic = () => {
    $('#heroRing').style.strokeDashoffset = RING * (1 - 0.86);
    $('#cgRing').style.strokeDashoffset = RING * (1 - 0.94);
    $$('.p-ring').forEach(r => r.style.strokeDashoffset = RING * (1 - 0.86));
    $$('.d-bars i,.track i').forEach(i => i.style.setProperty('--s', 1));
    $('#sparkPath').style.strokeDashoffset = 0;
    $$('[data-n]').forEach(b => b.textContent = (+b.dataset.n).toFixed(+(b.dataset.d || 0)));
    $('#tlFill').style.transform = 'scaleY(1)';
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', closeMenu));
    const p = $('#pre'); p && p.remove(); body.classList.remove('loading');
  };
  if (!G || !ST || reduce) { setStatic(); return; }
  G.registerPlugin(ST);

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ST.update);
    G.ticker.add(t => lenis.raf(t * 1000));
    G.ticker.lagSmoothing(0);
    lenis.stop();
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = $(id); if (!t) return; e.preventDefault(); closeMenu();
    lenis ? lenis.scrollTo(t, { offset: -70, duration: 1.4, easing: x => 1 - Math.pow(1 - x, 4) }) : t.scrollIntoView({ behavior: 'smooth' });
  }));
  $('#toTop').addEventListener('click', () => lenis ? lenis.scrollTo(0, { duration: 1.4 }) : scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- initial hidden states ---------- */
  const h1 = $('#h1'), txt = h1.textContent; h1.textContent = ''; h1.setAttribute('aria-label', txt);
  [...txt].forEach(c => { const s = document.createElement('span'); s.className = 'ch'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = c === ' ' ? '&nbsp;' : c; h1.append(s); });
  const chars = $$('.ch', h1), layers = $$('.layer');
  G.set(chars, { yPercent: 70, opacity: 0 });
  G.set('[data-in]', { opacity: 0, y: 24 });
  G.set(layers, { opacity: 0, yPercent: 14 });
  G.set('.nav', { opacity: 0, y: -24 });
  G.set(['.ring .rf', '.p-ring'], { strokeDashoffset: RING });

  /* ---------- preloader + hero intro ---------- */
  const pre = $('#pre');
  const intro = G.timeline({ defaults: { ease: 'power3.out' } });
  intro
    .to('#preBar', { scaleX: 1, duration: 0.9, ease: 'power2.inOut' })
    .to(pre, { yPercent: -100, duration: 0.8, ease: 'power4.inOut' })
    .add(() => { body.classList.remove('loading'); lenis && lenis.start(); }, '-=0.5')
    .to('.nav', { opacity: 1, y: 0, duration: 0.7 }, '-=0.4')
    .to('.badge', { opacity: 1, y: 0, duration: 0.6 }, '-=0.5')
    .to(chars, { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.03, ease: 'expo.out' }, '-=0.35')
    .to('[data-in]:not(.badge)', { opacity: 1, y: 0, duration: 0.7, stagger: 0.09 }, '-=0.6')
    .to(layers, { opacity: 1, yPercent: 0, duration: 1, stagger: 0.12, ease: 'expo.out' }, '-=1.1')
    .to('#heroRing', { strokeDashoffset: RING * (1 - 0.86), duration: 1.6, ease: 'power3.out' }, '-=0.6')
    .to('.dash .d-bars i', { '--s': 1, duration: 1.2, stagger: 0.1, ease: 'power3.out' }, '<')
    .to('#sparkPath', { strokeDashoffset: 0, duration: 1.8, ease: 'power2.out' }, '<')
    .add(() => pre.remove());
  setTimeout(() => { if (pre.isConnected) intro.progress(1); }, 6000);

  /* hero parallax */
  if (fine) {
    const q = layers.map(l => ({ x: G.quickTo(l, 'x', { duration: 0.8, ease: 'power3' }), y: G.quickTo(l, 'y', { duration: 0.8, ease: 'power3' }), d: +l.dataset.depth }));
    $('#home').addEventListener('pointermove', e => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      q.forEach(o => { o.x(nx * o.d * 2); o.y(ny * o.d * 2); });
    });
    $('#home').addEventListener('pointerleave', () => q.forEach(o => { o.x(0); o.y(0); }));
      }

  /* ---------- counters + rings ---------- */
  $$('[data-n]').forEach(b => {
    const t = +b.dataset.n, d = +(b.dataset.d || 0), o = { v: 0 };
    ST.create({ trigger: b, start: 'top 92%', once: true, onEnter: () => G.to(o, { v: t, duration: 1.7, ease: 'power3.out', onUpdate: () => { b.textContent = o.v.toFixed(d); } }) });
  });
  G.set('#cgRing', { strokeDashoffset: RING });
  ST.create({ trigger: '.t-cg', start: 'top 90%', once: true, onEnter: () => G.to('#cgRing', { strokeDashoffset: RING * (1 - 0.94), duration: 1.8, ease: 'power3.out' }) });

  /* ---------- reveals ---------- */
  const rv = $$('[data-rv]');
  G.set(rv, { opacity: 0, y: 40 });
  ST.batch(rv, { start: 'top 90%', once: true, onEnter: b => G.to(b, { opacity: 1, y: 0, duration: 0.9, stagger: 0.09, ease: 'power3.out' }) });
  G.set('.pcard', { opacity: 0, y: 50 });
  $$('.pcard').forEach(p => ST.create({ trigger: p, start: 'top 90%', once: true, onEnter: () => G.to(p, { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }) }));

  /* ---------- tech strip drifts with scroll ---------- */
  G.fromTo('#stripTrack', { xPercent: 0 }, { xPercent: -50, ease: 'none', scrollTrigger: { trigger: '.strip', start: 'top bottom', end: 'bottom top', scrub: 0.8 } });

  /* ---------- project cards: mocks + stacking ---------- */
  $$('.pcard').forEach(p => {
    const ring = $('.p-ring', p), bars = $$('.d-bars i', p);
    ST.create({ trigger: p, start: 'top 75%', once: true, onEnter: () => {
      if (ring) G.to(ring, { strokeDashoffset: RING * (1 - 0.86), duration: 1.6, ease: 'power3.out' });
      if (bars.length) G.to(bars, { '--s': 1, duration: 1.2, stagger: 0.12, ease: 'power3.out' });
    } });
  });
  const mm = G.matchMedia();
  mm.add('(min-width: 1021px)', () => {
    const cards = $$('.pcard');
    cards.forEach((c, i) => {
      const next = cards[i + 1]; if (!next) return;
      G.to($('.pcard-in', c), { scale: 0.95, opacity: 0.5, ease: 'none', scrollTrigger: { trigger: next, start: 'top 85%', end: 'top 25%', scrub: true } });
    });
  });

  /* ---------- timeline + education ---------- */
  G.to('#tlFill', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#tl', start: 'top 70%', end: 'bottom 70%', scrub: 0.5 } });
  $$('.tl-dot').forEach(d => ST.create({ trigger: d, start: 'top 75%', once: true, onEnter: () => G.fromTo(d, { scale: 0.4 }, { scale: 1, duration: 0.6, ease: 'back.out(3)' }) }));
  ST.create({ trigger: '.edu-main', start: 'top 75%', once: true, onEnter: () => G.to('.track i', { '--s': 1, duration: 1.3, stagger: 0.15, ease: 'power3.out' }) });

  /* ---------- interactions ---------- */
  if (fine) {
    $$('.tile,.sk').forEach(c => c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px');
    }));
    $$('[data-tilt]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    $$('[data-mag]').forEach(el => {
      const mx = G.quickTo(el, 'x', { duration: 0.5, ease: 'power3' }), my = G.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.25); my((e.clientY - r.top - r.height / 2) * 0.35); });
      el.addEventListener('pointerleave', () => { mx(0); my(0); });
    });
  }

  /* ---------- nav: sliding indicator, hide on scroll, active link, progress, back-to-top ---------- */
  const ind = $('#ind'), links = $$('a', menu);
  const moveInd = a => { if (!a) { ind.style.opacity = 0; return; } ind.style.opacity = 1; ind.style.left = a.offsetLeft + 'px'; ind.style.width = a.offsetWidth + 'px'; };
  let activeLink = null;
  links.forEach(a => { a.addEventListener('pointerenter', () => moveInd(a)); a.addEventListener('pointerleave', () => moveInd(activeLink)); });
  const bar = $('#bar'), nav = $('#nav'), secs = $$('main section[id]'), totop = $('#toTop'), toRing = $('#toTopRing');
  let last = 0;
  ST.create({ start: 0, end: 'max', onUpdate: s => {
    bar.style.transform = `scaleX(${s.progress})`;
    toRing.style.strokeDashoffset = 100.5 * (1 - s.progress);
    const y = s.scroll();
    totop.classList.toggle('show', y > 600);
    nav.classList.toggle('hide', y > last && y > 300 && !menu.classList.contains('open'));
    last = y;
    let cur = ''; secs.forEach(sec => { if (sec.getBoundingClientRect().top < innerHeight * 0.4) cur = sec.id; });
    const a = links.find(l => l.getAttribute('href') === '#' + cur) || null;
    links.forEach(l => l.classList.toggle('active', l === a));
    if (a !== activeLink) { activeLink = a; moveInd(a); }
  } });
  addEventListener('resize', () => moveInd(activeLink));
  addEventListener('load', () => ST.refresh());
})();
