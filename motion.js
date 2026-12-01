/**
 * ============================================================================
 * Motion Engine — Lenis Smooth Scroll + GSAP 3 ScrollTrigger Choreography
 * كلية علوم الحاسوب والرياضيات — جامعة الموصل
 *
 * Architecture:
 * 1. Lenis inertia scroll synced to GSAP ticker (zero-jitter 60/120fps)
 * 2. Hero entrance timeline + animated stat counters
 * 3. Hero scroll-parallax & ambient depth orbs
 * 4. Section-by-section ScrollTrigger reveals & staggered grid cascades
 * 5. Scroll-velocity micro-physics + active nav section tracking
 * 6. Tactile 3D card tilt, cursor spotlight, and magnetic CTAs (desktop)
 * ============================================================================
 */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchOrCoarse = window.matchMedia('(pointer: coarse)').matches;

  if (prefersReducedMotion) {
    document.querySelectorAll('.reveal-on-scroll').forEach(el => el.classList.add('revealed'));
    return;
  }

  // Wait for DOM + deferred libraries
  document.addEventListener('DOMContentLoaded', () => {
    const hasLenis = typeof window.Lenis === 'function';
    const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

    if (!hasGSAP) {
      // Fallback: ensure everything stays visible
      document.querySelectorAll('.reveal-on-scroll').forEach(el => el.classList.add('revealed'));
      return;
    }

    document.documentElement.classList.add('motion-ready');
    gsap.registerPlugin(ScrollTrigger);

    // Prevent GSAP from jumping on tab switch / heavy frames
    gsap.ticker.lagSmoothing(0);

    // ------------------------------------------------------------------------
    // 1. Initialize Lenis Smooth Scroll & Sync with GSAP ScrollTrigger
    // ------------------------------------------------------------------------
    let lenis = null;

    if (hasLenis) {
      lenis = new Lenis({
        lerp: 0.085,
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.5,
        infinite: false
      });

      window.__lenis = lenis;

      // Mark inner scrollable containers so Lenis doesn't hijack their scroll
      const preventSelectors = [
        '.ai-chat-body',
        '.ai-settings-modal',
        '#campus-map',
        '#mobile-menu-drawer',
        '.algo-select'
      ];
      preventSelectors.forEach(sel => {
        document.querySelectorAll(sel).forEach(el => el.setAttribute('data-lenis-prevent', ''));
      });

      // Sync Lenis scroll with ScrollTrigger & Progress Bar
      const progressBar = document.getElementById('progress-bar');
      const navbar = document.getElementById('main-nav');
      const backToTopBtn = document.getElementById('back-to-top');

      lenis.on('scroll', ({ scroll, limit, progress, velocity }) => {
        ScrollTrigger.update();

        // GPU-accelerated reading progress bar
        if (progressBar && limit > 0) {
          progressBar.style.width = '100%';
          progressBar.style.transform = `scaleX(${Math.min(Math.max(progress, 0), 1)})`;
        }

        // Navbar & back-to-top state
        if (navbar) {
          navbar.classList.toggle('is-scrolled', scroll > 50);
        }
        if (backToTopBtn) {
          backToTopBtn.classList.toggle('show', scroll > 600);
        }

        // Subtle velocity-reactive micro-tilt on section tags (clamped for crispness)
        const clampedSkew = Math.max(-2.2, Math.min(2.2, velocity * 0.04));
        gsap.to('.section-tag', {
          skewX: clampedSkew,
          duration: 0.4,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      });

      // Drive Lenis via GSAP ticker
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });

      // Smooth anchor navigation via Lenis
      document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
          const href = anchor.getAttribute('href');
          if (!href || href === '#') return;
          const target = document.querySelector(href);
          if (!target) return;

          e.preventDefault();
          // Close mobile drawer if open
          const drawer = document.getElementById('mobile-menu-drawer');
          const toggleBtn = document.getElementById('mobile-menu-btn');
          const backdrop = document.getElementById('mobile-drawer-backdrop');
          if (drawer && drawer.classList.contains('is-open')) {
            drawer.classList.remove('is-open');
            if (toggleBtn) {
              toggleBtn.classList.remove('is-active');
              toggleBtn.setAttribute('aria-expanded', 'false');
            }
            if (backdrop) backdrop.classList.remove('is-open');
          }

          lenis.scrollTo(target, {
            offset: -84,
            duration: 1.35,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
          });
        });
      });

      // Back-to-top via Lenis
      if (backToTopBtn) {
        backToTopBtn.addEventListener('click', (e) => {
          e.stopImmediatePropagation();
          lenis.scrollTo(0, {
            duration: 1.45,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
          });
        }, true);
      }

      // Pause Lenis automatically when Cinematic Descent locks html
      const lockObserver = new MutationObserver(() => {
        if (document.documentElement.classList.contains('cine-lock')) {
          lenis.stop();
        } else {
          lenis.start();
        }
      });
      lockObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class']
      });
    }

    // ------------------------------------------------------------------------
    // 2. Inject Ambient Parallax Depth Orbs
    // ------------------------------------------------------------------------
    injectAmbientOrbs();

    // ------------------------------------------------------------------------
    // 3. Hero Entrance Choreography & Animated Stat Counters
    // ------------------------------------------------------------------------
    initHeroChoreography();

    // ------------------------------------------------------------------------
    // 4. ScrollTrigger Section Choreography
    // ------------------------------------------------------------------------
    initSectionChoreography();

    // ------------------------------------------------------------------------
    // 5. Active Navigation Section Tracker
    // ------------------------------------------------------------------------
    initActiveNavTracker();

    // ------------------------------------------------------------------------
    // 6. Tactile Desktop Micro-Interactions (3D Tilt, Spotlight, Magnetic)
    // ------------------------------------------------------------------------
    if (!isTouchOrCoarse) {
      initCardSpotlightAndTilt();
      initMagneticButtons();
    }

    // Refresh ScrollTrigger after fonts & Lucide icons settle
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
    window.addEventListener('load', () => ScrollTrigger.refresh());
  });

  /* ==========================================================================
     Ambient Parallax Orbs
     ========================================================================== */
  function injectAmbientOrbs() {
    const layer = document.createElement('div');
    layer.className = 'motion-ambient-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = `
      <div class="motion-orb motion-orb-1"></div>
      <div class="motion-orb motion-orb-2"></div>
      <div class="motion-orb motion-orb-3"></div>
    `;
    document.body.prepend(layer);

    gsap.to('.motion-orb-1', {
      yPercent: 35,
      xPercent: -12,
      ease: 'none',
      scrollTrigger: {
        trigger: 'body',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.5
      }
    });

    gsap.to('.motion-orb-2', {
      yPercent: -40,
      xPercent: 15,
      ease: 'none',
      scrollTrigger: {
        trigger: 'body',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.8
      }
    });

    gsap.to('.motion-orb-3', {
      yPercent: -28,
      xPercent: -10,
      ease: 'none',
      scrollTrigger: {
        trigger: 'body',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.3
      }
    });
  }

  /* ==========================================================================
     Hero Choreography + Stat Counters + Scroll Parallax
     ========================================================================== */
  function initHeroChoreography() {
    const hero = document.querySelector('.hero-section');
    if (!hero) return;

    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

    tl.from('#main-nav', {
      y: -28,
      opacity: 0,
      duration: 0.85,
      clearProps: 'transform'
    })
      .from('.hero-badge-wrapper', {
        y: 22,
        scale: 0.92,
        opacity: 0,
        duration: 0.75,
        clearProps: 'transform'
      }, '-=0.55')
      .from('.hero-title', {
        y: 44,
        opacity: 0,
        clipPath: 'inset(0 0 100% 0)',
        duration: 1.05,
        clearProps: 'clipPath,transform'
      }, '-=0.5')
      .from('.hero-subtitle', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        clearProps: 'transform'
      }, '-=0.65')
      .from('.hero-ticker-wrap', {
        y: 20,
        scale: 0.97,
        opacity: 0,
        duration: 0.75,
        clearProps: 'transform'
      }, '-=0.55')
      .from('.hero-buttons > a', {
        y: 24,
        scale: 0.94,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'back.out(1.4)',
        clearProps: 'transform'
      }, '-=0.55')
      .from('.stats-card', {
        y: 36,
        scale: 0.97,
        opacity: 0,
        duration: 0.9,
        clearProps: 'transform'
      }, '-=0.45')
      .from('.stat-item', {
        y: 18,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        clearProps: 'transform'
      }, '-=0.6');

    // Animate Stat Numbers smoothly
    const statNumbers = document.querySelectorAll('.stat-number');
    statNumbers.forEach((el) => {
      const raw = el.textContent.trim();
      const hasPlus = raw.startsWith('+');
      const targetVal = parseInt(raw.replace(/[^\d]/g, ''), 10);
      if (Number.isNaN(targetVal)) return;

      const startVal = targetVal > 100 ? targetVal - 43 : 0;
      const counter = { val: startVal };

      gsap.to(counter, {
        val: targetVal,
        duration: 1.8,
        delay: 0.55,
        ease: 'power3.out',
        onUpdate: () => {
          const current = Math.round(counter.val);
          el.textContent = hasPlus ? `+${current}` : `${current}`;
        }
      });
    });

    // Hero Scroll Parallax (Spatial depth on desktop; keep crisp legibility on mobile)
    if (!isTouchOrCoarse && window.innerWidth >= 768) {
      gsap.to('.hero-content', {
        yPercent: -14,
        opacity: 0.25,
        scale: 0.96,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-section',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8
        }
      });

      gsap.to('#hero-canvas', {
        yPercent: 18,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-section',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8
        }
      });
    }
  }

  /* ==========================================================================
     ScrollTrigger Section-by-Section Choreography
     ========================================================================== */
  function initSectionChoreography() {
    // 1. Section Headers (Tag -> Title -> Subtitle)
    gsap.utils.toArray('.section-header').forEach((header) => {
      header.classList.add('revealed');
      const tag = header.querySelector('.section-tag');
      const title = header.querySelector('.section-title');
      const subtitle = header.querySelector('.section-subtitle');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: header,
          start: 'top 84%',
          once: true
        }
      });

      if (tag) {
        tl.from(tag, {
          y: 18,
          opacity: 0,
          duration: 0.55,
          ease: 'power3.out',
          clearProps: 'transform'
        });
      }
      if (title) {
        tl.from(title, {
          y: 34,
          opacity: 0,
          clipPath: 'inset(0 0 100% 0)',
          duration: 0.85,
          ease: 'expo.out',
          clearProps: 'clipPath,transform'
        }, '-=0.35');
      }
      if (subtitle) {
        tl.from(subtitle, {
          y: 20,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform'
        }, '-=0.5');
      }
    });

    // 2. About Vision Card & Deanery Banner
    const visionCard = document.querySelector('.about-vision-card');
    if (visionCard) {
      visionCard.classList.add('revealed');
      gsap.from(visionCard, {
        y: 48,
        scale: 0.97,
        opacity: 0,
        duration: 0.95,
        ease: 'expo.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: visionCard,
          start: 'top 84%',
          once: true
        }
      });
    }

    const deaneryBanner = document.querySelector('.deanery-banner');
    if (deaneryBanner) {
      deaneryBanner.classList.add('revealed');
      gsap.from(deaneryBanner, {
        y: 36,
        scale: 0.98,
        opacity: 0,
        duration: 0.85,
        ease: 'expo.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: deaneryBanner,
          start: 'top 86%',
          once: true
        }
      });
    }

    // 3. Staggered Grid Waves
    const staggeredGrids = [
      { container: '.about-features-grid', items: '.feature-box', stagger: 0.08 },
      { container: '#curriculum .curriculum-stack', items: '.year-card', stagger: 0.1 },
      { container: '#labs .card-grid-3', items: '.lab-card', stagger: 0.08 },
      { container: '#college .card-grid-3', items: '.college-dept-card', stagger: 0.06 },
      { container: '#faq .faq-container', items: '.faq-item', stagger: 0.07 }
    ];

    staggeredGrids.forEach(({ container, items, stagger }) => {
      const parent = document.querySelector(container);
      if (!parent) return;
      const cards = parent.querySelectorAll(items);
      if (!cards.length) return;

      cards.forEach(c => c.classList.add('revealed'));

      gsap.from(cards, {
        y: 32,
        scale: 0.97,
        opacity: 0,
        duration: 0.7,
        stagger: stagger,
        ease: 'expo.out',
        clearProps: 'opacity,transform',
        scrollTrigger: {
          trigger: parent,
          start: 'top 90%',
          once: true
        }
      });
    });

    // 5. Algorithm Lab & Location Panels
    ['.algo-panel', '.location-panel'].forEach((selector) => {
      const panel = document.querySelector(selector);
      if (!panel) return;
      panel.classList.add('revealed');
      gsap.from(panel, {
        y: 45,
        scale: 0.97,
        opacity: 0,
        duration: 0.9,
        ease: 'expo.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: panel,
          start: 'top 84%',
          once: true
        }
      });
    });

    // 6. Footer Columns Stagger
    const footerGrid = document.querySelector('.footer-grid');
    if (footerGrid) {
      gsap.from(footerGrid.children, {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.site-footer',
          start: 'top 88%',
          once: true
        }
      });
    }

    // Fallback: mark any remaining .reveal-on-scroll elements as revealed on enter
    gsap.utils.toArray('.reveal-on-scroll').forEach((el) => {
      if (el.classList.contains('revealed')) return;
      el.classList.add('revealed');
      gsap.from(el, {
        y: 32,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true
        }
      });
    });
  }

  /* ==========================================================================
     Active Navigation Link Tracker
     ========================================================================== */
  function initActiveNavTracker() {
    const navLinks = document.querySelectorAll('.nav-menu-desktop .nav-link[href^="#"]');
    if (!navLinks.length) return;

    const sectionIds = Array.from(navLinks)
      .map(link => link.getAttribute('href'))
      .filter(Boolean);

    sectionIds.forEach((id) => {
      const section = document.querySelector(id);
      if (!section) return;

      ScrollTrigger.create({
        trigger: section,
        start: 'top 45%',
        end: 'bottom 45%',
        onToggle: (self) => {
          if (self.isActive) {
            navLinks.forEach(l => l.classList.remove('is-active-section'));
            const active = document.querySelector(`.nav-menu-desktop .nav-link[href="${id}"]`);
            if (active) active.classList.add('is-active-section');
          }
        }
      });
    });
  }

  /* ==========================================================================
     3D Perspective Card Tilt + Cursor Spotlight (Desktop)
     ========================================================================== */
  function initCardSpotlightAndTilt() {
    const cards = document.querySelectorAll(
      '.feature-box, .year-card, .lab-card, .college-dept-card, .about-vision-card'
    );

    cards.forEach((card) => {
      card.classList.add('motion-card-interactive');

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);
        card.style.setProperty('--spotlight-opacity', '1');

        // Gentle 3D tilt (clamped to +/- 3deg for clarity)
        const normX = (x / rect.width - 0.5) * 2;
        const normY = (y / rect.height - 0.5) * 2;
        const rotateY = normX * 3;
        const rotateX = -normY * 3;

        gsap.to(card, {
          rotateX,
          rotateY,
          transformPerspective: 1000,
          duration: 0.35,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      });

      card.addEventListener('mouseleave', () => {
        card.style.setProperty('--spotlight-opacity', '0');
        gsap.to(card, {
          rotateX: 0,
          rotateY: 0,
          duration: 0.6,
          ease: 'elastic.out(1, 0.5)',
          overwrite: 'auto'
        });
      });
    });
  }

  /* ==========================================================================
     Magnetic CTA Buttons (Desktop)
     ========================================================================== */
  function initMagneticButtons() {
    const targets = document.querySelectorAll('.btn-primary, .nav-ai-btn, .btn-back-to-top');

    targets.forEach((btn) => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' });

      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const relX = e.clientX - rect.left - rect.width / 2;
        const relY = e.clientY - rect.top - rect.height / 2;
        xTo(relX * 0.22);
        yTo(relY * 0.22);
      });

      btn.addEventListener('mouseleave', () => {
        xTo(0);
        yTo(0);
      });
    });
  }
})();
