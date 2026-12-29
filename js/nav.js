/**
 * nav.js — Shared navigation + footer injector + page transition engine
 *
 * Include this BEFORE main.js on every page.
 * It injects the navbar and footer HTML, sets the active link, and runs
 * a smooth clip-path / fade page-transition on every internal anchor.
 */
(function () {
  'use strict';

  /* ── 1. Shared navbar HTML ─────────────────────── */
  const NAV_HTML = `
  <header class="site-header" id="site-header">
    <div class="header-inner">
      <a href="index.html" class="brand">
        <img src="img/logo/qee logo bg2.png" alt="Qee Builders Logo">
      </a>
      <nav class="main-nav" id="main-nav">
        <a href="index.html"   class="nav-link" data-page="index.html">Home</a>
        <a href="about.html"   class="nav-link" data-page="about.html">About</a>
        <a href="service.html" class="nav-link" data-page="service.html">Services</a>
        <a href="team.html"    class="nav-link" data-page="team.html">Team</a>
        <a href="contact.html" class="nav-link" data-page="contact.html">Contact</a>
        <a href="contact.html" class="nav-cta">Get a Quote</a>
      </nav>
      <button class="burger" id="burger" aria-label="Toggle navigation" aria-expanded="false">
        <span></span><span></span><span></span>
      </button>
    </div>
  </header>`;

  /* ── 2. Shared footer HTML ─────────────────────── */
  const FOOTER_HTML = `
  <footer class="site-footer">
    <div class="container footer-grid">
      <div class="footer-brand">
        <img src="img/logo/qee logo bg2.png" alt="Qee Builders" class="footer-logo">
        <p>Building trust through quality craftsmanship, transparent communication, and a relentless commitment to excellence.</p>
        <div class="footer-socials">
          <a href="#" aria-label="Twitter"><i class="fab fa-twitter"></i></a>
          <a href="#" aria-label="Facebook"><i class="fab fa-facebook-f"></i></a>
          <a href="#" aria-label="Instagram"><i class="fab fa-instagram"></i></a>
          <a href="#" aria-label="LinkedIn"><i class="fab fa-linkedin-in"></i></a>
          <a href="#" aria-label="YouTube"><i class="fab fa-youtube"></i></a>
        </div>
      </div>
      <div class="footer-col">
        <h4>Services</h4>
        <a href="service.html">Building Construction</a>
        <a href="service.html">House Renovation</a>
        <a href="service.html">Architecture Design</a>
        <a href="service.html">Interior Design</a>
        <a href="service.html">Painting &amp; Finishing</a>
      </div>
      <div class="footer-col">
        <h4>Company</h4>
        <a href="about.html">About Us</a>
        <a href="team.html">Our Team</a>
        <a href="service.html">Our Services</a>
        <a href="contact.html">Contact</a>
      </div>
      <div class="footer-col">
        <h4>Contact</h4>
        <p><i class="fa fa-map-marker-alt"></i> 123 Street, Nairobi, Kenya</p>
        <p><i class="fa fa-phone-alt"></i> +012 345 67890</p>
        <p><i class="fa fa-envelope"></i> info@qeebuilders.com</p>
        <p><i class="fa fa-clock"></i> Mon–Fri, 8:00 AM – 6:00 PM</p>
      </div>
    </div>
    <div class="footer-bottom">
      <div class="container footer-bottom-inner">
        <p>&copy; 2024 Qee Builders. All rights reserved.</p>
        <div class="footer-bottom-links">
          <a href="#">Privacy Policy</a>
          <a href="#">Terms of Use</a>
          <a href="#">Cookies</a>
        </div>
      </div>
    </div>
  </footer>
  <button class="back-top" id="back-top" aria-label="Back to top">
    <i class="fa-solid fa-chevron-up"></i>
  </button>`;

  /* ── 3. Inject into the page ───────────────────── */
  function inject() {
    // Insert nav before <main> or as first child of body
    const main = document.querySelector('main') || document.body.firstElementChild;
    const navEl = document.createElement('div');
    navEl.innerHTML = NAV_HTML;
    document.body.insertBefore(navEl.firstElementChild, main);

    // Append footer
    const footerEl = document.createElement('div');
    footerEl.innerHTML = FOOTER_HTML;
    while (footerEl.firstChild) document.body.appendChild(footerEl.firstChild);

    // Mark active link
    const page = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link[data-page]').forEach(link => {
      link.classList.toggle('active', link.dataset.page === page);
    });
  }

  /* ── 4. Transition overlay ─────────────────────── */
  function buildOverlay() {
    const el = document.createElement('div');
    el.id = 'page-transition';
    el.innerHTML = `
      <div class="pt-panel pt-panel--left"></div>
      <div class="pt-panel pt-panel--right"></div>`;
    document.body.appendChild(el);
  }

  /* ── 5. Run transitions on internal links ──────── */
  function wireTransitions() {
    document.addEventListener('click', function (e) {
      const anchor = e.target.closest('a[href]');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      // Skip: external, hash-only, mailto, tel, blank target
      if (!href ||
          href.startsWith('http') ||
          href.startsWith('//') ||
          href.startsWith('#') ||
          href.startsWith('mailto') ||
          href.startsWith('tel') ||
          anchor.target === '_blank') return;

      e.preventDefault();
      triggerExit(href);
    });
  }

  function triggerExit(href) {
    const overlay = document.getElementById('page-transition');
    if (!overlay) { location.href = href; return; }

    overlay.classList.add('is-leaving');
    // After CSS animation completes, navigate
    overlay.addEventListener('animationend', function handler(e) {
      // Only fire once on the last panel's animationend
      if (e.target === overlay.querySelector('.pt-panel--right')) {
        overlay.removeEventListener('animationend', handler);
        location.href = href;
      }
    });
  }

  function triggerEnter() {
    const overlay = document.getElementById('page-transition');
    if (!overlay) return;
    // Panels start in "covering" state via CSS, then animate out
    overlay.classList.add('is-entering');
  }

  /* ── 6. Mobile burger (delegated, runs after inject) */
  function wireBurger() {
    document.addEventListener('click', function (e) {
      const burger = e.target.closest('#burger');
      if (!burger) return;
      const nav = document.getElementById('main-nav');
      const open = nav.classList.toggle('open');
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });

    // Close on nav link click
    document.addEventListener('click', function (e) {
      const link = e.target.closest('.nav-link, .nav-cta');
      if (!link) return;
      const nav = document.getElementById('main-nav');
      const burger = document.getElementById('burger');
      if (nav) nav.classList.remove('open');
      if (burger) {
        burger.classList.remove('open');
        burger.setAttribute('aria-expanded', false);
      }
      document.body.style.overflow = '';
    });
  }

  /* ── 7. Scroll: header shrink + back-to-top ────── */
  function wireScroll() {
    window.addEventListener('scroll', function () {
      const header = document.getElementById('site-header');
      const backTop = document.getElementById('back-top');
      const y = window.scrollY;
      if (header)  header.classList.toggle('scrolled', y > 60);
      if (backTop) backTop.classList.toggle('visible', y > 400);
    }, { passive: true });

    document.addEventListener('click', function (e) {
      if (e.target.closest('#back-top')) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  /* ── Boot ──────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', function () {
    inject();
    buildOverlay();
    wireTransitions();
    wireBurger();
    wireScroll();
    // Trigger the enter animation on every page load
    requestAnimationFrame(triggerEnter);
  });

})();
