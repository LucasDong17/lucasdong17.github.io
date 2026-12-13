// Appearance stays in this browser's storage; the site never sends it to a server.
globalThis.SCHOOL_APPEARANCE = (() => {
  const KEY = 'schools-helper-appearance-v1';
  const backgrounds = ['default', 'sky', 'lilac', 'peach'];
  const accents = ['forest', 'blue', 'purple', 'coral'];
  const defaults = { background: 'default', accent: 'forest' };
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  let choices = readChoices();
  let storageAvailable = true;

  function readChoices() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
      return {
        background: backgrounds.includes(saved?.background) ? saved.background : defaults.background,
        accent: accents.includes(saved?.accent) ? saved.accent : defaults.accent
      };
    } catch { return { ...defaults }; }
  }

  function apply() {
    document.documentElement.dataset.background = choices.background;
    document.documentElement.dataset.accent = choices.accent;
    $$('#backgroundChoices button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.background === choices.background)));
    $$('#accentChoices button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.accent === choices.accent)));
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(choices));
      storageAvailable = true;
    } catch { storageAvailable = false; }
    $('#appearanceStatus').textContent = storageAvailable ? 'Saved in this browser.' : 'Applies for this visit only.';
  }

  function select(kind, value) {
    if (kind === 'background' && backgrounds.includes(value)) choices.background = value;
    else if (kind === 'accent' && accents.includes(value)) choices.accent = value;
    else return;
    apply();
    save();
  }

  function init() {
    const dialog = $('#appearanceDialog');
    apply();
    $('#openAppearance').addEventListener('click', () => dialog.showModal());
    $('#closeAppearance').addEventListener('click', () => dialog.close());
    $$('#backgroundChoices button').forEach(button => button.addEventListener('click', () => select('background', button.dataset.background)));
    $$('#accentChoices button').forEach(button => button.addEventListener('click', () => select('accent', button.dataset.accent)));
    $('#resetAppearance').addEventListener('click', () => { choices = { ...defaults }; apply(); save(); });
    globalThis.addEventListener('storage', event => {
      if (event.key === KEY) { choices = readChoices(); apply(); }
    });
  }

  return { init, get: () => ({ ...choices }) };
})();
globalThis.SCHOOL_APPEARANCE.init();
