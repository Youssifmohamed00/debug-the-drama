/* ==========================================================================
   Debug the Drama: Interactive Behavior (Arabic RTL)
   Pure Vanilla JavaScript (no external libraries or frameworks)
   ========================================================================== */

/**
 * إعدادات المنظم:
 * حدّث هذه القيم عندما تصبح روابط نموذج جوجل وملف الدليل جاهزة.
 * اتركها فارغة ('') لعرض الرسائل التوضيحية المؤقتة بشكل أنيق.
 */
const SITE_CONFIG = {
    // رابط الاستبيان المباشر:
    surveyUrl: 'https://forms.gle/2zWEufqXdeNucV6g8',
    // مثال: 'assets/documents/debug-the-drama-guide.pdf'
    pdfGuidePath: '',
    pdfGuideStatusReady: 'الدليل جاهز للتنزيل'
};

document.addEventListener('DOMContentLoaded', () => {
    initHeaderAndNav();
    initScrollSpy();
    initToolkitAccordions();
    initToolkitFilters();
    initConflictTabs();
    initSurveyCopyLink();
    initPdfDownloadPlaceholder();
    initScrollReveal();
    initFooterYear();
});

/* --------------------------------------------------------------------------
   1. الشريط العلوي وقائمة الجوال
   -------------------------------------------------------------------------- */
function initHeaderAndNav() {
    const header = document.getElementById('site-header');
    const toggle = document.getElementById('nav-toggle');
    const nav = document.getElementById('primary-nav');

    if (header) {
        const onScroll = () => {
            header.classList.toggle('is-scrolled', window.scrollY > 12);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    if (!toggle || !nav) return;

    const closeMenu = (returnFocus = false) => {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        if (returnFocus) toggle.focus();
    };

    toggle.addEventListener('click', () => {
        const isOpen = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', String(!isOpen));
        nav.classList.toggle('is-open', !isOpen);
    });

    nav.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => closeMenu(false));
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && nav.classList.contains('is-open')) {
            closeMenu(true);
        }
    });

    document.addEventListener('click', (event) => {
        if (
            nav.classList.contains('is-open') &&
            !nav.contains(event.target) &&
            !toggle.contains(event.target)
        ) {
            closeMenu(false);
        }
    });
}

/* --------------------------------------------------------------------------
   2. تمييز القسم النشط أثناء التمرير
   -------------------------------------------------------------------------- */
function initScrollSpy() {
    const navLinks = Array.from(document.querySelectorAll('.nav-link'));
    const sections = navLinks
        .map((link) => {
            const id = link.getAttribute('href');
            return id && id.startsWith('#') ? document.querySelector(id) : null;
        })
        .filter(Boolean);

    if (!sections.length || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const activeId = `#${entry.target.id}`;
                navLinks.forEach((link) => {
                    const isMatch = link.getAttribute('href') === activeId;
                    link.classList.toggle('is-active', isMatch);
                    if (isMatch) {
                        link.setAttribute('aria-current', 'true');
                    } else {
                        link.removeAttribute('aria-current');
                    }
                });
            });
        },
        {
            rootMargin: '-25% 0px -60% 0px',
            threshold: 0
        }
    );

    sections.forEach((section) => observer.observe(section));
}

/* --------------------------------------------------------------------------
   3. بطاقات دليل العمل الجماعي القابلة للفتح والطي
   -------------------------------------------------------------------------- */
function initToolkitAccordions() {
    const cards = Array.from(document.querySelectorAll('.toolkit-card'));
    const toggleAllBtn = document.getElementById('toggle-all-toolkit');

    const setCardState = (card, open) => {
        const trigger = card.querySelector('.toolkit-trigger');
        const panel = card.querySelector('.toolkit-panel');
        if (!trigger || !panel) return;
        card.classList.toggle('is-open', open);
        trigger.setAttribute('aria-expanded', String(open));
        panel.hidden = !open;
    };

    const syncToggleAllLabel = () => {
        if (!toggleAllBtn) return;
        const visibleCards = cards.filter((card) => !card.hidden);
        const allOpen = visibleCards.length > 0 && visibleCards.every((card) => card.classList.contains('is-open'));
        toggleAllBtn.textContent = allOpen ? 'طي الكل' : 'توسيع الكل';
        toggleAllBtn.setAttribute('aria-expanded', String(allOpen));
    };

    cards.forEach((card) => {
        const trigger = card.querySelector('.toolkit-trigger');
        if (!trigger) return;
        trigger.addEventListener('click', () => {
            const isOpen = card.classList.contains('is-open');
            setCardState(card, !isOpen);
            syncToggleAllLabel();
        });
    });

    if (toggleAllBtn) {
        toggleAllBtn.addEventListener('click', () => {
            const visibleCards = cards.filter((card) => !card.hidden);
            const shouldOpen = !visibleCards.every((card) => card.classList.contains('is-open'));
            visibleCards.forEach((card) => setCardState(card, shouldOpen));
            syncToggleAllLabel();
        });
    }

    window.__syncToolkitToggle = syncToggleAllLabel;
}

/* --------------------------------------------------------------------------
   4. تصفية موضوعات دليل العمل الجماعي
   -------------------------------------------------------------------------- */
function initToolkitFilters() {
    const chips = Array.from(document.querySelectorAll('.filter-chip'));
    const cards = Array.from(document.querySelectorAll('.toolkit-card'));

    if (!chips.length || !cards.length) return;

    chips.forEach((chip) => {
        chip.addEventListener('click', () => {
            const filter = chip.dataset.filter || 'all';

            chips.forEach((btn) => {
                const active = btn === chip;
                btn.classList.toggle('is-active', active);
                btn.setAttribute('aria-pressed', String(active));
            });

            cards.forEach((card) => {
                const matches = filter === 'all' || card.dataset.category === filter;
                card.hidden = !matches;
            });

            if (typeof window.__syncToolkitToggle === 'function') {
                window.__syncToolkitToggle();
            }
        });
    });
}

/* --------------------------------------------------------------------------
   5. تبويبات مواقف حل الخلافات (مع دعم الأسهم في اتجاه RTL)
   -------------------------------------------------------------------------- */
function initConflictTabs() {
    const tabs = Array.from(document.querySelectorAll('.scenario-tab'));
    const panels = Array.from(document.querySelectorAll('.scenario-panel'));
    const isRtl = document.documentElement.dir === 'rtl';

    if (!tabs.length || !panels.length) return;

    const activateTab = (targetTab, focusTab = false) => {
        const panelId = targetTab.getAttribute('aria-controls');

        tabs.forEach((tab) => {
            const isActive = tab === targetTab;
            tab.classList.toggle('is-active', isActive);
            tab.setAttribute('aria-selected', String(isActive));
            tab.tabIndex = isActive ? 0 : -1;
        });

        panels.forEach((panel) => {
            const isMatch = panel.id === panelId;
            panel.classList.toggle('is-active', isMatch);
            panel.hidden = !isMatch;
        });

        if (focusTab) targetTab.focus();
    };

    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => activateTab(tab));

        tab.addEventListener('keydown', (event) => {
            let nextIndex = null;
            const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
            const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';

            if (event.key === nextKey) nextIndex = (index + 1) % tabs.length;
            if (event.key === prevKey) nextIndex = (index - 1 + tabs.length) % tabs.length;
            if (event.key === 'Home') nextIndex = 0;
            if (event.key === 'End') nextIndex = tabs.length - 1;

            if (nextIndex !== null) {
                event.preventDefault();
                activateTab(tabs[nextIndex], true);
            }
        });
    });
}

/* --------------------------------------------------------------------------
   6. زر نسخ رابط الاستبيان
   -------------------------------------------------------------------------- */
function initSurveyCopyLink() {
    const copyBtn = document.getElementById('copy-survey-link-btn');
    const statusEl = document.getElementById('survey-copy-status');

    if (!copyBtn) return;

    const surveyUrl = (copyBtn.dataset.surveyUrl || SITE_CONFIG.surveyUrl || '').trim();
    if (!surveyUrl) return;

    const showStatus = (message) => {
        if (!statusEl) return;
        statusEl.textContent = message;
        statusEl.hidden = false;
        window.clearTimeout(copyBtn._statusTimer);
        copyBtn._statusTimer = window.setTimeout(() => {
            statusEl.hidden = true;
        }, 3000);
    };

    copyBtn.addEventListener('click', async () => {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(surveyUrl);
            } else {
                const tempInput = document.createElement('input');
                tempInput.value = surveyUrl;
                document.body.appendChild(tempInput);
                tempInput.select();
                document.execCommand('copy');
                document.body.removeChild(tempInput);
            }
            showStatus('تم نسخ رابط الاستبيان بنجاح.');
        } catch (error) {
            showStatus('تعذّر النسخ تلقائيًا. يمكنك فتح الاستبيان من الزر أعلاه.');
        }
    });
}

/* --------------------------------------------------------------------------
   7. التنبيه المؤقت لملف الدليل القابل للتنزيل
   -------------------------------------------------------------------------- */
function initPdfDownloadPlaceholder() {
    const downloadBtn = document.getElementById('pdf-download-btn');
    const statusLabel = document.getElementById('pdf-status-label');
    const feedback = document.getElementById('pdf-feedback');
    const pdfBadge = document.querySelector('.resource-feature .placeholder-badge');

    if (!downloadBtn) return;

    const configuredPath = (SITE_CONFIG.pdfGuidePath || '').trim();

    if (configuredPath) {
        downloadBtn.setAttribute('href', configuredPath);
        downloadBtn.dataset.placeholder = 'false';
        if (statusLabel) statusLabel.textContent = SITE_CONFIG.pdfGuideStatusReady;
        if (pdfBadge) pdfBadge.textContent = 'دليل متاح';
        return;
    }

    downloadBtn.addEventListener('click', (event) => {
        if (downloadBtn.dataset.placeholder !== 'true') return;
        event.preventDefault();
        if (feedback) {
            feedback.textContent = 'ملف الدليل غير مرفق بعد، وسيصبح متاحًا للتنزيل فور إضافته من قِبل فريق المبادرة.';
            feedback.hidden = false;
        }
    });
}

/* --------------------------------------------------------------------------
   8. حركات الظهور الهادئة أثناء التمرير
   -------------------------------------------------------------------------- */
function initScrollReveal() {
    const elements = Array.from(document.querySelectorAll('.reveal'));
    if (!elements.length) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
        elements.forEach((el) => el.classList.add('is-visible'));
        return;
    }

    const observer = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                obs.unobserve(entry.target);
            });
        },
        {
            threshold: 0.12,
            rootMargin: '0px 0px -30px 0px'
        }
    );

    elements.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   9. سنة الحقوق التلقائية
   -------------------------------------------------------------------------- */
function initFooterYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }
}
