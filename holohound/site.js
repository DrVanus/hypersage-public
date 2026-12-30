/* Progressive enhancement: all images and navigation work without JavaScript. */
(() => {
  const links = [...document.querySelectorAll('.screens-rail .screen-open')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  // Decode the requested screen before replacing the visible one.
  const selector = document.querySelector('.preview-switch');
  const hero = document.querySelector('.hero-device');
  const caption = document.querySelector('.preview-caption');
  if (hero && selector && caption) {
    const buttons = [...selector.querySelectorAll('[data-preview]')];
    const captions = {
      scan: 'Illustrative scan',
      market: 'Browse the market',
      set: 'Pokémon 151 · Six cards to go',
      home: 'Sample collection',
      hound: 'Ask Hound (limited preview)'
    };
    let revision = 0;
    for (const button of buttons) {
      const path = 'screenshots/' + button.dataset.preview + '.webp';
      const link = links.find(item => item.getAttribute('href').split('?')[0] === path);
      if (!link) { button.hidden = true; continue; }
      button.addEventListener('click', async () => {
        const ticket = ++revision;
        const image = new Image(880, 1912);
        image.src = link.href;
        image.alt = link.querySelector('img').alt;
        hero.setAttribute('aria-busy', 'true');
        try {
          await image.decode();
        } catch {
          if (ticket === revision) caption.textContent = 'Unable to load that screen. Tap to retry.';
          return;
        } finally {
          if (ticket === revision) hero.removeAttribute('aria-busy');
        }
        if (ticket !== revision) return;
        hero.href = link.href;
        hero.dataset.title = link.dataset.title;
        hero.setAttribute('aria-label', link.getAttribute('aria-label'));
        // Keep the decoded new screen opaque underneath the outgoing screen.
        const old = hero.firstElementChild;
        hero.replaceChildren(image);
        if (!reduce.matches && old?.animate && old.src !== image.src) {
          old.setAttribute('aria-hidden', 'true');
          hero.append(old);
          const fade = old.animate([{opacity: 1}, {opacity: 0}], {duration: 210, easing: 'ease-in-out'});
          const remove = () => old.remove();
          fade.finished.then(remove, remove);
        }
        for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
        caption.textContent = captions[button.dataset.preview] + ' · Tap to enlarge';
      });
    }
    selector.hidden = false;
  }
  const rail = document.querySelector('.screens-rail');
  const arrows = [...document.querySelectorAll('.gallery-arrow')];
  if (rail && arrows.length) {
    const update = () => {
      document.documentElement.classList.toggle('js-gallery', rail.scrollWidth > rail.clientWidth + 2);
      arrows[0].disabled = rail.scrollLeft < 8;
      arrows[1].disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
    };
    arrows.forEach(button => button.addEventListener('click', () => {
      const card = rail.querySelector('.screen-card');
      const distance = card.getBoundingClientRect().width + parseFloat(getComputedStyle(rail).gap);
      rail.scrollBy({left: Number(button.dataset.direction) * distance, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    }));
    // Let native keyboard focus settle before aligning its card to the snap position.
    // Pointer focus must not move a card out from under an in-progress click.
    rail.addEventListener('focusin', event => {
      const target = event.target;
      const card = target.closest('.screen-card');
      if (!card || !target.matches(':focus-visible')) return;
      requestAnimationFrame(() => {
        if (document.activeElement !== target) return;
        const bounds = rail.getBoundingClientRect();
        const focused = target.getBoundingClientRect();
        if (focused.left >= bounds.left && focused.right <= bounds.right) return;
        rail.scrollTo({
          left: rail.scrollLeft + card.getBoundingClientRect().left - bounds.left,
          behavior: 'instant'
        });
      });
    });
    rail.addEventListener('scroll', update, {passive: true});
    addEventListener('resize', update);
    update();
  }
  const menu = document.querySelector('.mobile-menu');
  menu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { menu.open = false; }));
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && menu?.open) { menu.open = false; menu.querySelector('summary').focus(); } });
  document.addEventListener('pointerdown', event => { if (menu?.open && !menu.contains(event.target)) menu.open = false; });
})();

(() => {
  function init() {
    const root = document.getElementById('compare');
    if (!root) return;
    const fields = [...root.querySelectorAll('input')];
    const [totals, units] = root.querySelectorAll('tfoot tr');
    const status = root.querySelector('[role="status"]');
    const reset = root.querySelector('button');
    const usd = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD'});
    const money = cents => usd.format(cents / 100);

    function read(field) {
      const text = field.value.trim();
      if (field.inputMode === 'numeric') {
        return /^\d+$/.test(text) && +text >= 1 && +text <= 9999 ? +text : null;
      }
      const match = /^\$?(\d{1,6}|\d{1,3},\d{3})(?:\.(\d{0,2}))?$|^\$?\.(\d{1,2})$/.exec(text);
      if (!match) return null;
      const dollars = Number((match[1] || '0').replace(',', ''));
      return dollars * 100 + Number((match[2] || match[3] || '').padEnd(2, '0'));
    }

    function update() {
      let error = '';
      const values = fields.map(field => {
        const value = read(field);
        field.setAttribute('aria-invalid', String(value === null));
        if (value === null && !error) {
          error = field.inputMode === 'numeric'
            ? 'Enter 1 to 9,999 whole copies, without commas.'
            : 'Use $0 to $999,999.99 with up to two decimal places.';
        }
        return value;
      });
      const offers = [0, 1].map(i => {
        const price = values[i], count = values[i + 2], extras = values[i + 4];
        const total = price === null || extras === null ? null : price + extras;
        // Integer cents, half-up. Round only after adding the full order costs.
        const each = total === null || count === null ? null : Math.floor((2 * total + count) / (2 * count));
        totals.cells[i+1].textContent = total === null ? '—' : money(total);
        units.cells[i+1].textContent = each === null ? '—' : money(each);
        return {total, count, each};
      });
      const [a, b] = offers;
      let message = error;
      if (!error) {
        if (a.each !== b.each) message = 'Offer ' + (a.each < b.each ? 'A' : 'B') + ' costs less per copy.';
        else if (a.total * b.count === b.total * a.count) message = 'Same cost per copy.';
        else message = 'Both round to ' + money(a.each) + ' per copy.';
      }
      root.classList.toggle('compare-invalid', Boolean(error));
      status.textContent = message;
    }

    fields.forEach(field => {
      field.disabled = false;
      field.addEventListener('input', update);
    });
    reset.hidden = false;
    reset.addEventListener('click', () => {
      fields.forEach(field => { field.value = field.defaultValue; });
      update();
    });
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
