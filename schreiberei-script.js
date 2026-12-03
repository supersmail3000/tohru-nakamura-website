// Page language from <html lang>: schreiberei.html is German, schreiberei-en.html English
const LANG = document.documentElement.lang === 'de' ? 'de' : 'en';

// All visible script text per language
const TEXT = {
    en: {
        days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        months: ['January', 'February', 'March', 'April', 'May', 'June',
                 'July', 'August', 'September', 'October', 'November', 'December'],
        city: 'Munich',
        formatDate: (dayName, day, monthName, timeStr) => `${dayName}, ${monthName} ${day}, ${timeStr}, Munich`,
        closure: reopen => 'Creative break — we\u2019re back on ' + reopen + '.',
        closedSunday: 'Closed today. Tomorrow too. Back on Tuesday.',
        closedMonday: 'Closed today. Back tomorrow from 5 p.m.',
        open: 'We\u2019re here. Come on in.',
        closedSaturday: 'Still closed. Saturdays from 1 p.m.',
        closedWeekday: 'Still closed. Back from 5 p.m.',
        closedUntil: h => 'Still closed. Back from ' + (h > 12 ? h - 12 : h) + ' p.m.',
        closedToday: 'Closed for today.',
        market: 'We\u2019re buying up the market right now.',
        prep: 'The chopping has already started in the kitchen.',
        team: 'The team is trickling in.',
        soon: 'Almost time.',
        titles: {
            '#reserve': 'Reserve — Bar Tatar',
            '#menu': 'Menu — Bar Tatar',
            '#origin': 'Story — Bar Tatar',
            '#events': 'Events — Bar Tatar',
            '#gift': 'Voucher — Bar Tatar',
            '#contact': 'Contact — Bar Tatar',
            '#newsletter': 'Newsletter — Bar Tatar',
            '#impressum': 'Legal Notice — Bar Tatar',
            '#datenschutz': 'Privacy Policy — Bar Tatar'
        },
        defaultTitle: 'Bar Tatar — Tatar & Drinks at Schreiberei Munich'
    },
    de: {
        days: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
        months: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
                 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
        city: 'München',
        formatDate: (dayName, day, monthName, timeStr) => `${dayName}, ${day}. ${monthName}, ${timeStr}, München`,
        closure: reopen => 'Kreativpause — wir sind ab dem ' + reopen + ' wieder da.',
        closedSunday: 'Ruhetag. Morgen auch. Ab Dienstag wieder.',
        closedMonday: 'Ruhetag. Morgen ab 17 Uhr wieder da.',
        open: 'Wir sind da. Kommt vorbei.',
        closedSaturday: 'Noch geschlossen. Samstags ab 13 Uhr.',
        closedWeekday: 'Noch geschlossen. Ab 17 Uhr wieder.',
        closedUntil: h => 'Noch geschlossen. Ab ' + h + ' Uhr wieder.',
        closedToday: 'Für heute geschlossen.',
        market: 'Der Markt wird gerade leergeräumt.',
        prep: 'In der Küche wird schon geschnippelt.',
        team: 'Das Team trudelt ein.',
        soon: 'Gleich geht\u2019s los.',
        titles: {
            '#reserve': 'Reservieren — Bar Tatar',
            '#menu': 'Speisekarte — Bar Tatar',
            '#origin': 'Story — Bar Tatar',
            '#events': 'Events — Bar Tatar',
            '#gift': 'Gutschein — Bar Tatar',
            '#contact': 'Kontakt — Bar Tatar',
            '#newsletter': 'Newsletter — Bar Tatar',
            '#impressum': 'Impressum — Bar Tatar',
            '#datenschutz': 'Datenschutz — Bar Tatar'
        },
        defaultTitle: 'Bar Tatar — Tatar & Drinks in der Schreiberei München'
    }
};
const T = TEXT[LANG];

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

// Dynamic Date/Time Display — same as Tohru
function updateDateTime() {
    const now = munichNow();

    const dayName = T.days[now.getDay()];
    const monthName = T.months[now.getMonth()];
    const day = now.getDate();

    const h = now.getHours().toString().padStart(2, '0');
    const m = now.getMinutes().toString().padStart(2, '0');
    const s = now.getSeconds().toString().padStart(2, '0');
    const wrapDigits = str => str.split('').map(ch => /\d/.test(ch) ? `<span class="digit">${ch}</span>` : ch).join('');
    const timeStr = wrapDigits(h) + ':' + wrapDigits(m) + ':' + wrapDigits(s);
    const dateTimeString = T.formatDate(dayName, day, monthName, timeStr);

    const display = document.getElementById('datetime-display');
    if (display) {
        display.innerHTML = dateTimeString;
    }
}

// ===== COUNTDOWN / STATUS DISPLAY =====
// Bar Tatar opening hours:
// Di–Fr: 17:00 – 01:00 Uhr
// Sa: 13:00 – 01:00 Uhr
// So + Mo: geschlossen
// Only update the status line when its content actually changes —
// rewriting it every second restarted the open-dot pulse animation
function setStatus(el, html) {
    if (el.dataset.status === html) return;
    el.dataset.status = html;
    el.innerHTML = html;
}

function updateCountdown() {
    const now = munichNow();
    const day = now.getDay(); // 0=Sun, 1=Mon, 2=Tue...6=Sat
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const time = hours + minutes / 60;

    const countdownDisplay = document.getElementById('countdown-display');
    if (!countdownDisplay) return;

    // Closure periods — creative breaks and holidays of Bar Tatar only
    // (Tohru's closures live in script.js; Bar Tatar stays open when Tohru is closed)
    // Format: { start: new Date(YYYY, M-1, D), end: new Date(YYYY, M-1, D), reopen: { de: 'D. Monat', en: 'Month D' } }
    // or, instead of reopen, a custom message: { de: '…', en: '…' }
    const closures = [
        { start: new Date(2026, 11, 24), end: new Date(2026, 11, 27), message: {
            de: 'Über die Feiertage geschlossen. Ab dem 28. Dezember wieder da.',
            en: 'Closed for the holidays. Back on December 28.'
        } }
    ];
    for (const c of closures) {
        if (now >= c.start && now < new Date(c.end.getTime() + 86400000)) {
            setStatus(countdownDisplay, '<span>' + (c.message ? c.message[LANG] : T.closure(typeof c.reopen === 'object' ? c.reopen[LANG] : c.reopen)) + '</span>');
            return;
        }
    }

    // Year-end 2026: special hours per date, [opens, closes] in hours (24 = midnight).
    // Remove after 2026-12-31, together with the block in #reserve, the JSON-LD and llms.txt.
    const specialHours = {
        '2026-12-21': [17, 24],
        '2026-12-22': [17, 24],
        '2026-12-23': [13, 22],
        '2026-12-28': [17, 24],
        '2026-12-29': [17, 24],
        '2026-12-30': [17, 24],
        '2026-12-31': [13, 22]
    };
    const dateKey = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const todayKey = dateKey(now);
    const yesterdayKey = dateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
    const tomorrowKey = dateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
    // The hour after midnight belongs to the evening before, if the bar was open then:
    // a regular Tuesday to Saturday, no special day (those close by midnight), no closure
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const lateNight = time < 1 && yesterday.getDay() >= 2 && !specialHours[yesterdayKey]
        && !closures.some(c => yesterday >= c.start && yesterday <= c.end);
    if (lateNight) {
        setStatus(countdownDisplay, '<div class="open-status"><span class="open-dot"></span><span>' + T.open + '</span></div>');
        return;
    }

    const special = specialHours[todayKey];
    if (special) {
        const [opens, closes] = special;
        if (time >= opens && time < closes) {
            setStatus(countdownDisplay, '<div class="open-status"><span class="open-dot"></span><span>' + T.open + '</span></div>');
        } else if (time >= closes) {
            setStatus(countdownDisplay, '<span>' + T.closedToday + '</span>');
        } else if (time < 10) {
            setStatus(countdownDisplay, '<span>' + T.closedUntil(opens) + '</span>');
        } else if (opens === 13) {
            // same rhythm as a Saturday
            if (time < 11) {
                setStatus(countdownDisplay, '<span>' + T.market + '</span>');
            } else if (time < 12.5) {
                setStatus(countdownDisplay, '<span>' + T.prep + '</span>');
            } else {
                setStatus(countdownDisplay, '<span>' + T.soon + '</span>');
            }
        } else {
            // same rhythm as a weekday
            if (time < 13) {
                setStatus(countdownDisplay, '<span>' + T.market + '</span>');
            } else if (time < 16) {
                setStatus(countdownDisplay, '<span>' + T.prep + '</span>');
            } else if (time < 16.75) {
                setStatus(countdownDisplay, '<span>' + T.team + '</span>');
            } else {
                setStatus(countdownDisplay, '<span>' + T.soon + '</span>');
            }
        }
        return;
    }

    // Sunday (0) or Monday (1): closed all day
    if (day === 0 || day === 1) {
        // Different message depending on day
        if (day === 0) {
            // Sunday before an extra open Monday: "back tomorrow from 5 p.m."
            setStatus(countdownDisplay, '<span>' + (specialHours[tomorrowKey] ? T.closedMonday : T.closedSunday) + '</span>');
        } else {
            setStatus(countdownDisplay, '<span>' + T.closedMonday + '</span>');
        }
        return;
    }

    // Saturday (6): opens at 13:00
    if (day === 6) {
        if (time >= 13) {
            setStatus(countdownDisplay, '<div class="open-status"><span class="open-dot"></span><span>' + T.open + '</span></div>');
        } else if (time < 10) {
            setStatus(countdownDisplay, '<span>' + T.closedSaturday + '</span>');
        } else if (time >= 10 && time < 11) {
            setStatus(countdownDisplay, '<span>' + T.market + '</span>');
        } else if (time >= 11 && time < 12.5) {
            setStatus(countdownDisplay, '<span>' + T.prep + '</span>');
        } else if (time >= 12.5 && time < 13) {
            setStatus(countdownDisplay, '<span>' + T.soon + '</span>');
        }
        return;
    }

    // Tuesday (2) – Friday (5): opens at 17:00
    if (time >= 17) {
        setStatus(countdownDisplay, '<div class="open-status"><span class="open-dot"></span><span>' + T.open + '</span></div>');
    } else if (time < 10) {
        setStatus(countdownDisplay, '<span>' + T.closedWeekday + '</span>');
    } else if (time >= 10 && time < 13) {
        setStatus(countdownDisplay, '<span>' + T.market + '</span>');
    } else if (time >= 13 && time < 16) {
        setStatus(countdownDisplay, '<span>' + T.prep + '</span>');
    } else if (time >= 16 && time < 16.75) {
        setStatus(countdownDisplay, '<span>' + T.team + '</span>');
    } else if (time >= 16.75 && time < 17) {
        setStatus(countdownDisplay, '<span>' + T.soon + '</span>');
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

// Image Loading Handler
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
            img.style.display = 'none';
            const parent = img.closest('.page-image');
            if (parent) {
                parent.style.minHeight = '400px';
                parent.style.backgroundColor = 'rgba(0,0,0,0.1)';
            }
        });
    }
});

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

function initHeroSlider() {
    try {
        heroSlider.init();
    } catch (error) {
        // fail silently
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHeroSlider);
} else {
    initHeroSlider();
}

// Voucher widget (gastronovi): loaded only when the voucher section is opened,
// so no connection to gastronovi is made on any other page view
// (Datenschutz, "8. Gutscheine"). The script must sit inside .gift-widget.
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

// Language link in the footer: keeps the open section (/bar-tatar#menu -> /bar-tatar/en#menu)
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
