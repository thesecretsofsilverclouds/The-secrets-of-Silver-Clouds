'use strict';
const byId = id => document.getElementById(id);
const challenger = new URLSearchParams(location.search).get('with');
const friend = Object.hasOwn(factionData, challenger) ? factionData[challenger] : null;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const answers = [];
let options, currentQ, answered, revealTimer, priorGift;

function readRecord() {
  try { return localStorage.getItem('fateGift'); }
  catch { return null; }
}

// Only resolve a stored picture through our catalogue. Older files used PNGs.
function restoreGift() {
  try {
    const data = JSON.parse(readRecord());
    if (!data || !Object.hasOwn(factionData, data.faction)) return null;
    const lookup = (list, item) => {
      const file = item.file.split('/').pop().replace(/\.png$/i, '.webp');
      return list.find(x => x.file === 'gift-assets/' + file);
    };
    const creature = lookup(ALL_CREATURES, data.creature);
    const weapon = lookup(ALL_WEAPONS, data.weapon);
    if (!creature || !weapon) return null;
    const nickname = data.guardianRenamed && typeof data.creature.name === 'string'
      ? data.creature.name.slice(0, 40) : '';
    return { faction: data.faction, creature, weapon, nickname, memory: data.memory };
  } catch { return null; }
}

function showScreen(screen) {
  for (const id of ['intro', 'quiz', 'result']) byId(id + '-screen').hidden = id !== screen;
  window.scrollTo(0, 0);
}
function refreshIntro() {
  const saved = restoreGift();
  if (friend) byId('challenge').textContent =
    'Your friend joined ' + friend.name + '. Would you be on the same side? Make twelve choices and meet your Guardian.';
  byId('saved-result').hidden = !saved;
  document.querySelector('.start-btn').firstChild.textContent = saved ? 'Retake quiz ' : 'Find my faction ';
  byId('save-hint').textContent = saved ? 'Saved on this device · ' + factionData[saved.faction].name : 'About 2 minutes · No sign-up';
}

function shuffle(list) {
  const result = [...list];
  for (let i = result.length-1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i+1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function startQuiz() {
  priorGift = readRecord();
  answers.length = 0;
  currentQ = 0;
  options = questions.map(q => shuffle(q.answers));
  byId('result-screen').replaceChildren();
  showScreen('quiz');
  renderQuestion();
}

const artFor = q => q.art.startsWith('/') ? q.art : '/images/assessment/' + q.art + '.webp';
function renderQuestion() {
  const q = questions[currentQ];
  const container = byId('question-container');
  answered = false;
  byId('previous').disabled = false;
  byId('progress-label').textContent = (currentQ+1) + ' / ' + questions.length;
  byId('progress-fill').style.width = ((currentQ+1) / questions.length * 100) + '%';
  // Only static, authored text and images are interpolated here.
  container.innerHTML = `
    <div class="scene">
      <img src="${artFor(q)}" alt="" width="1024" height="504">
      <div class="scene-text" id="setting">
        <p class="eyebrow">${q.place}</p>
        <p>${q.scene}</p>
      </div>
    </div>
    <div class="choices">
      <h2 class="question-text" tabindex="-1" aria-describedby="progress-label setting">${q.text}</h2>
      <div class="answers-grid"></div>
    </div>`;
  const grid = container.querySelector('.answers-grid');
  options[currentQ].forEach((answer, i) => {
    const button = document.createElement('button');
    button.className = 'answer-btn';
    button.innerHTML = '<span class="letter" aria-hidden="true">' + 'ABCDE'[i] + '</span><span></span>';
    button.lastChild.textContent = answer.text;
    if (answers[currentQ] === answer) {
      button.classList.add('prior');
      button.setAttribute('aria-current', 'true');
    }
    button.addEventListener('click', () => selectAnswer(answer, button));
    grid.appendChild(button);
  });
  window.scrollTo(0, 0);
  container.querySelector('h2').focus({ preventScroll: true });
  const next = new Image();
  next.fetchPriority = 'low';
  next.src = questions[currentQ+1] ? artFor(questions[currentQ+1]) : '/images/assessment/fate.webp';
}

function selectAnswer(answer, button) {
  if (answered || !button.isConnected) return;
  answered = true;
  byId('previous').disabled = true;
  answers[currentQ] = answer;
  document.querySelector('.prior')?.classList.remove('prior');
  button.classList.add('selected');
  setTimeout(() => {
    if (++currentQ < questions.length) renderQuestion();
    else triggerFateCinematic();
  }, 260);
}

// Score the final set once. Editing an answer cannot add extra points.
function decideGift(choices) {
  const scores = {};
  for (const {faction} of choices) if (faction) scores[faction] = (scores[faction] || 0) + 1;
  const best = Math.max(...Object.values(scores));
  // When two paths are equally strong, the most recent choice between them decides.
  const faction = [...choices].reverse().find(a => scores[a.faction] === best).faction;
  const profiles = type => [...new Set(choices.filter((_, i) =>
    questions[i].profileType === type).map(a => a.profile))];
  // Two questions per gift category. A split vote opens both pools, with one entry per item.
  const draw = (items, active) => {
    const matching = items.filter(item => item.profiles.some(p => active.includes(p)));
    return matching[Math.floor(Math.random() * matching.length)];
  };
  const creatureProfiles = profiles('creature');
  const weaponProfiles = profiles('weapon');
  const memory = choices.findIndex(a => a.faction === faction);
  return { faction, creatureProfiles, weaponProfiles,
    creature: draw(ALL_CREATURES, creatureProfiles), weapon: draw(ALL_WEAPONS, weaponProfiles), memory };
}

function saveGift(gift) {
  // Don't wipe a rename or a new result created in another tab mid-quiz.
  try {
    if (readRecord() !== priorGift) return 'changed';
    const legacy = localStorage.getItem('holyGiftFaction');
    localStorage.setItem('holyGiftFaction', gift.faction);
    try {
      localStorage.setItem('fateGift', JSON.stringify(gift));
    } catch (error) {
      if (legacy === null) localStorage.removeItem('holyGiftFaction');
      else localStorage.setItem('holyGiftFaction', legacy);
      throw error;
    }
    return 'saved';
  } catch { return 'blocked'; }
}

function triggerFateCinematic() {
  const gift = decideGift(answers);
  const state = saveGift(gift);
  let award = false;
  if (state === 'saved' && window.GloryTracker) {
    if (!GloryTracker.getStore()) GloryTracker.create(gift.faction);
    award = GloryTracker.increment('quiz');
    window.initGlory?.();
  }
  if (motion.matches) return showResult(gift, state, award);
  const overlay = byId('fate-cinematic');
  overlay.onclose = () => {
    clearTimeout(revealTimer);
    showResult(gift, state, award);
  };
  overlay.showModal();
  for (const asset of [gift.creature.file, gift.weapon.file, factionData[gift.faction].art]) {
    const next = new Image();
    next.src = asset;
  }
  revealTimer = setTimeout(() => overlay.close(), 2850);
}

function showResult(gift, state = 'saved', award = false) {
  const f = factionData[gift.faction];
  const screen = byId('result-screen');
  const memory = Number.isInteger(gift.memory) ? questions[gift.memory] : null;
  const choice = memory?.answers.find(a => a.faction === gift.faction);
  const note = state === 'changed' ? 'Your gift changed in another tab. We’ve kept that save. You can still save this card.'
    : state === 'blocked' ? 'Your browser couldn’t save this result. Save your card before leaving.'
    : (award ? '+1 Glory · ' : '') + 'Saved on this device';
  const comparison = friend === f ? 'You both joined ' + f.name + '. Who got the stranger Guardian?'
    : friend ? 'You joined ' + f.name + '. Your friend joined ' + friend.name + '. Compare your first move under the railway arch.' : '';
  const tile = (label, item) => `<article class="gift">
    <div class="frame"><img src="/${item.file}" alt="${item.name}"></div>
    <div><p class="eyebrow">${label}</p><h3>${item.name}</h3><p>${item.lore}</p></div>
  </article>`;
  // The card uses the original name. A personal nickname is only inserted locally, as text.
  screen.innerHTML = `
    <div class="verdict">
      <div class="portrait"><img src="${f.art}" alt=""><span>Your faction</span></div>
      <div class="reading">
        <p class="eyebrow">${f.trait}</p>
        <h1 tabindex="-1">${f.name}</h1>
        <p class="motto">${f.tagline}</p>
        <p class="memory">${f.summary}</p>
        ${choice ? `<p class="memory"><b>Your choice · ${memory.place}</b> ${choice.text}</p>` : ''}
        <p class="receipt">${note}</p>
      </div>
    </div>
    <h2 class="rule">Your Holy Gift</h2>
    <div class="gifts">${tile('Guardian', gift.creature)}${tile('Holy Item', gift.weapon)}</div>
    <div class="send">
      <h2>${friend ? (friend === f ? 'On the same side' : 'Different allegiances') : 'Would your friends be on your side?'}</h2>
      <p id="comparison">${comparison || 'Send them the quiz or keep your illustrated card.'}</p>
      <div id="card-actions" class="actions"></div>
    </div>
    <nav class="after" aria-label="After the quiz">
      ${state === 'saved' ? '<a href="/holy-gift">' + (gift.nickname ? 'Visit your shrine' : 'Name your Guardian') + ' →</a>' : ''}
      <a href="/${f.slug}">Explore ${f.name} →</a>
      <a href="https://discord.gg/x5mZqWFZn7" target="_blank" rel="noopener">Join the community ↗</a>
      <button class="plain btn-retry">Retake quiz</button>
    </nav>`;
  if (gift.nickname) screen.querySelector('.gift h3').textContent = gift.nickname;
  screen.querySelector('.btn-retry').addEventListener('click', retakeQuiz);
  showScreen('result');
  screen.querySelector('h1').focus({ preventScroll: true });
  window.FactionShare?.mount(byId('card-actions'), gift, f);
}

function retakeQuiz() {
  if (readRecord()) byId('retake').showModal();
  else startQuiz();
}
byId('confirm-retake').addEventListener('click', e => {
  e.preventDefault();
  byId('retake').close();
  startQuiz();
});
byId('saved-result').addEventListener('click', () => {
  const gift = restoreGift();
  if (gift) showResult(gift);
  else refreshIntro();
});
byId('skip-reveal').addEventListener('click', () => byId('fate-cinematic').close());
byId('previous').addEventListener('click', () => {
  if (answered) return;
  if (currentQ > 0) {
    currentQ--;
    renderQuestion();
  } else {
    refreshIntro();
    showScreen('intro');
    document.querySelector('.start-btn').focus({ preventScroll: true });
  }
});
document.querySelectorAll('.faction').forEach(button => {
  button.addEventListener('click', () => {
    const f = factionData[button.dataset.faction];
    byId('profile-image').src = f.art;
    byId('profile-name').textContent = f.name;
    byId('profile-trait').textContent = f.trait;
    byId('profile-description').textContent = f.description;
    byId('profile-link').href = '/' + f.slug;
    byId('profile').showModal();
  });
});
window.addEventListener('pageshow', refreshIntro);
window.addEventListener('storage', refreshIntro);
document.querySelector('.start-btn').addEventListener('click', retakeQuiz);
document.querySelector('.start-btn').disabled = false;
refreshIntro();
