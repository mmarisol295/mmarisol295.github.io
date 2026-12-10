/* ==========================================================================
   Marisol Mejia Portfolio — Vanilla JS
   1. Mobile navigation toggle
   2. Reading progress bar (case studies)
   3. Subtle reveal-on-scroll
   4. Accessible Click-to-Zoom Lightbox with keyboard & multi-image navigation
   ========================================================================== */

(function () {
  'use strict';

  /* --- 1. Mobile Nav Toggle --- */
  const navToggle = document.getElementById('nav-toggle');
  const siteNav = document.getElementById('site-nav');

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      siteNav.classList.toggle('is-open', !expanded);
      navToggle.textContent = expanded ? 'Menu' : 'Close';
    });

    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        siteNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.textContent = 'Menu';
      });
    });
  }

  /* --- 2. Reading Progress Bar --- */
  const progressBar = document.getElementById('reading-progress');
  if (progressBar) {
    const updateProgress = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      progressBar.style.width = `${pct.toFixed(2)}%`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  /* --- 3. Reveal on Scroll --- */
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length > 0 && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* --- 4. Click-to-Zoom Lightbox --- */
  const triggers = Array.from(document.querySelectorAll('[data-lightbox-src]'));
  if (triggers.length === 0) return;

  // Build lightbox DOM once
  const modal = document.createElement('div');
  modal.className = 'lightbox';
  modal.id = 'portfolio-lightbox';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Image viewer');
  modal.innerHTML = `
    <div class="lightbox-toolbar">
      <span class="lightbox-counter" id="lightbox-counter">1 / ${triggers.length}</span>
      <div class="lightbox-controls">
        <button type="button" class="lightbox-btn" id="lightbox-zoom-toggle" aria-label="Toggle 100% zoom">Zoom 100%</button>
        <button type="button" class="lightbox-btn" id="lightbox-close" aria-label="Close lightbox">Close ✕</button>
      </div>
    </div>
    <button type="button" class="lightbox-nav lightbox-nav--prev" id="lightbox-prev" aria-label="Previous image">&#8592;</button>
    <div class="lightbox-stage" id="lightbox-stage">
      <img class="lightbox-img" id="lightbox-img" src="" alt="" />
    </div>
    <button type="button" class="lightbox-nav lightbox-nav--next" id="lightbox-next" aria-label="Next image">&#8594;</button>
    <p class="lightbox-caption" id="lightbox-caption"></p>
  `;
  document.body.appendChild(modal);

  const imgEl = document.getElementById('lightbox-img');
  const stageEl = document.getElementById('lightbox-stage');
  const captionEl = document.getElementById('lightbox-caption');
  const counterEl = document.getElementById('lightbox-counter');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');
  const zoomBtn = document.getElementById('lightbox-zoom-toggle');

  let currentIndex = 0;
  let lastFocused = null;
  let isZoomed = false;

  const setZoom = (zoomed) => {
    isZoomed = zoomed;
    imgEl.classList.toggle('is-zoomed', zoomed);
    stageEl.classList.toggle('is-zoomed', zoomed);
    zoomBtn.textContent = zoomed ? 'Fit View' : 'Zoom 100%';
  };

  const renderSlide = (index) => {
    currentIndex = (index + triggers.length) % triggers.length;
    const trigger = triggers[currentIndex];
    const src = trigger.getAttribute('data-lightbox-src');
    const alt = trigger.getAttribute('data-lightbox-alt') || '';
    const caption = trigger.getAttribute('data-lightbox-caption') || alt;

    setZoom(false);
    imgEl.src = src;
    imgEl.alt = alt;
    captionEl.textContent = caption;
    counterEl.textContent = `${currentIndex + 1} / ${triggers.length}`;
  };

  const openLightbox = (index, triggerEl) => {
    lastFocused = triggerEl || document.activeElement;
    renderSlide(index);
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };

  const closeLightbox = () => {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
    setZoom(false);
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  };

  triggers.forEach((trigger, idx) => {
    trigger.addEventListener('click', () => openLightbox(idx, trigger));
  });

  closeBtn.addEventListener('click', closeLightbox);
  prevBtn.addEventListener('click', () => renderSlide(currentIndex - 1));
  nextBtn.addEventListener('click', () => renderSlide(currentIndex + 1));
  zoomBtn.addEventListener('click', () => setZoom(!isZoomed));
  imgEl.addEventListener('click', () => setZoom(!isZoomed));

  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target === stageEl) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('is-open')) return;
    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      renderSlide(currentIndex - 1);
    } else if (e.key === 'ArrowRight') {
      renderSlide(currentIndex + 1);
    }
  });
})();
