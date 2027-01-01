(() => {
  'use strict';
  const menu = document.querySelector('.menu');
  document.addEventListener('click', event => {
    if (menu.open && (!menu.contains(event.target) || event.target.closest('a'))) menu.open = false;
  });
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (menu.open && event.key === 'Escape') {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  const player = document.querySelector('.player');
  const video = player.querySelector('video');
  const modal = typeof player.showModal === 'function';
  const standardClick = e => !(e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.button);

  for (const group of document.querySelectorAll('[data-switcher]')) {
    const controls = group.querySelector('.choices');
    const links = Array.from(controls.querySelectorAll('button'));
    const frames = links.map(button => document.getElementById(button.getAttribute('aria-controls')));
    const zoom = group.querySelector('.zoom');
    const feedback = document.createElement('span');
    feedback.className = 'sr-only';
    feedback.setAttribute('role','status');
    group.append(feedback);
    let pending = 0;
    async function select(index) {
      const ticket = ++pending;
      const target = frames[index];
      target.loading = 'eager';
      try {
        if (target.decode) await target.decode();
        if (ticket !== pending) return;
        links.forEach((button,i) => {
          button.setAttribute('aria-pressed', String(i === index));
          frames[i].hidden = i !== index;
        });
        zoom.href = target.dataset.full || target.src;
        feedback.textContent = target.alt;
      } catch {
        if (ticket === pending) feedback.textContent = 'Image unavailable. Try again.';
      }
    }
    links.forEach((button,i) => button.addEventListener('click', () => select(i)));
    frames.forEach(frame => frame.addEventListener('click', () => zoom.click()));
    controls.hidden = false;
  }
  if (modal) {
    player.addEventListener('click', e => {
      if (e.target === player) player.close();
    });
    const error = player.querySelector('[role=status]');
    const nowPlaying = document.getElementById('now-playing');
    for (const link of document.querySelectorAll('.film, [data-recording]')) {
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', e => {
        if (!standardClick(e)) return;
        e.preventDefault();
        audio.pause();
        reset();
        player.toggleAttribute('data-recording', link.hasAttribute('data-recording'));
        nowPlaying.textContent = link.dataset.title || link.getAttribute('aria-label').replace(/^Play /, '').split(',')[0];
        player.querySelector('.film-note').textContent = link.dataset.note;
        video.setAttribute('aria-describedby', link.getAttribute('aria-describedby'));
        video.hidden = false;
        error.hidden = true;
        error.querySelector('a').href = link.href;
        video.poster = link.dataset.poster || link.querySelector('img').src;
        video.src = link.href;
        link.focus({preventScroll:true});
        player.showModal();
        video.play().catch(() => { /* Native controls are available if autoplay is blocked. */ });
      });
    }
    video.addEventListener('error', () => {
      video.hidden = true;
      error.hidden = false;
    });
    player.addEventListener('close', () => {
      video.pause();
      video.removeAttribute('src');
      video.removeAttribute('poster');
      video.load();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && player.open) video.pause();
    });
    window.addEventListener('pagehide', () => { if (player.open) player.close(); });
  }
  // A single player keeps the four bundled coach introductions mutually exclusive.
  const audio = new Audio();
  document.addEventListener('studio-film-open', () => { audio.pause(); reset(); });
  const status = document.getElementById('audio-status');
  let active;
  function reset() {
    if (!active) return;
    active.setAttribute('aria-pressed', 'false');
    active.textContent = active.dataset.title;
    active = null;
  }
  audio.addEventListener('ended', reset);
  audio.addEventListener('error', () => {
    reset();
    status.textContent = 'Audio is unavailable. The introductions are written below each play button.';
  });
  document.querySelectorAll('a.listen').forEach(link => {
    const button = document.createElement('button');
    button.className = 'listen';
    button.type = 'button';
    button.textContent = button.dataset.title = link.textContent;
    button.setAttribute('aria-pressed', 'false');
    link.replaceWith(button);
    button.onclick = async () => {
      const stop = active === button;
      audio.pause();
      reset();
      status.textContent = '';
      if (stop) return;
      active = button;
      button.textContent = 'Stop ' + button.dataset.title.slice(5);
      button.setAttribute('aria-pressed','true');
      audio.src = link.href;
      try { await audio.play(); }
      catch (error) {
        if (active !== button || error.name === 'AbortError') return;
        reset();
        status.textContent = 'Audio could not start. Read the introduction below the button.';
      }
    };
  });
  window.addEventListener('pagehide', () => { audio.pause(); reset(); });
})();
