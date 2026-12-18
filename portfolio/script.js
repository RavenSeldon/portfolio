(() => {
  const root = document.documentElement;
  const toggle = document.querySelector('.theme-toggle');
  const label = toggle.querySelector('.theme-label');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  let explicitChoice = false;
  try {
    explicitChoice = ['light', 'dark'].includes(localStorage.getItem('portfolio-theme'));
  } catch (_) {}

  function themeText(key, fallback) { return window.PortfolioI18n?.t(key) ?? fallback; }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    const dark = theme === 'dark';
    toggle.setAttribute('aria-label', themeText(dark ? 'toLight' : 'toDark', `Switch to ${dark ? 'light' : 'dark'} mode`));
    label.textContent = themeText(dark ? 'light' : 'dark', dark ? 'Light' : 'Dark');
    toggle.title = toggle.getAttribute('aria-label');
    themeColor.content = dark ? '#000000' : '#f6f7fc';
  }

  document.addEventListener('portfolio:languagechange', () => applyTheme(root.dataset.theme));
  applyTheme(root.dataset.theme);
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    explicitChoice = true;
    applyTheme(theme);
    try { localStorage.setItem('portfolio-theme', theme); } catch (_) {}
  });
  systemTheme.addEventListener('change', event => {
    if (!explicitChoice) applyTheme(event.matches ? 'dark' : 'light');
  });

  const nav = document.querySelector('.section-nav');
  const navTrack = nav.querySelector('.nav-inner');
  const navLinks = [...nav.querySelectorAll('a')];
  let activeLink = null;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sections = navLinks.map(link => document.querySelector(link.getAttribute('href')));
  let scheduled = false;
  function updateCurrentSection() {
    const navHeight = nav.getBoundingClientRect().height;
    root.style.setProperty('--section-offset', `${Math.ceil(navHeight + 24)}px`);
    const marker = navHeight + 36;
    let current = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= marker) current = section;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5) {
      current = sections[sections.length - 1];
    }
    const nextLink = navLinks[sections.indexOf(current)];
    if (nextLink !== activeLink) {
      activeLink = nextLink;
      const track = navTrack.getBoundingClientRect();
      const item = activeLink.getBoundingClientRect();
      const padding = 16;
      const delta = item.left < track.left + padding ? item.left - track.left - padding
        : item.right > track.right - padding ? item.right - track.right + padding : 0;
      // Move only the navigation rail, never the reader's vertical position.
      if (delta) navTrack.scrollTo({ left: navTrack.scrollLeft + delta, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    }
    navLinks.forEach((link, index) => {
      if (sections[index] === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    scheduled = false;
  }
  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(updateCurrentSection);
  }
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  document.addEventListener('portfolio:languagechange', () => { activeLink = null; scheduleUpdate(); });
  new ResizeObserver(() => { activeLink = null; scheduleUpdate(); }).observe(nav);
  document.fonts.ready.then(scheduleUpdate);
  updateCurrentSection();
})();

// The pearl marks the current second. The ruby is ten seconds ahead.
// Leave the engraved arc still for readers who prefer reduced motion.
(() => {
  const dial = document.querySelector('[data-sight-dial]');
  if (!dial || !('IntersectionObserver' in window)) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, timer;
  function sync() {
    clearTimeout(timer);
    if (document.hidden || !visible || still.matches) return;
    const now = Date.now();
    dial.setAttribute('transform', 'rotate(' + (Math.floor(now / 1000) % 60 * 6) + ' 230 230)');
    timer = setTimeout(sync, 1010 - now % 1000);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(dial.closest('svg'));
  still.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
})();
