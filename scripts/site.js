const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const swaps = new WeakMap();

function connectPreview(groupId, imageId, titleId, panelId) {
  const group = document.getElementById(groupId);
  if (!group) return;
  const image = document.getElementById(imageId);
  const title = document.getElementById(titleId);
  const panel = document.getElementById(panelId);
  const buttons = [...group.querySelectorAll('button')];

  function select(selected) {
    for (const button of buttons) {
      button.classList.toggle('active', button === selected);
      button.setAttribute('aria-pressed', String(button === selected));
    }
  }

  select(group.querySelector('.active') || buttons[0]);
  for (const button of buttons) {
    button.addEventListener('click', async () => {
      const next = new Image();
      next.src = 'assets/' + button.dataset.img + '.webp';
      swaps.set(image, next);
      select(button);
      if (title) title.textContent = button.dataset.title;
      if (panel) panel.style.background = button.dataset.color;

      if (!reduced.matches) image.classList.add('switching');
      try {
        await Promise.all([
          next.decode(),
          reduced.matches ? undefined : new Promise(resolve => setTimeout(resolve, 230))
        ]);
        if (swaps.get(image) !== next) return;
        image.src = next.src;
        if (button.dataset.alt) image.alt = button.dataset.alt;
        image.classList.toggle('window-cut', /^(0[1-6]|16)$/.test(button.dataset.img));
      } finally {
        if (swaps.get(image) === next) image.classList.remove('switching');
      }
    });
  }
}
connectPreview('themes', 'themeImage', 'themeTitle', 'theme');
connectPreview('floats', 'floatImage');
connectPreview('lifeScenes', 'lifeSceneImage', 'lifeSceneTitle', 'lifeTheme');

const hero = document.querySelector('.hero');
const art = hero?.querySelector('.hero-art');
if (art) {
  let frame = 0;
  function updateHero() {
    frame = 0;
    const progress = reduced.matches ? 0 : Math.min(1, scrollY / Math.max(1, hero.offsetHeight * .65));
    art.style.setProperty('--hero-y', -progress * 32 + 'px');
    art.style.setProperty('--hero-r', 5 * (1 - progress) + 'deg');
    art.style.setProperty('--hero-s', .94 + .06 * progress);
  }
  function scheduleHero() {
    if (!frame) frame = requestAnimationFrame(updateHero);
  }
  addEventListener('scroll', scheduleHero, { passive: true });
  addEventListener('resize', scheduleHero, { passive: true });
  reduced.addEventListener('change', scheduleHero);
  updateHero();
}

if (matchMedia('(pointer: fine)').matches) {
  for (const feature of document.querySelectorAll('.feature')) {
    feature.addEventListener('pointermove', event => {
      if (reduced.matches) return;
      const rect = feature.getBoundingClientRect();
      feature.style.setProperty('--tilt', ((event.clientX - rect.left) / rect.width - .5) * 5 + 'deg');
      feature.style.setProperty('--shift', ((event.clientY - rect.top) / rect.height - .5) * -9 + 'px');
    });
    feature.addEventListener('pointerleave', () => {
      feature.style.removeProperty('--tilt');
      feature.style.removeProperty('--shift');
    });
  }
}

window.ScrollCraft?.mount(document.body);

function openLegacyDownload() {
  if (document.body.classList.contains('product-home') && location.hash === '#download') {
    location.replace('download.html#archive-download');
  }
  if (location.hash === '#archive-download') {
    const options = document.getElementById('archive-options');
    if (options) options.open = true;
  }
}
openLegacyDownload();
addEventListener('hashchange', openLegacyDownload);
