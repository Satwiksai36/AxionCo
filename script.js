/* ═══════════════════════════════════════════════
   AXIONCO — JavaScript Engine
   Handles: Particles, Scroll FX, Navbar, 3D Tilt,
            Testimonials, Pricing Toggle, Counter Anim
═══════════════════════════════════════════════ */

'use strict';

// ─────────────────────────────────────────────
// BACKGROUND FRAME ANIMATION (img frames — loops continuously)
// ─────────────────────────────────────────────
(function initBgAnimation() {
  const canvas = document.getElementById('bgAnimCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const TOTAL_FRAMES = 40;
  const FPS = 24; // smooth cinematic playthrough
  const FRAME_INTERVAL = 1000 / FPS;

  // Build frame paths from img/ folder
  const framePaths = Array.from({ length: TOTAL_FRAMES }, (_, i) => {
    const n = String(i + 1).padStart(3, '0');
    return `img/ezgif-frame-${n}.png`;
  });

  let frames = [];
  let currentFrame = 0;
  let lastTime = 0;
  let loadedCount = 0;
  let started = false;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    if (frames[currentFrame] && frames[currentFrame].complete) {
      drawFrame(frames[currentFrame]);
    }
  }

  function drawFrame(img) {
    if (!img || !img.complete) return;
    const cw = canvas.width, ch = canvas.height;
    const iw = img.naturalWidth, ih = img.naturalHeight;

    // object-fit: cover — scale to fill, centred
    const scale = Math.max(cw / iw, ch / ih);
    const dw = iw * scale, dh = ih * scale;
    const dx = (cw - dw) / 2, dy = (ch - dh) / 2;

    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function animate(timestamp) {
    if (timestamp - lastTime < FRAME_INTERVAL) {
      requestAnimationFrame(animate);
      return;
    }
    lastTime = timestamp;

    drawFrame(frames[currentFrame]);
    currentFrame = (currentFrame + 1) % TOTAL_FRAMES; // loop back
    requestAnimationFrame(animate);
  }

  function startAnimation() {
    resize();
    requestAnimationFrame(animate);
  }

  // Preload all frames; start once first few frames are ready
  framePaths.forEach((path, i) => {
    const img = new Image();
    img.onload = () => {
      loadedCount++;
      if (!started && i === 0) {
        started = true;
        startAnimation();
      }
    };
    img.onerror = () => console.warn('[BgAnim] Failed to load:', path);
    img.src = path;
    frames[i] = img;
  });

  window.addEventListener('resize', resize, { passive: true });
})();





// ─────────────────────────────────────────────
// UTILITY
// ─────────────────────────────────────────────
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

// ─────────────────────────────────────────────
// SMOOTH SCROLL
// ─────────────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();

    // Instant Active Visual Update For Nav Links
    if (link.classList.contains('nav-link')) {
      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    }

    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // Close mobile menu
    const navLinks = document.getElementById('navLinks');
    if (navLinks.classList.contains('open')) {
      navLinks.classList.remove('open');
    }
  });
});

// ─────────────────────────────────────────────
// HAMBURGER MENU
// ─────────────────────────────────────────────
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

// ─────────────────────────────────────────────
// NAVBAR — scroll effect
// ─────────────────────────────────────────────
const navbar = document.getElementById('navbar');
let lastScroll = 0;

window.addEventListener('scroll', () => {
  const y = window.scrollY;
  if (y > 40) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
  lastScroll = y;
}, { passive: true });

// ─────────────────────────────────────────────
// PARTICLE CANVAS
// ─────────────────────────────────────────────
(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W, H, particles, animId;
  const PARTICLE_COUNT = 80;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  class Particle {
    constructor() { this.reset(true); }

    reset(initial = false) {
      this.x = Math.random() * W;
      this.y = initial ? Math.random() * H : H + 10;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = -(Math.random() * 0.6 + 0.2);
      this.r = Math.random() * 1.6 + 0.4;
      this.alpha = Math.random() * 0.5 + 0.1;
      this.color = Math.random() < 0.6 ? '#FF6A00' : Math.random() < 0.5 ? '#F59E0B' : '#FF9100';
      this.life = 0;
      this.maxLife = Math.random() * 300 + 200;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.life++;
      // Fade in / out
      const t = this.life / this.maxLife;
      this.alpha = t < 0.1
        ? t / 0.1 * 0.5
        : t > 0.8 ? (1 - t) / 0.2 * 0.5
          : 0.5;
      if (this.life >= this.maxLife || this.y < -10) this.reset();
    }

    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle = this.color;
      ctx.shadowBlur = 8;
      ctx.shadowColor = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Draw connecting lines between nearby particles
  function drawLines() {
    ctx.save();
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.globalAlpha = (1 - dist / 120) * 0.15;
          ctx.strokeStyle = '#FF6A00';
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    drawLines();
    particles.forEach(p => { p.update(); p.draw(); });
    animId = requestAnimationFrame(animate);
  }

  function init() {
    resize();
    particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle());
    animate();
  }

  window.addEventListener('resize', () => {
    cancelAnimationFrame(animId);
    resize();
    animate();
  }, { passive: true });

  init();
})();

// ─────────────────────────────────────────────
// HERO TEXT REVEAL ANIMATION
// ─────────────────────────────────────────────
(function heroReveal() {
  const lines = $$('.reveal-line');
  const fades = $$('.hero-content .reveal-fade');

  lines.forEach((line, i) => {
    line.style.opacity = '0';
    line.style.transform = 'translateY(30px)';
    line.style.transition = `opacity 0.7s ease ${i * 150 + 200}ms, transform 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${i * 150 + 200}ms`;
    setTimeout(() => {
      line.style.opacity = '1';
      line.style.transform = 'translateY(0)';
    }, 100);
  });

  fades.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = `opacity 0.7s ease ${i * 120 + 700}ms, transform 0.7s ease ${i * 120 + 700}ms`;
    setTimeout(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, 100);
  });
})();

// ─────────────────────────────────────────────
// INTERSECTION OBSERVER — Scroll Reveal
// ─────────────────────────────────────────────
(function scrollReveal() {
  const items = $$('.reveal-up, .reveal-left, .reveal-right, .reveal-fade');
  if (!items.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  items.forEach(el => observer.observe(el));
})();

// ─────────────────────────────────────────────
// 3D SCROLL & TILT LAPTOP ANIMATION
// ─────────────────────────────────────────────
(function initLaptopScrollAnim() {
  const laptop = document.getElementById('tiltCard');
  const section = document.getElementById('demo');
  if (!laptop || !section) return;

  // Disable CSS transition to prevent jitter when updating transform 60fps
  laptop.style.transition = 'none';

  const MAX_TILT = 25; // Exaggerated tilt for bigger effect
  let mouseRotX = 0;
  let mouseRotY = 0;

  // For scroll lerping
  let currentProgress = 0;
  let targetProgress = 0;

  function lerp(start, end, amt) {
    return (1 - amt) * start + amt * end;
  }

  function render() {
    // Smooth trailing scroll progress
    currentProgress = lerp(currentProgress, targetProgress, 0.08);

    // Transform states: starts folded back and to the side, scales up & locks in
    const rotX = lerp(55, 0, currentProgress);
    // Include a full 360+ degree rotating entrance
    const rotY = lerp(-385, 0, currentProgress);
    const rotZ = lerp(-15, 0, currentProgress);
    const scale = lerp(0.5, 1, currentProgress);
    const translateY = lerp(200, 0, currentProgress);

    // Fade in mouse hover tilt based on scroll progress to avoid jarring snap
    const finalRotX = rotX + (mouseRotX * currentProgress);
    const finalRotY = rotY + (mouseRotY * currentProgress);

    // Fade in alpha
    const opacity = lerp(0, 1.5, currentProgress);

    // Apply transformation
    laptop.style.opacity = Math.min(1, Math.max(0, opacity)).toString();
    laptop.style.transform = `perspective(1800px) translateY(${translateY}px) scale(${scale}) rotateX(${finalRotX}deg) rotateY(${finalRotY}deg) rotateZ(${rotZ}deg)`;

    requestAnimationFrame(render);
  }

  function calculateScroll() {
    const rect = section.getBoundingClientRect();
    const windowH = window.innerHeight;

    // Define animation window across the viewport
    let p = (windowH - rect.top) / (windowH * 0.95);
    p = Math.max(0, Math.min(1, p));

    // Smoothstep curve for elegant approach
    targetProgress = p * p * (3 - 2 * p);
  }

  window.addEventListener('scroll', calculateScroll, { passive: true });
  window.addEventListener('resize', calculateScroll, { passive: true });

  // Global Mouse interaction for tilting
  window.addEventListener('mousemove', e => {
    // Use window dimensions so if cursor is anywhere on left/right, it tilts the laptop!
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx; // goes from -1 (left edge) to 1 (right edge)
    const dy = (e.clientY - cy) / cy; // goes from -1 (top edge) to 1 (bottom edge)

    // Reverse dy so top tilts up, bottom tilts down
    mouseRotX = -dy * MAX_TILT;
    // Map dx to rotation mapping left side to tilt left, right side to tilt right
    mouseRotY = dx * MAX_TILT;
  });

  window.addEventListener('mouseleave', () => {
    mouseRotX = 0;
    mouseRotY = 0;
  });

  // Boot up loop
  calculateScroll();
  render();
})();

// ─────────────────────────────────────────────
// COUNTER ANIMATION (Dashboard Stats)
// ─────────────────────────────────────────────
(function initCounters() {
  const statVals = $$('.sc-stat-val[data-count]');
  if (!statVals.length) return;

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const end = parseFloat(el.dataset.count);
      const dur = 1800;
      const start = performance.now();

      function tick(now) {
        const t = Math.min((now - start) / dur, 1);
        const ease = 1 - Math.pow(1 - t, 3); // cubic ease-out
        const val = end * ease;
        el.textContent = val % 1 === 0 ? val.toFixed(0) : val.toFixed(2);
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.5 });

  statVals.forEach(el => counterObserver.observe(el));
})();

// ─────────────────────────────────────────────
// TESTIMONIALS — Auto-sliding carousel
// ─────────────────────────────────────────────
(function initTestimonials() {
  const track = document.getElementById('testimonialsTrack');
  const prevBtn = document.getElementById('tcPrev');
  const nextBtn = document.getElementById('tcNext');
  const dotsWrap = document.getElementById('tcDots');
  if (!track) return;

  const cards = $$(`.testimonial-card`, track);
  let current = 0;
  let autoTimer;
  let cardsPerView = getCardsPerView();

  function getCardsPerView() {
    if (window.innerWidth < 768) return 1;
    if (window.innerWidth < 1024) return 2;
    return 3;
  }

  const totalSlides = Math.ceil(cards.length / cardsPerView);

  // Build dots
  function buildDots() {
    dotsWrap.innerHTML = '';
    for (let i = 0; i < totalSlides; i++) {
      const dot = document.createElement('div');
      dot.className = 'tc-dot' + (i === 0 ? ' active' : '');
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    }
  }

  function updateDots() {
    $$('.tc-dot', dotsWrap).forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  function getOffset() {
    const cardWidth = cards[0].offsetWidth + 24; // gap = 24px
    return current * cardWidth * cardsPerView;
  }

  function goTo(idx) {
    current = (idx + totalSlides) % totalSlides;
    track.style.transform = `translateX(-${getOffset()}px)`;
    updateDots();
    resetTimer();
  }

  function resetTimer() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(current + 1), 4500);
  }

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  window.addEventListener('resize', () => {
    cardsPerView = getCardsPerView();
    track.style.transform = `translateX(-${getOffset()}px)`;
    buildDots();
  }, { passive: true });

  // Touch swipe
  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) goTo(current + (dx < 0 ? 1 : -1));
  });

  buildDots();
  resetTimer();
})();

// ─────────────────────────────────────────────
// PRICING TOGGLE
// ─────────────────────────────────────────────
(function initPricingToggle() {
  const toggle = document.getElementById('billingToggle');
  const monthly = document.getElementById('toggleMonthly');
  const annual = document.getElementById('toggleAnnual');
  const amounts = $$('.price-amount[data-monthly]');
  if (!toggle) return;

  let isAnnual = false;

  function updatePrices() {
    amounts.forEach(el => {
      const val = isAnnual ? el.dataset.annual : el.dataset.monthly;
      // Animate number change
      const current = parseInt(el.textContent) || 0;
      const target = parseInt(val);
      const dur = 400;
      const start = performance.now();

      function tick(now) {
        const t = Math.min((now - start) / dur, 1);
        const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
        el.textContent = Math.round(current + (target - current) * ease);
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
    monthly.classList.toggle('active', !isAnnual);
    annual.classList.toggle('active', isAnnual);
    toggle.classList.toggle('on', isAnnual);
  }

  toggle.addEventListener('click', () => {
    isAnnual = !isAnnual;
    updatePrices();
  });
  monthly.addEventListener('click', () => { if (isAnnual) { isAnnual = false; updatePrices(); } });
  annual.addEventListener('click', () => { if (!isAnnual) { isAnnual = true; updatePrices(); } });
})();

// ─────────────────────────────────────────────
// PARALLAX — subtle on scroll
// ─────────────────────────────────────────────
(function initParallax() {
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const heroMesh = document.querySelector('.hero-mesh');
    if (heroMesh) {
      heroMesh.style.transform = `translateY(${y * 0.15}px)`;
    }
    // Blobs subtle parallax
    document.querySelectorAll('.blob').forEach((blob, i) => {
      const rate = 0.05 + i * 0.03;
      blob.style.transform = `translateY(${y * rate}px)`;
    });
  }, { passive: true });
})();

// ─────────────────────────────────────────────
// NAVBAR ACTIVE LINK HIGHLIGHTER
// ─────────────────────────────────────────────
(function initNavHighlight() {
  const sections = $$('section[id]');
  const navLinks = $$('.nav-link');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          link.style.color = '';
          link.style.background = '';
          if (link.getAttribute('href') === '#' + entry.target.id) {
            link.classList.add('active');
          }
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => observer.observe(s));
})();

// ─────────────────────────────────────────────
// CURSOR GLOW (desktop only)
// ─────────────────────────────────────────────
(function initCursorGlow() {
  if (window.innerWidth < 768) return;

  const glow = document.createElement('div');
  glow.style.cssText = `
    position: fixed;
    width: 300px;
    height: 300px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(255,106,0,0.07), transparent 70%);
    pointer-events: none;
    z-index: 9999;
    transform: translate(-50%, -50%);
    transition: opacity 0.4s;
    top: 0; left: 0;
  `;
  document.body.appendChild(glow);

  let mx = 0, my = 0, cx = 0, cy = 0;
  let animGlow;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
  }, { passive: true });

  function animateGlow() {
    cx += (mx - cx) * 0.08;
    cy += (my - cy) * 0.08;
    glow.style.left = cx + 'px';
    glow.style.top = cy + 'px';
    animGlow = requestAnimationFrame(animateGlow);
  }
  animateGlow();

  document.addEventListener('mouseleave', () => { glow.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { glow.style.opacity = '1'; });
})();

// ─────────────────────────────────────────────
// TEAM CARD — Click toggle
// ─────────────────────────────────────────────
$$('.team-card').forEach(card => {
  card.addEventListener('click', () => {
    $$('.team-card').forEach(c => c.classList.remove('featured'));
    card.classList.add('featured');
  });
});

// ─────────────────────────────────────────────
// FEATURE CARD — Mouse glow follow
// ─────────────────────────────────────────────
$$('.feature-card, .team-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const glow = card.querySelector('.feature-glow, .team-glow');
    if (glow) {
      glow.style.left = `${x - 90}px`;
      glow.style.top = `${y - 90}px`;
    }
  });
});

// ─────────────────────────────────────────────
// PROGRESS BARS — animate on scroll
// ─────────────────────────────────────────────
(function initModelBars() {
  const bars = $$('.model-bar');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        const width = bar.style.getPropertyValue('--w');
        bar.style.setProperty('--w', '0%');
        setTimeout(() => {
          bar.style.transition = 'width 1s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
          bar.style.width = width;
        }, 100);
        observer.unobserve(bar);
      }
    });
  }, { threshold: 0.5 });
  bars.forEach(b => observer.observe(b));
})();

// ─────────────────────────────────────────────
// CHART BARS — animate height on scroll
// ─────────────────────────────────────────────
(function initChartBars() {
  const bars = $$('.chart-bar');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        bars.forEach((bar, i) => {
          const h = bar.style.getPropertyValue('--h');
          bar.style.setProperty('--h', '0%');
          bar.style.height = '0%';
          setTimeout(() => {
            bar.style.transition = `height 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${i * 80}ms`;
            bar.style.height = h;
          }, 200);
        });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  const chartWrap = document.querySelector('.chart-bars');
  if (chartWrap) observer.observe(chartWrap);
})();

// ─────────────────────────────────────────────
// STEP CONNECTOR ANIMATION
// ─────────────────────────────────────────────
(function initConnectors() {
  const connectors = $$('.step-connector');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const line = entry.target.querySelector('.connector-line');
        if (line) {
          line.style.transition = 'height 0.8s ease';
          line.style.height = '0';
          setTimeout(() => { line.style.height = '100%'; }, 100);
        }
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  connectors.forEach(c => obs.observe(c));
})();

// ─────────────────────────────────────────────
// SCROLL INDICATOR — hide on scroll
// ─────────────────────────────────────────────
(function () {
  const indicator = document.querySelector('.scroll-indicator');
  if (!indicator) return;
  window.addEventListener('scroll', () => {
    indicator.style.opacity = window.scrollY > 100 ? '0' : '1';
  }, { passive: true });
})();

// ─────────────────────────────────────────────
// PAGE LOAD — REMOVE FLASH
// ─────────────────────────────────────────────
window.addEventListener('load', () => {
  document.body.style.visibility = 'visible';
});

// ─────────────────────────────────────────────
// REAL-TIME LAPTOP TASKBAR CLOCK
// ─────────────────────────────────────────────
(function initTaskbarTime() {
  const timeSpan = document.getElementById('tb-time-val');
  const dateSpan = document.getElementById('tb-date-val');
  if (!timeSpan || !dateSpan) return;

  function updateClientTime() {
    const now = new Date();
    const hrs = String(now.getHours()).padStart(2, '0');
    const mins = String(now.getMinutes()).padStart(2, '0');

    const d = String(now.getDate()).padStart(2, '0');
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const y = now.getFullYear();

    timeSpan.textContent = `${hrs}:${mins}`;
    dateSpan.textContent = `${d}-${m}-${y}`;
  }

  updateClientTime();
  setInterval(updateClientTime, 10000); // Update every 10 seconds
})();

// ─────────────────────────────────────────────
// LAPTOP SCROLL — Manual (capture-phase) + Auto
// ─────────────────────────────────────────────
(function initLaptopScroll() {
  const laptopContent = document.querySelector('.laptop-ui-content');
  const laptopDisplay = document.querySelector('.laptop-display');
  if (!laptopContent || !laptopDisplay) return;

  let manuallyScrolling = false;
  let resumeTimer = null;
  let autoActive = false;
  let accum = 0;
  const SPEED = 1.5;  // px per rAF tick
  const RESUME_MS = 3000; // pause after last wheel event

  // ── Pause auto, restart countdown ──
  function pauseAuto() {
    manuallyScrolling = true;
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => { manuallyScrolling = false; }, RESUME_MS);
  }

  // ── CRITICAL: register on WINDOW in CAPTURE phase ──
  // This fires BEFORE Lenis's own window listener, so we can
  // call stopImmediatePropagation() and fully steal the event.
  window.addEventListener('wheel', function (e) {
    // Check if the pointer is over the laptop display
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (!el || !laptopDisplay.contains(el)) return; // not our element — let Lenis handle

    // We own this event — block everything else
    e.stopImmediatePropagation();
    e.preventDefault();

    // Scroll the laptop content by the raw pixel delta
    const delta = e.deltaY || e.deltaX || 0;
    laptopContent.scrollTop += delta;

    pauseAuto();
  }, { capture: true, passive: false }); // capture:true = fires first

  // ── Touch support ──
  laptopContent.addEventListener('touchstart', pauseAuto, { passive: true });
  laptopContent.addEventListener('touchend', pauseAuto, { passive: true });

  // ── Auto-scroll loop ──
  function autoLoop() {
    if (autoActive && !manuallyScrolling) {
      accum += SPEED;
      if (accum >= 1) {
        const step = Math.floor(accum);
        accum -= step;
        const atBottom =
          laptopContent.scrollTop + laptopContent.clientHeight >= laptopContent.scrollHeight - 4;
        if (atBottom) {
          manuallyScrolling = true;
          setTimeout(() => {
            laptopContent.scrollTo({ top: 0, behavior: 'smooth' });
            setTimeout(() => { manuallyScrolling = false; }, 1200);
          }, 1500);
        } else {
          laptopContent.scrollTop += step;
        }
      }
    }
    requestAnimationFrame(autoLoop);
  }

  // Start everything after 3 s
  setTimeout(() => { autoActive = true; requestAnimationFrame(autoLoop); }, 3000);
})();

// ─────────────────────────────────────────────
// JUMP TO SERVICE SLIDE (called from footer links)
// ─────────────────────────────────────────────
window.jumpToServiceSlide = function (slideIndex) {
  // slideIndex: 1 = Content Creation, 2 = Automation, 3 = Web Services, 4 = Digital Marketing
  const servicesSection = document.getElementById('services');
  if (!servicesSection) return;

  // Smooth scroll to services section first
  servicesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

  // After scrolling lands, snap the laptop content to the selected slide
  setTimeout(() => {
    const laptopContent = document.querySelector('.laptop-ui-content');
    if (!laptopContent) return;

    // The laptop content has: intro page (≈380px) + 4 service slides
    // Each service slide is .service-fs-slide — get its height
    const slides = laptopContent.querySelectorAll('.service-fs-slide');
    if (!slides.length) return;

    // Get the intro block height (first child before slides)
    const introBlock = laptopContent.querySelector('div > div:first-child');
    const introHeight = introBlock ? introBlock.offsetHeight : 380;

    // Target slide (0-indexed)
    const targetSlide = slides[Math.min(slideIndex - 1, slides.length - 1)];
    if (!targetSlide) return;

    // Calculate the scroll offset: intro height + sum of preceding slides' heights
    let offset = introHeight;
    for (let i = 0; i < slideIndex - 1; i++) {
      offset += slides[i].offsetHeight;
    }

    laptopContent.scrollTo({ top: offset, behavior: 'smooth' });
  }, 900); // wait for page scroll to reach the section
};

// ─────────────────────────────────────────────
// CUSTOM DROPDOWN
// ─────────────────────────────────────────────
(function initCustomDropdown() {
  const dropdown = document.getElementById('businessTypeDropdown');
  if (!dropdown) return;

  const selected = dropdown.querySelector('.dropdown-selected');
  const span = dropdown.querySelector('.selected-text');
  const input = dropdown.querySelector('input[type="hidden"]');
  const options = dropdown.querySelectorAll('.dropdown-option');

  // Toggle dropdown on click
  selected.addEventListener('click', (e) => {
    dropdown.classList.toggle('open');
    e.stopPropagation();
  });

  // Handle option click
  options.forEach(opt => {
    opt.addEventListener('click', () => {
      // Update text and color
      span.textContent = opt.textContent;
      span.style.color = '#fff';

      // Update hidden input string
      input.value = opt.dataset.value;

      // Close dropdown
      dropdown.classList.remove('open');
    });
  });

  // Close when clicking outside
  document.addEventListener('click', (e) => {
    if (!dropdown.contains(e.target)) {
      dropdown.classList.remove('open');
    }
  });
})();
