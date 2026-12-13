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
  const GARDEN_BY_GRADE = {
    middle: GARDEN_CARDS,
    early: {
      math: [
        { question: 'What is 2 + 3?', hint: 'Count two, then three more.', answer: '5.' },
        { question: 'What is 8 - 3?', hint: 'Count back three from eight.', answer: '5.' },
        { question: 'How many sides does a square have?', hint: 'Trace each edge.', answer: '4 sides.' },
        { question: 'What number comes after 14?', hint: 'Count one more.', answer: '15.' },
        { question: 'What is 5 + 4?', hint: 'Start at five and count four more.', answer: '9.' },
        { question: 'Which is bigger: 6 or 9?', hint: 'Count up to each number.', answer: '9.' },
        { question: 'What is half of 10?', hint: 'Share ten equally between two people.', answer: '5.' }
      ],
      science: [
        { question: 'What do plants need from the sky to grow?', hint: 'It shines in the daytime.', answer: 'Sunlight.' },
        { question: 'Which body part helps you hear?', hint: 'There is one on each side of your head.', answer: 'Your ears.' },
        { question: 'Is ice a solid or a liquid?', hint: 'It keeps its shape.', answer: 'A solid.' },
        { question: 'What do you call water falling from clouds?', hint: 'You might use an umbrella.', answer: 'Rain.' },
        { question: 'What do roots take in from soil?', hint: 'Plants need it to drink.', answer: 'Water.' },
        { question: 'Does the sun appear in the day or night?', hint: 'It lights up the sky.', answer: 'The day.' },
        { question: 'What do caterpillars grow into?', hint: 'It has wings.', answer: 'Butterflies or moths.' }
      ],
      english: [
        { question: 'Which word rhymes with sun: fun or cat?', hint: 'Listen to the ending sound.', answer: 'Fun.' },
        { question: 'What is the first letter in apple?', hint: 'Say the word slowly.', answer: 'A.' },
        { question: 'Which word names an animal: dog or jump?', hint: 'One can bark.', answer: 'Dog.' },
        { question: 'What punctuation ends a question?', hint: 'It looks like a curved hook.', answer: 'A question mark.' },
        { question: 'Which word is an action: run or blue?', hint: 'You can do it.', answer: 'Run.' },
        { question: 'What is the opposite of hot?', hint: 'Think of ice.', answer: 'Cold.' },
        { question: 'Which word rhymes with tree: bee or ball?', hint: 'Listen for the “ee” sound.', answer: 'Bee.' }
      ],
      history: [
        { question: 'Did yesterday happen before or after today?', hint: 'Think of the day before this one.', answer: 'Before today.' },
        { question: 'What does a calendar help us track?', hint: 'It shows days and months.', answer: 'Time and dates.' },
        { question: 'Is a photo from long ago a clue about the past?', hint: 'It shows what something looked like.', answer: 'Yes.' },
        { question: 'What do we call people who lived before us?', hint: 'Think of earlier generations.', answer: 'People from the past.' },
        { question: 'Does a timeline put events in order?', hint: 'It shows what happened first and next.', answer: 'Yes.' },
        { question: 'Which is older: a baby or a grandparent?', hint: 'Who has lived longer?', answer: 'A grandparent.' },
        { question: 'Can a family story teach you about the past?', hint: 'Someone can share what happened earlier.', answer: 'Yes.' }
      ]
    },
    advanced: {
      math: [
        { question: 'Solve 3x + 5 = 20. What is x?', hint: 'Subtract 5, then divide by 3.', answer: 'x = 5.' },
        { question: 'What is the slope through (0, 1) and (2, 5)?', hint: 'Divide change in y by change in x.', answer: '2.' },
        { question: 'Factor x² + 5x + 6.', hint: 'Find two numbers that multiply to 6 and add to 5.', answer: '(x + 2)(x + 3).' },
        { question: 'What is 15% of 80?', hint: 'Find 10% and 5%, then add.', answer: '12.' },
        { question: 'Solve x/4 = 7. What is x?', hint: 'Multiply both sides by 4.', answer: '28.' },
        { question: 'A right triangle has legs 6 and 8. What is its hypotenuse?', hint: 'Use a² + b² = c².', answer: '10.' },
        { question: 'What is the median of 2, 4, 9, 11, 15?', hint: 'Find the middle value in order.', answer: '9.' }
      ],
      science: [
        { question: 'Which organelle makes most of a cell’s ATP?', hint: 'It releases energy from food.', answer: 'The mitochondrion.' },
        { question: 'What is the chemical formula for water?', hint: 'Two hydrogen atoms and one oxygen atom.', answer: 'H₂O.' },
        { question: 'What variable does a scientist deliberately change?', hint: 'It is not the measured outcome.', answer: 'The independent variable.' },
        { question: 'What force keeps planets in orbit?', hint: 'Masses attract one another.', answer: 'Gravity.' },
        { question: 'What is an atom’s center called?', hint: 'It contains protons and neutrons.', answer: 'The nucleus.' },
        { question: 'What process lets plants turn light into sugar?', hint: 'It uses sunlight, water, and carbon dioxide.', answer: 'Photosynthesis.' },
        { question: 'What is the pH of a neutral solution?', hint: 'It sits between acids and bases.', answer: '7.' }
      ],
      english: [
        { question: 'What is the central claim of an essay called?', hint: 'The rest of the essay supports it.', answer: 'The thesis.' },
        { question: 'What literary device compares two things using “like” or “as”?', hint: 'It is not a metaphor.', answer: 'A simile.' },
        { question: 'What is evidence in an argument?', hint: 'It gives reasons to believe a claim.', answer: 'Facts, examples, or quotations that support a claim.' },
        { question: 'What is a counterargument?', hint: 'It challenges the main claim.', answer: 'An opposing argument or viewpoint.' },
        { question: 'What does tone describe in writing?', hint: 'Think of the writer’s attitude.', answer: 'The writer’s attitude toward the subject.' },
        { question: 'What does “infer” mean when reading?', hint: 'Use clues plus what you know.', answer: 'Draw a conclusion from evidence.' },
        { question: 'What is a theme in a story?', hint: 'It is a broader idea, not a plot event.', answer: 'A central idea or message.' }
      ],
      history: [
        { question: 'Is an eyewitness letter a primary or secondary source?', hint: 'The writer observed the event.', answer: 'A primary source.' },
        { question: 'What is historical context?', hint: 'Look at conditions around an event.', answer: 'The circumstances and ideas of the time.' },
        { question: 'Why compare multiple accounts of an event?', hint: 'One account may leave something out.', answer: 'To check details and perspectives.' },
        { question: 'What is a secondary source?', hint: 'It analyzes or explains earlier evidence.', answer: 'A later interpretation of an event or primary sources.' },
        { question: 'What does chronology mean?', hint: 'Think of a timeline.', answer: 'The order in which events happened.' },
        { question: 'What can bias affect in a historical account?', hint: 'Consider what the author emphasizes.', answer: 'Which details or viewpoints are presented.' },
        { question: 'Why check the date of a source?', hint: 'Time can affect what a writer knew.', answer: 'To understand when it was made and its context.' }
      ]
    }
  };
  Object.entries({
    math: [
      { question: 'What is 2/3 + 1/3?', hint: 'The denominators match.', answer: '1 whole.' },
      { question: 'What is 6 × 7?', hint: 'Count six groups of seven.', answer: '42.' }
    ],
    science: [
      { question: 'What is the process of water vapor becoming liquid?', hint: 'It is the reverse of evaporation.', answer: 'Condensation.' },
      { question: 'What gas do people breathe in to survive?', hint: 'It is in the air.', answer: 'Oxygen.' }
    ],
    english: [
      { question: 'What is a noun?', hint: 'Think of a person, place, or thing.', answer: 'A word that names a person, place, thing, or idea.' },
      { question: 'What does a question mark show?', hint: 'It appears at the end of a sentence.', answer: 'That the sentence asks a question.' }
    ],
    history: [
      { question: 'What is a primary source?', hint: 'It comes from someone there at the time.', answer: 'A firsthand record from the time being studied.' },
      { question: 'Why might two witnesses describe an event differently?', hint: 'They may have seen different parts.', answer: 'They had different viewpoints or information.' }
    ]
  }).forEach(([subject, cards]) => GARDEN_CARDS[subject].push(...cards));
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
  let gardenCards = GARDEN_CARDS.math;
  let gardenNumber = 0;
  let previousFirstQuestion = '';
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
    gardenCards = GARDEN_BY_GRADE[globalThis.SCHOOL_GRADE?.band() || 'middle'][subject];
    gardenQueue = gardenCards.map((_, index) => index);
    for (let index = gardenQueue.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [gardenQueue[index], gardenQueue[other]] = [gardenQueue[other], gardenQueue[index]];
    }
    if (gardenCards[gardenQueue[0]].question === previousFirstQuestion) [gardenQueue[0], gardenQueue[1]] = [gardenQueue[1], gardenQueue[0]];
    previousFirstQuestion = gardenCards[gardenQueue[0]].question;
    gardenQueue.length = 5;
    gardenNumber = 0;
    gardenAttempts = 0;
    gardenRevealed = false;
    $('#gardenFeedback').textContent = 'Think of an answer, then reveal it when you are ready.';
    renderGarden();
  }

  function renderGarden() {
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
    const card = gardenCards[cardIndex];
    $('#gardenCardNumber').textContent = `CARD ${gardenNumber + 1} OF 5`;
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
    if (!retry) gardenNumber += 1;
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
    globalThis.addEventListener('schoolgradechange', resetGarden);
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
