// Optional reading handoff for Soul Sips. No state or reward in the URL.
(() => {
  'use strict';
  if (!window.SC_WORLD || !window.__soulSipWorld) return;
  const allowed = new Set(window.SC_WORLD.records.filter(r=>r.kind==='article').map(r=>r.path));
  let openNote;
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/css/world-notes.css';
  document.head.append(css);
  function el(tag,text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }
  async function open(note, path, receipts) {
    if (openNote?.open) return;
    const link = note.link || {};
    const sheet = openNote = document.createElement('dialog');
    sheet.id = 'sc-field-note';
    sheet.setAttribute('aria-labelledby','sc-note-title');
    const title = el('h2',note.title);
    title.id = 'sc-note-title';
    const close = el('button','Back to the route');
    close.type = 'button';
    close.autofocus = true;
    close.onclick = () => sheet.close();
    sheet.append(el('small','SANCTUARY   ✦   FIELD NOTES'),title,el('p',note.text));
    const aside = el('section','');
    aside.setAttribute('aria-live','polite');
    sheet.append(aside,close);
    sheet.addEventListener('close',()=>{
      sheet.remove();
      document.querySelector('canvas')?.focus({preventScroll:true});
    },{once:true});
    sheet.addEventListener('keydown',e=>e.stopPropagation());
    sheet.addEventListener('keyup',e=>e.stopPropagation());
    document.body.append(sheet);
    sheet.showModal();
    if (window.SC_WORLD.features?.links === false || !allowed.has(link.path) || !/^\/[a-z0-9-]+$/.test(link.path) || !link.question) return;
    const bridge = window.__soulSipWorld;
    aside.textContent = 'Checking your saved stop…';
    const token = bridge.confirm(path,[],receipts);
    let state = 0;
    for (let i=0; !state && i<120 && sheet.open; i++) {
      await new Promise(resolve=>setTimeout(resolve,65));
      state = bridge.status(token);
    }
    if (!state) bridge.status(token,true);
    if (!sheet.open) return;
    if (state!==1) {
      aside.textContent = 'Your stop couldn’t be verified. Return to the route and try again before leaving the game.';
      return;
    }
    const a = el('a',link.question+'  ↗');
    a.id = 'sc-open-codex';
    a.href = link.path + '#from-soul-sips';
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    const address = el('button','Copy link');
    address.type = 'button';
    address.onclick = async () => {
      try {
        await navigator.clipboard.writeText(a.href);
        address.textContent = 'Copied';
      } catch {
        const field = el('input','');
        field.readOnly = true;
        field.value = a.href;
        field.setAttribute('aria-label','Codex address');
        address.replaceWith(field);
        field.select();
      }
    };
    aside.replaceChildren(a,el('span','Codex · opens in a new tab'),address);
  }
  window.SCWorldNotes = Object.freeze({open});
})();
