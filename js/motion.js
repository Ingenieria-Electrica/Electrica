/**
 * SISTEMA DE MOVIMIENTO CINEMÁTICO · INGENIERÍA ELÉCTRICA UNAL
 * Integra Lenis (smooth scroll) + GSAP ScrollTrigger + Micro-interacciones magnéticas
 * Seguro ante fallos de red/offline y respetuoso de prefers-reduced-motion.
 */

(function initMotionSystem() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pointerFine = window.matchMedia('(pointer: fine)').matches;

  // 1. Barra de progreso de lectura (ligera y sin layout thrashing)
  function initScrollProgress() {
    let bar = document.querySelector('.scroll-progreso');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'scroll-progreso';
      bar.setAttribute('aria-hidden', 'true');
      document.body.prepend(bar);
    }

    if (reduceMotion) return;

    const updateProgress = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };

    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    updateProgress();
  }

  // 2. Botones magnéticos sutiles (Emil / GSAP)
  function initMagnetic() {
    if (reduceMotion || !pointerFine || typeof window.gsap === 'undefined') return;
    const targets = document.querySelectorAll('[data-magnetic]');
    targets.forEach((el) => {
      if (el.dataset.magneticInit) return;
      el.dataset.magneticInit = '1';

      const xTo = window.gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' });
      const yTo = window.gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' });

      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const relX = (e.clientX - rect.left - rect.width / 2) * 0.16;
        const relY = (e.clientY - rect.top - rect.height / 2) * 0.16;
        xTo(relX);
        yTo(relY);
      });

      el.addEventListener('mouseleave', () => {
        xTo(0);
        yTo(0);
      });
    });
  }

  // 3. Animaciones de entrada del Hero y ScrollTrigger reveals
  function initGsapAndLenis() {
    if (reduceMotion) return;

    const hasGsap = typeof window.gsap !== 'undefined';
    const hasScrollTrigger = typeof window.ScrollTrigger !== 'undefined';
    const hasLenis = typeof window.Lenis !== 'undefined';

    if (hasGsap && hasScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      window.gsap.defaults({ ease: 'power3.out', duration: 0.75 });
    }

    // Lenis sincronizado con GSAP ticker
    if (hasLenis) {
      const lenis = new window.Lenis({
        lerp: 0.085,
        smoothWheel: true,
        wheelMultiplier: 0.95,
        anchors: true,
      });

      window.__lenis = lenis;

      if (hasGsap && hasScrollTrigger) {
        lenis.on('scroll', window.ScrollTrigger.update);
        window.gsap.ticker.add((time) => {
          lenis.raf(time * 1000);
        });
        window.gsap.ticker.lagSmoothing(0);
      } else {
        function raf(time) {
          lenis.raf(time);
          requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
      }
    }

    if (!hasGsap) return;

    // Entrada del Hero (sin scale(0), siempre >= 0.96)
    const heroItems = document.querySelectorAll('[data-enter]');
    if (heroItems.length) {
      window.gsap.fromTo(
        heroItems,
        { y: 18, opacity: 0, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.75,
          stagger: 0.06,
          ease: 'power4.out',
          clearProps: 'transform,opacity',
        }
      );
    }

    if (!hasScrollTrigger) return;

    // Grupos de revelación al hacer scroll
    const observerScan = () => {
      document.querySelectorAll('[data-reveal]:not([data-revealed])').forEach((el) => {
        el.dataset.revealed = '1';
        window.gsap.fromTo(
          el,
          { y: 22, opacity: 0, scale: 0.98 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.7,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      document.querySelectorAll('[data-reveal-group]:not([data-revealed])').forEach((group) => {
        const items = group.querySelectorAll('[data-reveal-item]');
        if (!items.length) return;
        group.dataset.revealed = '1';
        window.gsap.fromTo(
          items,
          { y: 20, opacity: 0, scale: 0.97 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.65,
            stagger: 0.065,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: group,
              start: 'top 85%',
              once: true,
            },
          }
        );
      });
    };

    observerScan();
    window.addEventListener('load', () => {
      observerScan();
      window.ScrollTrigger.refresh();
    });

    // Exponer refresco para secciones cargadas dinámicamente por fetch (programa, perfil, grupos, malla)
    window.refrescarAnimaciones = () => {
      observerScan();
      initMagnetic();
      window.ScrollTrigger.refresh();
    };
  }

  function boot() {
    initScrollProgress();
    initGsapAndLenis();
    initMagnetic();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
