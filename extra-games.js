// Extra activities are kept in one private scope so they cannot collide with the main app.
globalThis.SCHOOL_EXTRA_GAMES = (() => {
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const GARDEN_CARDS = {
    math: [
      { question: 'What is 3/4 + 1/4?', hint: 'The denominators already match.', answer: '1 whole, because 4/4 = 1.' },
      { question: 'Solve 2x + 6 = 14. What is x?', hint: 'Subtract 6, then divide by 2.', answer: 'x = 4. Check: 2(4) + 6 = 14.' },
      { question: 'A rectangle is 5 units long and 3 units wide. What is its area?', hint: 'Multiply length by width.', answer: '15 square units.' },
      { question: 'What is 25% of 20?', hint: '25% is one quarter.', answer: '5.' },
      { question: 'What is the mean of 2, 4, and 6?', hint: 'Add the values, then divide by 3.', answer: '4.' }
    ],
    science: [
      { question: 'What is it called when liquid water turns into water vapor?', hint: 'The change starts with a liquid.', answer: 'Evaporation.' },
      { question: 'What do plants use sunlight to make during photosynthesis?', hint: 'Think of food stored as chemical energy.', answer: 'Sugar (glucose).' },
      { question: 'Is water vapor a solid, liquid, or gas?', hint: 'It spreads through the air.', answer: 'A gas.' },
      { question: 'What force pulls objects toward Earth?', hint: 'It gives objects weight.', answer: 'Gravity.' },
      { question: 'In an experiment, what is the independent variable?', hint: 'It is the factor you choose to change.', answer: 'The variable the experimenter changes.' }
    ],
    english: [
      { question: 'In “The bright moon rose,” which word describes the moon?', hint: 'Look right before “moon.”', answer: 'Bright. It is an adjective.' },
      { question: 'Is “Time is a thief” a metaphor or a simile?', hint: 'A simile usually uses “like” or “as.”', answer: 'A metaphor.' },
      { question: 'What is the main claim of an essay called?', hint: 'It often appears near the beginning.', answer: 'The thesis.' },
      { question: 'What does “they’re” mean?', hint: 'It is a contraction.', answer: 'They are.' },
      { question: 'What could support a claim in an essay?', hint: 'Think of a specific detail a reader can check.', answer: 'Evidence, such as a relevant fact, example, or quotation.' }
    ],
    history: [
      { question: 'Is a diary written during an event a primary or secondary source?', hint: 'The writer was there at the time.', answer: 'A primary source.' },
      { question: 'Is a textbook explaining an earlier event usually a primary or secondary source?', hint: 'It was written later to explain the event.', answer: 'A secondary source.' },
      { question: 'What does a timeline help you see?', hint: 'It puts events in order.', answer: 'When events happened and how they relate in time.' },
      { question: 'What might bias in a source mean?', hint: 'Consider whether it favors one side.', answer: 'A viewpoint that may shape which facts are included or emphasized.' },
      { question: 'How can you check a historical claim?', hint: 'One source may miss something.', answer: 'Compare it with other reliable sources and their evidence.' }
    ]
  };
  const SOURCE_CLUES = [
    {
      question: 'Which source best checks the claim “33.3% of U.S. high school students reported persistent sadness or hopelessness in 2025”?',
      options: ['A CDC report using the 2025 Youth Risk Behavior Survey', 'A CDC report using the 2023 Youth Risk Behavior Survey'], correct: 0,
      explanation: 'The claim says 2025, so the survey year must match. The CDC’s 2025 report gives 33.3% for persistent feelings during the past 12 months.',
      url: 'https://www.cdc.gov/mmwr/volumes/75/su/su7501a4.htm', source: 'CDC 2025 report'
    },
    {
      question: 'A post says “39.7% in 2023.” Where should you check that exact number?',
      options: ['An undated social post repeating the number', 'The CDC’s 2023 survey report with its results table'], correct: 1,
      explanation: 'The CDC’s 2023 report provides the original result and explains what was measured. It reports 39.7%.',
      url: 'https://www.cdc.gov/mmwr/volumes/73/su/su7304a9.htm', source: 'CDC 2023 report'
    },
    {
      question: 'Someone says the survey means students “felt sad all the time.” What should you check?',
      options: ['The question and definition in the CDC report', 'Only the headline in a repost'], correct: 0,
      explanation: 'The survey asks about persistent sadness or hopelessness during the past year. Checking the source’s wording helps avoid changing its meaning.',
      url: 'https://www.cdc.gov/mmwr/volumes/75/su/su7501a4.htm', source: 'CDC 2025 report'
    }
  ];
  const CALM_KEY = 'schools-helper-calm-space-v1';
  const COLORS = ['sage', 'lavender', 'peach'];
  const SCENES = ['meadow', 'stars', 'ocean'];
  let gardenQueue = [];
  let gardenAttempts = 0;
  let gardenRevealed = false;
  let detectiveIndex = 0;
  let detectiveAnswered = false;
  let calmStorageAvailable = true;
  let calmChoices = loadCalmChoices();
  let soundContext = null;
  let soundInterval = null;
  let initialized = false;

  function loadCalmChoices() {
    try {
      const stored = JSON.parse(localStorage.getItem(CALM_KEY) || '{}');
      return { color: COLORS.includes(stored.color) ? stored.color : 'sage', scene: SCENES.includes(stored.scene) ? stored.scene : 'meadow' };
    } catch { calmStorageAvailable = false; return { color: 'sage', scene: 'meadow' }; }
  }

  function saveCalmChoices() {
    try { localStorage.setItem(CALM_KEY, JSON.stringify(calmChoices)); calmStorageAvailable = true; return true; }
    catch { calmStorageAvailable = false; $('#calmSoundStatus').textContent = 'Your choices will last for this visit only. Browser storage is unavailable.'; return false; }
  }

  function resetGarden() {
    const subject = $('#gardenSubject').value;
    gardenQueue = GARDEN_CARDS[subject].map((_, index) => index);
    gardenAttempts = 0;
    gardenRevealed = false;
    $('#gardenFeedback').textContent = 'Think of an answer, then reveal it when you are ready.';
    renderGarden();
  }

  function renderGarden() {
    const subject = $('#gardenSubject').value;
    const blooms = Math.min(gardenAttempts, 5);
    $('#gardenProgress').textContent = `${blooms} of 5 flowers`;
    $('#gardenBed').innerHTML = Array.from({ length: 5 }, (_, index) => `<span class="garden-flower${index < blooms ? ' grown' : ''}" aria-hidden="true"><i class="flower-head">✿</i><i class="flower-stem"></i></span>`).join('');
    $('#gardenBed').setAttribute('aria-label', `Your garden has ${blooms} of 5 flowers`);
    const cardIndex = gardenQueue[0];
    if (cardIndex === undefined) {
      $('#gardenCardNumber').textContent = 'GARDEN COMPLETE';
      $('#gardenQuestion').textContent = 'Your garden is blooming!';
      $('#gardenHint').hidden = true; $('#gardenAnswer').hidden = true;
      $('#gardenShowHint').hidden = true; $('#gardenReveal').hidden = true;
      $('#gardenTryAgain').hidden = true; $('#gardenGotIt').hidden = true;
      $('#gardenFeedback').textContent = 'You practiced every card. Choose another subject or Start fresh to grow another garden.';
      return;
    }
    const card = GARDEN_CARDS[subject][cardIndex];
    $('#gardenCardNumber').textContent = `CARD ${cardIndex + 1} OF 5`;
    $('#gardenQuestion').textContent = card.question;
    $('#gardenHint').textContent = `Hint: ${card.hint}`;
    $('#gardenHint').hidden = true;
    $('#gardenAnswer').textContent = `Answer: ${card.answer}`;
    $('#gardenAnswer').hidden = !gardenRevealed;
    $('#gardenShowHint').hidden = gardenRevealed;
    $('#gardenReveal').hidden = gardenRevealed;
    $('#gardenTryAgain').hidden = !gardenRevealed;
    $('#gardenGotIt').hidden = !gardenRevealed;
  }

  function revealGardenAnswer() {
    gardenRevealed = true;
    $('#gardenAnswer').hidden = false;
    $('#gardenShowHint').hidden = true;
    $('#gardenReveal').hidden = true;
    $('#gardenTryAgain').hidden = false;
    $('#gardenGotIt').hidden = false;
    $('#gardenFeedback').textContent = 'Choose Got it, or put this card back to practice again. Either choice grows your garden.';
  }

  function finishGardenAttempt(retry) {
    const cardIndex = gardenQueue.shift();
    if (cardIndex === undefined) return;
    if (retry) gardenQueue.push(cardIndex);
    gardenAttempts += 1;
    gardenRevealed = false;
    $('#gardenFeedback').textContent = retry ? 'Nice practice. This card will come back later.' : 'Nice work. Your garden grew.';
    renderGarden();
  }

  function resetDetective() { detectiveIndex = 0; detectiveAnswered = false; renderDetective(); }

  function renderDetective() {
    const clue = SOURCE_CLUES[detectiveIndex];
    $('#detectiveRound').textContent = `CLUE ${detectiveIndex + 1} OF ${SOURCE_CLUES.length}`;
    $('#detectiveQuestion').textContent = clue.question;
    $('#detectiveFeedback').hidden = true;
    $('#detectiveNext').hidden = true;
    $('#detectiveNext').textContent = detectiveIndex === SOURCE_CLUES.length - 1 ? 'Play again' : 'Next clue';
    const host = $('#detectiveOptions'); host.replaceChildren();
    clue.options.forEach((label, index) => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'detective-option'; button.textContent = label;
      button.addEventListener('click', () => chooseSource(index)); host.append(button);
    });
  }

  function chooseSource(index) {
    if (detectiveAnswered) return;
    detectiveAnswered = true;
    const clue = SOURCE_CLUES[detectiveIndex];
    $$('#detectiveOptions .detective-option').forEach((button, optionIndex) => {
      button.disabled = true;
      if (optionIndex === clue.correct) button.classList.add('best-source');
      else if (optionIndex === index) button.classList.add('other-source');
    });
    $('#detectiveExplanation').textContent = `${index === clue.correct ? 'Good choice. ' : 'Good question to check. '}${clue.explanation}`;
    const source = $('#detectiveSource'); source.href = clue.url; source.textContent = `Read ${clue.source} ↗`;
    $('#detectiveFeedback').hidden = false;
    $('#detectiveNext').hidden = false;
  }

  function nextDetective() {
    if (!detectiveAnswered) return;
    if (detectiveIndex === SOURCE_CLUES.length - 1) { resetDetective(); return; }
    detectiveIndex += 1; detectiveAnswered = false; renderDetective();
  }

  function applyCalmChoices() {
    const preview = $('#calmPreview');
    preview.className = `calm-preview scene-${calmChoices.scene} color-${calmChoices.color}`;
    preview.setAttribute('aria-label', `Calm ${calmChoices.scene} with ${calmChoices.color} colors`);
    $$('#calmColorChoices button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.color === calmChoices.color)));
    $$('#calmSceneChoices button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.scene === calmChoices.scene)));
  }

  function playChime() {
    if (!soundContext) return;
    const now = soundContext.currentTime;
    [523.25, 659.25].forEach((frequency, index) => {
      const oscillator = soundContext.createOscillator();
      const gain = soundContext.createGain();
      oscillator.type = 'sine'; oscillator.frequency.value = frequency;
      oscillator.connect(gain); gain.connect(soundContext.destination);
      const start = now + index * 0.2;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.012, start + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.6);
      oscillator.start(start); oscillator.stop(start + 1.7);
    });
  }

  async function toggleSound() {
    if (soundContext) { stopSound(); return; }
    const AudioContextClass = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioContextClass) { $('#calmSoundStatus').textContent = 'Sound is unavailable in this browser. Colors and scenes still work.'; return; }
    try {
      const context = new AudioContextClass();
      soundContext = context;
      await context.resume();
      if (soundContext !== context) return;
      playChime();
      soundInterval = setInterval(playChime, 5000);
      $('#calmSoundToggle').textContent = 'Stop soft chimes';
      $('#calmSoundToggle').setAttribute('aria-pressed', 'true');
      $('#calmSoundStatus').textContent = 'Soft chimes are playing quietly. They stop when you leave this activity.';
    } catch { stopSound(); $('#calmSoundStatus').textContent = 'Sound could not start in this browser. Colors and scenes still work.'; }
  }

  function stopSound() {
    if (soundInterval) clearInterval(soundInterval);
    soundInterval = null;
    if (soundContext) soundContext.close().catch(() => {});
    soundContext = null;
    const button = $('#calmSoundToggle');
    if (button) { button.textContent = 'Play soft chimes'; button.setAttribute('aria-pressed', 'false'); }
    const status = $('#calmSoundStatus');
    if (status) status.textContent = calmStorageAvailable ? 'Sound is off. Your choices stay on this device.' : 'Sound is off. Your choices will last for this visit only.';
  }

  function resetCalmSpace() {
    stopSound();
    calmChoices = { color: 'sage', scene: 'meadow' };
    applyCalmChoices(); saveCalmChoices();
  }

  function init() {
    if (initialized) return;
    initialized = true;
    $('#gardenSubject').addEventListener('change', resetGarden);
    $('#gardenShowHint').addEventListener('click', () => { $('#gardenHint').hidden = false; });
    $('#gardenReveal').addEventListener('click', revealGardenAnswer);
    $('#gardenTryAgain').addEventListener('click', () => finishGardenAttempt(true));
    $('#gardenGotIt').addEventListener('click', () => finishGardenAttempt(false));
    $('#detectiveNext').addEventListener('click', nextDetective);
    $$('#calmColorChoices button').forEach(button => button.addEventListener('click', () => { calmChoices.color = button.dataset.color; applyCalmChoices(); saveCalmChoices(); }));
    $$('#calmSceneChoices button').forEach(button => button.addEventListener('click', () => { calmChoices.scene = button.dataset.scene; applyCalmChoices(); saveCalmChoices(); }));
    $('#calmSoundToggle').addEventListener('click', toggleSound);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stopSound(); });
    globalThis.addEventListener('pagehide', stopSound);
    applyCalmChoices();
    if (!calmStorageAvailable) $('#calmSoundStatus').textContent = 'Sound is off. Your choices will last for this visit only.';
  }

  function reset(game) {
    if (game === 'flashcards') resetGarden();
    else if (game === 'sources') resetDetective();
    else if (game === 'calmspace') resetCalmSpace();
  }

  function open(game) { if (game === 'calmspace') applyCalmChoices(); }

  return { init, open, reset, stopSound };
})();
