import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const script = readFileSync(new URL('../appearance.js', import.meta.url), 'utf8');

function createAppearance(storage = new Map()) {
  function element(dataset = {}) {
    return {
      dataset, attributes: {}, listeners: {}, textContent: '', open: false,
      addEventListener(type, listener) { this.listeners[type] = listener; },
      setAttribute(name, value) { this.attributes[name] = value; },
      click() { this.listeners.click?.(); },
      input(value) { this.value = value; this.listeners.input?.(); },
      showModal() { this.open = true; }, close() { this.open = false; }
    };
  }
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  const elements = Object.fromEntries(ids.map(id => [id, element()]));
  const backgrounds = ['default', 'sky', 'lilac', 'peach', 'custom'].map(background => element({ background }));
  const accents = ['forest', 'blue', 'purple', 'coral', 'custom'].map(accent => element({ accent }));
  const properties = {};
  const document = {
    documentElement: { dataset: {}, style: { setProperty: (name, value) => { properties[name] = value; } } },
    querySelector: selector => elements[selector.slice(1)],
    querySelectorAll: selector => selector === '#backgroundChoices button' ? backgrounds : accents
  };
  const localStorage = { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) };
  const context = vm.createContext({ document, localStorage, addEventListener: () => {} });
  vm.runInContext(script, context);
  return { appearance: context.SCHOOL_APPEARANCE, document, elements, backgrounds, accents, properties };
}

test('appearance choices are saved in one browser and another browser stays default', () => {
  const firstStorage = new Map();
  const first = createAppearance(firstStorage);
  assert.equal(first.document.documentElement.dataset.background, 'default');
  assert.equal(first.document.documentElement.dataset.accent, 'forest');
  first.elements.openAppearance.click();
  assert.equal(first.elements.appearanceDialog.open, true);
  first.backgrounds[1].click();
  first.accents[1].click();
  assert.equal(first.document.documentElement.dataset.background, 'sky');
  assert.equal(first.document.documentElement.dataset.accent, 'blue');
  assert.equal(first.backgrounds[1].attributes['aria-pressed'], 'true');
  assert.match(first.elements.appearanceStatus.textContent, /Saved/);
  const reopened = createAppearance(firstStorage);
  assert.equal(reopened.document.documentElement.dataset.background, 'sky');
  assert.equal(reopened.document.documentElement.dataset.accent, 'blue');
  const otherVisitor = createAppearance(new Map());
  assert.equal(otherVisitor.document.documentElement.dataset.background, 'default');
  assert.equal(otherVisitor.document.documentElement.dataset.accent, 'forest');
  reopened.elements.resetAppearance.click();
  assert.equal(createAppearance(firstStorage).document.documentElement.dataset.background, 'default');
});

test('custom color combinations persist locally and reset cleanly', () => {
  const storage = new Map();
  const first = createAppearance(storage);
  first.elements.customBackground.input('#101820');
  first.elements.customPanel.input('#f0c0a0');
  first.elements.customAccent.input('#ffff00');
  assert.equal(first.document.documentElement.dataset.background, 'custom');
  assert.equal(first.document.documentElement.dataset.accent, 'custom');
  assert.equal(first.properties['--custom-background'], '#101820');
  assert.equal(first.properties['--custom-page-ink'], '#ffffff');
  assert.equal(first.properties['--custom-accent-text'], '#23352f');
  assert.notEqual(first.properties['--custom-readable-accent'], '#ffff00');
  const reopened = createAppearance(storage);
  assert.equal(reopened.elements.customBackground.value, '#101820');
  assert.equal(reopened.elements.customPanel.value, '#f0c0a0');
  assert.equal(reopened.elements.customAccent.value, '#ffff00');
  assert.equal(reopened.document.documentElement.dataset.accent, 'custom');
  assert.equal(createAppearance(new Map()).document.documentElement.dataset.background, 'default');
  reopened.elements.resetAppearance.click();
  assert.equal(createAppearance(storage).document.documentElement.dataset.background, 'default');
});

test('invalid saved choices fall back to the default colors', () => {
  const storage = new Map([['schools-helper-appearance-v1', '{"background":"unknown","accent":"orange","customAccent":"bad"}']]);
  const appearance = createAppearance(storage);
  assert.equal(appearance.document.documentElement.dataset.background, 'default');
  assert.equal(appearance.document.documentElement.dataset.accent, 'forest');
  assert.equal(appearance.elements.customAccent.value, '#244b42');
});
