/* Duskkin Neural OS: an ordinary evening with an operating system you grew up with.
   The better integrated a capability is, the less of its interface you see. No storage, no network calls. */
(() => {
  'use strict';
  const host = document.querySelector('[data-neural-os]');
  if (!host) return;

  const MINDS = {
    human: { label: 'Augmented human', note: 'Thirty years with a licensed implant', stepMs: 650, hud: true, confirm: true, chrome: 'You still have to think about how to use it.' },
    child: { label: 'Duskkin child', note: 'Aged ten, still growing into it', stepMs: 140, hud: true, confirm: false, chrome: 'Most of the controls are already second nature.' },
    adult: { label: 'Duskkin adult', note: 'Grown into it', stepMs: 0, hud: false, confirm: false, chrome: 'A thought is enough.' }
  };

  // net: full · venue (outside network closed, messages held) · approved (school network only) · sealed
  const PLACES = {
    street: { label: 'Street', note: 'The Urban Jungle', net: 'full', layers: { venue: 'open', messages: 'open', streams: 'open' },
      scene: 'Neon through vines. Steam from a vent shaped like a gill. Around you, dozens of conversations, and almost no voices.' },
    meal: { label: 'Family meal', note: 'Home', net: 'full', layers: { venue: 'open', messages: 'open', streams: 'open' },
      scene: 'Home. The table is set, the room is warm, and everyone at it could be somewhere else entirely.' },
    restaurant: { label: 'Restaurant', note: 'Recreation restricted', net: 'venue', layers: { venue: 'open', messages: 'held', streams: 'closed' },
      scene: 'A low-lit restaurant. The outside network stops at the door, so the only thing on tonight is the person across from you.' },
    school: { label: 'School', note: 'Approved network only', net: 'approved', layers: { venue: 'approved', messages: 'closed', streams: 'closed' },
      scene: 'A classroom. You can use the school archive and share work with your class. Messages from outside wait for the bell.' },
    facility: { label: 'Sealed facility', note: 'External access sealed', net: 'sealed', layers: { venue: 'closed', messages: 'closed', streams: 'closed' },
      scene: 'A sealed government facility. External access ends at the threshold. Your own mind does not.' }
  };

  const TASKS = {
    way: {
      label: 'Find the way', steps: ['Opening navigation', 'Locating you', 'Three routes found'], confirm: 'Take the first route',
      result: {
        human: 'Route loaded: left at the vine-wrapped tower, then down past the vents. You keep checking it as you walk.',
        child: 'Left at the vine-wrapped tower. You only had to think about it for a moment.',
        adult: 'You turn left at the vine-wrapped tower without deciding to.'
      },
      blocked: { sealed: 'No outside maps in here. You walk the corridor anyway: your legs were never on the network.' }
    },
    message: {
      label: 'Message your sister', steps: ['Opening messages', 'Finding “Sister”', 'Message drafted'], confirm: 'Send',
      result: {
        human: 'Sent. You watch for the reply indicator.',
        child: 'You tell your sister you’ll be late. She sends back the face she always pulls.',
        adult: 'You tell your sister you’ll be late. Neither of you says a word, and her reply is a laugh you feel more than hear.'
      },
      blocked: { venue: 'Composed. The restaurant will hold it until you leave.', approved: 'Not from school. It can wait for the bell.', sealed: 'Not from in here. It can wait.' }
    },
    lookup: {
      label: 'Look up Prowlers', steps: ['Querying the archive', '214 results', 'Sorting by relevance'], confirm: 'Open the first',
      result: {
        human: '214 results. You open the first and start reading.',
        child: 'The whole set lands in your head at once. Most of it is boring. Hang on. Did two people see the same Prowler?',
        adult: 'The sightings in the archive arrive the way a remembered name does. You still have to work out where a Prowler might be tonight.'
      },
      prefix: { approved: 'The school’s approved archive answers. ' },
      blocked: { venue: 'The outside network stopped at the door. The Prowlers can wait until after dinner.', sealed: 'Sealed. What you already know is all you have in here, and it is still yours.' }
    },
    ward: {
      label: 'Build a ward', steps: ['Requesting schematics', 'Access restricted', 'Fetching public excerpts'], confirm: 'Read them',
      result: {
        human: 'The full schematics are restricted, and half of the public excerpts need a translator.',
        child: 'You find every ward schematic ever published in an instant. You understand almost none of it.',
        adult: 'You can call up any ward ever recorded. Building one is another matter: that takes a technomage, years of study, and blood.'
      },
      blocked: { venue: 'Not at the dinner table.', approved: 'Not on the school network.', sealed: 'Not in here.' }
    }
  };

  const SLOTS = {
    eyes: { label: 'Eyes', options: {
      natural: { label: 'Natural', fail: 'Unchanged. Your eyes were never on the network.' },
      enhanced: { label: 'Enhanced (lawful)', fail: 'Enhancement offline. Your natural sight remains.' },
      replaced: { label: '◆ Replaced, networked', illegal: true, fail: 'Your eyes were replaced. Without the network, they show nothing.' }
    } },
    arm: { label: 'Arm', options: {
      natural: { label: 'Natural', fail: 'Unchanged.' },
      prosthetic: { label: 'Independent prosthetic', fail: 'Your prosthetic keeps working. It was built to stand on its own.' },
      bound: { label: '◆ Network-bound limb', illegal: true, fail: 'Your arm goes limp, waiting for instructions that will not come.' }
    } },
    heart: { label: 'Heartbeat', options: {
      natural: { label: 'Natural', fail: 'Unchanged.' },
      monitored: { label: 'Monitored (lawful)', fail: 'Monitoring offline. Your heart keeps its own time.' },
      paced: { label: '◆ Software-paced', illegal: true, fail: 'The pacing signal is gone. This is how Duskkin died when the network last failed.' }
    } }
  };

  const NETWORK = { full: 'Network open', venue: 'Venue network only', approved: 'School network only', sealed: 'External access sealed' };
  const PANELS = { thoughts: 'Thoughts', network: 'Network', body: 'Augmentations' };
  const state = { mind: 'human', place: 'street', stream: false, failed: false, body: { eyes: 'enhanced', arm: 'natural', heart: 'natural' } };
  let pendingStep;
  let taskId;

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const radio = (name, id, item, checked) => `
    <label class="nos-opt"><input type="radio" name="${name}" value="${id}"${checked ? ' checked' : ''}>
      <span class="nos-opt-body">${esc(item.label)}<small>${esc(item.note)}</small></span></label>`;

  host.innerHTML = `
    <header class="nos-head">
      <div><p class="dk-kicker">Everyday life</p><h2 id="nos-title">Duskkin <span>Neural OS</span></h2></div>
      <button class="nos-story-navigation" type="button" hidden>Explore the OS</button>
    </header>
    <section class="nos-story-shelf" aria-labelledby="nos-story-shelf-title" hidden></section>
    <section class="nos-run" aria-labelledby="nos-run-title" hidden></section>
    <div class="nos-console">
    <fieldset class="nos-perspective nos-group">
      <legend>Whose mind?</legend>
      <div class="nos-opts nos-minds">${Object.entries(MINDS).map(([id, m]) => radio('nos-mind', id, m, id === state.mind)).join('')}</div>
    </fieldset>
    <div class="nos-stage">
      <div class="nos-portrait" aria-hidden="true">
        <img src="/images/duskkin-society/neural-os-urban-jungle.webp"
          srcset="/images/duskkin-society/neural-os-urban-jungle-760.webp 760w, /images/duskkin-society/neural-os-urban-jungle.webp 1672w"
          sizes="(max-width: 720px) 90vw, 720px" width="1672" height="941" alt="" loading="lazy" decoding="async">
        <div class="nos-instruments">
          <span class="nos-crosshair"></span>
          <span class="nos-ring"><span>Core</span><strong>Active</strong></span>
        </div>
      </div>
      <div class="nos-context">
        <p class="nos-signal" role="status"></p>
        <h3 class="nos-place-name"></h3>
        <p class="nos-scene"></p>
        <p class="nos-companion"></p>
        <div class="nos-murmur" aria-hidden="true">
          <span class="nos-murmur-label">Network murmur</span>
          <svg viewBox="0 0 400 28" preserveAspectRatio="none">
            <path class="nos-wave" d="${wave()}"></path>
            <path class="nos-flat" d="M0 14 H400"></path>
          </svg>
        </div>
      </div>
    </div>
    <div class="nos-tabs" role="tablist" aria-label="Neural OS controls">
      ${Object.entries(PANELS).map(([id, label]) => `<button type="button" role="tab" id="nos-tab-${id}" aria-controls="nos-panel-${id}" aria-selected="${id === 'thoughts'}" tabindex="${id === 'thoughts' ? 0 : -1}">${label}</button>`).join('')}
    </div>
    <div class="nos-panel" id="nos-panel-thoughts" role="tabpanel" aria-labelledby="nos-tab-thoughts">
      <div class="nos-thoughts">
        <div class="nos-tasks" role="group" aria-label="Do something ordinary">${Object.entries(TASKS).map(([id, t]) => `<button type="button" data-task="${id}">${esc(t.label)}</button>`).join('')}</div>
        <div class="nos-output">
          <p class="nos-chrome-note"></p>
          <div class="nos-hud"></div>
          <p class="nos-result" role="status"></p>
          <p class="nos-timer"></p>
          <button type="button" class="nos-compare" hidden></button>
        </div>
      </div>
    </div>
    <div class="nos-panel" id="nos-panel-network" role="tabpanel" aria-labelledby="nos-tab-network" hidden>
      <div class="nos-network">
        <fieldset class="nos-group"><legend>Where are you?</legend>
          <div class="nos-opts nos-places">${Object.entries(PLACES).map(([id, p]) => radio('nos-place', id, p, id === state.place)).join('')}</div>
        </fieldset>
        <div class="nos-network-side">
          <div class="nos-strip" role="group" aria-label="Network layers"></div>
          <button type="button" class="nos-switch" role="switch" aria-checked="false">
            <span>Entertainment stream<span class="nos-switch-note"></span></span><span class="nos-switch-track" aria-hidden="true"></span>
          </button>
          <p class="nos-note">Venues can restrict the outside network. Your neural core and body stay yours.</p>
        </div>
      </div>
    </div>
    <div class="nos-panel" id="nos-panel-body" role="tabpanel" aria-labelledby="nos-tab-body" hidden>
      <div class="nos-augmentations">
        <fieldset class="nos-group"><legend>Your body</legend>
          <div class="nos-body-grid">${Object.entries(SLOTS).map(([id, slot]) => `
            <div class="nos-slot"><label for="nos-slot-${id}">${esc(slot.label)}</label>
              <select id="nos-slot-${id}" data-slot="${id}">${Object.entries(slot.options).map(([oid, o]) =>
                `<option value="${oid}"${state.body[id] === oid ? ' selected' : ''}>${esc(o.label)}</option>`).join('')}</select></div>`).join('')}
            <p class="nos-law"></p>
            <p class="nos-note">◆ marks Iron Glyph modifications outside Duskkin law.</p>
          </div>
        </fieldset>
        <div class="nos-diagnostics">
          <button type="button" class="nos-fail">Simulate a network failure</button>
          <p class="nos-fail-hint nos-note">See what happens when your augmentations lose their connection.</p>
          <div class="nos-failure-report" role="status"></div>
        </div>
      </div>
    </div>
    </div>`;

  function wave() {
    // Periods of 100 and 40 both divide the 200-unit loop, so the animation never jumps.
    let d = 'M0 14';
    for (let x = 4; x <= 600; x += 4) {
      const y = 14 + Math.sin(x * Math.PI / 50) * 5 + Math.sin(x * Math.PI / 20) * 2.5;
      d += ` L${x} ${y.toFixed(1)}`;
    }
    return d;
  }

  const $ = s => host.querySelector(s);
  const view = {
    strip: $('.nos-strip'), signal: $('.nos-signal'), placeName: $('.nos-place-name'), scene: $('.nos-scene'), companion: $('.nos-companion'),
    hud: $('.nos-hud'), result: $('.nos-result'), timer: $('.nos-timer'), chrome: $('.nos-chrome-note'),
    compare: $('.nos-compare'), sw: $('.nos-switch'), swNote: $('.nos-switch-note'), law: $('.nos-law'),
    fail: $('.nos-fail'), failHint: $('.nos-fail-hint'), failureReport: $('.nos-failure-report')
  };
  const taskButtons = [...host.querySelectorAll('[data-task]')];
  const tabs = [...host.querySelectorAll('[role="tab"]')];
  const narrow = matchMedia('(max-width: 720px)');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const reveal = element => {
    if (narrow.matches) element.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
  };
  const streamsAllowed = () => PLACES[state.place].layers.streams === 'open';
  const illegalSlots = () => Object.entries(state.body).filter(([slot, opt]) => SLOTS[slot].options[opt].illegal);

  function companionLine() {
    const { place, mind, failed } = state;
    const watching = state.stream && streamsAllowed();
    if (failed) return mind === 'human'
      ? 'Around you, people on the network look up at once, as if someone had stopped speaking mid-sentence.'
      : 'Conversations stop mid-thought. A city that talks without speaking has gone silent.';
    if (place === 'street') {
      if (mind === 'human') return 'The street seems hushed to you. Dozens of conversations are passing on a network you only half hear.';
      return watching ? 'Your friend is mid-story. Half of you is watching something else, and they can tell.'
        : 'Your friend is mid-story without saying a word. You laugh aloud at the punchline, and a passing human visitor jumps.';
    }
    if (place === 'meal') return watching
      ? 'Your father says your name. Aloud. Twice. Aloud is how you know you are in trouble.'
      : 'You have closed every stream. Your mother notices, says nothing, and passes you the dish.';
    if (place === 'restaurant') return (state.stream ? 'Your stream paused at the door. ' : '') + 'Across the table, your companion says something aloud rather than sending it. Here, that means something.';
    if (place === 'school') return state.stream ? 'Your stream will have to wait for the bell. The teacher is talking.' : 'The teacher is talking, aloud, to a room that is actually listening.';
    return 'Nobody in here is chatting, aloud or otherwise.';
  }

  function renderStrip() {
    const layers = PLACES[state.place].layers;
    const word = { open: 'open', held: 'held', approved: 'approved only', closed: 'closed' };
    const items = [['core', 'Core', 'yours'], ['venue', 'Venue', word[layers.venue]], ['messages', 'Outside messages', word[layers.messages]], ['streams', 'Streams', word[layers.streams]]];
    view.strip.innerHTML = items.map(([id, label, value]) => {
      const off = state.failed && id !== 'core';
      const cls = id === 'core' ? 'is-core' : off || value === 'closed' ? 'is-closed' : value === 'held' || value === 'approved only' ? 'is-held' : '';
      return `<span class="nos-layer ${cls}"><i aria-hidden="true"></i>${label}: ${off ? 'silent' : value}</span>`;
    }).join('');
  }

  function renderFailure() {
    view.failHint.hidden = state.failed;
    if (!state.failed) {
      view.failureReport.replaceChildren();
      return;
    }
    const lost = illegalSlots();
    const lines = Object.entries(state.body).map(([slot, opt]) => {
      const o = SLOTS[slot].options[opt];
      return `<li class="${o.illegal ? 'is-lost' : ''}"><strong>${esc(SLOTS[slot].label)}</strong>${esc(o.fail)}</li>`;
    }).join('');
    const verdict = lost.length
      ? 'This is the catastrophe Duskkin law was written to prevent.'
      : 'Everything your body gave you is still yours. Only the extras went quiet. That is what the law is for.';
    view.failureReport.innerHTML = `<ul class="nos-failure">${lines}</ul><p class="nos-verdict">${esc(verdict)}</p>`;
  }

  function render() {
    const place = PLACES[state.place], mind = MINDS[state.mind];
    const blind = state.failed && state.body.eyes === 'replaced';
    const signal = state.failed ? 'Network down' : NETWORK[place.net];
    host.dataset.mind = state.mind;
    host.dataset.network = state.failed ? 'down' : place.net;
    host.classList.toggle('is-failed', state.failed);
    host.classList.toggle('is-blind', blind);
    renderStrip();
    if (view.signal.textContent !== signal) view.signal.textContent = signal;
    view.placeName.textContent = `${place.label} · ${place.note}`;
    view.scene.textContent = blind ? 'You cannot see.' : place.scene;
    view.companion.textContent = companionLine();
    view.chrome.textContent = mind.chrome;
    view.sw.setAttribute('aria-checked', String(state.stream));
    view.swNote.textContent = state.failed ? 'Offline while the network is down'
      : state.stream && !streamsAllowed() ? 'Paused by this place'
      : state.stream ? 'On while someone is talking to you' : 'Off. They have your full attention';
    view.sw.disabled = state.failed;
    const illegal = illegalSlots();
    view.law.classList.toggle('is-illegal', illegal.length > 0);
    view.law.textContent = illegal.length
      ? (state.mind === 'human' ? 'Unauthorised human augmentation. Only the Iron Glyph would do this.' : 'Outside Duskkin law. Only the Iron Glyph would do this.')
      : 'Everything here is lawful: it enhances, it does not replace.';
    view.fail.textContent = state.failed ? 'Restore the network' : 'Simulate a network failure';
    renderFailure();
  }

  function clearOutput() {
    clearTimeout(pendingStep);
    taskId = undefined;
    view.hud.replaceChildren();
    view.result.textContent = '';
    view.timer.textContent = '';
    view.compare.hidden = true;
    taskButtons.forEach(button => { delete button.dataset.active; });
  }

  function step(text, cls) {
    const p = document.createElement('p');
    if (cls) p.className = cls;
    p.textContent = text;
    view.hud.append(p);
  }

  function runTask(id, source) {
    clearOutput();
    taskId = id;
    const action = taskButtons.find(button => button.dataset.task === id);
    action.dataset.active = 'true';
    if (source === view.compare) action.focus({ preventScroll: true });
    const task = TASKS[id], mind = MINDS[state.mind], net = PLACES[state.place].net;
    if (state.failed) {
      view.result.textContent = id === 'way' && state.mind !== 'human'
        ? 'Nothing answers. You still know the way: some things were never stored anywhere but you.'
        : 'Nothing answers. The network is silent.';
      reveal(view.result);
      return;
    }
    const blocked = task.blocked?.[net];
    if (blocked) {
      if (mind.hud) { step(task.steps[0]); step('Restricted by this place', 'nos-blocked'); }
      view.result.textContent = blocked;
      reveal(view.result);
      return;
    }
    const started = performance.now();
    const finish = () => {
      view.result.textContent = (task.prefix?.[net] || '') + task.result[state.mind];
      const seconds = (performance.now() - started) / 1000;
      view.timer.textContent = state.mind === 'human' ? `Took ${seconds.toFixed(1)} seconds, and your full attention.`
        : state.mind === 'child' ? `Took ${seconds.toFixed(1)} seconds. You barely noticed.`
        : 'You did not notice it happen.';
      view.compare.textContent = state.mind === 'adult' ? 'Repeat as an augmented human' : 'Repeat as a Duskkin adult';
      view.compare.hidden = false;
      reveal(view.result);
    };
    const logStep = index => {
      if (index < task.steps.length) {
        step(task.steps[index]);
        pendingStep = setTimeout(() => logStep(index + 1), mind.stepMs);
        if (index === 0) reveal(view.hud);
        return;
      }
      if (mind.confirm) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = task.confirm;
        view.hud.append(button);
        if (document.activeElement === action) button.focus({ preventScroll: true });
        reveal(button);
        button.addEventListener('click', () => {
          if (document.activeElement === button) action.focus({ preventScroll: true });
          button.remove();
          step('Done');
          finish();
        }, { once: true });
        return;
      }
      finish();
    };
    if (mind.hud) logStep(0);
    else finish();
  }

  function selectTab(tab) {
    tabs.forEach(button => {
      const active = button === tab;
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
      document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
    });
  }

  $('.nos-tabs').addEventListener('keydown', event => {
    const current = tabs.indexOf(event.target);
    const targets = { ArrowLeft: (current - 1 + tabs.length) % tabs.length, ArrowRight: (current + 1) % tabs.length, Home: 0, End: tabs.length - 1 };
    if (current < 0 || !Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    const next = tabs[targets[event.key]];
    selectTab(next);
    next.focus();
  });

  host.addEventListener('change', event => {
    const t = event.target;
    if (t.name === 'nos-mind') { state.mind = t.value; clearOutput(); }
    else if (t.name === 'nos-place') { state.place = t.value; clearOutput(); }
    else if (t.dataset.slot) { state.body[t.dataset.slot] = t.value; if (!state.failed) clearOutput(); }
    render();
  });
  host.addEventListener('click', event => {
    const tab = event.target.closest('[role="tab"]');
    if (tab) { selectTab(tab); return; }
    const task = event.target.closest('[data-task]');
    if (task) { runTask(task.dataset.task, task); return; }
    if (event.target === view.compare && taskId) {
      state.mind = state.mind === 'adult' ? 'human' : 'adult';
      $(`[name="nos-mind"][value="${state.mind}"]`).checked = true;
      render();
      runTask(taskId, view.compare);
      return;
    }
    if (event.target.closest('.nos-switch')) { state.stream = !state.stream; render(); return; }
    if (event.target.closest('.nos-fail')) {
      state.failed = !state.failed;
      clearOutput();
      render();
      if (state.failed) reveal(view.failureReport);
    }
  });

  render();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      host.dataset.inView = String(entry.isIntersecting);
    }).observe($('.nos-murmur'));
  }
})();
