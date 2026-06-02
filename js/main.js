/**
 * Dharani M — Portfolio Interactions
 */

(function () {
  'use strict';

  const ROLES = [
    'Cyber Security Student',
    'Cyber Security Enthusiast',
    'Security Analyst (Aspirant)',
    'Ethical Hacking Learner',
    'Network Security Focused'
  ];

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ---------- Theme ---------- */
  const themeToggle = $('#themeToggle');
  const html = document.documentElement;
  const storedTheme = localStorage.getItem('portfolio-theme');

  if (storedTheme) {
    html.setAttribute('data-theme', storedTheme);
  }

  themeToggle?.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('portfolio-theme', next);
  });

  /* ---------- Header scroll ---------- */
  const header = $('#header');
  const backToTop = $('#backToTop');

  function onScroll() {
    const y = window.scrollY;
    header?.classList.toggle('scrolled', y > 40);
    backToTop?.classList.toggle('visible', y > 500);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- Mobile nav ---------- */
  const navToggle = $('#navToggle');
  const navMenu = $('#navMenu');

  navToggle?.addEventListener('click', () => {
    const open = navMenu.classList.toggle('open');
    navToggle.classList.toggle('active', open);
    navToggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  });

  $$('.nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      navMenu?.classList.remove('open');
      navToggle?.classList.remove('active');
      navToggle?.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  /* ---------- Active nav link ---------- */
  const sections = $$('section[id]');
  const navLinks = $$('.nav-link');

  function setActiveNav() {
    const scrollPos = window.scrollY + 120;
    let current = '';

    sections.forEach((section) => {
      if (section.offsetTop <= scrollPos) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute('href')?.slice(1);
      link.classList.toggle('active', href === current);
    });
  }

  window.addEventListener('scroll', setActiveNav, { passive: true });
  setActiveNav();

  /* ---------- Hero sequence (one-by-one reveal) ---------- */
  const typingEl = $('#typingText');
  let roleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typingStarted = false;

  function typeRole() {
    if (!typingEl) return;

    const current = ROLES[roleIndex];
    const displayed = isDeleting
      ? current.substring(0, charIndex - 1)
      : current.substring(0, charIndex + 1);

    charIndex = isDeleting ? charIndex - 1 : charIndex + 1;
    typingEl.textContent = displayed;

    let delay = isDeleting ? 45 : 85;

    if (!isDeleting && charIndex === current.length) {
      delay = 2200;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % ROLES.length;
      delay = 500;
    }

    setTimeout(typeRole, delay);
  }

  function startTyping() {
    if (typingStarted || !typingEl) return;
    typingStarted = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      typingEl.textContent = ROLES[0];
      return;
    }
    typeRole();
  }

  function runHeroSequence() {
    const items = $$('#hero .hero-seq');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stepMs = reduced ? 0 : 500;

    function revealStat(el) {
      const num = el.querySelector('.stat-num');
      if (num?.dataset.count) {
        animateCounter(num, parseInt(num.dataset.count, 10), 1000);
      }
    }

    if (reduced) {
      items.forEach((el) => {
        el.classList.add('is-visible');
        if (el.classList.contains('hero-stat-line')) revealStat(el);
      });
      startTyping();
      return;
    }

    let index = 0;

    function showNext() {
      if (index >= items.length) return;

      const el = items[index];
      el.classList.add('is-visible');

      if (el.id === 'heroRoleLine') startTyping();
      if (el.classList.contains('hero-stat-line')) revealStat(el);

      index += 1;
      if (index < items.length) setTimeout(showNext, stepMs);
    }

    setTimeout(showNext, 300);
  }

  /* ---------- Scroll reveal ---------- */
  const revealEls = $$('.reveal');

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = entry.target.dataset.delay || 0;
          setTimeout(() => entry.target.classList.add('visible'), Number(delay));
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealEls.forEach((el) => revealObserver.observe(el));

  /* ---------- Counter animation ---------- */
  function animateCounter(el, target, duration = 1800) {
    if (!el) return;
    const start = performance.now();
    const from = 0;

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(from + (target - from) * eased);
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    }

    requestAnimationFrame(tick);
  }

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        if (!isNaN(target)) animateCounter(el, target);
        counterObserver.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );

  $$('.counter, .stat-num').forEach((el) => {
    if (!el.closest('#hero')) counterObserver.observe(el);
  });

  /* ---------- Skill bars ---------- */
  const skillObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const bar = entry.target;
        const progress = bar.dataset.progress;
        const fill = bar.querySelector('.bar-fill');
        if (fill && progress) fill.style.width = `${progress}%`;
        skillObserver.unobserve(bar);
      });
    },
    { threshold: 0.3 }
  );

  $$('.skill-bar').forEach((bar) => skillObserver.observe(bar));

  /* ---------- Contact form ---------- */
  const form = $('#contactForm');
  const formStatus = $('#formStatus');

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    formStatus.textContent = '';
    formStatus.className = 'form-status';

    const name = $('#name');
    const email = $('#email');
    const subject = $('#subject');
    const message = $('#message');
    let valid = true;

    [name, email, subject, message].forEach((field) => {
      field.classList.remove('error');
      if (!field.value.trim()) {
        field.classList.add('error');
        valid = false;
      }
    });

    if (email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      email.classList.add('error');
      valid = false;
    }

    if (!valid) {
      formStatus.textContent = 'Please fill in all fields correctly.';
      formStatus.classList.add('error');
      return;
    }

    const mailto = `mailto:dharani.mcsecs@sece.ac.in?subject=${encodeURIComponent(
      subject.value
    )}&body=${encodeURIComponent(
      `Name: ${name.value}\nEmail: ${email.value}\n\n${message.value}`
    )}`;

    window.location.href = mailto;
    formStatus.textContent = 'Opening your email client…';
    formStatus.classList.add('success');
    form.reset();
  });

  /* ---------- Footer year ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Smooth anchor offset (fallback) ---------- */
  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (id === '#') return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  runHeroSequence();
})();
