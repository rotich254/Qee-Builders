/**
 * main.js — Page-specific features
 * nav.js (loaded first) handles: header inject, footer inject,
 * burger, scroll-shrink, back-to-top, page transitions.
 * This file handles: hero slider, scroll-reveal, counters,
 * testimonials, contact form.
 */
'use strict';

const qs  = (s, c = document) => c.querySelector(s);
const qsa = (s, c = document) => [...c.querySelectorAll(s)];

document.addEventListener('DOMContentLoaded', () => {

  /* ── 1. Hero slider ─────────────────────────────── */
  const heroSlides = qsa('.hero-slide');
  const heroDots   = qsa('.hero-dot');
  if (heroSlides.length) {
    let cur = 0, heroTimer;
    function heroGo(idx) {
      heroSlides[cur].classList.remove('active');
      heroDots[cur] && heroDots[cur].classList.remove('active');
      cur = (idx + heroSlides.length) % heroSlides.length;
      heroSlides[cur].classList.add('active');
      heroDots[cur] && heroDots[cur].classList.add('active');
    }
    heroDots.forEach((d, i) => d.addEventListener('click', () => {
      clearInterval(heroTimer);
      heroGo(i);
      heroTimer = setInterval(() => heroGo(cur + 1), 6000);
    }));
    heroTimer = setInterval(() => heroGo(cur + 1), 6000);
  }

  /* ── 2. Scroll-reveal ───────────────────────────── */
  const revealEls = qsa('.reveal, .reveal-up, .reveal-left, .reveal-right');
  if (revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in-view');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  }

  /* ── 3. Animated counters ───────────────────────── */
  const counters = qsa('.stat-number[data-count]');
  if (counters.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el  = e.target;
        const max = parseInt(el.dataset.count, 10);
        const dur = 1800, step = 16;
        const inc = max / (dur / step);
        let val = 0;
        const tick = () => {
          val += inc;
          if (val >= max) { el.textContent = max; return; }
          el.textContent = Math.floor(val);
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        io.unobserve(el);
      });
    }, { threshold: 0.4 });
    counters.forEach(c => io.observe(c));
  }

  /* ── 4. Testimonials slider ─────────────────────── */
  const tSlides = qsa('.testimonial-slide');
  const tDots   = qsa('.t-dot');
  const tPrev   = qs('.t-prev');
  const tNext   = qs('.t-next');
  if (tSlides.length) {
    let tCur = 0, tTimer;
    function tShow(idx) {
      tSlides[tCur].classList.remove('active');
      tDots[tCur] && tDots[tCur].classList.remove('active');
      tCur = (idx + tSlides.length) % tSlides.length;
      tSlides[tCur].classList.add('active');
      tDots[tCur] && tDots[tCur].classList.add('active');
    }
    function tStart() { tTimer = setInterval(() => tShow(tCur + 1), 5500); }
    function tStop()  { clearInterval(tTimer); }

    tPrev && tPrev.addEventListener('click', () => { tStop(); tShow(tCur - 1); tStart(); });
    tNext && tNext.addEventListener('click', () => { tStop(); tShow(tCur + 1); tStart(); });
    tDots.forEach((d, i) => d.addEventListener('click', () => { tStop(); tShow(i); tStart(); }));

    // Touch swipe
    const track = qs('#testimonials-track');
    if (track) {
      let sx = 0;
      track.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
      track.addEventListener('touchend',   e => {
        const diff = sx - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 40) { tStop(); diff > 0 ? tShow(tCur + 1) : tShow(tCur - 1); tStart(); }
      }, { passive: true });
    }
    tStart();
  }

  /* ── 5. Contact form (client-side feedback only) ── */
  const form = qs('#contact-form');
  if (form) {
    const feedback = qs('#form-feedback');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name    = form.querySelector('#cf-name')?.value.trim();
      const email   = form.querySelector('#cf-email')?.value.trim();
      const message = form.querySelector('#cf-message')?.value.trim();

      if (!name || !email || !message) {
        feedback.className = 'form-feedback error';
        feedback.textContent = 'Please fill in all required fields.';
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        feedback.className = 'form-feedback error';
        feedback.textContent = 'Please enter a valid email address.';
        return;
      }

      // Simulate send success (replace with real fetch/email service)
      const btn = form.querySelector('.form-submit');
      btn.disabled = true;
      btn.querySelector('.submit-text').textContent = 'Sending…';

      setTimeout(() => {
        feedback.className = 'form-feedback success';
        feedback.textContent = '✓ Your message was sent! We\'ll be in touch within one business day.';
        form.reset();
        btn.disabled = false;
        btn.querySelector('.submit-text').textContent = 'Send Message';
      }, 1200);
    });
  }

  /* ── 6. Hero content entrance animation ─────────── */
  // Stagger the hero reveal-up items on first load
  qsa('.hero-content .reveal-up').forEach((el, i) => {
    el.style.animationDelay = `${0.2 + i * 0.2}s`;
    el.classList.add('in-view');
  });

});
