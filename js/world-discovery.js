/* Device-local reading journal. Only the game can settle a credit or write a receipt. */
(() => {
  'use strict';
  const world = window.SC_WORLD;
  // The assessment owns a separate, interactive reveal that uses the same IDs.
  if (/^\/(faction-quiz|world-map)(\.html)?\/?$/.test(location.pathname) || world?.version !== 1 ||
      !Array.isArray(world.records) || window.SCDiscovery) return;
  const pages = world.records.filter(r => r.kind !== 'completion' && /^\/(?!\/)[a-z0-9/-]+$/i.test(r.path));
  const completions = world.records.filter(r => r.kind === 'completion' && r.requires?.length &&
    r.requires.every(id => pages.some(p => p.id === id)));
  const records = [...pages, ...completions];
  const chains = (world.chains || []).filter(c => c.requires?.length &&
    c.requires.every(id => pages.some(r => r.id === id)));
  const normalize = path => path.replace(/(?:\/index)?\.html$|\/$/i, '');
  const here = pages.filter(r => [r.path, ...(r.aliases || [])].some(path =>
    normalize(path) === normalize(location.pathname)));
  const page = here.find(r => r.kind === 'article') || here[0];
  const study = here.find(r => r.kind === 'study');
  // Keep /lintels for the game’s field notes. Only the optional home card
  // saves this discovery, under its original ID so older receipts still match.
  const lintel = pages.find(r => r.id === 'codex.lintels');
  const destination = r => r === lintel ? '/#meet-your-lintel' : r.path + ({
    taste:'#soul-sips-bar', compare:'#blood-resonance', study:'#sc-wing-study'
  }[r.kind] || '');
  const fromGame = location.hash === '#from-soul-sips' || new URLSearchParams(location.search).get('from') === 'soulsips';
  const fact = 'sc.discovery.v1.', seen = 'sc.seen.v1.', receipt = 'sc.receipt.v1.';
  const prefs = { quiet: 'sc.quiet.v1', pause: 'sc.pause.v1' };
  const last = 'sc.latest.v1', dismissed = 'sc.dismissed.v1.';
  let unavailable = false;
  function get(key) {
    try { return localStorage.getItem(key); }
    catch { unavailable = true; return null; }
  }
  function put(key, value) {
    try {
      localStorage.setItem(key, value);
      if (localStorage.getItem(key) === value) return true;
    } catch { /* Keep the story, links and ordinary gift recovery available. */ }
    unavailable = true;
    return false;
  }
  const has = id => records.some(r => r.id === id) && get(fact + id) === '1';
  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const link = (href, text) => {
    const a = el('a', text);
    a.href = href;
    return a;
  };
  function status(record) {
    const confirmation = get(receipt + record.id);
    const amount = record.credits + (record.credits === 1 ? ' credit' : ' credits');
    if (unavailable) return 'Check in game';
    switch (confirmation) {
      case '1': return amount + ' · Added to this save';
      case 'historical': return 'Kept in your Shrine · No payout on this save';
      case null: return amount + ' · Waiting for Soul Sips';
      default: return 'Check in game';
    }
  }

  function init() {
    if (window.SCDiscovery) return;
    const byId = id => document.getElementById(id);
    const journal = byId('sc-journal');
    const panel = byId('gift-panel');
    const lintelCard = lintel && byId('sc-lintel-discovery');
    const article = page?.kind === 'article' && document.querySelector('main.lore-container');
    const workshop = page?.kind === 'repair' && byId('workbench');
    const exhibit = here.some(r => r.kind === 'taste') ? byId('soul-sips-bar') :
      here.some(r => r.kind === 'compare') && byId('blood-resonance');
    if (!journal && !panel && !article && !workshop && !lintelCard) return;
    if (page?.id === 'codex.road-sprites') {
      const route = article?.querySelector('.related-entries a[href="/streamliner"]');
      if (route) {
        route.href = '/streamliner#maintenance-carriage';
        route.textContent = '→ Meet the maintenance crew aboard the Streamliner';
      }
    }
    const shift = document.querySelector('.ss-integration-links a[href="/soulsip/"]');
    const invitation = el('span', 'Read your guests, mix what they’re feeling and run a night at the Sanctuary. ');
    if (shift) shift.before(invitation);
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = '/css/world-discovery.css';
    document.head.append(css);

    let quiet, paused, keep, notice, inline, summary, dockLink, ledger, details, lead, storageNote, connection;
    const shrinePath = '/holy-gift#sc-journal';
    if (article || workshop || exhibit) {
      inline = el('aside', '', 'sc-reading');
      inline.setAttribute('aria-label', 'Your Shrine');
      if (fromGame) inline.dataset.origin = 'soulsips';
      const actions = el('div', '', 'sc-entry-actions');
      if (article && page === lintel) {
        actions.append(link(destination(lintel), 'Meet your Lintel →'));
      } else if (article) {
        keep = el('button', 'Keep this entry in my Shrine');
        keep.type = 'button';
        keep.id = 'sc-keep';
        keep.addEventListener('click', () => discover());
        actions.append(keep);
      }
      actions.append(link(shrinePath, 'Your Shrine'));
      notice = el('p');
      notice.id = 'sc-notice';
      notice.setAttribute('role', 'status');
      notice.setAttribute('aria-live', 'polite');
      notice.setAttribute('aria-atomic', 'true');
      inline.append(actions, notice);
      if (study) {
        const prompt = el('div', '', 'sc-study');
        prompt.id = 'sc-wing-study';
        const studyButton = el('button', 'Study the wings →');
        studyButton.id = 'sc-study';
        studyButton.type = 'button';
        prompt.append(el('p', 'How much shelter could those wings offer? Look at the full illustration for a few seconds, then close it to save your study.'), studyButton);
        inline.append(prompt);
      }
      if (fromGame) inline.append(el('p', 'When you’re ready, switch back to your Soul Sips tab to continue.', 'sc-return'));
      if (article) {
        const end = article.querySelector('.related-entries')?.closest('.lore-section') ||
          article.querySelector('a[href="/faction-quiz"]')?.closest('.lore-section') ||
          article.querySelector('.sc-lore-footer');
        if (end) end.before(inline);
        else article.append(inline);
      } else if (exhibit) {
        exhibit.after(inline);
      } else {
        inline.classList.add('wrap');
        workshop.after(inline);
        lead = el('div');
        inline.append(lead);
      }
    }

    if (panel) {
      summary = el('div');
      summary.id = 'sc-summary';
      byId('gift-body').append(summary);
      panel.addEventListener('sc:open', markSeen);
      if (document.querySelector('.ss-mobile-dock')) {
        const nav = document.querySelector('.lore-nav');
        if (nav) {
          dockLink = link(shrinePath, 'Your Shrine');
          dockLink.id = 'sc-dock-link';
          nav.append(dockLink);
          panel.classList.add('sc-with-dock');
        }
      }
    }

    if (journal) {
      journal.hidden = false;
      details = el('details');
      const toggle = el('summary', 'Discoveries');
      toggle.id = 'sc-journal-toggle';
      const desc = el('p', 'Saved in this browser. Open Soul Sips here to check your rewards. You can keep exploring without taking the assessment.', 'sc-caption');
      ledger = el('ul');
      lead = el('div');
      const settings = el('div', '', 'sc-settings');
      for (const [name, label, help] of [
        ['quiet', 'Quiet reading', 'Hide new announcements and game invitations.'],
        ['pause', 'Pause discovery recording', 'Keep what you’ve found and stop saving new discoveries.']
      ]) {
        const control = el('label');
        const input = el('input');
        input.type = 'checkbox';
        input.id = 'sc-' + name;
        input.addEventListener('change', () => {
          put(prefs[name], input.checked ? '1' : '0');
          refresh();
        });
        const copy = el('span', label);
        copy.append(el('small', help));
        control.append(input, copy);
        settings.append(control);
      }
      storageNote = el('p', '', 'sc-storage');
      storageNote.setAttribute('role', 'status');
      details.append(toggle, desc, ledger, lead, settings, storageNote);
      journal.append(details);
      details.addEventListener('toggle', () => { if (details.open) markSeen(); });
      details.open = location.hash === '#sc-journal' || byId('gift-saved')?.hidden;
      window.addEventListener('hashchange', () => { if (location.hash === '#sc-journal') details.open = true; });
    }

    function refreshLintel() {
      const saved = has(lintel.id);
      const label = unavailable ? 'Storage unavailable · Your Shrine →' :
        saved ? 'Clue kept · View my Shrine →' :
        paused ? 'Recording paused · Your Shrine →' : 'Keep the feeding clue in my Shrine';
      if (lintelCard.textContent === label) return;
      const focused = lintelCard.contains(document.activeElement);
      const action = unavailable || saved || paused ? link(shrinePath, label) : el('button', label);
      action.className = 'text-link';
      if (action.tagName === 'BUTTON') {
        action.type = 'button';
        action.addEventListener('click', event => {
          if (!event.isTrusted) return;
          record(lintel);
          refresh();
        });
      }
      lintelCard.replaceChildren(action);
      if (focused) action.focus({preventScroll:true});
    }
    function item(r) {
      const row = el('li');
      row.dataset.scEntry = r.id;
      row.append(r.path ? link(destination(r), r.title) : el('strong', r.title), el('span', status(r)));
      if (r.bar_card && get(receipt + r.id) !== 'historical') {
        row.append(el('small', get(receipt + r.id) === '1' ?
          'Check your Bar Deck collection. Already owned techniques aren’t duplicated. You choose what to equip.' :
          'For your Bar Deck collection. ' + (r.gate ? r.gate + ' ' : '') + 'No automatic deck changes.'));
      }
      if (r.battle_card && get(receipt + r.id) !== 'historical') {
        const info = get(receipt + r.id) === '1' ?
          'Check your collection for ' + r.collectible + '.' :
          'Soul Sips can add ' + r.collectible + ' to your collection.';
        row.append(el('small', info + ' Two copies maximum. Equip it yourself in Battle Deck.'));
      }
      return row;
    }
    function hint(activeThread) {
      if (quiet || paused || unavailable) return null;
      const route = activeThread?.querySelector('a');
      const routeId = pages.find(p => destination(p) === route?.getAttribute('href'))?.id;
      const reward = completions.find(c => !has(c.id) && c.requires.some(has) &&
        (!route || c.requires.includes(routeId)) && get(dismissed + c.id) !== '1');
      if (!reward) return null;
      const box = el('div', '', route ? 'sc-connection' : 'sc-thread');
      box.dataset.scCompletion = reward.id;
      const subjects = reward.requires.map(id => pages.find(p => p.id === id));
      const remaining = subjects.filter(p => !has(p.id));
      const amount = reward.credits + (reward.credits === 1 ? ' credit' : ' credits');
      const bonus = reward.battle_card ? ' You also get the battle card if you own fewer than two copies. You choose whether to equip it.' : '';
      box.append(el('span', reward.title + ' · Complete the story for ' + amount + '.' + bonus));
      if (reward.gate) box.append(el('span', reward.gate));
      box.append(el('span', 'Still to find · ' + remaining.map(r => r.title).join(', ')));
      if (route) {
        route.before(box);
        return null;
      }
      const first = remaining[0];
      if (first) box.append(link(destination(first), first === lintel ? 'Meet your Lintel →' :
        (first.kind === 'article' ? 'Read ' : 'Explore ') + first.title + ' →'));
      box.append(dismissButton(reward.id));
      return box;
    }
    function dismissButton(id) {
      const dismiss = el('button', 'Hide this lead');
      dismiss.type = 'button';
      dismiss.addEventListener('click', () => {
        if (put(dismissed + id, '1')) {
          const related = dismiss.parentElement.querySelector('[data-sc-completion]');
          if (related) put(dismissed + related.dataset.scCompletion, '1');
          refresh();
          (byId('sc-journal-toggle') || byId('gift-header') || inline.querySelector('a')).focus({preventScroll:true});
        }
      });
      return dismiss;
    }
    function thread() {
      if (quiet || paused || unavailable) return null;
      // Offer one unfinished lead first. If all are done, acknowledge one connection.
      const latest = get(last);
      const subject = page?.id || records.find(r => r.id === latest)?.requires?.[0] || latest;
      const known = chains.filter(c => c.requires.some(has)).sort((a, b) =>
        Number(b.requires.includes(subject)) - Number(a.requires.includes(subject)));
      const chain = known.find(c => !c.requires.every(has) && get(dismissed + c.id) !== '1') ||
        known.find(c => c.requires.every(has));
      if (!chain) return null;
      const needed = chain.requires.find(id => !has(id));
      const next = records.find(r => r.id === needed);
      const box = el('div', '', 'sc-thread');
      box.dataset.scChain = chain.id;
      box.append(el('strong', chain.title));
      if (!next) {
        box.append(el('span', chain.complete || (chain.id === 'crew' ?
          'You’ve met the Road Sprites and signed off a repair with their crew.' : 'You’ve found every entry in this story.')));
      } else {
        const prompt = chain.id === 'crew' ?
          (next.kind === 'repair' ? 'Help in the carriage' : 'Meet the Road Sprites') :
          (next.kind === 'article' ? 'Read ' : 'Explore ') + next.title;
        box.append(link(destination(next), (chain.leads?.[next.id] || prompt) + ' →'));
        box.append(dismissButton(chain.id));
      }
      return box;
    }
    function markSeen() {
      for (const r of records) if (has(r.id) && get(seen + r.id) !== '1') put(seen + r.id, '1');
      refresh();
    }
    function refresh() {
      quiet = world.features?.notices === false || get(prefs.quiet) === '1';
      paused = get(prefs.pause) === '1';
      // Reconcile durable evidence on first visit, same-tab saves and cross-tab
      // changes. A permanent per-ID fact lets two tabs converge without a counter.
      if (!paused && !unavailable) {
        for (const reward of completions) {
          if (reward.requires.every(has) && record(reward)) connection = reward;
        }
      }
      if (shift) invitation.hidden = quiet;
      if (lintelCard) refreshLintel();
      const found = records.filter(r => has(r.id));
      const newest = get(last);
      found.sort((a,b) => Number(b.id === newest) - Number(a.id === newest));
      const unread = !quiet && found.some(r => get(seen + r.id) !== '1');
      const hidden = !found.length;
      if (panel) {
        const bound = panel.dataset.bound === 'true';
        const show = bound || !hidden;
        panel.classList.toggle('sc-unbound', !bound);
        panel.classList.toggle('visible', show);
        panel.classList.toggle('sc-unread', unread);
        panel.querySelector('.gh-label').textContent = bound ? 'Your Holy Gift' : 'Your Shrine';
        byId('gift-header').setAttribute('aria-label', (bound ? 'Your Holy Gift' : 'Your Shrine') + (unread ? ' · New discovery' : ''));
        if (dockLink) dockLink.hidden = !show;
        summary.replaceChildren();
        if (found.length) {
          const recent = el('ul');
          recent.append(item(found[0]));
          summary.append(recent);
          const next = thread();
          if (next) summary.append(next);
        }
        summary.append(link(shrinePath, 'Open your Shrine →'));
      }
      if (journal) {
        byId('sc-quiet').checked = quiet;
        byId('sc-quiet').disabled = world.features?.notices === false;
        byId('sc-pause').checked = paused;
        byId('sc-journal-toggle').textContent = 'Discoveries' + (unread && !details.open ? ' · New' : '');
        ledger.replaceChildren(...found.map(item));
        if (hidden && !unavailable) ledger.append(el('li', 'Keep a Codex entry or finish a repair to start your journal.'));
        storageNote.textContent = unavailable ? 'This browser couldn’t save or read your discoveries. Your Holy Gift is managed separately.' : '';
        journal.querySelector('.sc-caption').textContent = quiet ? 'Your discoveries are kept in this browser.' :
          'Saved in this browser. Open Soul Sips here to check your rewards. No assessment required.';
      }
      if (lead) {
        const next = thread();
        lead.replaceChildren();
        if (next) lead.append(next);
        if (journal) {
          const extra = hint(next);
          if (extra) lead.append(extra);
        }
        if (journal && !quiet && !fromGame) lead.append(link('/soulsip/', 'Play Soul Sips →'));
      }
      if (inline) {
        const current = here.find(r => r.id === newest && has(r.id)) ||
          here.find(r => r.kind === 'study' && has(r.id)) || here.find(r => has(r.id)) || page;
        const saved = has(current.id);
        if (keep) {
          keep.textContent = saved ? 'Kept in your Shrine' : 'Keep this entry in my Shrine';
          keep.setAttribute('aria-disabled', String(saved || unavailable || paused));
        }
        const manual = unavailable ? 'This browser can’t save discoveries right now.' :
          paused && !saved ? 'Recording is paused. You can resume in your Shrine.' : '';
        if (study) {
          const visible = !paused && !unavailable && study.requires.every(has) && !has(study.id);
          byId('sc-wing-study').hidden = !visible;
        }
        const bonus = connection && has(connection.id) && connection.requires.includes(current.id) ?
          '\n' + connection.title + ' · ' + status(connection) + (connection.gate ? '. ' + connection.gate : '') : '';
        const text = manual || (saved && !quiet ? current.title + ' · ' + status(current) + bonus : '');
        if (notice.textContent !== text) notice.textContent = text;
        if (fromGame) inline.querySelector('.sc-return').hidden = quiet;
        inline.hidden = !!(workshop || exhibit) && !saved && !manual && !fromGame;
      }
    }
    function record(r) {
      if (get(prefs.pause) === '1' || has(r.id) || unavailable ||
          (r.requires && !r.requires.every(has)) || !put(fact + r.id, '1')) return false;
      put(last, r.id);
      window.dispatchEvent(new CustomEvent('sc:discovery', {detail:{id:r.id}}));
      return true;
    }
    function discover() {
      record(page);
      refresh();
    }
    window.SCDiscovery = Object.freeze({ has, refresh });
    window.addEventListener('storage', event => {
      if (!event.key || event.key.startsWith('sc.')) refresh();
    });
    window.addEventListener('pageshow', refresh);
    refresh();
    if (article && page !== lintel) trackReading(article, () => paused || unavailable || has(page.id), discover);
    if (study) trackStudy(article, byId('sc-study'),
      () => !paused && !unavailable && !has(study.id) && study.requires.every(has),
      () => { if (record(study)) refresh(); });
    if (exhibit) exhibit.addEventListener('sc:interaction', event => {
      const {source, kind, form} = event.detail || {};
      if (event.target !== exhibit || !source?.isTrusted || document.hidden ||
          !document.hasFocus() || !['taste','compare'].includes(kind)) return;
      const match = here.find(r => r.kind === kind && (kind !== 'compare' || r.form === form));
      if (match && !has(match.id) && record(match)) refresh();
    });
    if (workshop && window.StreamlinerEngine) {
      // Validate saved repairs through the carriage's own recipe and job checks.
      const verify = () => {
        if (paused || has(page.id)) return;
        const state = new window.StreamlinerEngine().getState();
        if (state.storageStatus === 'available' && state.logbook.completedJobs.length) discover();
      };
      window.addEventListener('sc:repair-signed', verify);
      verify();
    }
  }

  function trackStudy(article, button, eligible, finish) {
    // A study must start after the entry has been kept. The opening that
    // qualified a first read cannot double as the separate study.
    const gallery = article?.querySelector('.gallery-item[data-full-src]');
    const lightbox = document.getElementById('lightbox');
    const image = document.getElementById('lightbox-img');
    if (!gallery || !lightbox || !image) { button.hidden = true; return; }
    const full = new URL(gallery.dataset.fullSrc, location.href).href;
    let timer, elapsed, previous, fromButton;
    function start(event) {
      if (!event.isTrusted || !eligible() || timer || document.hidden) return;
      fromButton = event.currentTarget === button;
      if (fromButton) gallery.click();
      elapsed = 0;
      previous = performance.now();
      timer = setInterval(() => {
        const now = performance.now();
        const dt = Math.min(now - previous, 350);
        previous = now;
        if (!eligible()) { clearInterval(timer); timer = null; return; }
        if (!lightbox.classList.contains('active')) return;
        if (!document.hidden && document.hasFocus() && image.complete && image.naturalWidth &&
            image.src === full && image.getBoundingClientRect().height > 0) elapsed += dt;
      }, 200);
    }
    button.addEventListener('click', start);
    gallery.addEventListener('click', start);
    gallery.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') start(event);
    });
    new MutationObserver(() => {
      if (!timer || lightbox.classList.contains('active')) return;
      clearInterval(timer);
      timer = null;
      if (fromButton) button.focus();
      if (elapsed >= 3800 && eligible()) finish();
    }).observe(lightbox, {attributes:true, attributeFilter:['class']});
  }

  function trackReading(article, stopped, discover) {
    // Nothing about the reading session leaves this closure, including elapsed time.
    let active = 0, lastInput = -Infinity, previous = 0, studied = 0, viewing = 0;
    let signal = false, disclosure = null, gallery = false, timer;
    const focused = () => !document.hidden && document.hasFocus();
    const inView = node => {
      const rect = node.getBoundingClientRect();
      return Math.min(innerHeight, rect.bottom) - Math.max(0, rect.top) >= Math.min(80, rect.height) && rect.height > 0;
    };
    function stop() { clearInterval(timer); timer = null; }
    function tick() {
      const now = performance.now();
      const dt = Math.min(now - previous, 500);
      previous = now;
      if (stopped()) { active = studied = viewing = 0; signal = false; stop(); return; }
      if (!focused() || now - lastInput > 45000) { stop(); return; }
      if (document.querySelector('dialog[open], #glory-overlay.open, #gift-panel.open, [aria-modal=true].open')) return;
      if (document.querySelector('#lightbox.active')) {
        if (gallery) viewing += dt;
        return; // A lightbox can show interest, but never counts towards article dwell.
      }
      if (!inView(article)) return;
      active += dt;
      if (gallery) {
        if (viewing >= 1500) signal = true;
        gallery = false;
      }
      const prose = disclosure?.open && disclosure.querySelector('.lore-section');
      if (prose && inView(prose)) {
        studied += dt;
        if (studied >= 2000) signal = true;
      }
      if (active >= 12000 && signal) { stop(); discover(); }
    }
    function input(event) {
      if (!event.isTrusted || !focused() || stopped() || event.target.closest?.('.sc-reading, #gift-panel')) return;
      if (event.type === 'keydown' && (event.altKey || event.ctrlKey || event.metaKey || event.key === 'Shift')) return;
      lastInput = performance.now();
      if (!timer) { previous = lastInput; timer = setInterval(tick, 250); }
      if (!article.contains(event.target)) return;
      const activate = event.type === 'click' || (event.type === 'keydown' && [' ', 'Enter'].includes(event.key));
      if (!activate) return;
      const target = event.target;
      if (target.closest('.gallery-item')) { gallery = true; viewing = 0; }
      if (target.closest('.sc-lore-detail > summary')) {
        disclosure = target.closest('.sc-lore-detail');
        studied = 0;
      }
      if (target.closest('.related-entries a[href]')) { signal = true; tick(); }
    }
    for (const type of ['click','keydown','wheel','pointerdown','touchstart']) {
      window.addEventListener(type, input, {capture:true, passive:true});
    }
    window.addEventListener('blur', stop);
    window.addEventListener('pagehide', stop);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  }
  if (document.readyState === 'complete' || (document.currentScript?.dataset.shrine && document.readyState !== 'loading')) init();
  else document.addEventListener('DOMContentLoaded', init, { once:true });
})();
