(() => {
'use strict';
const gallery = document.querySelector('.screen-gallery');
const previous = document.querySelector('.gallery-prev');
const next = document.querySelector('.gallery-next');
if (gallery && previous && next) {
 const update = () => { previous.disabled = gallery.scrollLeft < 4; next.disabled = gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 4; };
 const move = direction => gallery.scrollBy({left: direction * (gallery.querySelector('.screen-card').offsetWidth + parseFloat(getComputedStyle(gallery).gap)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
 previous.addEventListener('click', () => move(-1)); next.addEventListener('click', () => move(1));
 gallery.addEventListener('scroll', update, {passive:true}); window.addEventListener('resize', update); update();
}
const narr = document.getElementById('listen-audio');
const room = document.getElementById('ambient-audio');
if (!narr || !room) return;
const voiceButtons = [...document.querySelectorAll('.voice-option')];
const soundButtons = [...document.querySelectorAll('.sound-tile')];
const voiceLabels = voiceButtons.map(button => button.getAttribute('aria-label').replace(/^Play /, ''));
soundButtons.forEach(button => {
 const description = button.querySelector('.sound-description');
 description.id = 'sound-description-' + button.dataset.preset;
 button.setAttribute('aria-describedby', description.id);
});
const status = document.getElementById('audio-status');
const stop = document.getElementById('stop-preview');
const toggle = document.getElementById('room-toggle');
const volume = document.getElementById('room-volume');
const roomNow = document.getElementById('room-now');
let activeVoice = null, activeSound = null, voiceRequest = 0, soundRequest = 0, explicitlyStopped = false;
let audioContext, roomFade, roomGain, roomSource, narratorGain;
// Desktop and mobile previews use the four named narrator speeds from 1.9.41.
// This changes only the sample on this page. Background sounds keep their pace.
const speeds = document.querySelector('.sample-pace');
let bedtimeRate = 0.922;
if (speeds) {
 const applySpeed = () => {
  const checked = speeds.querySelector('input:checked');
  if (!checked) return;
  bedtimeRate = Number(checked.value);
  narr.defaultPlaybackRate = narr.playbackRate = bedtimeRate;
 };
 speeds.addEventListener('change', applySpeed);
 applySpeed();
 speeds.hidden = false;
}
narr.preservesPitch = true; narr.webkitPreservesPitch = true;
const failed = new Set();
const playing = audio => !audio.error && !failed.has(audio) && !audio.paused && !audio.ended;
const loading = audio => playing(audio) && audio.readyState < audio.HAVE_FUTURE_DATA;
const format = seconds => {const value = Math.max(0, Math.ceil(seconds)); return Math.floor(value/60)+':'+String(value%60).padStart(2,'0');};
function announce(message, isError=false) {status.textContent=message;status.dataset.error=String(isError);}
function setupMix() {
 if (audioContext) {audioContext.resume().catch(()=>{});return;}
 const AudioContextClass = window.AudioContext || window.webkitAudioContext;
 if (!AudioContextClass) return;
 try {
  audioContext = new AudioContextClass();
  roomSource = audioContext.createMediaElementSource(room);
  narratorGain = audioContext.createGain();
  audioContext.createMediaElementSource(narr).connect(narratorGain).connect(audioContext.destination);
  narratorGain.gain.value=Number(activeVoice?.dataset.gain || 1);
  roomFade = audioContext.createGain(); roomGain = audioContext.createGain();
  roomSource.connect(roomFade).connect(roomGain).connect(audioContext.destination);
  room.volume=1; // The graph owns volume once connected; avoid applying it twice.
  roomFade.gain.value=0; roomGain.gain.value=Number(volume.value)/100;
  audioContext.resume().catch(()=>{});
 } catch (_) {audioContext=null;roomFade=null;roomGain=null;}
}
function mixLevel() {
 const target = Number(volume.value)/100 * (playing(narr) ? .70 : 1);
 if(roomGain && audioContext) {
  roomGain.gain.cancelScheduledValues(audioContext.currentTime);
  roomGain.gain.setTargetAtTime(target,audioContext.currentTime,.08);
 } else room.volume=target;
}
function openingFade() {
 mixLevel();
 if(roomFade && audioContext) {
  const now=audioContext.currentTime;
  roomFade.gain.cancelScheduledValues(now);roomFade.gain.setValueAtTime(0,now);
  roomFade.gain.linearRampToValueAtTime(1,now+2.5);
 }
}
function update() {
 const voicePlaying=playing(narr), soundPlaying=playing(room);
 voiceButtons.forEach((button,index)=>{
  const on=button===activeVoice && voicePlaying;
  button.classList.toggle('playing',on);button.setAttribute('aria-pressed',String(on));
  const retry=button===activeVoice && failed.has(narr);
  button.classList.toggle('retry',retry);
  const action=on?'Pause':retry?'Retry':'Play';
  button.setAttribute('aria-label',action+' '+voiceLabels[index]);
  button.querySelector('.voice-state').textContent=on && loading(narr)?'Loading…':action;
 });
 const roomAction=soundPlaying?'Pause':failed.has(room)?'Retry':'Play';
 soundButtons.forEach(button=>{
  const selected=button===activeSound, on=selected&&soundPlaying;
  button.classList.toggle('selected',selected);button.classList.toggle('playing',on);
  button.setAttribute('aria-pressed',String(selected));
  button.setAttribute('aria-label',(selected?roomAction:'Play')+' '+button.dataset.name+' preview');
  button.querySelector('.sound-check').textContent=selected && failed.has(room)?'!':'✓';
 });
 toggle.disabled=!activeSound;
 toggle.textContent=roomAction+' sound';
 toggle.setAttribute('aria-label',toggle.textContent+(activeSound?', '+activeSound.dataset.name:''));
 const roomState=loading(room)?'Loading…':soundPlaying?'Playing':failed.has(room)?'Could not load':'Paused';
 roomNow.textContent=activeSound ? activeSound.dataset.name+' · '+roomState : 'Sound off';
 stop.disabled=!voicePlaying&&!soundPlaying;
 mixLevel();
}
function describe() {
 const voicePlaying=playing(narr), soundPlaying=playing(room);
 if(loading(narr) || loading(room)) announce('Loading preview…');
 else if(voicePlaying&&soundPlaying) announce(activeVoice.dataset.name+' with '+activeSound.dataset.name+'.');
 else if(voicePlaying) announce('Playing '+activeVoice.dataset.name+'.');
 else if(soundPlaying) announce('Playing '+activeSound.dataset.name+'. Add a narrator to hear them together.');
 else announce('Previews paused.');
}
function fail(audio) {
 if(failed.has(audio) || explicitlyStopped)return;
 failed.add(audio);
 audio.pause(); // WebKit can leave paused false after a failed request.
 update();
 announce('This preview could not play. Please try again.',true);
}
function begin(audio) {
 explicitlyStopped=false;
 setupMix();
 if(failed.delete(audio) || audio.error)audio.load();
 const token=audio===narr?++voiceRequest:++soundRequest;
 if(audio===narr){
  audio.playbackRate=bedtimeRate;audio.preservesPitch=true;
  const gain=Number(activeVoice?.dataset.gain || 1);
  if(narratorGain) narratorGain.gain.value=gain;
  else audio.volume=gain;
 }
 announce('Loading '+(audio===narr?activeVoice.dataset.name:activeSound.dataset.name)+'…');
 audio.play().catch(error=>{
  if(error.name==='AbortError')return;
  if(token!==(audio===narr?voiceRequest:soundRequest))return;
  fail(audio);
 });
}
voiceButtons.forEach(button=>button.addEventListener('click',()=>{
 if(activeVoice===button && playing(narr)){narr.pause();return;}
 if(activeVoice!==button) {narr.pause();failed.delete(narr);activeVoice=button;narr.src=button.dataset.audio;narr.load();document.getElementById('listen-fill').style.width='0%';}
 begin(narr);
}));
soundButtons.forEach(button=>button.addEventListener('click',()=>{
 if(activeSound===button && playing(room)){room.pause();return;}
 if(activeSound!==button) {room.pause();failed.delete(room);activeSound=button;room.src=button.dataset.audio;room.load();document.getElementById('ambient-fill').style.width='0%';}
 begin(room);
}));
toggle.addEventListener('click',()=>{if(!activeSound)return;if(playing(room))room.pause();else begin(room);});
volume.addEventListener('input',()=>{
 document.getElementById('room-volume-value').textContent=volume.value+'%';
 volume.setAttribute('aria-valuetext',volume.value+' percent');mixLevel();
});
for(const audio of [narr,room]){
 // A stalled request may never emit an error. Keep Pause available while waiting.
 let timeout;
 const wait=()=>{
  if(!playing(audio) || timeout)return;
  timeout=setTimeout(()=>{if(playing(audio))fail(audio);},15000);
 };
 const clearWait=()=>{clearTimeout(timeout);timeout=null;};
 audio.addEventListener('play',()=>{wait();update();});
 audio.addEventListener('playing',()=>{clearWait();if(audio===room)openingFade();update();describe();});
 audio.addEventListener('waiting',()=>{if(playing(audio)){wait();update();announce('Loading preview…');}});
 audio.addEventListener('pause',()=>{
  clearWait();update();
  // A failed load can queue pause after error. Keep its recovery message visible.
  if(!explicitlyStopped && !audio.error && status.dataset.error!=='true')describe();
 });
 audio.addEventListener('ended',()=>{
  update();
  if(!playing(narr)&&!playing(room)) announce('Preview finished. Choose another voice or sound.');
  else describe();
 });
 audio.addEventListener('error',()=>{clearWait();if(audio.error)fail(audio);});
}
narr.addEventListener('loadedmetadata',()=>{narr.playbackRate=bedtimeRate;});
narr.addEventListener('timeupdate',()=>{
 if(Number.isFinite(narr.duration)){
  document.getElementById('listen-fill').style.width=100*narr.currentTime/narr.duration+'%';
  document.getElementById('listen-time').textContent=(activeVoice?activeVoice.dataset.name+' · ':'')+format((narr.duration-narr.currentTime)/bedtimeRate)+' remaining';
 }
});
room.addEventListener('timeupdate',()=>{if(Number.isFinite(room.duration))document.getElementById('ambient-fill').style.width=100*room.currentTime/room.duration+'%';});
function stopAll(){explicitlyStopped=true;voiceRequest++;soundRequest++;narr.pause();room.pause();narr.currentTime=0;room.currentTime=0;update();announce('All previews stopped.');}
stop.addEventListener('click',stopAll);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAll();});
update();
})();

// Mobile navigation
(() => {
 const menu=document.querySelector('.mobile-nav');
 menu?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{menu.open=false;}));
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu?.open){menu.open=false;menu.querySelector('summary').focus();}});
 document.addEventListener('pointerdown',event=>{if(menu?.open&&!menu.contains(event.target))menu.open=false;});
})();

// Living covers: muted loops of real app screens, laid over a still of their first frame.
// Reduced motion, Save-Data and slow connections start with stills. A Play button
// stays available. Loops pause off screen, in hidden tabs, and when the visitor asks.
(() => {
 const videos = [...document.querySelectorAll('video[data-living]')];
 const toggles = [...document.querySelectorAll('.living-toggle')];
 if (!videos.length) return;
 const reduce = matchMedia('(prefers-reduced-motion: reduce)');
 const connection = navigator.connection;
 const saveData = () => connection?.saveData || ['slow-2g','2g','3g'].includes(connection?.effectiveType);
 let limited = saveData();
 let motion = !reduce.matches && !limited;
 const near = new Set();
 const render = () => toggles.forEach(button => {
  button.hidden = false;
  button.dataset.motion = motion ? 'on' : 'off';
  button.setAttribute('aria-label', motion ? 'Pause cover motion' : 'Play cover motion');
 });
 const start = video => {
  if (!video.getAttribute('src')) { video.src = video.dataset.src; video.preload = 'auto'; }
  else if (video.error) video.load();
  video.play().catch(error => {
   if (error.name === 'AbortError') return;
   // Autoplay refused (Low Power Mode, for one): keep the still and offer Play.
   motion = false; render(); sync();
  });
 };
 const sync = () => videos.forEach(video => {
  if (motion && !document.hidden && near.has(video)) { if (video.paused || video.error) start(video); }
  else if (!video.paused) video.pause();
 });
 videos.forEach(video => {
  video.muted = true; // Inline autoplay needs the property as well as the attribute.
  video.addEventListener('playing', () => video.classList.add('is-playing'));
  video.addEventListener('error', () => video.classList.remove('is-playing'));
 });
 if ('IntersectionObserver' in window) {
  const watcher = new IntersectionObserver(entries => {
   entries.forEach(entry => entry.isIntersecting ? near.add(entry.target) : near.delete(entry.target));
   sync();
  }, {rootMargin: '150px 0px'});
  videos.forEach(video => watcher.observe(video));
 } else videos.forEach(video => near.add(video));
 toggles.forEach(button => button.addEventListener('click', () => { motion = !motion; render(); sync(); }));
 connection?.addEventListener?.('change', () => {
  const current = saveData();
  if (current && !limited) { motion = false; render(); sync(); }
  limited = current;
 });
 const onReduce = () => { if (reduce.matches) motion = false; render(); sync(); };
 if (reduce.addEventListener) reduce.addEventListener('change', onReduce); else reduce.addListener?.(onReduce);
 document.addEventListener('visibilitychange', sync);
 render(); sync();
})();
