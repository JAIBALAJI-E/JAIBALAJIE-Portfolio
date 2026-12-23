/* ==========================================================================
   Jaibalaji E — Portfolio interactions
   ========================================================================== */
(function () {
    'use strict';

    const root = document.documentElement;
    root.classList.add('js');

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

    const renderIcons = () => {
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            window.lucide.createIcons();
        }
    };

    document.addEventListener('DOMContentLoaded', () => {
        renderIcons();

        /* ---------------- Theme toggle ---------------- */
        const themeBtn = $('#theme-toggle');
        const metaTheme = document.querySelectorAll('meta[name="theme-color"]');
        const setTheme = (theme) => {
            root.setAttribute('data-theme', theme);
            try { localStorage.setItem('jb-theme', theme); } catch (e) { /* storage unavailable */ }
            metaTheme.forEach(m => m.setAttribute('content', theme === 'dark' ? '#0b0d12' : '#fafaf7'));
        };
        if (themeBtn) {
            themeBtn.addEventListener('click', () => {
                setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
            });
        }

        /* ---------------- Mobile menu ---------------- */
        const navbar = $('#main-nav');
        const menuBtn = $('#mobile-menu-btn');
        const navMenu = $('#nav-menu');
        const closeMenu = () => {
            navbar.classList.remove('menu-open');
            menuBtn && menuBtn.setAttribute('aria-expanded', 'false');
            menuBtn && menuBtn.setAttribute('aria-label', 'Open menu');
        };
        if (menuBtn && navMenu) {
            menuBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const open = navbar.classList.toggle('menu-open');
                menuBtn.setAttribute('aria-expanded', String(open));
                menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
            });
            $$('.nav-link', navMenu).forEach(link => link.addEventListener('click', closeMenu));
            document.addEventListener('click', (e) => {
                if (navbar.classList.contains('menu-open') && !navbar.contains(e.target)) closeMenu();
            });
            document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
        }

        /* ---------------- Scroll: navbar, progress bar, back-to-top ---------------- */
        const progress = $('#scroll-progress');
        const backToTop = $('#back-to-top-btn');
        let ticking = false;
        const onScroll = () => {
            const y = window.scrollY;
            const max = document.documentElement.scrollHeight - window.innerHeight;
            navbar.classList.toggle('scrolled', y > 20);
            if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
            if (backToTop) backToTop.classList.toggle('show', y > 600);
            ticking = false;
        };
        window.addEventListener('scroll', () => {
            if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
        }, { passive: true });
        onScroll();

        if (backToTop) {
            backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' }));
        }

        /* ---------------- Scrollspy ---------------- */
        const navLinks = $$('.nav-link');
        const linkFor = (id) => navLinks.find(l => l.getAttribute('href') === `#${id}`);
        if ('IntersectionObserver' in window) {
            const spy = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (!entry.isIntersecting) return;
                    navLinks.forEach(l => l.classList.remove('active'));
                    const link = linkFor(entry.target.id);
                    if (link) link.classList.add('active');
                });
            }, { rootMargin: '-45% 0px -50% 0px' });
            $$('main section[id]').forEach(s => spy.observe(s));
        }

        /* ---------------- Typing effect ---------------- */
        const typingEl = $('#typing-element');
        const roles = [
            'Software Developer',
            'Machine Learning Intern',
            'NLP & RAG Developer',
            'Deep Learning Enthusiast',
            'CSE Student @ KPRIET',
            'Data Analyst'
        ];
        if (typingEl && !prefersReducedMotion) {
            let r = 0, c = roles[0].length, deleting = true;
            const tick = () => {
                const word = roles[r];
                c += deleting ? -1 : 1;
                typingEl.textContent = word.slice(0, c);
                let delay = deleting ? 35 : 75;
                if (!deleting && c === word.length) { deleting = true; delay = 1900; }
                else if (deleting && c === 0) { deleting = false; r = (r + 1) % roles.length; delay = 350; }
                setTimeout(tick, delay);
            };
            setTimeout(tick, 2200);
        }

        /* ---------------- Reveal on scroll + count-up ---------------- */
        const animateCount = (el) => {
            const target = parseFloat(el.dataset.count);
            const decimals = parseInt(el.dataset.decimals || '0', 10);
            if (isNaN(target) || prefersReducedMotion) return;
            const start = performance.now();
            const dur = 1200;
            const step = (now) => {
                const t = Math.min((now - start) / dur, 1);
                const eased = 1 - Math.pow(1 - t, 3);
                el.textContent = (target * eased).toFixed(decimals);
                if (t < 1) requestAnimationFrame(step);
                else el.textContent = target.toFixed(decimals);
            };
            requestAnimationFrame(step);
        };

        const reveals = $$('.reveal');
        if ('IntersectionObserver' in window && !prefersReducedMotion) {
            const io = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (!entry.isIntersecting) return;
                    const el = entry.target;
                    // Stagger siblings that appear together
                    const siblings = el.parentElement ? $$(':scope > .reveal', el.parentElement) : [];
                    const idx = Math.max(0, siblings.indexOf(el));
                    el.style.transitionDelay = `${Math.min(idx * 70, 350)}ms`;
                    el.classList.add('is-visible');
                    $$('[data-count]', el).forEach(animateCount);
                    io.unobserve(el);
                });
            }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
            reveals.forEach(el => io.observe(el));
        } else {
            reveals.forEach(el => el.classList.add('is-visible'));
        }

        /* ---------------- Project filtering ---------------- */
        const filterBtns = $$('.filter-btn');
        const projects = $$('.project');
        const inCategory = (card, f) => f === 'all' || (card.dataset.category || '').split(' ').includes(f);

        // Fill in counts on the filter buttons
        $$('[data-count-for]').forEach(span => {
            span.textContent = projects.filter(p => inCategory(p, span.dataset.countFor)).length;
        });

        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const f = btn.dataset.filter;
                filterBtns.forEach(b => {
                    const on = b === btn;
                    b.classList.toggle('active', on);
                    b.setAttribute('aria-selected', String(on));
                });
                projects.forEach(card => {
                    const show = inCategory(card, f);
                    card.classList.toggle('is-hidden', !show);
                    card.classList.remove('pop-in');
                    if (show) {
                        card.classList.add('is-visible');
                        void card.offsetWidth; // restart animation
                        card.classList.add('pop-in');
                    }
                });
            });
        });

        /* ---------------- Toast ---------------- */
        const toast = $('#toast');
        const toastMsg = $('#toast-message');
        let toastTimer;
        const showToast = (message, isError = false) => {
            if (!toast) return;
            toastMsg.textContent = message;
            toast.classList.toggle('error', isError);
            toast.classList.add('show');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => toast.classList.remove('show'), 4000);
        };

        /* ---------------- Copy email ---------------- */
        const copyBtn = $('#copy-email-btn');
        const email = 'jaibalajieswaran007@gmail.com';
        if (copyBtn) {
            copyBtn.addEventListener('click', async () => {
                try {
                    await navigator.clipboard.writeText(email);
                } catch (err) {
                    const ta = document.createElement('textarea');
                    ta.value = email;
                    ta.style.position = 'fixed';
                    ta.style.opacity = '0';
                    document.body.appendChild(ta);
                    ta.select();
                    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
                    document.body.removeChild(ta);
                }
                showToast('Email address copied to clipboard');
            });
        }

        /* ---------------- Contact form (FormSubmit AJAX) ---------------- */
        const form = $('#contact-form');
        const submitBtn = $('#form-submit-btn');
        const formError = $('#form-error');
        if (form && submitBtn) {
            const fields = $$('input[required], textarea[required]', form);
            fields.forEach(f => f.addEventListener('input', () => f.parentElement.classList.remove('invalid')));

            form.addEventListener('submit', (e) => {
                e.preventDefault();
                formError.textContent = '';

                let firstInvalid = null;
                fields.forEach(f => {
                    const ok = f.checkValidity() && f.value.trim() !== '';
                    f.parentElement.classList.toggle('invalid', !ok);
                    if (!ok && !firstInvalid) firstInvalid = f;
                });
                if (firstInvalid) {
                    formError.textContent = firstInvalid.type === 'email' && firstInvalid.value
                        ? 'Please enter a valid email address.'
                        : 'Please fill in all the fields.';
                    firstInvalid.focus();
                    return;
                }
                if (form.querySelector('[name="_honey"]').value) return; // bot

                const original = submitBtn.innerHTML;
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<span>Sending…</span><i data-lucide="loader-circle" class="animate-spin"></i>';
                renderIcons();

                fetch('https://formsubmit.co/ajax/jaibalajieswaran007@gmail.com', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify({
                        name: $('#form-name').value.trim(),
                        email: $('#form-email').value.trim(),
                        message: $('#form-message').value.trim(),
                        _subject: 'New message from your portfolio',
                        _template: 'table'
                    })
                })
                    .then(res => { if (!res.ok) throw new Error('Request failed'); return res.json(); })
                    .then(() => {
                        showToast('Thanks! Your message has been sent.');
                        form.reset();
                    })
                    .catch(() => {
                        showToast('Could not send right now. Please email me directly.', true);
                    })
                    .finally(() => {
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = original;
                        renderIcons();
                    });
            });
        }

        /* ---------------- Footer year ---------------- */
        const year = $('#year');
        if (year) year.textContent = new Date().getFullYear();
    });

    // Lucide is loaded with `defer`; render again once it is ready in case it finished after DOMContentLoaded.
    window.addEventListener('load', renderIcons);
})();
