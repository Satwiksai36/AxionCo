/* ══════════════════════════════════════════════════════════
   AXIONCO — CINEMATIC ANIMATION ENGINE
   Stack: GSAP + ScrollTrigger + Lenis + Vanilla JS
══════════════════════════════════════════════════════════ */

'use strict';

(function AxionCinema() {

    // ──────────────────────────────────────────
    // 1. WAIT FOR GSAP + LENIS AVAILABILITY
    // ──────────────────────────────────────────
    const deps = ['gsap', 'ScrollTrigger', 'Lenis'];
    function depsReady() {
        return deps.every(d => typeof window[d] !== 'undefined');
    }

    function init() {
        if (!depsReady()) {
            console.warn('[AxionCinema] Waiting for GSAP / Lenis…');
            setTimeout(init, 120);
            return;
        }
        registerGSAP();
        initLenis();
        initScrollProgress();
        // initHeroGSAP(); // Hero entrance disabled
        initScrollReveal();
        initParallax();
        initCardTilt();
        initButtonRipple();
        initLaptopTilt();
        // initFloatingIcons(); // disabled
        // initTypingHero(); // disabled
    }

    // ──────────────────────────────────────────
    // 2. REGISTER SCROLLTRIGGER
    // ──────────────────────────────────────────
    function registerGSAP() {
        gsap.registerPlugin(ScrollTrigger);
    }

    // ──────────────────────────────────────────
    // 3. LENIS SMOOTH SCROLLING
    // ──────────────────────────────────────────
    function initLenis() {
        const lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            direction: 'vertical',
            smooth: true,
        });

        lenis.on('scroll', ScrollTrigger.update);

        gsap.ticker.add((time) => {
            lenis.raf(time * 1000);
        });

        gsap.ticker.lagSmoothing(0);
        window.__lenis = lenis;
    }

    // ──────────────────────────────────────────
    // 4. SCROLL PROGRESS BAR
    // ──────────────────────────────────────────
    function initScrollProgress() {
        const bar = document.querySelector('.scroll-progress-bar');
        if (!bar) return;

        window.addEventListener('scroll', () => {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
            bar.style.width = Math.min(pct, 100) + '%';
        }, { passive: true });
    }

    // ──────────────────────────────────────────
    // 5. CUSTOM CURSOR — disabled, normal cursor active
    // ──────────────────────────────────────────
    function initCustomCursor() {
        // Cursor disabled — browser default cursor used
    }

    // ──────────────────────────────────────────
    // 6. HERO GSAP — disabled, text always visible
    // ──────────────────────────────────────────
    function initHeroGSAP() {
        // Hero entrance animations disabled.
        // All hero content visible immediately via CSS.
    }

    // ──────────────────────────────────────────
    // 7. TYPING ANIMATION on hero sub
    // ──────────────────────────────────────────
    function initTypingHero() {
        const el = document.querySelector('.hero-sub');
        if (!el) return;

        const originalText = el.textContent.trim();
        el.textContent = '';

        // Insert cursor
        const typingCursor = document.createElement('span');
        typingCursor.className = 'typing-cursor';
        el.appendChild(typingCursor);

        let index = 0;
        let started = false;

        // Start typing after the GSAP hero timeline finishes (~2.2s delay)
        setTimeout(() => {
            function typeNext() {
                if (index < originalText.length) {
                    el.insertBefore(document.createTextNode(originalText[index]), typingCursor);
                    index++;
                    setTimeout(typeNext, Math.random() * 35 + 18);
                } else {
                    // Remove blinking cursor after typing
                    setTimeout(() => {
                        typingCursor.style.animation = 'none';
                        typingCursor.style.opacity = '0';
                    }, 2000);
                }
            }
            typeNext();
        }, 1800);
    }

    // ──────────────────────────────────────────
    // 8. SCROLL REVEAL (GSAP ScrollTrigger)
    // ──────────────────────────────────────────
    function initScrollReveal() {
        // reveal-up — subtle upward fade
        document.querySelectorAll('.reveal-up').forEach((el) => {
            const delay = parseFloat(el.dataset.delay || 0) / 1000 || 0;
            gsap.set(el, { opacity: 0, y: 28 });
            gsap.to(el, {
                scrollTrigger: {
                    trigger: el,
                    start: 'top 92%',
                    once: true,
                },
                opacity: 1,
                y: 0,
                duration: 0.7,
                delay: delay,
                ease: 'power2.out',
            });
        });

        // reveal-left & reveal-right
        document.querySelectorAll('.reveal-left, .reveal-right').forEach(el => {
            const isLeft = el.classList.contains('reveal-left');
            gsap.set(el, { opacity: 0, x: isLeft ? -40 : 40 });
            gsap.to(el, {
                scrollTrigger: {
                    trigger: el,
                    start: 'top 92%',
                    once: true,
                },
                opacity: 1,
                x: 0,
                duration: 0.7,
                ease: 'power2.out',
            });
        });

        // reveal-scale
        document.querySelectorAll('.reveal-scale').forEach(el => {
            gsap.set(el, { opacity: 0, scale: 0.96 });
            gsap.to(el, {
                scrollTrigger: {
                    trigger: el,
                    start: 'top 92%',
                    once: true,
                },
                opacity: 1,
                scale: 1,
                duration: 0.7,
                ease: 'power2.out',
            });
        });

        // reveal-fade
        document.querySelectorAll('.reveal-fade').forEach(el => {
            gsap.set(el, { opacity: 0 });
            gsap.to(el, {
                scrollTrigger: {
                    trigger: el,
                    start: 'top 93%',
                    once: true,
                },
                opacity: 1,
                duration: 0.7,
                ease: 'power2.out',
            });
        });

        // Section header children stagger
        document.querySelectorAll('.section-header').forEach(el => {
            const kids = Array.from(el.children);
            gsap.set(kids, { opacity: 0, y: 24 });
            gsap.to(kids, {
                scrollTrigger: {
                    trigger: el,
                    start: 'top 90%',
                    once: true,
                },
                opacity: 1,
                y: 0,
                stagger: 0.1,
                duration: 0.65,
                ease: 'power2.out',
            });
        });

        // Team cards stagger
        document.querySelectorAll('.team-grid').forEach(grid => {
            const cards = Array.from(grid.querySelectorAll('.team-card'));
            gsap.set(cards, { opacity: 0, y: 30 });
            gsap.to(cards, {
                scrollTrigger: {
                    trigger: grid,
                    start: 'top 88%',
                    once: true,
                },
                opacity: 1,
                y: 0,
                stagger: 0.08,
                duration: 0.6,
                ease: 'power2.out',
            });
        });

        // Feature card stagger
        document.querySelectorAll('.features-grid').forEach(grid => {
            const cards = Array.from(grid.querySelectorAll('.feature-card'));
            gsap.set(cards, { opacity: 0, y: 30 });
            gsap.to(cards, {
                scrollTrigger: {
                    trigger: grid,
                    start: 'top 88%',
                    once: true,
                },
                opacity: 1,
                y: 0,
                stagger: 0.1,
                duration: 0.6,
                ease: 'power2.out',
            });
        });

        // Testimonials stagger
        document.querySelectorAll('.testimonials-grid').forEach(grid => {
            const cards = Array.from(grid.querySelectorAll('.testimonial-card'));
            gsap.set(cards, { opacity: 0, y: 28 });
            gsap.to(cards, {
                scrollTrigger: {
                    trigger: grid,
                    start: 'top 88%',
                    once: true,
                },
                opacity: 1,
                y: 0,
                stagger: 0.09,
                duration: 0.6,
                ease: 'power2.out',
            });
        });
    }

    // ──────────────────────────────────────────
    // 9. PARALLAX (scroll-driven depth layers)
    // ──────────────────────────────────────────
    function initParallax() {
        // Blob parallax — disabled (too distracting)
        // Hero content parallax — disabled

        // Laptop scale reveal only
        const laptop = document.querySelector('.laptop-wrapper');
        if (laptop) {
            gsap.from(laptop, {
                scrollTrigger: {
                    trigger: laptop,
                    start: 'top 88%',
                    once: true,
                },
                scale: 0.94,
                opacity: 0,
                duration: 0.8,
                ease: 'power2.out',
            });
        }
    }

    // ──────────────────────────────────────────
    // 10. 3D CARD TILT on mousemove
    // ──────────────────────────────────────────
    function initCardTilt() {
        const tiltCards = document.querySelectorAll('.feature-card, .team-card, .testimonial-card, .contact-box');
        const MAX_TILT = 4; // reduced from 8
        const RESET_DUR = 0.5;

        tiltCards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const cx = rect.left + rect.width / 2;
                const cy = rect.top + rect.height / 2;
                const dx = (e.clientX - cx) / (rect.width / 2);
                const dy = (e.clientY - cy) / (rect.height / 2);
                const rotX = -dy * MAX_TILT;
                const rotY = dx * MAX_TILT;

                gsap.to(card, {
                    rotateX: rotX,
                    rotateY: rotY,
                    scale: 1.03,
                    boxShadow: `0 20px 60px rgba(255, 106, 0, 0.2), 0 0 0 1px rgba(255,106,0,0.15)`,
                    duration: 0.3,
                    ease: 'power2.out',
                    transformPerspective: 800,
                });
            });

            card.addEventListener('mouseleave', () => {
                gsap.to(card, {
                    rotateX: 0,
                    rotateY: 0,
                    scale: 1,
                    boxShadow: '',
                    duration: RESET_DUR,
                    ease: 'elastic.out(1, 0.75)',
                });
            });
        });
    }

    // ──────────────────────────────────────────
    // 11. BUTTON RIPPLE CLICK EFFECT
    // ──────────────────────────────────────────
    function initButtonRipple() {
        const btns = document.querySelectorAll('.btn');
        btns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const rect = btn.getBoundingClientRect();
                const size = Math.max(rect.width, rect.height);
                const x = e.clientX - rect.left - size / 2;
                const y = e.clientY - rect.top - size / 2;

                const ripple = document.createElement('span');
                ripple.className = 'ripple-wave';
                ripple.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px;`;
                btn.appendChild(ripple);

                ripple.addEventListener('animationend', () => ripple.remove());
            });
        });
    }

    // ──────────────────────────────────────────
    // 12. FLOATING DEV ICONS GENERATOR
    // ──────────────────────────────────────────
    function initFloatingIcons() {
        const container = document.getElementById('floatingIcons');
        if (!container) return;

        const icons = [
            'fa-laptop-code', 'fa-code', 'fa-gears', 'fa-bolt',
            'fa-robot', 'fa-chart-line', 'fa-cloud', 'fa-microchip',
            'fa-braces', 'fa-terminal', 'fa-database', 'fa-wand-magic-sparkles'
        ];

        const ICON_COUNT = 14;

        for (let i = 0; i < ICON_COUNT; i++) {
            const icon = document.createElement('i');
            const cls = icons[Math.floor(Math.random() * icons.length)];
            icon.className = `fas ${cls} float-icon`;

            const size = Math.random() * 1.4 + 0.8;
            const left = Math.random() * 95 + 2;
            const dur = Math.random() * 18 + 14;
            const delay = Math.random() * -dur;

            icon.style.cssText = `
        left: ${left}%;
        bottom: -5%;
        font-size: ${size}rem;
        animation-duration: ${dur}s;
        animation-delay: ${delay}s;
      `;
            container.appendChild(icon);
        }
    }

    // ──────────────────────────────────────────
    // 13. LAPTOP TILT (mouse-follow 3D tilt)
    // ──────────────────────────────────────────
    function initLaptopTilt() {
        const laptop = document.getElementById('tiltCard');
        if (!laptop) return;

        const wrapper = laptop.closest('.showcase-wrapper') || laptop.parentElement;
        const MAX_TILT = 12;

        wrapper.addEventListener('mousemove', (e) => {
            const rect = wrapper.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const dx = (e.clientX - cx) / (rect.width / 2);   // -1 to 1
            const dy = (e.clientY - cy) / (rect.height / 2);   // -1 to 1

            const rotY = dx * MAX_TILT;   // tilt left/right
            const rotX = -dy * MAX_TILT;  // tilt forward/back

            gsap.to(laptop, {
                rotateY: rotY,
                rotateX: rotX,
                duration: 0.4,
                ease: 'power2.out',
                transformPerspective: 1600,
                overwrite: 'auto',
            });
        });

        wrapper.addEventListener('mouseleave', () => {
            gsap.to(laptop, {
                rotateX: 0,
                rotateY: 0,
                duration: 0.8,
                ease: 'elastic.out(1, 0.5)',
                overwrite: 'auto',
            });
        });
    }

    // ──────────────────────────────────────────
    // BOOT
    // ──────────────────────────────────────────
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
