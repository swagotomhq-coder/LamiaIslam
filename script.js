/* ==========================================================================
   Lamia Islam — Fast Vanilla JS Interaction & Scroll Layer
   Animates transform/opacity only; pauses off-screen sections; zero libraries
   ========================================================================== */

(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const WA = '8801750398920';

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // 1. Mobile drawer & adaptive navbar
  const header = document.getElementById('site-header');
  const toggle = document.getElementById('nav-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const lightBands = Array.from(document.querySelectorAll('.light-band, .light-band-alt, .kinetic-band'));

  const updateNav = () => {
    if (!header) return;
    const onLight = lightBands.some((el) => {
      const r = el.getBoundingClientRect();
      return r.top <= 48 && r.bottom >= 48;
    });
    header.classList.toggle('on-light', onLight);
  };

  if (toggle && drawer) {
    const close = () => {
      toggle.setAttribute('aria-expanded', 'false');
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
    };
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      drawer.classList.toggle('open', !open);
      drawer.setAttribute('aria-hidden', String(open));
    });
    drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  // 2. Scroll Progress + Zigzag SVG Line Draw + Nav Theme (single rAF loop)
  const progress = document.getElementById('scroll-progress');
  const zzWrap = document.getElementById('zz-process');
  const zzFill = document.getElementById('zz-line-fill');
  let zzLen = 0;
  if (zzFill && typeof zzFill.getTotalLength === 'function') {
    zzLen = zzFill.getTotalLength();
    zzFill.style.strokeDasharray = `${zzLen}`;
    zzFill.style.strokeDashoffset = reduced ? '0' : `${zzLen}`;
  }

  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progress) progress.style.transform = `scaleX(${Math.min(1, y / max).toFixed(4)})`;
    updateNav();

    if (zzWrap && zzFill && zzLen && !reduced) {
      const r = zzWrap.getBoundingClientRect();
      const start = window.innerHeight * 0.78;
      const pct = Math.max(0, Math.min(1, (start - r.top) / Math.max(1, r.height * 0.92)));
      zzFill.style.strokeDashoffset = `${(zzLen * (1 - pct)).toFixed(1)}`;
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  // 3. Pause off-screen CSS animations
  if ('IntersectionObserver' in window) {
    const zoneObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.target.classList.toggle('is-paused', !entry.isIntersecting));
    }, { rootMargin: '120px 0px' });
    document.querySelectorAll('.anim-zone').forEach((z) => zoneObs.observe(z));
  }

  // 4. Alternating side scroll reveals
  const reveals = document.querySelectorAll('.reveal-left, .reveal-right');
  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('revealed'));
  } else {
    const revObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('revealed'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -30px 0px' });
    reveals.forEach((el) => revObs.observe(el));
  }

  // 5. Counters
  const counters = document.querySelectorAll('.counter-num');
  const runCounter = (el) => {
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || '';
    if (reduced) { el.textContent = `${target}${suffix}`; return; }
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / 1000, 1);
      el.textContent = `${Math.round((1 - Math.pow(1 - p, 3)) * target)}${p === 1 ? suffix : ''}`;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window && !reduced) {
    const cObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => { if (e.isIntersecting) { runCounter(e.target); obs.unobserve(e.target); } });
    }, { threshold: 0.35 });
    counters.forEach((c) => cObs.observe(c));
  }

  // 6. Self-drawing result charts
  document.querySelectorAll('.trend-svg').forEach((svg) => {
    const lines = svg.querySelectorAll('.t-line');
    lines.forEach((l) => {
      if (typeof l.getTotalLength !== 'function') return;
      const len = l.getTotalLength();
      l.style.strokeDasharray = `${len}`;
      l.style.strokeDashoffset = reduced ? '0' : `${len}`;
    });
    if (reduced || !('IntersectionObserver' in window)) return;
    const obs = new IntersectionObserver((entries, o) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          lines.forEach((l) => { l.style.strokeDashoffset = '0'; });
          o.unobserve(e.target);
        }
      });
    }, { threshold: 0.25 });
    obs.observe(svg);
  });

  // 7. Typing Search Demo -> AI Overview
  const typed = document.getElementById('search-typed');
  const ai = document.getElementById('ai-overview');
  const query = 'best real estate agency in Dhaka';
  if (typed && ai) {
    if (reduced) {
      typed.textContent = query;
      ai.classList.add('visible');
    } else {
      let tid = null;
      const cycle = () => {
        ai.classList.remove('visible');
        typed.textContent = '';
        let i = 0;
        const next = () => {
          if (i <= query.length) {
            typed.textContent = query.slice(0, i);
            i += 1;
            tid = window.setTimeout(next, 44 + Math.random() * 26);
          } else {
            tid = window.setTimeout(() => {
              ai.classList.add('visible');
              tid = window.setTimeout(cycle, 4600);
            }, 350);
          }
        };
        next();
      };
      tid = window.setTimeout(cycle, 500);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && tid) { window.clearTimeout(tid); tid = null; }
        else if (!document.hidden && !tid) { tid = window.setTimeout(cycle, 350); }
      });
    }
  }

  // 8. Desktop card tilt & glow
  if (finePointer && !reduced) {
    document.querySelectorAll('.glow-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);
        if (card.classList.contains('tilt-card')) {
          const rx = ((y / r.height) - 0.5) * -3.5;
          const ry = ((x / r.width) - 0.5) * 3.5;
          card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
        }
      }, { passive: true });
      card.addEventListener('pointerleave', () => { if (card.classList.contains('tilt-card')) card.style.transform = ''; });
    });
  }

  // 9. Gallery Masonry Filters + Lightbox
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const gItems = Array.from(document.querySelectorAll('.g-item'));
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      gItems.forEach((item) => {
        const show = f === 'all' || item.dataset.cat === f;
        item.classList.toggle('is-hidden', !show);
      });
    });
  });

  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbCap = document.getElementById('lb-caption');
  const lbClose = document.getElementById('lb-close');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');
  let activeTriggers = [];
  let activeIdx = 0;

  const showSlide = (idx) => {
    if (!activeTriggers.length) return;
    activeIdx = (idx + activeTriggers.length) % activeTriggers.length;
    const t = activeTriggers[activeIdx];
    lbImg.src = t.dataset.full;
    lbImg.alt = t.querySelector('img')?.alt || '';
    lbCap.textContent = t.dataset.caption || '';
  };

  const openLb = (trigger) => {
    activeTriggers = gItems
      .filter((i) => !i.classList.contains('is-hidden'))
      .map((i) => i.querySelector('.g-trigger'));
    activeIdx = Math.max(0, activeTriggers.indexOf(trigger));
    showSlide(activeIdx);
    lb.hidden = false;
    lbClose.focus();
  };

  const closeLb = () => {
    lb.hidden = true;
    lbImg.src = '';
  };

  document.querySelectorAll('.g-trigger').forEach((t) => {
    t.addEventListener('click', () => openLb(t));
  });
  if (lbClose) lbClose.addEventListener('click', closeLb);
  if (lbPrev) lbPrev.addEventListener('click', () => showSlide(activeIdx - 1));
  if (lbNext) lbNext.addEventListener('click', () => showSlide(activeIdx + 1));
  if (lb) {
    lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', (e) => {
      if (lb.hidden) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') showSlide(activeIdx - 1);
      if (e.key === 'ArrowRight') showSlide(activeIdx + 1);
    });
  }

  // 10. Contact Form -> WhatsApp
  const form = document.getElementById('contact-form');
  const formMsg = document.getElementById('form-msg');
  if (form && formMsg) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('c-name')?.value || '').trim();
      const site = (document.getElementById('c-site')?.value || '').trim();
      const note = (document.getElementById('c-msg')?.value || '').trim();
      if (!name || !site) {
        formMsg.textContent = 'Please add your name and website or business name.';
        return;
      }
      const lines = ['Assalamu Alaikum Lamia,', `Name: ${name}`, `Website: ${site}`];
      if (note) lines.push(`Message: ${note}`);
      formMsg.textContent = 'Opening WhatsApp...';
      window.open(`https://wa.me/${WA}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
    });
  }
})();
