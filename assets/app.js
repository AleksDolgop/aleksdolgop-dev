// Переключатель RU/EN + появление блоков при скролле.
// Тексты живут в разметке: короткие строки — в data-en/data-ru,
// длинные блоки — в отдельных секциях с data-lang-block.

const KEY = 'adl-lang';

const strings = document.querySelectorAll('[data-en]');
const localizedLinks = document.querySelectorAll('[data-href-en]');
const blocks = document.querySelectorAll('[data-lang-block]');
const buttons = document.querySelectorAll('.lang button');

const readLang = () => {
  try { return localStorage.getItem(KEY); } catch { return null; }
};
const saveLang = (value) => {
  try { localStorage.setItem(KEY, value); } catch { /* приватный режим — не страшно */ }
};

/* ── появление при скролле ─────────────────────────────────── */

const motionOk = !matchMedia('(prefers-reduced-motion: reduce)').matches;
const canObserve = motionOk && 'IntersectionObserver' in window;

const observer = canObserve
  ? new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -2% 0px', threshold: 0.08 })
  : null;

function trackReveals() {
  const items = document.querySelectorAll('.reveal:not(.is-visible)');

  if (!observer) {
    for (const el of items) el.classList.add('is-visible');
    return;
  }

  const perParent = new Map();
  for (const el of items) {
    const parent = el.parentElement;
    const index = perParent.get(parent) ?? 0;
    perParent.set(parent, index + 1);
    el.style.setProperty('--i', Math.min(index, 8));
    observer.observe(el);
  }

  // Страница помещается целиком: прокрутки не будет, наблюдатель
  // для нижних блоков уже не сработает — показываем их сразу.
  requestAnimationFrame(revealIfPageFits);
}

function revealIfPageFits() {
  if (document.documentElement.scrollHeight > innerHeight + 4) return;
  for (const el of document.querySelectorAll('.reveal:not(.is-visible)')) {
    el.classList.add('is-visible');
    observer?.unobserve(el);
  }
}

addEventListener('resize', revealIfPageFits, { passive: true });

/* ── язык ──────────────────────────────────────────────────── */

function applyLang(lang) {
  document.documentElement.lang = lang;

  for (const el of strings) {
    const value = el.dataset[lang];
    if (value != null) el.textContent = value;
  }

  // ссылки, у которых своя версия на каждый язык: канал в Telegram
  const hrefKey = lang === 'ru' ? 'hrefRu' : 'hrefEn';
  for (const el of localizedLinks) {
    const url = el.dataset[hrefKey];
    if (url) el.href = url;
  }

  for (const el of blocks) el.hidden = el.dataset.langBlock !== lang;

  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
  }

  trackReveals();
}

const initial = readLang() ?? (navigator.language?.toLowerCase().startsWith('ru') ? 'ru' : 'en');
applyLang(initial);

for (const button of buttons) {
  button.addEventListener('click', () => {
    applyLang(button.dataset.lang);
    saveLang(button.dataset.lang);
  });
}
