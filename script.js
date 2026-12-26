/* ==========================================================================
   Lamia Islam — Interactive Behaviour & Motion Layer
   Vanilla JavaScript, IntersectionObserver, respects prefers-reduced-motion
   ========================================================================== */

(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WHATSAPP_NUMBER = '8801750398920';

  // Footer year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // ------------------------------------------------------------------------
  // 1. Navbar scroll state, mobile drawer & active section highlight
  // ------------------------------------------------------------------------
  const header = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  const updateHeaderState = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 24);
  };
  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  if (navToggle && mobileDrawer) {
    const closeDrawer = () => {
      navToggle.setAttribute('aria-expanded', 'false');
      mobileDrawer.classList.remove('open');
      mobileDrawer.setAttribute('aria-hidden', 'true');
    };

    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isOpen));
      mobileDrawer.classList.toggle('open', !isOpen);
      mobileDrawer.setAttribute('aria-hidden', String(isOpen));
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('click', (event) => {
      if (
        mobileDrawer.classList.contains('open') &&
        !mobileDrawer.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        closeDrawer();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeDrawer();
    });
  }

  // Active nav link via IntersectionObserver
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
    );
    sections.forEach((section) => sectionObserver.observe(section));
  }

  // ------------------------------------------------------------------------
  // 2. Hero headline word-by-word reveal
  // ------------------------------------------------------------------------
  const heroTitle = document.querySelector('[data-split-words]');
  if (heroTitle && !prefersReducedMotion) {
    let wordIndex = 0;
    const wrapTextNodes = (node) => {
      const children = Array.from(node.childNodes);
      children.forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const text = child.textContent;
          if (!text.trim()) return;
          const fragment = document.createDocumentFragment();
          const parts = text.split(/(\s+)/);
          parts.forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              fragment.appendChild(document.createTextNode(part));
            } else {
              const span = document.createElement('span');
              span.className = 'hero-word';
              span.style.animationDelay = `${0.08 + wordIndex * 0.085}s`;
              span.textContent = part;
              fragment.appendChild(span);
              wordIndex += 1;
            }
          });
          node.replaceChild(fragment, child);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          if (child.classList.contains('text-coral')) {
            const span = document.createElement('span');
            span.className = 'hero-word text-coral';
            span.style.animationDelay = `${0.08 + wordIndex * 0.085}s`;
            span.textContent = child.textContent;
            node.replaceChild(span, child);
            wordIndex += 1;
          } else {
            wrapTextNodes(child);
          }
        }
      });
    };
    wrapTextNodes(heroTitle);
  }

  // ------------------------------------------------------------------------
  // 3. Hero typing search demo -> AI Overview card reveal
  // ------------------------------------------------------------------------
  const typedEl = document.getElementById('search-typed');
  const aiOverviewEl = document.getElementById('ai-overview');
  const demoQuery = 'best real estate agency in Dhaka';

  if (typedEl && aiOverviewEl) {
    if (prefersReducedMotion) {
      typedEl.textContent = demoQuery;
      aiOverviewEl.classList.add('visible');
    } else {
      let idx = 0;
      let timerId = null;

      const runCycle = () => {
        aiOverviewEl.classList.remove('visible');
        typedEl.textContent = '';
        idx = 0;

        const typeNext = () => {
          if (idx <= demoQuery.length) {
            typedEl.textContent = demoQuery.slice(0, idx);
            idx += 1;
            const delay = idx < 5 ? 65 : 42 + Math.random() * 28;
            timerId = window.setTimeout(typeNext, delay);
          } else {
            timerId = window.setTimeout(() => {
              aiOverviewEl.classList.add('visible');
              timerId = window.setTimeout(runCycle, 4800);
            }, 420);
          }
        };

        typeNext();
      };

      timerId = window.setTimeout(runCycle, 650);

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          if (timerId) {
            window.clearTimeout(timerId);
            timerId = null;
          }
        } else if (!timerId) {
          timerId = window.setTimeout(runCycle, 400);
        }
      });
    }
  }

  // ------------------------------------------------------------------------
  // 4. Scroll-reveal with stagger
  // ------------------------------------------------------------------------
  const revealTargets = document.querySelectorAll('[data-reveal], [data-stagger]');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach((el) => el.classList.add('revealed'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );
    revealTargets.forEach((el) => revealObserver.observe(el));
  }

  // ------------------------------------------------------------------------
  // 5. Counting numbers animation
  // ------------------------------------------------------------------------
  const counterNums = document.querySelectorAll('.counter-num');
  const animateCounter = (el) => {
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || '';
    if (prefersReducedMotion) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    const duration = 1200;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = `${current}${progress === 1 ? suffix : ''}`;
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
  };

  if (counterNums.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      counterNums.forEach((el) => {
        el.textContent = `${el.dataset.target || 0}${el.dataset.suffix || ''}`;
      });
    } else {
      const counterObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.35 }
      );
      counterNums.forEach((el) => counterObserver.observe(el));
    }
  }

  // ------------------------------------------------------------------------
  // 6. SVG line charts draw on scroll
  // ------------------------------------------------------------------------
  const chartWraps = document.querySelectorAll('.case-chart-wrap');
  chartWraps.forEach((wrap) => {
    const lines = wrap.querySelectorAll('.chart-line');
    lines.forEach((line) => {
      if (typeof line.getTotalLength !== 'function') return;
      const len = line.getTotalLength();
      line.style.strokeDasharray = `${len}`;
      line.style.strokeDashoffset = prefersReducedMotion ? '0' : `${len}`;
    });

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      wrap.classList.add('in-view');
      return;
    }

    const chartObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            wrap.classList.add('in-view');
            lines.forEach((line) => {
              line.style.strokeDashoffset = '0';
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    chartObserver.observe(wrap);
  });

  // ------------------------------------------------------------------------
  // 7. Gentle image parallax
  // ------------------------------------------------------------------------
  const parallaxItems = Array.from(document.querySelectorAll('.parallax-item'));
  if (parallaxItems.length && !prefersReducedMotion) {
    let ticking = false;
    const applyParallax = () => {
      const viewportH = window.innerHeight;
      parallaxItems.forEach((item) => {
        const rect = item.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > viewportH + 120) return;
        const speed = Number(item.dataset.parallax || 0.05);
        const centerOffset = rect.top + rect.height / 2 - viewportH / 2;
        const translateY = Math.max(-22, Math.min(22, centerOffset * speed * -0.5));
        item.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0)`;
      });
      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          requestAnimationFrame(applyParallax);
          ticking = true;
        }
      },
      { passive: true }
    );
    applyParallax();
  }

  // ------------------------------------------------------------------------
  // 8. Quick Audit URL Form -> WhatsApp prefilled
  // ------------------------------------------------------------------------
  const auditForm = document.getElementById('audit-form');
  const auditUrlInput = document.getElementById('audit-url');
  const auditFeedback = document.getElementById('audit-feedback');

  if (auditForm && auditUrlInput && auditFeedback) {
    auditForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const raw = auditUrlInput.value.trim();
      if (!raw || raw.length < 4 || !raw.includes('.')) {
        auditFeedback.textContent = 'Please enter a valid website address (for example: yourwebsite.com).';
        auditFeedback.classList.add('error');
        auditUrlInput.focus();
        return;
      }

      auditFeedback.classList.remove('error');
      const message = `Assalamu Alaikum Lamia, AUDIT request for my website: ${raw}`;
      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      auditFeedback.textContent = 'Opening WhatsApp with your audit request...';
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  }

  // ------------------------------------------------------------------------
  // 9. Contact Form -> Opens WhatsApp with filled details (no backend)
  // ------------------------------------------------------------------------
  const contactForm = document.getElementById('contact-form');
  const contactFeedback = document.getElementById('contact-feedback');

  if (contactForm && contactFeedback) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = (document.getElementById('c-name')?.value || '').trim();
      const website = (document.getElementById('c-website')?.value || '').trim();
      const service = (document.getElementById('c-service')?.value || '').trim();
      const note = (document.getElementById('c-message')?.value || '').trim();

      if (!name || !website) {
        contactFeedback.textContent = 'Please add your name and website or business name.';
        contactFeedback.className = 'form-feedback error';
        return;
      }

      const lines = [
        'Assalamu Alaikum Lamia,',
        `Name: ${name}`,
        `Website / Business: ${website}`,
        `Interested in: ${service}`,
      ];
      if (note) {
        lines.push(`Message: ${note}`);
      }

      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
      contactFeedback.textContent = 'Opening WhatsApp with your details...';
      contactFeedback.className = 'form-feedback ok';
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  }
})();
