// Page language from <html lang>; all visible strings come from TEXT
const LANG = document.documentElement.lang === 'de' ? 'de' : 'en';
const TEXT = {
    en: {
        days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        months: ['January', 'February', 'March', 'April', 'May', 'June',
                 'July', 'August', 'September', 'October', 'November', 'December'],
        city: 'Munich',
        formatDate: (dayName, day, monthName, timeStr) => `${dayName}, ${monthName} ${day}, ${timeStr}, Munich`,
        creativeBreak: (reopen) => 'Creative break — we reopen on ' + reopen + '.',
        lunchStarts: 'Lunch service starts at 12:30 p.m.',
        lunchUnderway: 'Lunch service is underway.',
        kitchenResting: 'The kitchen is resting.',
        reopenMonday: 'We reopen on Monday evening.',
        reopenTuesday: 'We reopen on Tuesday evening.',
        dinnerUnderway: 'Dinner service is underway.',
        sourcing: 'Sourcing the finest ingredients.',
        preparing: 'Preparing for tonight\'s service.',
        familyMeal: 'The team is gathering for family meal.',
        finalPrep: 'Final preparations before service.',
        windingDown: 'Winding down for the evening.',
        titles: {
            '#reserve': 'Reserve a Table — Tohru',
            '#menu': 'Menu — Tohru',
            '#origin': 'Origin — Tohru',
            '#events': 'Events — Tohru',
            '#gift': 'Gift Voucher — Tohru',
            '#contact': 'Contact — Tohru',
            '#newsletter': 'Newsletter — Tohru',
            '#impressum': 'Legal Notice — Tohru',
            '#datenschutz': 'Privacy Policy — Tohru'
        },
        defaultTitle: 'Tohru — 3-starred Michelin Restaurant in Munich by Tohru Nakamura'
    },
    de: {
        days: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
        months: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
                 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
        city: 'München',
        formatDate: (dayName, day, monthName, timeStr) => `${dayName}, ${day}. ${monthName}, ${timeStr}, München`,
        creativeBreak: (reopen) => 'Kreativpause — wir sind ab dem ' + reopen + ' wieder für Sie da.',
        lunchStarts: 'Der Mittagsservice beginnt um 12:30 Uhr.',
        lunchUnderway: 'Der Mittagsservice läuft.',
        kitchenResting: 'Die Küche ruht.',
        reopenMonday: 'Ab Montagabend sind wir wieder für Sie da.',
        reopenTuesday: 'Ab Dienstagabend sind wir wieder für Sie da.',
        dinnerUnderway: 'Der Abendservice läuft.',
        sourcing: 'Wir besorgen die besten Zutaten.',
        preparing: 'Wir bereiten den heutigen Abend vor.',
        familyMeal: 'Das Team trifft sich zum gemeinsamen Essen.',
        finalPrep: 'Letzte Vorbereitungen vor dem Service.',
        windingDown: 'Der Abend klingt aus.',
        titles: {
            '#reserve': 'Tisch reservieren — Tohru',
            '#menu': 'Menü — Tohru',
            '#origin': 'Ursprung — Tohru',
            '#events': 'Events — Tohru',
            '#gift': 'Gutschein — Tohru',
            '#contact': 'Kontakt — Tohru',
            '#newsletter': 'Newsletter — Tohru',
            '#impressum': 'Impressum — Tohru',
            '#datenschutz': 'Datenschutz — Tohru'
        },
        defaultTitle: 'Tohru — Drei-Sterne-Restaurant in München von Tohru Nakamura'
    }
};
const T = TEXT[LANG];
// closures may carry { en, de } texts
const pickLang = (v) => (v && typeof v === 'object') ? v[LANG] : v;

// The restaurant's clock: date line and status always follow Munich time,
// wherever the visitor's device is
const MUNICH_CLOCK = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Berlin', hourCycle: 'h23',
    year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric', second: 'numeric'
});
function munichNow() {
    const p = {};
    MUNICH_CLOCK.formatToParts(new Date()).forEach(part => { p[part.type] = Number(part.value); });
    return new Date(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
}

// Dynamic Date/Time Display
function updateDateTime() {
    const now = munichNow();
    
    // Get day name
    const dayName = T.days[now.getDay()];
    
    // Get month name and day
    const monthName = T.months[now.getMonth()];
    const day = now.getDate();
    
    const timeStr = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0') + ':' + now.getSeconds().toString().padStart(2, '0');
    const dateTimeString = T.formatDate(dayName, day, monthName, timeStr);
    
    const display = document.getElementById('datetime-display');
    if (display) {
        display.textContent = dateTimeString;
    }
}

// Only update the status line when its content actually changes —
// rewriting it every second restarted the open-dot pulse animation
function setStatus(el, html) {
    if (el.dataset.status === html) return;
    el.dataset.status = html;
    el.innerHTML = html;
}

function updateCountdown() {
    const now = munichNow();
    const day = now.getDay(); // 0=Sunday, 1=Monday, ..., 6=Saturday
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const time = hours + minutes / 60;

    const countdownDisplay = document.getElementById('countdown-display');
    if (!countdownDisplay) return;

    // Local date keys, e.g. '2026-12-24'
    const dateKey = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const todayKey = dateKey(now);
    const tomorrowKey = dateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));

    // Closure periods — creative breaks and holidays (optional custom message, { en, de })
    const closures = [
        { start: new Date(2026, 11, 24), end: new Date(2026, 11, 27), message: {
            en: 'With our families for the holidays — we reopen on December 28.',
            de: 'Über die Feiertage bei unseren Familien — ab dem 28. Dezember sind wir wieder für Sie da.'
        } }
    ];
    for (const c of closures) {
        if (now >= c.start && now < new Date(c.end.getTime() + 86400000)) {
            setStatus(countdownDisplay, '<span>' + (pickLang(c.message) || T.creativeBreak(pickLang(c.reopen))) + '</span>');
            return;
        }
    }

    // Year-end 2026: Mondays with dinner service, and days with lunch instead of dinner
    const extraOpenDays = ['2026-12-21', '2026-12-28'];
    const lunchDays = ['2026-12-23', '2026-12-31'];

    // The hour after midnight belongs to the dinner service of the evening before, if there was one:
    // Tuesday to Saturday or an extra open day, no lunch day, no closure
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const yesterdayKey = dateKey(yesterday);
    const lateNight = time < 1 && (yesterday.getDay() >= 2 || extraOpenDays.includes(yesterdayKey))
        && !lunchDays.includes(yesterdayKey)
        && !closures.some(c => yesterday >= c.start && yesterday <= c.end);
    if (lateNight) {
        setStatus(countdownDisplay, '<span>' + T.windingDown + '</span>');
        return;
    }

    if (lunchDays.includes(todayKey)) {
        if (time < 12.5) {
            setStatus(countdownDisplay, '<span>' + T.lunchStarts + '</span>');
        } else if (time < 16) {
            setStatus(countdownDisplay, '<div class="open-status"><span class="open-dot"></span><span>' + T.lunchUnderway + '</span></div>');
        } else {
            setStatus(countdownDisplay, '<span>' + T.kitchenResting + '</span>');
        }
        return;
    }

    // Sunday (0) or Monday (1): closed all day, unless it is an extra open day
    if ((day === 0 || day === 1) && !extraOpenDays.includes(todayKey)) {
        setStatus(countdownDisplay, '<span>' + (extraOpenDays.includes(tomorrowKey) ? T.reopenMonday : T.reopenTuesday) + '</span>');
        return;
    }

    // Tuesday (2) - Saturday (6): schedule based on time
    if (time >= 19 && time < 23) {
        setStatus(countdownDisplay, '<div class="open-status"><span class="open-dot"></span><span>' + T.dinnerUnderway + '</span></div>');
    } else if (time < 9) {
        setStatus(countdownDisplay, '<span>' + T.kitchenResting + '</span>');
    } else if (time >= 9 && time < 13) {
        setStatus(countdownDisplay, '<span>' + T.sourcing + '</span>');
    } else if (time >= 13 && time < 18) {
        setStatus(countdownDisplay, '<span>' + T.preparing + '</span>');
    } else if (time >= 18 && time < 18.75) {
        setStatus(countdownDisplay, '<span>' + T.familyMeal + '</span>');
    } else if (time >= 18.75 && time < 19) {
        setStatus(countdownDisplay, '<span>' + T.finalPrep + '</span>');
    } else if (time >= 23) {
        setStatus(countdownDisplay, '<span>' + T.windingDown + '</span>');
    }
}

// Update immediately and then every second
updateDateTime();
updateCountdown();
setInterval(() => {
    updateDateTime();
    updateCountdown();
}, 1000);

// Page Navigation Management with Smooth Animations
const homeSection = document.querySelector('.home-section');
const reserveSection = document.querySelector('.reserve-section');
const pageSections = document.querySelectorAll('.page-section');
let isAnimating = false;
let pendingNavigation = false;
let isInitialLoad = true;
const TRANSITION_MS = 1000; // matches the 1s section slide in CSS
// The content stagger starts once the panel is mostly in view, not while it
// is still travelling in from below (no delay for reduced motion)
const REVEAL_DELAY_MS = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300;
let revealTimer = null;

// Null checks for critical elements
if (!homeSection) {
    // Critical element missing - fail silently in production
}
if (!reserveSection) {
    // Critical element missing - fail silently in production
}

function handlePageNavigation() {
    if (!homeSection || !reserveSection) return;

    // A hash change during a running transition is queued, not dropped —
    // otherwise URL and visible section get out of sync (e.g. fast back button)
    if (isAnimating) {
        pendingNavigation = true;
        return;
    }

    const hash = window.location.hash;
    const isPageSection = hash && (hash === '#reserve' || hash === '#menu' || hash === '#events' || hash === '#origin' || hash === '#gift' || hash === '#contact' || hash === '#newsletter' || hash === '#impressum' || hash === '#datenschutz');

    // Update document title based on active section
    document.title = T.titles[hash] || T.defaultTitle;

    const initialLoad = isInitialLoad;
    isInitialLoad = false;

    requestAnimationFrame(() => {
        isAnimating = true;
        const allSections = [reserveSection, ...pageSections];

        if (isPageSection) {
            // Home slides up, target section slides up from the bottom
            homeSection.classList.add('slide-up');
            homeSection.classList.remove('slide-in-from-top');

            allSections.forEach(section => {
                const isTarget = ('#' + section.id) === hash;
                if (isTarget) {
                    // Content stays hidden while the panel slides in, then the
                    // reveal restarts for this section
                    section.classList.remove('animate-in');
                    section.classList.add('active');
                    section.classList.remove('slide-down');
                    clearTimeout(revealTimer);
                    revealTimer = setTimeout(() => {
                        if (section.classList.contains('active')) {
                            section.classList.add('animate-in');
                        }
                    }, REVEAL_DELAY_MS);
                } else {
                    section.classList.remove('active');
                    section.classList.add('slide-down');
                }
            });

            document.documentElement.style.overflow = 'auto';
            document.body.style.overflow = 'auto';
        } else {
            // All sections slide down, Home slides in from the top
            allSections.forEach(section => {
                section.classList.add('slide-down');
                section.classList.remove('active');
            });

            homeSection.classList.remove('slide-up');
            // On first load the curtain intro reveals Home — no extra slide-in
            if (!initialLoad) homeSection.classList.add('slide-in-from-top');

            document.documentElement.style.overflow = 'hidden';
            document.body.style.overflow = 'hidden';
        }

        setTimeout(() => {
            homeSection.classList.remove('slide-in-from-top');
            // Tidy up closed sections only once they are off-screen
            // (no visible scroll jump or content flash while sliding down)
            allSections.forEach(section => {
                if (!section.classList.contains('active')) {
                    section.classList.remove('animate-in');
                    section.scrollTop = 0;
                }
            });
            isAnimating = false;
            if (pendingNavigation) {
                pendingNavigation = false;
                handlePageNavigation();
            }
        }, (initialLoad && !isPageSection) ? 0 : TRANSITION_MS); // nothing moves on a plain first load
    });
}

// Handle navigation on page load
handlePageNavigation();

// Handle navigation when hash changes
window.addEventListener('hashchange', handlePageNavigation);

// Home Navigation Click Handling
const homeNavItems = document.querySelectorAll('.home-navigation .nav-item');
homeNavItems.forEach(item => {
    item.addEventListener('click', (e) => {
        const href = item.getAttribute('href');
        if (href && href.startsWith('#')) {
            e.preventDefault();
            if (!isAnimating) {
                window.location.hash = href;
            }
        }
    });
});

// Back button handling for all sections
const backButtons = document.querySelectorAll('.back-button');
backButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.hash = '#home';
    });
});

// ESC key to navigate back to home
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && window.location.hash && window.location.hash !== '#home') {
        window.location.hash = '#home';
    }
});

// Optimized Parallax Effect for Hero Image using RequestAnimationFrame
// Note: Parallax currently disabled as .hero-image element doesn't exist in HTML
// If parallax is needed, add .hero-image class to the hero SVG container
let lastScrollTop = 0;
let ticking = false;
const heroImage = document.querySelector('.hero-image') || document.querySelector('.home-hero-image');

function updateParallax() {
    if (!heroImage) return;
    
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    // Only apply parallax on home section
    if (window.location.hash === '' || window.location.hash === '#home') {
        const parallaxOffset = scrollTop * 0.3;
        heroImage.style.transform = `translate3d(-50%, ${parallaxOffset - 50}%, 0)`;
    }
    
    lastScrollTop = scrollTop;
    ticking = false;
}

// Only add scroll listener if hero element exists
if (heroImage) {
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(updateParallax);
            ticking = true;
        }
    }, { passive: true });
}

// Image Loading Handler with Error Handling
const pageImages = document.querySelectorAll('.page-image img');
pageImages.forEach(img => {
    if (!img) return;
    
    if (img.complete) {
        img.classList.add('loaded');
    } else {
        img.addEventListener('load', () => {
            img.classList.add('loaded');
        });
        
        img.addEventListener('error', () => {
            // Fallback für fehlende Bilder - hide gracefully
            img.style.display = 'none';
            const parent = img.closest('.page-image');
            if (parent) {
                parent.style.minHeight = '400px';
                parent.style.backgroundColor = '#1a1a1a';
            }
        });
    }
});

// Production ready - Console messages removed for performance

// ===== HERO IMAGE SLIDER =====
// 6s per image, 1.8s true crossfade (incoming fades in on top of the outgoing
// image), Ken Burns zoom. Pauses in background tabs; off for reduced motion.
const heroSlider = {
    slides: document.querySelectorAll('.hero-image-slide'),
    currentIndex: 0,
    intervalId: null,
    slideDuration: 6000,
    fadeDuration: 1800,

    init() {
        if (this.slides.length < 2) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        let settled = 0;
        const onSettled = () => {
            settled++;
            if (settled === this.slides.length) this.start();
        };
        this.slides.forEach(slide => {
            if (slide.complete) {
                settled++;
            } else {
                slide.addEventListener('load', onSettled, { once: true });
                slide.addEventListener('error', () => {
                    slide.style.display = 'none';
                    onSettled();
                }, { once: true });
            }
        });
        if (settled === this.slides.length) this.start();

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) this.stop(); else this.start();
        });
    },

    nextSlide() {
        const current = this.slides[this.currentIndex];
        const nextIndex = (this.currentIndex + 1) % this.slides.length;
        const next = this.slides[nextIndex];
        if (!current || !next) return;

        // Outgoing stays visible underneath (zoom keeps running),
        // incoming fades in on top
        this.slides.forEach(s => s.classList.remove('prev'));
        current.classList.remove('active');
        current.classList.add('prev');
        next.classList.add('active');
        this.currentIndex = nextIndex;

        setTimeout(() => current.classList.remove('prev'), this.fadeDuration);
    },

    start() {
        if (this.intervalId) return;
        this.intervalId = setInterval(() => {
            requestAnimationFrame(() => this.nextSlide());
        }, this.slideDuration);
    },

    stop() {
        clearInterval(this.intervalId);
        this.intervalId = null;
    }
};

// Initialize hero slider when DOM is ready
function initHeroSlider() {
    try {
        heroSlider.init();
    } catch (error) {
        // Hero slider initialization failed - fail silently
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHeroSlider);
} else {
    // DOM already loaded
    initHeroSlider();
}

// ===== PAST EVENT FILTER =====
// Automatically hides events whose date has passed.
// Each .event-date element needs a data-date="YYYY-MM-DD" attribute.
// Season labels (.season-label) are hidden when all their following events are gone.
(function() {
    var today = new Date();
    today.setHours(23, 59, 59, 999); // Keep visible until end of event day

    var eventDates = document.querySelectorAll('.event-date[data-date]');
    eventDates.forEach(function(el) {
        var dateStr = el.getAttribute('data-date');
        if (!dateStr) return;
        var eventDate = new Date(dateStr + 'T23:59:59');
        if (eventDate < today) {
            el.style.display = 'none';
        }
    });

    // Hide season labels that have no visible events after them
    var seasonLabels = document.querySelectorAll('.season-label');
    seasonLabels.forEach(function(label) {
        var hasVisibleEvent = false;
        var sibling = label.nextElementSibling;
        while (sibling) {
            // Stop at the next season label or non-event-date element that isn't an event
            if (sibling.classList.contains('season-label')) break;
            if (sibling.classList.contains('event-date') && sibling.style.display !== 'none') {
                hasVisibleEvent = true;
                break;
            }
            sibling = sibling.nextElementSibling;
        }
        if (!hasVisibleEvent) {
            label.style.display = 'none';
        }
    });
})();

// Voucher widget (gastronovi): loaded only when the voucher section is opened,
// so no connection to gastronovi is made on any other page view
// (privacy policy, section "Gift vouchers"). The script must sit inside .gift-widget.
function loadGiftWidget() {
    if (window.location.hash !== '#gift') return;
    const holder = document.querySelector('.gift-widget[data-widget-src]');
    if (!holder) return;
    const widgetScript = document.createElement('script');
    widgetScript.src = holder.dataset.widgetSrc;
    widgetScript.async = true;
    holder.removeAttribute('data-widget-src');
    holder.appendChild(widgetScript);
}
loadGiftWidget();
window.addEventListener('hashchange', loadGiftWidget);

// Language link in the footer: keeps the open section (/tohru#menu -> /tohru/de#menu)
// and remembers the choice in a cookie, so the automatic language redirect
// in vercel.json (Bar Tatar only, /tohru always stays English) follows the visitor's own choice
const langLink = document.querySelector('.lang-link');
if (langLink) {
    const langBase = langLink.getAttribute('href');
    const syncLangLink = () => langLink.setAttribute('href', langBase + window.location.hash);
    syncLangLink();
    window.addEventListener('hashchange', syncLangLink);
    langLink.addEventListener('click', () => {
        document.cookie = 'lang=' + langLink.hreflang + '; path=/; max-age=31536000; SameSite=Lax';
    });
}
