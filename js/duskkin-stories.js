/* Playable stories inside the Duskkin Neural OS. */
(() => {
  'use strict';
  const host = document.querySelector('[data-neural-os]');
  const navigation = host?.querySelector('.nos-story-navigation');
  if (!navigation) return;

  const panel = host.querySelector('.nos-run');
  const shelf = host.querySelector('.nos-story-shelf');
  const consoleView = host.querySelector('.nos-console');
  const stories = {
    train: {
      title: 'The Last Train', place: 'Urban Jungle · Night service', slug: 'the-last-train',
      summary: 'Find your sister’s carriage before the last train leaves.',
      image: '/images/gallery-refresh/urban-jungle-hunt-thumb.webp'
    },
    tea: {
      title: 'Before the Tea Cools', place: 'Urban Jungle · Home', slug: 'before-the-tea-cools',
      summary: 'Your father’s made the tea too strong again. Sit with him for a while.',
      image: '/images/duskkin-society/before-the-tea-cools-760.webp'
    },
    glyph: {
      title: 'The Other Part', place: 'London · Iron Glyph', slug: 'the-other-part',
      summary: 'Your daughter has saved you a seat at the piano. The Iron Glyph says it can get your left hand playing by tonight.',
      image: '/images/duskkin-society/iron-glyph-artificer-760.webp'
    },
    classroom: {
      title: 'Just Between Us', place: 'Urban Jungle · School', slug: 'just-between-us',
      summary: 'One drawing. One friend. A whole class still on the link.',
      image: '/images/codex-refresh/prowlers-thumb.webp'
    }
  };
  const short = 'short';
  const long = 'long';
  const signals = [[short, long, short], [long, short, long], [short, short, long]];
  const carriages = ['First carriage', 'Middle carriage', 'Last carriage'];
  const phrase = [
    { name: 'C', pitch: 262, duration: .14 },
    { name: 'E', pitch: 330, duration: .14 },
    { name: 'G', pitch: 392, duration: .28 }
  ];
  const Audio = window.AudioContext || window.webkitAudioContext;
  let currentRun = 0;
  let story;
  let phase;
  let heard;
  let options;
  let listenNode;

  shelf.innerHTML = `
    <h3 id="nos-story-shelf-title" tabindex="-1">Duskkin stories</h3>
    <div class="nos-story-cards">${Object.entries(stories).map(([id, entry]) => `
      <button type="button" class="nos-story-card" data-story="${id}" aria-labelledby="nos-story-${id}-title" aria-describedby="nos-story-${id}-summary">
        <img src="${entry.image}" width="760" height="427" alt="" loading="lazy" decoding="async">
        <span class="nos-story-details">
          <strong id="nos-story-${id}-title">${entry.title}</strong>
          <span id="nos-story-${id}-summary">${entry.summary}</span>
        </span>
        <span class="nos-story-play" aria-hidden="true">↗</span>
      </button>`).join('')}</div>`;

  panel.innerHTML = `
    <header class="nos-run-head">
      <p class="nos-run-place"></p>
      <h3 id="nos-run-title"></h3>
    </header>
    <div class="nos-run-content">
      <h4 class="nos-run-beat" tabindex="-1"></h4>
      <p class="nos-run-copy"></p>
      <div class="nos-run-actions"></div>
      <p class="nos-run-feedback" role="status"></p>
    </div>`;
  const beat = panel.querySelector('.nos-run-beat');
  const storyTitle = panel.querySelector('#nos-run-title');
  const storyPlace = panel.querySelector('.nos-run-place');
  const copy = panel.querySelector('.nos-run-copy');
  const actions = panel.querySelector('.nos-run-actions');
  const feedback = panel.querySelector('.nos-run-feedback');
  const cue = signal => `<span class="nos-beats" role="img" aria-label="${signal.join(', ')}">${signal.map(length => `<i class="nos-beat-${length}" aria-hidden="true"></i>`).join('')}</span>`;
  const choice = (id, label) => `<button type="button" data-choice="${id}">${label}</button>`;
  const endChoices = choice('replay', 'Play again') + choice('exit', 'Choose another story');

  function stopListening() {
    if (listenNode) {
      const { context } = listenNode;
      listenNode = null;
      if (context.state !== 'closed') context.close().catch(() => {});
    }
  }

  async function playTones(notes) {
    if (!Audio) return;
    stopListening();
    let active;
    try {
      const context = new Audio();
      active = { context };
      listenNode = active;
      await context.resume();
      if (listenNode !== active) return;
      const tone = context.createOscillator();
      const envelope = context.createGain();
      tone.type = 'triangle';
      tone.connect(envelope).connect(context.destination);
      let at = context.currentTime + .025;
      envelope.gain.setValueAtTime(.0001, at);
      notes.forEach(({ pitch, duration }) => {
        tone.frequency.setValueAtTime(pitch, at);
        envelope.gain.setValueAtTime(.0001, at);
        envelope.gain.linearRampToValueAtTime(.14, at + .012);
        envelope.gain.exponentialRampToValueAtTime(.0001, at + duration);
        at += duration + .115;
      });
      tone.addEventListener('ended', () => {
        if (listenNode === active) stopListening();
      }, { once: true });
      tone.start();
      tone.stop(at);
    } catch {
      if (listenNode === active) stopListening();
      if (!panel.hidden && phase === 'signal') feedback.textContent = 'Sound is unavailable. You can still match the short and long marks.';
    }
  }

  function show(next, title, description, controls) {
    stopListening();
    phase = next;
    panel.dataset.phase = next;
    beat.textContent = title;
    copy.textContent = description;
    actions.innerHTML = controls;
    feedback.textContent = '';
    beat.focus({ preventScroll: true });
    requestAnimationFrame(() => {
      if (panel.hidden || phase !== next) return;
      const headerBottom = document.querySelector('.lore-header')?.getBoundingClientRect().bottom ?? 0;
      const beatTop = beat.getBoundingClientRect().top;
      if (next === 'platform' || next === 'cup' || next === 'glyph-offer' || next === 'class-drawing') {
        host.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
      else if (beatTop < headerBottom || beatTop > window.innerHeight - 140) {
        beat.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    });
  }

  function startTrain() {
    const index = currentRun % signals.length;
    heard = signals[index];
    options = signals.map((_, position) => signals[(position + index + 1) % signals.length]);
    // Move the correct answer as well as changing the rhythm on a replay.
    if (index) options.push(...options.splice(0, index));
    currentRun++;
    show('platform', 'Three carriages. One last train.',
      'The rain has found its way through the station roof. Every display says your train is here. Your sister is already aboard one of the carriages, laughing at something she forgot to tell you.',
      choice('signal', 'Check your sister’s message') + choice('board', 'Trust the departure board'));
  }

  function tuneSignal(board) {
    const message = host.dataset.mind === 'human'
      ? 'Your implant takes a second to pull her reply out of the static.'
      : 'Her reply comes through as a knock you remember from the bedroom wall.';
    show('signal', 'Find her carriage',
      `${message} Match her rhythm to the one coming from a carriage.`,
      `<div class="nos-run-source"><span>Your sister’s knock</span>${cue(heard)}${Audio ? choice('listen', 'Hear the knock') : ''}</div>
      <div class="nos-run-paths">${options.map((signal, index) => choice(`carriage-${index}`, `<span>${carriages[index]}</span>${cue(signal)}`)).join('')}</div>`);
    if (board) feedback.textContent = 'The board flashes “Ignore previous announcement.” Your sister sends her knock again.';
  }

  function loseSignal() {
    const networkedEyes = host.querySelector('#nos-slot-eyes')?.value === 'replaced';
    show('blackout', 'The line goes dark',
      networkedEyes
        ? 'The connection drops. Your replacement eyes go dark with it. Then, somewhere beside the train, your sister swears aloud.'
        : 'The board goes black. You can still see the carriage in the platform lights, but your neural link has gone silent. Somewhere beside the train, your sister swears aloud.',
      choice('voice', 'Follow her voice') + choice('wait', 'Wait for the network'));
  }

  function finish(caught) {
    show('ending', caught ? 'You caught the last train.' : 'You missed the last train.',
      caught
        ? 'She catches your sleeve just before the doors close. “Took you long enough,” she says. You start to send something back, then decide to say it out loud.'
        : 'The display comes back in time to tell you the train has left. Your sister holds up two paper cups. “Walk?” It’s the first thing she’s actually said to you all evening.',
      endChoices);
  }

  function startTea() {
    show('cup', 'Two cups',
      'Your dad slides a cup towards you. He’s brewed it too strong, the way you used to pretend to like it. The last song of a concert is playing inside your head. He lifts his spoon as if he’s about to say something, then sets it down.',
      choice('disconnect', 'Close the stream') + choice('stay', 'Let the song finish'));
  }

  function sitTogether(disconnected) {
    show('together', disconnected ? 'The spoon against the cup' : 'The last note',
      disconnected
        ? 'The concert cuts out. You hear his spoon touch the rim three times. He’s done it since you were small, whenever he can’t work out how to begin. You turn your cup the way he does, so the chip in the rim faces away.'
        : 'He waits. By the time the last note fades, he’s drawn a face in the fog on the window. It has your hair. You laugh, and for the first time since you came in, so does he.',
      choice('send-thought', 'Send “I missed this”') + choice('say-aloud', 'Say “I missed this” aloud'));
  }

  function finishTea(aloud) {
    show('ending', aloud ? 'The tea’s gone cold' : 'Same time Thursday',
      aloud
        ? 'He looks up. “I could make it properly next time,” he says. You pick up the cup. “You did.”'
        : 'He sends back a picture he took when you were seven, standing on a chair to reach the kettle. Then, a little later: “You can come by on Thursday too.”',
      endChoices);
  }

  function benchReadout(connected) {
    return `<div class="nos-glyph-readout" data-link="${connected ? 'up' : 'down'}">
      <span>${connected ? 'Signal connected · three notes played' : 'Signal lost · no notes played'}</span>
      <span class="nos-glyph-keys" aria-hidden="true">${phrase.map(note => `<span>${note.name}</span>`).join('')}</span>
    </div>`;
  }

  function startGlyph() {
    show('glyph-offer', 'A stool for two',
      'Your daughter has left room for you on the piano stool at her first recital tonight. You taught her the piece before her feet reached the pedals. Since the accident, your left hand gets as far as the ninth bar and won’t go any further. You’ve brought the score to the Iron Glyph.',
      choice('glyph-test', 'Ask to try the arm'));
  }

  const glyphActions = {
    'glyph-test': () => show('glyph-bench', 'On the bench',
      'The artificer sets three keys beside the demonstration arm. “I can fit a replacement before the recital. It follows your neural signal. That’s what makes it quick, and it’s also what stops it when the signal goes.” She slides the keys towards you.',
      choice('glyph-play', 'Play the three notes')),
    'glyph-play': () => {
      show('glyph-connected', 'Right where you left them',
        'You think the phrase. All three notes land exactly where you want them. For a second, you can hear the part your daughter plays over the top.',
        benchReadout(true) + choice('glyph-cut', 'Cut the bench signal'));
      void playTones(phrase);
    },
    'glyph-cut': () => show('glyph-decision', 'At the ninth bar',
      'The artificer cuts the link. The demonstration hand hangs still. She can build you an independent assist instead, but it won’t be ready tonight. While she waits for your answer, you turn the page. By the ninth bar, in your daughter’s pencil, it says “I can take this bit if you want.”',
      benchReadout(false) + choice('glyph-fit', 'Fit the networked arm tonight') + choice('glyph-leave', 'Go to the recital without it')),
    'glyph-fit': () => show('ending', 'On the same beat',
      'You make the ninth bar. Your daughter plays the note above yours a little early, the way she always does. On the way home she asks if the arm feels like yours yet. You turn your hand in the streetlight. “Ask me again after the next one.”',
      endChoices),
    'glyph-leave': () => show('ending', 'She takes the ninth bar',
      'You leave a space where the left-hand notes should be. She fills it without looking up. On the walk home she asks if you’d like to play it that way again next time. You hadn’t realised there was going to be a next time.',
      endChoices)
  };
  function startClassroom() {
    show('class-drawing', 'A pair of spectacles',
      '“In pairs, please. Send your partner a picture from the school archive.” You find a magnificent winged Prowler. For your best friend’s benefit, you give it your teacher’s little half-moon spectacles. The whole class is still selected from the last exercise.',
      choice('class-pair', 'Select just your partner and send') + choice('class-send', 'Send it as it is'));
  }
  const classroomActions = {
    'class-send': () => show('class-everyone', 'Twenty-three giggles',
      'Every head in the classroom turns towards the same pair of spectacles. Your teacher peers at you over the rims. “Was that one for me?”',
      choice('class-own', '“Sorry, Miss. I meant to send it to one person.”') + choice('class-ask', '“How did everybody get it?”')),
    'class-own': () => show('ending', 'A private reply',
      '“Try again. Just me this time.” You narrow the link to your teacher and send a very apologetic Prowler. A picture comes back. The cat’s wearing her cardigan too. You’re the only one who laughs.', endChoices),
    'class-ask': () => show('class-retry', 'Still on the class link',
      '“You sent it to the same group as your maths answers. Find your partner’s name. Check it’s the only one there.” Across the room, your friend is trying to look sensible.',
      choice('class-pair', 'Send a second drawing just to your partner')),
    'class-pair': () => show('class-permission', 'A small addition',
      'Only your friend gets this one. A drawing comes back. She’s given the Prowler four tiny slippers. Your teacher asks for a volunteer to share a picture with the class.',
      choice('class-permit', 'Ask your friend if you can share hers') + choice('class-keep', 'Keep the slippers between you')),
    'class-permit': () => show('ending', 'Two artists',
      '“Only if you say I did the feet.” You put both your names on it, select the class and send. Your teacher studies the result. “How on earth did you know I had those slippers?”', endChoices),
    'class-keep': () => show('ending', 'Just between you',
      'Somebody else shares a beautiful picture of the night sky. A little later, four slippers drift past the moon, one by one. Across the room your friend has her face buried in her sleeve. Nobody else has seen a thing.', endChoices)
  };
  const startStories = { train: startTrain, tea: startTea, glyph: startGlyph, classroom: startClassroom };

  function openStory(id) {
    const entry = stories[id];
    story = id;
    panel.dataset.story = id;
    shelf.hidden = true;
    consoleView.hidden = true;
    panel.hidden = false;
    storyTitle.textContent = entry.title;
    storyPlace.textContent = entry.place;
    navigation.textContent = 'Back to stories';
    startStories[id]();
  }

  function showShelf(restoreFocus) {
    stopListening();
    panel.hidden = true;
    consoleView.hidden = true;
    shelf.hidden = false;
    navigation.textContent = 'Explore the OS';
    if (restoreFocus) {
      const target = shelf.querySelector(story ? `[data-story="${story}"]` : '#nos-story-shelf-title');
      target.focus({ preventScroll: true });
      requestAnimationFrame(() => {
        if (shelf.hidden) return;
        host.scrollIntoView({ block: 'start', behavior: 'instant' });
        target.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      });
    }
    if (story && location.hash === `#${stories[story].slug}`) {
      history.replaceState(history.state, '', '#neural-os');
    }
    story = undefined;
  }

  function openLinkedStory() {
    const match = Object.entries(stories).find(([, entry]) => location.hash === `#${entry.slug}`);
    if (!match) return false;
    if (match[0] !== story) openStory(match[0]);
    return true;
  }

  navigation.addEventListener('click', () => {
    if (shelf.hidden) return showShelf(true);
    navigation.textContent = 'Back to stories';
    consoleView.hidden = false;
    shelf.hidden = true;
    host.scrollIntoView({ block: 'start', behavior: 'instant' });
  });
  shelf.addEventListener('click', event => {
    const card = event.target.closest('[data-story]');
    if (card) openStory(card.dataset.story);
  });

  actions.addEventListener('click', event => {
    const button = event.target.closest('[data-choice]');
    if (!button || button.getAttribute('aria-disabled') === 'true') return;
    const id = button.dataset.choice;
    if (id.startsWith('carriage-')) {
      const index = Number(id.slice('carriage-'.length));
      if (options[index] === heard) return loseSignal();
      button.setAttribute('aria-disabled', 'true');
      feedback.textContent = 'Empty carriage. Somewhere on the platform, you feel your sister roll her eyes.';
      return;
    }
    if (id === 'signal' || id === 'board') return tuneSignal(id === 'board');
    if (id === 'listen') {
      const knocks = heard.map(length => length === short ? { pitch: 270, duration: .09 } : { pitch: 188, duration: .27 });
      return void playTones(knocks);
    }
    if (id === 'voice' || id === 'wait') return finish(id === 'voice');
    if (id === 'disconnect' || id === 'stay') return sitTogether(id === 'disconnect');
    if (id === 'send-thought' || id === 'say-aloud') return finishTea(id === 'say-aloud');
    if (Object.hasOwn(glyphActions, id)) return glyphActions[id]();
    if (Object.hasOwn(classroomActions, id)) return classroomActions[id]();
    if (id === 'replay') return openStory(story);
    if (id === 'exit') showShelf(true);
  });
  window.addEventListener('pagehide', stopListening);
  window.addEventListener('hashchange', openLinkedStory);
  navigation.hidden = false;
  if (!openLinkedStory()) showShelf(false);
})();
