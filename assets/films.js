// The MP4 remains a regular link. Load media only after the visitor chooses it.
// Cue times refer to the specific edit, so older links can't pick up new timing.
(() => {
  'use strict';
  const links = document.querySelectorAll('a[data-product-film], a[data-studio-film], a[data-hunt-video]');
  if (!links.length || !window.HTMLDialogElement?.prototype.showModal) return;
  const icons = new URL('../icons/', document.currentScript.src);
  const guides = {
    'river-bank.mp4': ['nightshelf', '#ffcf87', [
      [0, 'Home', 'See your place beneath the moving covers.'],
      [3.33, 'Continue', 'Find The Wind in the Willows in your list.'],
      [6, 'The cover', 'Look for the lantern reflected in the river.'],
      [10.3, 'The reader', 'Follow Clara as the sleep timer counts down.']
    ]],
    'coffee-date.mp4': ['wingmate', '#ffca73', [
      [0, 'The invitation', 'Emma said yes to coffee. When works?'],
      [2.24, 'Marcus’s advice', 'Offer this weekend or next week.'],
      [4.5, 'Practice chat', 'Start warm. “What day works for you?”'],
      [7.6, 'Playful', 'She picks the café. You pick the pastries.'],
      [9.64, 'Make a plan', '“I’m in. Saturday at 11?”']
    ]],
    'tones.mp4': ['wingmate', '#e1b8ff', [
      [0, 'The question', '“So… was that a date?”'],
      [1.4, 'Ava’s suggestions', 'Compare three tones in the keyboard.'],
      [4.8, 'The draft', '“Yes. Want a second one?”'],
      [6.7, 'Your edit', 'Add “Friday?” to suggest a day.']
    ]],
    'pasta-1230.mp4': ['saffra', '#ffc483', [
      [0, 'Tonight’s pick', 'Open the aglio e olio recipe.'],
      [4.53, 'Ingredients', 'Check the quantities for four servings.'],
      [6.34, 'Cooking mode', 'Boil the spaghetti in salted water.'],
      [9.4, 'Garlic oil', 'Warm the garlic and red pepper flakes.'],
      [12.2, 'The sauce', 'Toss with a splash of pasta water.'],
      [14.47, 'The finish', 'Stir in the parsley off the heat.']
    ]],
    'wonderland-1230.mp4': ['storyvault', '#e2bafe', [
      [0, 'Library', 'Open Pride and Prejudice.'],
      [4.5, 'Reading', 'Turn the page to Chapter 2.'],
      [8.1, 'Reader settings', 'Change the page from sepia to dark.'],
      [12.2, 'Adventure', 'Return to a saved Dracula adventure.'],
      [14.44, 'At the inn', 'Ask the landlord about Count Dracula.'],
      [16.57, 'His answer', 'He won’t meet your eye. What is he afraid of?'],
      [19.87, 'Your choice', 'Go upstairs, write to Mina or follow the sound?']
    ]],
    'headache.mp4': ['rowan', '#c6b2ff', [
      [0, 'Quick log', 'Start a new entry for a headache.'],
      [2.3, 'Severity', 'Choose Moderate, then set it to 4 out of 10.'],
      [5.94, 'Highlight', 'Flag the headache for your next visit.'],
      [7.8, 'Saved', 'The log keeps the date, time and severity.'],
      [9.84, 'Today', 'Open your visit brief.'],
      [11.64, 'Visit brief', 'Find the 4/10 headache under Highlights.']
    ]],
    'heat-map.mp4': ['cryptosage', '#81dfc2', [
      [0, 'Sentiment', 'The gauge reads 44, in the Fear range.'],
      [3.36, '24-hour map', 'BNB is green while ETH and XRP are red.']
    ]],
    'hunt.mp4': ['hexhunter', '#ffc37d', [
      [0, 'The Ossuary', 'Keep moving as the horde closes in.'],
      [2.84, 'The bridge', 'Thorne holds the crossing over lava.'],
      [5.8, 'Crowd control', 'Cut a path through the swarm.'],
      [8.64, 'The seals', 'Charge the third seal for a damage boost.'],
      [11.8, 'Evolution', 'Watch Lyra level up in the Ashlands.'],
      [14.74, 'Rat King', 'Evolve Plague Rats into the Rat King.'],
      [17.4, 'Loadout', 'Six weapons fire together.'],
      [19.9, 'Frost Lich', 'Dodge the Frost Lich’s attack.'],
      [23.8, 'Ember Titan', 'Stay on the bridge and finish the fight.']
    ]],
    'heartstone.mp4': ['gemburrow', '#8ce3ff', [
      [0, 'First pair', 'Two sapphires drop into the bag.'],
      [2.04, 'Chain ×8', 'Eight pairs pop for 720 points.'],
      [5.2, 'Heartstone', 'The heart drops as three chains clear 40 gems.']
    ]],
    'ride-together.mp4': ['waddleton', '#93e8ff', [
      [0, 'Mountain Peak', 'Maple and Pip ride the gondola together.'],
      [7, 'The shore', 'Pip invites Maple onto the boat.'],
      [9.59, 'The iceberg', 'Wave under the northern lights.'],
      [14, 'Boat chat', 'Send a “Noot noot!” back.']
    ]],
    'twin-throats.mp4': ['hoardling', '#ffc780', [
      [0, 'Wave 19', 'Wick breathes fire on the left flank.'],
      [2.6, 'Two entrances', 'The towers hold the line as Wick flies across.'],
      [9, 'Dragon fire', 'A second blast hits the other side.'],
      [13.6, 'The hoard', 'Can Wick protect all 60 coins?'],
      [16.5, 'Wave cleared', 'All 60 coins are safe.']
    ]],
    'pine-orbit.mp4': ['fleet', '#75dec4', [
      [0, 'Pine & Orbit', '852,348 first-time downloads in 28 days, up 32%.'],
      [2.65, 'Proceeds', 'Orbit Notes earned $992K of the estimated $1.48M.'],
      [5.5, 'November 5', 'What drove the spike on November 5?'],
      [7.9, 'Trail Journal', 'Trail Journal jumped from 7,163 to 40,703 downloads.'],
      [11, 'Daily report', 'The two apps reached 60,290 downloads that day.'],
      [13.3, 'Devices', '33,283 Trail Journal downloads came from iPhones.']
    ]],
    'picnic.mp4': ['loam', '#96e7b5', [
      [0, 'Beach picnic', 'Type a list in one line, separated by commas.'],
      [3.27, 'Review', 'Loam spots four items in the note.'],
      [5.4, 'Suggestion', 'Open the suggestion to split the line.'],
      [7.57, 'Preview', 'Check all four items before changing the note.'],
      [10.57, 'Approve', 'Approve once to turn the list into checkboxes.'],
      [12.7, 'Pack', 'Check off the blanket and sandwiches.']
    ]],
    'breathe-1230.mp4': ['quietoak', '#88e1ca', [
      [0, 'A hard day', 'Willow suggests a breathing exercise.'],
      [4.04, 'Breathe in', 'Watch the circle expand around Willow.'],
      [10.67, 'Breathe out', 'Follow the circle as it slowly contracts.']
    ]],
    'recall.mp4': ['studyden', '#ffd488', [
      [0, 'First try', 'Remembering a name. Storage or retrieval?'],
      [4.7, 'Quill explains', 'Storage keeps the name. Retrieval brings it back.'],
      [8.4, 'Try again', 'What about recalling a formula from memory?'],
      [11.4, 'Answer', 'That’s retrieval. You remembered without looking.']
    ]],
    'stock-check.mp4': ['holohound', '#9ec5ff', [
      [0, 'Card market', 'Browse Pokémon and Magic cards.'],
      [2.6, 'Store stock', 'Hound checks two stores.'],
      [4.1, 'First match', 'Darkstone Comics has the first match.'],
      [6, 'Four rounds', 'Follow the count as Hound compares listings.'],
      [9.63, 'Results', 'Hound found 24 matches in 318 listings.']
    ]],
    'support-plan.mp4': ['alder', '#f8c477', [
      [0, 'Support plan', 'Keep a plan and trusted contacts together.'],
      [2.4, 'Urge surfing', 'Start a guided 20-minute exercise.'],
      [4.94, 'Check in', 'The timer starts. Rate the urge if you want to.']
    ]],
    'silent-bell.mp4': ['mythkin', '#ffbd89', [
      [0, 'The mystery', 'The rope moved. Why didn’t the bell ring?'],
      [3.9, 'Hint', 'Compare Circe’s wax with what Hermes saw.'],
      [7.24, 'Timeline', 'Put the clues in order and check the timeline.'],
      [11.34, 'Your deduction', 'Which clue explains the silence?']
    ]]
  };

  // A shadow root keeps product-specific styles out of the controls.
  const host = document.createElement('div');
  const root = host.attachShadow({mode: 'open'});
  root.innerHTML = `
    <style>
      :host{display:contents;color-scheme:dark}*{box-sizing:border-box}
      dialog{--accent:#fcd8aa;--panel:#14151e;--space:96dvh;
        font:500 15px/1.36 system-ui,sans-serif;letter-spacing:normal;text-align:left;
        padding:0;margin:auto;max-width:96vw;max-height:96vh;max-height:var(--space);
        width:min(96vw,460px);color:#f8f8fb;border:1px solid #ffffff24;border-radius:20px;
        background:var(--panel);box-shadow:0 30px 95px #0009;overscroll-behavior:contain}
      dialog::backdrop{background:#03050bea;backdrop-filter:blur(9px)}
      dialog[open]{display:flex;flex-direction:column}
      header,footer,.guide,.transport{display:flex;align-items:center;gap:10px;padding:5px 14px;flex:none}
      header{background:linear-gradient(115deg,color-mix(in srgb,var(--accent) 9%,var(--panel)),var(--panel))}
      header img{border-radius:9px;width:33px;height:33px}
      h2{font:650 15px/1.28 system-ui,sans-serif;margin:0;flex:1;text-wrap:balance}
      button,a{display:inline-flex;align-items:center;justify-content:center;border:0;cursor:pointer;
        flex:none;color:inherit;min-height:44px;min-width:44px;background:none;border-radius:12px;
        font:inherit;text-decoration:none;padding:0}
      button:focus-visible,a:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
      button:hover,a:hover{background:#ffffff10}button:disabled{opacity:.25;cursor:default;background:none}
      button svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
      [hidden]{display:none}
      .transport{padding:0 8px;gap:4px;color:var(--accent);background:#11121a}
      .transport span{font-size:12px;font-variant-numeric:tabular-nums;color:#f3f3f8;white-space:nowrap}
      .transport input{margin:0 6px;flex:1;width:100%;min-width:44px;height:44px;cursor:pointer;accent-color:var(--accent)}
      .transport input:focus-visible{outline:2px solid var(--accent);outline-offset:-3px;border-radius:9px}
      .transport [aria-label="Play"] .pause,.transport [aria-label="Pause"] .play,
      .transport [aria-label="Mute"] .off,.transport [aria-label="Unmute"] .on{display:none}
      .media video{cursor:pointer}
      .guide{padding:0 6px;gap:3px;background:#1b1d28;min-height:64px;text-align:center;color:var(--accent)}
      .guide p{flex:1;margin:0;padding:5px 0;font-size:15px;font-weight:600;text-wrap:balance}
      .media{display:grid;place-items:center;min-height:0;overflow:hidden;background:#06070a}
      video{display:block;width:100%;max-height:calc(96vh - 212px);max-height:calc(var(--space) - 212px);
        aspect-ratio:var(--ratio);object-fit:contain;min-height:0}
      video:fullscreen{max-height:100%;width:100%;height:100%}
      footer{padding-block:0;justify-content:space-between;font-size:12px;color:#c5c7d6}
      a{color:var(--accent);font-size:13px;padding:0 4px;gap:5px}
      nav{display:none}dialog.wide{width:min(96vw,1280px,calc((var(--space) - 212px) * var(--ratio) + 2px))}
      .wide .guide p{font-size:clamp(15px,2vw,19px)}
      /* In landscape, give the phone recording the full available height. */
      @media(min-width:720px), (min-width:520px) and (orientation:landscape){
        dialog.side[open]{display:grid;--rail:clamp(304px,42vw,352px);grid-template-columns:minmax(0,1fr) var(--rail);
          grid-template-rows:auto minmax(0,1fr) auto auto;width:min(96vw,calc(min(900px,var(--space) - 2px) * var(--ratio) + var(--rail)))}
        .side .media{grid-area:1/1/5/2}
        .side video{max-height:min(900px,var(--space) - 2px)}
        .side header{padding:13px 18px}.side footer{padding:3px 14px}
        .side header{border-bottom:1px solid #ffffff12}
        .side footer{border-top:1px solid #ffffff12}
        /* Keep scene changes available to screen readers alongside the visual list. */
        .side .guide{display:contents}.side .guide button{display:none}
        .side .guide p{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);padding:0}
        .side nav{display:flex;flex-direction:column;padding:14px;gap:5px;overflow:auto;min-height:0;max-height:calc(var(--space) - 194px)}
        nav button:first-child{margin-top:auto}nav button:last-child{margin-bottom:auto}
        nav button{width:100%;padding:13px 12px;gap:14px;text-align:left;justify-content:flex-start;
          line-height:1.4;color:#bdc0cf;border:1px solid transparent}
        nav small{display:block;font-size:12px;letter-spacing:.02em;font-weight:650;margin-bottom:3px;color:var(--accent)}
        nav time{font-size:12px;font-variant-numeric:tabular-nums;color:#aaaebe}
        nav [aria-current]{background:color-mix(in srgb,var(--accent) 10%,var(--panel));
          border-color:color-mix(in srgb,var(--accent) 32%,var(--panel));color:white}
        nav [aria-current] time{color:var(--accent)}
      }
      @media(min-width:520px) and (orientation:landscape) and (max-height:540px){
        dialog.portrait[open]{--rail:clamp(304px,50vw,400px)}
        dialog.wide[open]{--rail:clamp(264px,35vw,320px)}
        .side header,.side footer{padding:2px 10px;gap:7px}
        .side nav{padding:6px 8px;gap:3px;max-height:calc(var(--space) - 144px);overscroll-behavior:contain}
        .side nav button{padding:7px 9px;gap:10px;font-size:14px;line-height:1.3}
        .side nav small{margin-bottom:1px}
      }
      @media(max-width:420px){
        dialog{--space:98dvh;max-width:98vw;border-radius:14px}
        header,footer{padding:2px 10px;gap:7px}h2,.guide p{font-size:14px}
        .guide{min-height:60px;padding:0;gap:0}
        video{max-height:calc(var(--space) - 202px)}
        dialog.wide{width:98vw}
      }
      @media(max-height:489px){
        dialog{border-radius:12px}
        header,footer{padding:0 8px}header img{height:26px;width:26px}
        .guide{min-height:44px}.guide p,.wide .guide p,h2{font-size:13px}
        video{max-height:calc(var(--space) - 178px)}
        dialog.wide{width:min(96vw,calc((var(--space) - 178px) * var(--ratio) + 2px));min-width:min(96vw,360px)}
      }
    </style>
    <dialog id="hunt-player" aria-labelledby="film-title" aria-describedby="film-note">
      <header><img alt=""><h2 id="film-title"></h2>
        <button autofocus aria-label="Close video"><svg viewBox="0 0 20 20"><path d="M4 4l12 12M16 4L4 16"/></svg></button>
      </header>
      <div class="guide">
        <button aria-label="Previous scene"><svg viewBox="0 0 20 20"><path d="M13 4l-6 6 6 6"/></svg></button>
        <p aria-live="polite" aria-atomic="true"></p>
        <button aria-label="Next scene"><svg viewBox="0 0 20 20"><path d="M7 4l6 6-6 6"/></svg></button>
      </div>
      <div class="media"><video playsinline muted controls preload="none"></video></div>
      <nav aria-label="Jump to a scene"></nav>
      <div class="transport" role="group" aria-label="Video controls">
        <button aria-label="Play"><svg viewBox="0 0 20 20" aria-hidden="true"><path class="play" fill="currentColor" d="M5 3l11 7-11 7z"/><path class="pause" stroke-width="4" d="M6 4v12m8-12v12"/></svg></button>
        <input type="range" min="0" max="1" step="0.1" value="0" aria-label="Playback position">
        <span></span>
        <button aria-label="Unmute"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 7h3l5-4v14l-5-4H2z"/><path class="off" d="M14 8l4 4m0-4l-4 4"/><path class="on" d="M13 7q3 3 0 6m3-9q5 6 0 12"/></svg></button>
        <button aria-label="Full screen"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 3H3v4m10-4h4v4M7 17H3v-4m10 0v4h-4"/></svg></button>
      </div>
      <footer><span id="film-note" role="status"></span><a target="_blank" rel="noopener">Open MP4 ↗</a></footer>
    </dialog>`;
  document.body.append(host);
  const get = selector => root.querySelector(selector);
  const dialog = get('dialog'), video = get('video'), nav = get('nav');
  const [prev, next] = root.querySelectorAll('.guide button');
  // A wide film also gains space beside the controls on short, wide screens.
  const shortWide = matchMedia('(min-aspect-ratio: 8/5) and (max-height: 540px)');
  function layout() {
    dialog.classList.toggle('side', dialog.classList.contains('portrait') || shortWide.matches);
  }
  shortWide.addEventListener('change', layout);
  let opener, scroll, cues, current;
  // Keep the bottom of the app (especially the keyboard) readable even on pause.
  // Let the platform handle its own controls when taking the video full screen.
  const [play, sound, expand] = root.querySelectorAll('.transport button');
  const progress = get('.transport input'), clock = get('.transport span');
  const stamp = t => '0:' + String(Math.floor(t)).padStart(2, '0');
  function transport() {
    play.setAttribute('aria-label', video.paused || video.ended ? 'Play' : 'Pause');
    sound.setAttribute('aria-label', video.muted ? 'Unmute' : 'Mute');
    const duration = Number.isFinite(video.duration) ? video.duration : 0;
    progress.disabled = !duration;
    progress.max = duration || 1;
    progress.value = video.currentTime;
    progress.setAttribute('aria-valuetext', Math.floor(video.currentTime) + ' of ' + Math.round(duration) + ' seconds');
    clock.textContent = stamp(video.ended ? Math.round(duration) : video.currentTime) + ' / ' + stamp(Math.round(duration));
  }
  video.controls = false;
  play.onclick = video.onclick = () => {
    if (video.controls || !dialog.open) return;
    if (video.paused || video.ended) video.play().catch(() => {});
    else video.pause();
  };
  sound.onclick = () => { video.muted = !video.muted; };
  progress.oninput = () => { video.currentTime = Number(progress.value); sync(); };
  for (const name of ['play','pause','ended','timeupdate','volumechange','loadedmetadata','emptied']) video.addEventListener(name, transport);
  expand.hidden = !(document.fullscreenEnabled && video.requestFullscreen || video.webkitEnterFullscreen);
  expand.onclick = async () => {
    video.controls = true;
    try {
      if (document.fullscreenEnabled && video.requestFullscreen) await video.requestFullscreen();
      else video.webkitEnterFullscreen();
    } catch { video.controls = false; }
  };
  video.addEventListener('fullscreenchange', () => { video.controls = root.fullscreenElement === video; });
  video.addEventListener('webkitendfullscreen', () => { video.controls = false; });
  function sync() {
    if (!dialog.open || !cues.length) return;
    let index = 0;
    while (index + 1 < cues.length && video.currentTime + 0.01 >= cues[index + 1][0]) index++;
    if (index === current) return;
    current = index;
    get('.guide p').textContent = cues[index][2];
    prev.disabled = index === 0;
    next.disabled = index === cues.length - 1;
    for (const button of nav.children) button.removeAttribute('aria-current');
    const active = nav.children[index];
    active.setAttribute('aria-current', 'step');
    revealScene();
  }
  function revealScene() {
    const scene = nav.children[current];
    if (scene && nav.clientHeight && nav.scrollHeight > nav.clientHeight) scene.scrollIntoView({block:'nearest'});
  }
  // Keep the caption on the same frame as the action, even between timeupdate events.
  if (video.requestVideoFrameCallback) {
    let pending;
    function follow() {
      pending = undefined;
      if (!dialog.open || video.paused || video.ended) return;
      sync();
      pending = video.requestVideoFrameCallback(follow);
    }
    video.addEventListener('playing', () => {
      if (pending === undefined) follow();
    });
    function stopFollowing() {
      if (pending !== undefined) video.cancelVideoFrameCallback(pending);
      pending = undefined;
    }
    video.addEventListener('pause', stopFollowing);
    dialog.addEventListener('close', stopFollowing);
  }
  // Rotating a paused phone can expose the scene list without a timeupdate.
  if (window.ResizeObserver) new ResizeObserver(revealScene).observe(nav);
  function seek(index) {
    if (!cues[index]) return;
    const resume = video.ended;
    video.currentTime = cues[index][0];
    transport();
    sync();
    if (resume) video.play().catch(() => {});
  }
  prev.onclick = () => seek(current - 1);
  next.onclick = () => seek(current + 1);
  for (const name of ['timeupdate', 'seeked', 'loadedmetadata', 'play']) video.addEventListener(name, sync);

  function open(link) {
    // The rotating spotlight points to the same movie as its product card.
    const card = link.classList.contains('spotlight-film')
      ? Array.from(document.querySelectorAll('.hunt-preview a')).find(a => a.href === link.href) : link;
    const meta = (card || link).dataset;
    const [id, color, steps] = guides[link.pathname.split('/').pop()] || [null, '#ffcf87', []];
    opener = link;
    document.dispatchEvent(new Event('studio-film-open'));
    document.querySelectorAll('audio').forEach(media => media.pause());
    get('h2').textContent = meta.title || 'Product tour';
    const icon = get('header img');
    icon.hidden = !id;
    if (id) icon.src = new URL(id + '.webp', icons).href;
    get('#film-note').textContent = meta.note || '';
    get('a').href = link.href;
    video.setAttribute('aria-label', meta.description || get('h2').textContent);
    video.controls = false;
    video.muted = true;
    sound.hidden = id !== 'gemburrow' && id !== 'hexhunter';
    video.poster = meta.poster || new URL('poster.webp',link.href).href;
    const ratio = Number(meta.ratio) || 0.46;
    dialog.style.setProperty('--ratio', ratio);
    dialog.style.setProperty('--accent', color);
    dialog.className = ratio > 1 ? 'wide' : 'portrait';
    layout();
    cues = steps;
    current = -1;
    nav.replaceChildren();
    get('.guide').hidden = !steps.length;
    steps.forEach(([time, label, text], index) => {
      const button = document.createElement('button');
      const position = document.createElement('time');
      position.textContent = stamp(time);
      position.dateTime = 'PT' + time + 'S';
      const copy = document.createElement('span'), name = document.createElement('small');
      name.textContent = label;
      copy.append(name, text);
      button.append(position, copy);
      button.onclick = () => seek(index);
      nav.append(button);
    });
    scroll = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    dialog.showModal();
    video.src = link.href;
    sync();
    transport();
    video.play().catch(transport);
  }
  for (const link of links) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || dialog.open) return;
      event.preventDefault();
      open(link);
    });
  }
  video.addEventListener('loadedmetadata', () => {
    if (video.videoHeight) dialog.style.setProperty('--ratio', video.videoWidth / video.videoHeight);
  });
  video.addEventListener('error', () => {
    if (dialog.open) get('#film-note').textContent = 'Playback unavailable. Try the MP4 link.';
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); });
  window.addEventListener('pagehide', () => { if (dialog.open) dialog.close(); });
  get('header button').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.removeAttribute('poster');
    video.load();
    document.documentElement.style.overflow = scroll;
    opener?.focus({preventScroll:true});
    document.dispatchEvent(new Event('studio-film-close'));
  });
})();
