// Optional, local signals. No identifiers, network requests or third-party SDK.
(() => {
  'use strict';
  const article = document.querySelector('.ba-article');
  const body = document.querySelector('#essay');
  if (!article || !body) return;
  const nav = [...document.querySelectorAll('.ba-rail a')];
  const sections = nav.map(link => document.querySelector(link.hash));
  const signal = action => {
    const detail = {article:'british-anime',action};
    document.dispatchEvent(new CustomEvent('editorial:engagement', {detail}));
    if (navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl && typeof window.gtag === 'function') {
      window.gtag('event', 'editorial_engagement', detail);
    }
  };
  const actions = new Set(['sibling','case','partner','discovery','share']);
  article.addEventListener('click', event => {
    const action = event.target.closest('a')?.dataset.editorial;
    if (actions.has(action)) signal(action);
  });
  let current, queued = false;
  function update() {
    queued = false;
    const index = sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .36);
    const next = nav[Math.max(0,index)];
    if (current !== next) {
      current?.removeAttribute('aria-current');
      next.setAttribute('aria-current','location');
      current = next;
    }
  }
  window.addEventListener('scroll', () => {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  },{passive:true});
  update();
  // Each mark must be visible in sequence, for at least five seconds of elapsed
  // reading time per quarter. Jumping to sources alone records no completion.
  const steps = ['progress_25','progress_50','progress_75','complete'];
  let step = 0, seconds = 0, viewed = false;
  function tick() {
    if (document.hidden || step === 4) return;
    if (!viewed) { signal('view'); viewed = true; }
    const {top,height,bottom} = body.getBoundingClientRect();
    if (top >= innerHeight || bottom <= 0) return;
    seconds++;
    const mark = top + height * (step + 1) / 4;
    if (mark > 0 && mark <= innerHeight && seconds >= (step + 1) * 5) {
      signal(steps[step++]);
      if (step === 4) clearInterval(clock);
    }
  }
  const clock = setInterval(tick, 1000);
  tick();
})();
