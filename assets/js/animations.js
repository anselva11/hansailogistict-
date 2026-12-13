/**
 * HANSAI LOGISTICS & TRUCKING — Motion & Scroll Reveal System
 * Powered by Framer Motion (Motion for DOM) with graceful fallback.
 */

const MOTION_CDN = 'https://cdn.jsdelivr.net/npm/motion@11.15.0/+esm';

async function initAnimations() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heroElements = document.querySelectorAll('[data-hero-animate]');
  const heroBg = document.querySelector('[data-hero-bg]');
  const revealElements = document.querySelectorAll('[data-reveal]');
  const revealGroups = document.querySelectorAll('[data-reveal-group]');

  if (prefersReducedMotion) {
    return;
  }

  // Prime elements just before animating so no-JS fallback stays visible
  heroElements.forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(18px)';
  });

  revealElements.forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(22px)';
  });

  revealGroups.forEach((group) => {
    group.querySelectorAll('[data-reveal-item]').forEach((item) => {
      item.style.opacity = '0';
      item.style.transform = 'translateY(20px)';
    });
  });

  try {
    const { animate, inView, stagger } = await import(MOTION_CDN);

    // 1. Hero Background Image Reveal
    if (heroBg) {
      animate(
        heroBg,
        { scale: [1.06, 1], opacity: [0.82, 1] },
        { duration: 1.15, easing: [0.22, 1, 0.36, 1] }
      );
    }

    // 2. Hero Text Entrance Stagger
    if (heroElements.length > 0) {
      animate(
        heroElements,
        { opacity: [0, 1], y: [18, 0] },
        { duration: 0.65, delay: stagger(0.09, { start: 0.12 }), easing: [0.22, 1, 0.36, 1] }
      );
    }

    // 3. Single Scroll-Triggered Reveal Elements
    revealElements.forEach((el) => {
      const delay = parseFloat(el.getAttribute('data-reveal-delay') || '0');
      inView(
        el,
        () => {
          animate(
            el,
            { opacity: [0, 1], y: [22, 0] },
            { duration: 0.55, delay, easing: [0.22, 1, 0.36, 1] }
          );
        },
        { amount: 0.12 }
      );
    });

    // 4. Staggered Grid / Card Groups
    revealGroups.forEach((group) => {
      const items = group.querySelectorAll('[data-reveal-item]');
      if (!items.length) return;
      inView(
        group,
        () => {
          animate(
            items,
            { opacity: [0, 1], y: [20, 0] },
            { duration: 0.5, delay: stagger(0.07), easing: [0.22, 1, 0.36, 1] }
          );
        },
        { amount: 0.1 }
      );
    });

    // 5. Subtle Button Hover Micro-Interaction
    document.querySelectorAll('[data-btn-motion]').forEach((btn) => {
      btn.addEventListener('mouseenter', () => {
        animate(btn, { y: -1.5 }, { duration: 0.18, easing: 'ease-out' });
      });
      btn.addEventListener('mouseleave', () => {
        animate(btn, { y: 0 }, { duration: 0.18, easing: 'ease-out' });
      });
    });
  } catch (err) {
    // Graceful IntersectionObserver CSS fallback if offline/blocked
    heroElements.forEach((el, idx) => {
      el.style.transition = `opacity 0.55s ease ${idx * 80}ms, transform 0.55s ease ${idx * 80}ms`;
      requestAnimationFrame(() => {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      });
    });

    const showEl = (el, delayMs = 0) => {
      el.style.transition = `opacity 0.5s ease ${delayMs}ms, transform 0.5s ease ${delayMs}ms`;
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    };

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            if (entry.target.hasAttribute('data-reveal-group')) {
              entry.target.querySelectorAll('[data-reveal-item]').forEach((item, idx) => {
                showEl(item, idx * 65);
              });
            } else {
              showEl(entry.target);
            }
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.1 }
      );

      revealElements.forEach((el) => observer.observe(el));
      revealGroups.forEach((group) => observer.observe(group));
    } else {
      revealElements.forEach((el) => showEl(el));
      revealGroups.forEach((group) =>
        group.querySelectorAll('[data-reveal-item]').forEach((item) => showEl(item))
      );
    }
  }
}

document.addEventListener('DOMContentLoaded', initAnimations);
