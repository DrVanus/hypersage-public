/* Progressive screenshot viewer. The real image links work without JS. */
(() => {
  'use strict';
  const rail = document.getElementById('screen-gallery');
  const previous = document.getElementById('gallery-prev');
  const next = document.getElementById('gallery-next');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (rail && previous && next) {
    document.querySelector('.gallery-controls').hidden = false;
    const update = () => {
      previous.disabled = rail.scrollLeft < 2;
      next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
    };
    const move = direction => rail.scrollBy({left: direction * (rail.querySelector('.gallery-card').offsetWidth + parseFloat(getComputedStyle(rail).columnGap)), behavior: reduced.matches ? 'instant' : 'smooth'});
    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    rail.addEventListener('scroll', update, {passive:true});
    window.addEventListener('resize', update);
    update();
  }
})();
