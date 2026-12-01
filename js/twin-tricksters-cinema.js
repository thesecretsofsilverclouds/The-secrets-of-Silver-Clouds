/* Sun & Moon origin cinematic: scroll-driven panels, with Puck's voice line driving his speech bubbles. */
(() => {
  'use strict';

  const root = document.querySelector('[data-tt-cinema]');
  if (!root) return;

  const track = root.querySelector('.tt-track');
  const stage = root.querySelector('.tt-stage');
  const beats = [...stage.querySelectorAll('.tt-beat')];
  const dotsWrap = stage.querySelector('.tt-dots');
  const pageLabel = stage.querySelector('[data-tt-page]');
  const soundBtn = stage.querySelector('[data-tt-sound]');
  const soundLabel = stage.querySelector('[data-tt-sound-label]');
  const prevBtn = stage.querySelector('[data-tt-prev]');
  const nextBtn = stage.querySelector('[data-tt-next]');
  const audio = root.querySelector('[data-tt-voice]');
  const music = root.querySelector('[data-tt-music]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const musicVolume = 0.06;
  const dialogueMusicVolume = 0.015;

  const voiceIndex = beats.findIndex((beat) => beat.hasAttribute('data-voice'));
  const voiceBeat = beats[voiceIndex];
  const bubbles = voiceBeat ? [...voiceBeat.querySelectorAll('.tt-bubble')] : [];
  const weights = beats.map((beat) => Number(beat.dataset.weight) || 1);
  const total = weights.reduce((sum, w) => sum + w, 0);
  const starts = weights.reduce((list, w, i) => { list.push(i ? list[i - 1] + weights[i - 1] / total : 0); return list; }, []);

  const dots = beats.map(() => {
    const dot = document.createElement('span');
    dot.className = 'tt-dot';
    dotsWrap.append(dot);
    return dot;
  });

  let active = -1;
  let local = 0;
  let ticking = false;
  let voiceFrame = 0;
  let soundOn = false;
  let musicRequested = false;
  try { soundOn = sessionStorage.getItem('tricksterSound') === '1'; } catch { /* storage blocked */ }

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const headerOffset = () => parseFloat(getComputedStyle(stage).top) || 0;

  /* ---------- loading ---------- */
  function loadBeat(i) {
    const beat = beats[i];
    if (!beat || beat.dataset.loaded) return;
    beat.dataset.loaded = '1';
    const panel = beat.querySelector('.tt-panel');
    if (panel && beat.dataset.src) panel.src = beat.dataset.src;
    const amb = beat.dataset.amb || beat.dataset.src;
    if (amb) beat.style.setProperty('--amb', `url("${amb}")`);
    beat.querySelectorAll('img[data-src]').forEach((img) => { img.src = img.dataset.src; });
  }

  /* ---------- layout & scroll mapping ---------- */
  function layout() {
    const unit = window.innerHeight * 0.62;
    track.style.height = `${Math.round(total * unit + stage.offsetHeight)}px`;
  }

  function progress() {
    const span = track.offsetHeight - stage.offsetHeight;
    if (span <= 0) return 0;
    return clamp((headerOffset() - track.getBoundingClientRect().top) / span, 0, 1);
  }

  function locate(p) {
    for (let i = beats.length - 1; i >= 0; i -= 1) {
      if (p >= starts[i]) return [i, clamp((p - starts[i]) / (weights[i] / total), 0, 1)];
    }
    return [0, 0];
  }

  function scrollToBeat(i) {
    const target = clamp(i, 0, beats.length - 1);
    const span = track.offsetHeight - stage.offsetHeight;
    const p = starts[target] + (weights[target] / total) * 0.04;
    const y = window.scrollY + track.getBoundingClientRect().top - headerOffset() + p * span;
    window.scrollTo({ top: Math.ceil(y) + 1, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  }

  /* ---------- beats ---------- */
  function setActive(i) {
    const previous = active;
    active = i;
    beats.forEach((beat, n) => beat.classList.toggle('is-active', n === i));
    dots.forEach((dot, n) => {
      dot.classList.toggle('is-current', n === i);
      dot.classList.toggle('is-past', n < i);
    });
    const page = beats[i].dataset.page;
    pageLabel.textContent = page ? `· Page ${page} of 3` : '';
    prevBtn.disabled = i === 0;
    nextBtn.disabled = i === beats.length - 1;
    for (let n = i - 1; n <= i + 2; n += 1) loadBeat(n);

    if (i === voiceIndex && previous !== voiceIndex) enterVoice();
    if (previous === voiceIndex && i !== voiceIndex) leaveVoice(i);
  }

  function update() {
    ticking = false;
    syncMusic();
    const [i, l] = locate(progress());
    if (i !== active) setActive(i);
    local = l;
    beats[i].style.setProperty('--local', l.toFixed(4));
    if (i === voiceIndex) syncBubbles();
  }

  function requestUpdate() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }

  /* ---------- Puck's line ---------- */
  function voiceTime() {
    if (soundOn && audio && voiceBeat.dataset.playing) return audio.ended ? Infinity : audio.currentTime;
    // Sound off: the bubbles follow the scroll instead (first early in the beat, second near the middle).
    return (local - 0.12) * 12;
  }

  function syncBubbles() {
    const t = voiceTime();
    bubbles.forEach((bubble) => bubble.classList.toggle('is-on', t >= Number(bubble.dataset.cue)));
  }

  function voiceLoop() {
    syncBubbles();
    if (!audio.paused && !audio.ended) voiceFrame = window.requestAnimationFrame(voiceLoop);
  }

  function playVoice() {
    if (!audio) return;
    audio.preload = 'auto';
    audio.currentTime = 0;
    voiceBeat.dataset.playing = '1';
    const attempt = audio.play();
    if (attempt && attempt.catch) {
      attempt.catch(() => {
        // Autoplay was refused (no gesture yet this visit): fall back to scroll timing.
        delete voiceBeat.dataset.playing;
        setSound(false, false);
        syncBubbles();
      });
    }
  }

  function enterVoice() {
    bubbles.forEach((bubble) => bubble.classList.remove('is-on'));
    delete voiceBeat.dataset.playing;
    if (soundOn) playVoice();
    syncBubbles();
  }

  function leaveVoice(next) {
    // A neighbouring panel lets the line finish; anything further away stops it.
    if (audio && Math.abs(next - voiceIndex) >= 2) audio.pause();
  }

  if (audio) {
    audio.addEventListener('play', () => { stage.classList.add('is-speaking'); window.cancelAnimationFrame(voiceFrame); voiceLoop(); });
    audio.addEventListener('pause', () => stage.classList.remove('is-speaking'));
    audio.addEventListener('ended', () => { stage.classList.remove('is-speaking'); syncBubbles(); });
  }

  /* ---------- background music ---------- */
  function syncMusic(retry = false) {
    if (!music) return;
    const { top, bottom, height } = stage.getBoundingClientRect();
    const visibleHeight = Math.min(bottom, window.innerHeight) - Math.max(top, headerOffset());
    const shouldPlay = soundOn && !document.hidden && visibleHeight >= height / 2;
    if (shouldPlay === musicRequested && !retry) return;
    musicRequested = shouldPlay;
    if (shouldPlay) {
      music.play().catch((error) => {
        if (error.name === 'NotAllowedError' && musicRequested && music.paused) setSound(false, false);
      });
    } else {
      music.pause();
    }
  }

  if (music) {
    music.volume = musicVolume;
    audio?.addEventListener('playing', () => { music.volume = dialogueMusicVolume; });
    audio?.addEventListener('pause', () => { music.volume = musicVolume; });
    audio?.addEventListener('ended', () => { music.volume = musicVolume; });
    document.addEventListener('visibilitychange', () => syncMusic());
  }

  /* ---------- sound toggle ---------- */
  function setSound(on, remember = true) {
    soundOn = on;
    soundBtn.setAttribute('aria-pressed', String(on));
    soundLabel.textContent = on ? 'Sound on' : 'Sound off';
    if (remember) { try { sessionStorage.setItem('tricksterSound', on ? '1' : '0'); } catch { /* storage blocked */ } }
    syncMusic(remember);
    if (!audio) return;
    if (on) {
      audio.preload = 'auto';
      audio.load();
      if (active === voiceIndex) { bubbles.forEach((b) => b.classList.remove('is-on')); playVoice(); }
    } else {
      audio.pause();
      delete voiceBeat.dataset.playing;
      if (active === voiceIndex) syncBubbles();
    }
  }

  soundBtn.addEventListener('click', () => setSound(!soundOn));
  prevBtn.addEventListener('click', () => scrollToBeat(active - 1));
  nextBtn.addEventListener('click', () => scrollToBeat(active + 1));

  /* ---------- start ---------- */
  setSound(soundOn, false);
  layout();
  update();
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { [1, 2].forEach(loadBeat); io.disconnect(); }
    }, { rootMargin: '600px 0px' });
    io.observe(track);
  } else {
    [1, 2].forEach(loadBeat);
  }
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', () => { layout(); requestUpdate(); });
})();
