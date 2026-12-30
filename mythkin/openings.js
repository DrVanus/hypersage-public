// The previews are authored excerpts. Changing scenes is entirely local.
(() => {
  const root = document.querySelector('.cover');
  const chooser = root.querySelector('.page-turn');
  const buttons = Array.from(chooser.querySelectorAll('button'));
  const pictures = root.querySelectorAll('.panorama img');
  const pages = root.querySelectorAll('.opening');

  function openScene(index) {
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
      pages[i].hidden = pictures[i].hidden = i !== index;
    });
  }

  buttons.forEach((button, i) => {
    button.addEventListener('click', () => openScene(i));
    button.addEventListener('keydown', e => {
      const move = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!move || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      const next = (i + move + buttons.length) % buttons.length;
      buttons[next].focus();
      openScene(next);
    });
  });
  chooser.hidden = false;
})();
