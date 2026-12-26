const header = document.querySelector('.site-header');
const menuButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

let scrollFrame = 0;
window.addEventListener('scroll', () => {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => {
    header?.classList.toggle('scrolled', window.scrollY > 8);
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(1, window.scrollY / maxScroll) : 0;
    document.documentElement.style.setProperty('--page-progress', `${progress * 100}%`);
    scrollFrame = 0;
  });
}, { passive: true });

if (menuButton && navLinks) {
  const closeMenu = () => {
    navLinks.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
  };
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    navLinks.classList.toggle('open', open);
  });
  navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menuButton.focus();
    }
  });
  document.addEventListener('click', event => {
    if (menuButton.getAttribute('aria-expanded') === 'true' &&
        !navLinks.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
  });
}

const items = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  }), { threshold: .12, rootMargin: '0px 0px -25px 0px' });
  items.forEach(item => observer.observe(item));
} else {
  items.forEach(item => item.classList.add('visible'));
}

// Give readers a quiet sense of progress through longer articles.
const story = document.querySelector('.article-shell article');
const progress = document.querySelector('.reading-progress span');
if (story && progress) {
  let framePending = false;
  const updateProgress = () => {
    if (framePending) return;
    framePending = true;
    requestAnimationFrame(() => {
      const start = story.getBoundingClientRect().top + window.scrollY;
      const length = Math.max(1, story.offsetHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, (window.scrollY - start) / length));
      progress.style.width = `${ratio * 100}%`;
      framePending = false;
    });
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();
}


// Subtle pointer-led camera shift on the editorial hero image (mouse/trackpad only).
const hero = document.querySelector('.hero');
const heroArt = document.querySelector('.hero-art');
const motionOK = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (hero && heroArt && motionOK && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let raf = 0;
  hero.addEventListener('pointermove', event => {
    const bounds = hero.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      heroArt.style.setProperty('--pointer-x', `${x * 7}px`);
      heroArt.style.setProperty('--pointer-y', `${y * 5}px`);
    });
  }, { passive: true });
  hero.addEventListener('pointerleave', () => {
    heroArt.style.setProperty('--pointer-x', '0px');
    heroArt.style.setProperty('--pointer-y', '0px');
  }, { passive: true });
}
