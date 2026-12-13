import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const script = readFileSync(new URL('../extra-games.js', import.meta.url), 'utf8');

function createGame(storage = new Map(), band = 'middle') {
  class Element {
    constructor(dataset = {}) {
      this.dataset = dataset;
      this.hidden = false;
      this.textContent = '';
      this.innerHTML = '';
      this.value = '';
      this.children = [];
      this.attributes = {};
      this.listeners = {};
      this.classes = new Set();
      this.classList = { add: name => this.classes.add(name) };
    }
    addEventListener(type, listener) { this.listeners[type] = listener; }
    setAttribute(name, value) { this.attributes[name] = value; }
    append(...children) { this.children.push(...children); }
    replaceChildren() { this.children = []; }
    click() { return this.listeners.click?.(); }
    change() { return this.listeners.change?.(); }
  }
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  const elements = Object.fromEntries(ids.map(id => [id, new Element()]));
  elements.gardenSubject.value = 'math';
  const colorButtons = ['sage', 'lavender', 'peach'].map(color => new Element({ color }));
  const sceneButtons = ['meadow', 'stars', 'ocean'].map(scene => new Element({ scene }));
  const document = {
    hidden: false,
    querySelector: selector => elements[selector.slice(1)],
    querySelectorAll: selector => {
      if (selector === '#calmColorChoices button') return colorButtons;
      if (selector === '#calmSceneChoices button') return sceneButtons;
      if (selector === '#detectiveOptions .detective-option') return elements.detectiveOptions.children;
      return [];
    },
    createElement: () => new Element(),
    addEventListener: () => {}
  };
  const localStorage = { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) };
  const context = vm.createContext({ document, localStorage, SCHOOL_GRADE: { band: () => band }, addEventListener: () => {}, setInterval: () => 1, clearInterval: () => {} });
  vm.runInContext(script, context, { filename: 'extra-games.js' });
  const game = context.SCHOOL_EXTRA_GAMES;
  game.init();
  return { game, elements, colorButtons, sceneButtons, storage, context };
}

test('all three activities are present and their script loads', () => {
  for (const game of ['flashcards', 'sources', 'calmspace']) {
    assert.match(html, new RegExp(`data-game="${game}"`));
    assert.match(html, new RegExp(`data-game-panel="${game}"`));
  }
  assert.ok(html.indexOf('grade.js?v=28') < html.indexOf('extra-games.js?v=29'));
  assert.ok(html.indexOf('extra-games.js?v=29') < html.indexOf('app.js?v=28'));
  assert.ok(createGame().game);
});

test('facts, extra activities, and the main browser script share a page safely', () => {
  const { context } = createGame();
  const facts = readFileSync(new URL('../facts.js', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  vm.runInContext(facts, context, { filename: 'facts.js' });
  vm.runInContext(app.slice(0, app.lastIndexOf("$$('.tab').forEach")), context, { filename: 'app.js' });
  assert.equal(vm.runInContext("lookupVerifiedFact('What percent of high school students feel sad?').year", context), 2025);
});

test('quest questions follow the selected grade band', () => {
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const data = app.slice(app.indexOf('const QUESTS_BY_GRADE ='), app.indexOf('let mood ='));
  const early = vm.createContext({ SCHOOL_GRADE: { band: () => 'early' } });
  const advanced = vm.createContext({ SCHOOL_GRADE: { band: () => 'advanced' } });
  vm.runInContext(data, early);
  vm.runInContext(data, advanced);
  assert.match(vm.runInContext('TUTOR_QUESTS[0].prompt', early), /smooth stones/);
  assert.match(vm.runInContext('TUTOR_QUESTS[0].prompt', advanced), /4x/);
});

test('flashcard hints, answers, retries, and flowers work together', () => {
  const { game, elements: e } = createGame();
  game.reset('flashcards');
  assert.ok(e.gardenQuestion.textContent.length > 0);
  assert.match(e.gardenProgress.textContent, /0 of 5/);
  e.gardenShowHint.click();
  assert.equal(e.gardenHint.hidden, false);
  e.gardenReveal.click();
  assert.equal(e.gardenAnswer.hidden, false);
  e.gardenTryAgain.click();
  assert.match(e.gardenProgress.textContent, /1 of 5/);
  assert.match(e.gardenFeedback.textContent, /come back later/);
  for (let turn = 0; turn < 6; turn++) { e.gardenReveal.click(); e.gardenGotIt.click(); }
  assert.match(e.gardenQuestion.textContent, /garden is blooming/);
  assert.match(e.gardenProgress.textContent, /5 of 5/);
  e.gardenSubject.value = 'science'; e.gardenSubject.change();
  assert.ok(e.gardenQuestion.textContent.length > 0);
  assert.match(e.gardenProgress.textContent, /0 of 5/);
});

test('flashcards change by grade and a fresh garden starts with a new question', () => {
  const early = createGame(new Map(), 'early');
  early.game.reset('flashcards');
  const first = early.elements.gardenQuestion.textContent;
  early.game.reset('flashcards');
  assert.notEqual(early.elements.gardenQuestion.textContent, first);
  const advanced = createGame(new Map(), 'advanced');
  advanced.game.reset('flashcards');
  assert.notEqual(advanced.elements.gardenQuestion.textContent, first);
});

test('every subject draws 15 different cards before repeating, even after reopening', () => {
  for (const band of ['early', 'middle', 'advanced']) {
    for (const subject of ['math', 'science', 'english', 'history']) {
      const storage = new Map();
      const seen = new Set();
      let lastRound = new Set();
      for (let round = 0; round < 4; round++) {
        const { game, elements: e } = createGame(storage, band);
        e.gardenSubject.value = subject;
        game.reset('flashcards');
        const current = new Set();
        for (let card = 0; card < 5; card++) {
          const question = e.gardenQuestion.textContent;
          assert.ok(!current.has(question), `${band} ${subject} repeated in one round`);
          if (round < 3) assert.ok(!seen.has(question), `${band} ${subject} repeated before all cards appeared`);
          if (round === 3) assert.ok(!lastRound.has(question), `${band} ${subject} repeated the previous round`);
          current.add(question);
          seen.add(question);
          e.gardenReveal.click();
          e.gardenGotIt.click();
        }
        lastRound = current;
      }
      assert.equal(seen.size, 15, `${band} ${subject} needs 15 distinct cards`);
    }
  }
});

test('source clues reveal an explanation and the original source', () => {
  const { game, elements: e } = createGame();
  game.reset('sources');
  assert.equal(e.detectiveOptions.children.length, 2);
  e.detectiveOptions.children[1].click();
  assert.equal(e.detectiveFeedback.hidden, false);
  assert.match(e.detectiveExplanation.textContent, /2025/);
  assert.match(e.detectiveSource.href, /cdc\.gov/);
  e.detectiveNext.click();
  assert.match(e.detectiveRound.textContent, /CLUE 2/);
  e.detectiveOptions.children[1].click();
  assert.match(e.detectiveExplanation.textContent, /39\.7%/);
});

test('calm colors and scenes persist, while sound starts off', () => {
  const storage = new Map();
  const first = createGame(storage);
  first.colorButtons[1].click();
  first.sceneButtons[2].click();
  assert.match(first.elements.calmPreview.className, /scene-ocean color-lavender/);
  assert.equal(first.elements.calmSoundToggle.attributes['aria-pressed'], undefined);
  const reopened = createGame(storage);
  assert.match(reopened.elements.calmPreview.className, /scene-ocean color-lavender/);
  reopened.game.reset('calmspace');
  assert.match(reopened.elements.calmPreview.className, /scene-meadow color-sage/);
});

test('soft chimes require a click and stop cleanly', async () => {
  const { elements: e, context, game } = createGame();
  context.AudioContext = class {
    constructor() { this.currentTime = 0; this.destination = {}; }
    resume() { return Promise.resolve(); }
    close() { return Promise.resolve(); }
    createOscillator() { return { frequency: {}, connect() {}, start() {}, stop() {} }; }
    createGain() { return { gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; }
  };
  assert.equal(e.calmSoundToggle.textContent, '');
  await e.calmSoundToggle.click();
  assert.equal(e.calmSoundToggle.attributes['aria-pressed'], 'true');
  game.stopSound();
  assert.equal(e.calmSoundToggle.attributes['aria-pressed'], 'false');
});
