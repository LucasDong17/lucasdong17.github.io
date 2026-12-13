import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const script = readFileSync(new URL('../appearance.js', import.meta.url), 'utf8');

function createAppearance(storage = new Map()) {
  function element(dataset = {}) {
    return {
      dataset, attributes: {}, listeners: {}, textContent: '', open: false, children: [], style: {},
      addEventListener(type, listener) { this.listeners[type] = listener; },
      setAttribute(name, value) { this.attributes[name] = value; },
      removeAttribute(name) { delete this.attributes[name]; if (name === 'src') this.src = ''; },
      replaceChildren() { this.children = []; },
      append(child) { this.children.push(child); },
      click() { this.listeners.click?.(); },
      change(file) { this.files = file ? [file] : []; return this.listeners.change?.({ currentTarget: this }); },
      input(value) { this.value = value; this.listeners.input?.(); },
      showModal() { this.open = true; }, close() { this.open = false; }
    };
  }
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  const elements = Object.fromEntries(ids.map(id => [id, element()]));
  const backgrounds = ['default', 'sky', 'lilac', 'peach', 'custom', 'galaxy', 'image'].map(background => element({ background }));
  const themes = ['default', 'galaxy', 'ocean', 'garden', 'sunset', 'mine'].map(theme => element({ theme }));
  const accents = ['forest', 'blue', 'purple', 'coral', 'custom'].map(accent => element({ accent }));
  const emojis = ['none', 'stars', 'flowers', 'school', 'space', 'hearts', 'ocean', 'nature', 'music', 'animals', 'treats'].map(emoji => element({ emoji }));
  const fonts = ['default', 'rounded', 'storybook', 'simple', 'bubbly', 'friendly', 'handwritten', 'modern', 'typewriter'].map(font => element({ font }));
  const properties = {};
  const document = {
    documentElement: { dataset: {}, style: { setProperty: (name, value) => { properties[name] = value; } } },
    querySelector: selector => elements[selector.slice(1)],
    querySelectorAll: selector => ({ '#backgroundChoices button': backgrounds, '#accentChoices button': accents, '#emojiChoices button': emojis, '#fontChoices button': fonts, '#themeChoices button': themes })[selector] || [],
    createElement: tag => tag === 'canvas' ? {
      width: 0, height: 0,
      getContext: () => ({ fillRect() {}, drawImage() {}, fillStyle: '' }),
      toDataURL: () => 'data:image/jpeg;base64,QUJDRA=='
    } : element()
  };
  const localStorage = { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key) };
  class FileReader { readAsDataURL() { this.result = 'data:image/png;base64,QUJDRA=='; this.onload(); } }
  class Image { width = 1600; height = 1200; set src(value) { this.value = value; this.onload(); } }
  const context = vm.createContext({ document, localStorage, FileReader, Image, addEventListener: () => {} });
  vm.runInContext(script, context);
  return { appearance: context.SCHOOL_APPEARANCE, document, elements, backgrounds, accents, emojis, fonts, themes, properties };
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

test('a background image stays in one browser and can be removed', async () => {
  const storage = new Map();
  const first = createAppearance(storage);
  await first.elements.backgroundImageInput.change({ type: 'image/png', size: 1024 });
  assert.equal(first.document.documentElement.dataset.background, 'image');
  assert.equal(first.elements.backgroundImagePreview.hidden, false);
  assert.match(first.properties['--uploaded-background-image'], /^url\("data:image\/jpeg;base64,/);
  assert.equal(first.backgrounds[6].attributes['aria-pressed'], 'true');
  first.backgrounds[1].click();
  assert.equal(first.document.documentElement.dataset.background, 'sky');
  first.backgrounds[6].click();
  assert.equal(first.document.documentElement.dataset.background, 'image');
  const reopened = createAppearance(storage);
  assert.equal(reopened.document.documentElement.dataset.background, 'image');
  assert.equal(reopened.elements.backgroundImagePreview.hidden, false);
  const otherVisitor = createAppearance(new Map());
  assert.equal(otherVisitor.document.documentElement.dataset.background, 'default');
  assert.equal(otherVisitor.elements.backgroundImagePreview.hidden, true);
  reopened.elements.removeBackgroundImage.click();
  assert.equal(reopened.document.documentElement.dataset.background, 'default');
  assert.equal(storage.has('schools-helper-background-image-v1'), false);
  assert.equal(createAppearance(storage).elements.backgroundImagePreview.hidden, true);
});

test('Galaxy changes the whole look and My theme restores a personal mix', () => {
  const storage = new Map();
  const first = createAppearance(storage);
  assert.equal(first.themes[5].disabled, true);
  first.themes[1].click();
  assert.equal(first.document.documentElement.dataset.theme, 'galaxy');
  assert.equal(first.document.documentElement.dataset.background, 'galaxy');
  assert.equal(first.document.documentElement.dataset.accent, 'custom');
  assert.equal(first.document.documentElement.dataset.font, 'modern');
  assert.equal(first.elements.emojiBackdrop.children[0].textContent, '🪐');
  first.fonts[4].click();
  first.accents[1].click();
  assert.equal(first.document.documentElement.dataset.theme, 'custom');
  first.elements.saveMyTheme.click();
  assert.equal(first.themes[5].disabled, false);
  assert.equal(first.document.documentElement.dataset.theme, 'mine');
  first.themes[2].click();
  assert.equal(first.document.documentElement.dataset.background, 'sky');
  first.themes[5].click();
  assert.equal(first.document.documentElement.dataset.background, 'galaxy');
  assert.equal(first.document.documentElement.dataset.accent, 'blue');
  assert.equal(first.document.documentElement.dataset.font, 'bubbly');
  const reopened = createAppearance(storage);
  assert.equal(reopened.document.documentElement.dataset.theme, 'mine');
  assert.equal(reopened.document.documentElement.dataset.background, 'galaxy');
  assert.equal(createAppearance(new Map()).document.documentElement.dataset.theme, 'default');
});

test('background upload rejects unsupported and oversized files', async () => {
  const appearance = createAppearance();
  await appearance.elements.backgroundImageInput.change({ type: 'image/svg+xml', size: 500 });
  assert.match(appearance.elements.backgroundImageStatus.textContent, /PNG/);
  assert.equal(appearance.document.documentElement.dataset.background, 'default');
  await appearance.elements.backgroundImageInput.change({ type: 'image/png', size: 9 * 1024 * 1024 });
  assert.match(appearance.elements.backgroundImageStatus.textContent, /under 8 MB/);
  assert.equal(appearance.document.documentElement.dataset.background, 'default');
});

test('background emojis and fonts are personal, persistent, and removable', () => {
  const storage = new Map();
  const first = createAppearance(storage);
  assert.equal(first.elements.emojiBackdrop.children.length, 0);
  first.emojis[2].click();
  first.fonts[4].click();
  assert.equal(first.elements.emojiBackdrop.children.length, 28);
  assert.equal(first.elements.emojiBackdrop.children[0].textContent, '🌸');
  assert.equal(first.document.documentElement.dataset.font, 'bubbly');
  assert.equal(first.emojis[2].attributes['aria-pressed'], 'true');
  const reopened = createAppearance(storage);
  assert.equal(reopened.elements.emojiBackdrop.children.length, 28);
  assert.equal(reopened.document.documentElement.dataset.font, 'bubbly');
  const otherVisitor = createAppearance(new Map());
  assert.equal(otherVisitor.elements.emojiBackdrop.children.length, 0);
  assert.equal(otherVisitor.document.documentElement.dataset.font, 'default');
  reopened.emojis[0].click();
  assert.equal(reopened.elements.emojiBackdrop.children.length, 0);
  reopened.emojis[6].click();
  assert.equal(reopened.elements.emojiBackdrop.children[0].textContent, '🐬');
  reopened.fonts[8].click();
  assert.equal(reopened.document.documentElement.dataset.font, 'typewriter');
  reopened.elements.resetAppearance.click();
  assert.equal(createAppearance(storage).document.documentElement.dataset.font, 'default');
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
