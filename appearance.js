// Appearance stays in this browser's storage; the site never sends it to a server.
globalThis.SCHOOL_APPEARANCE = (() => {
  const KEY = 'schools-helper-appearance-v1';
  const backgrounds = ['default', 'sky', 'lilac', 'peach', 'custom'];
  const accents = ['forest', 'blue', 'purple', 'coral', 'custom'];
  const emojiSets = {
    none: [], stars: ['✨', '⭐', '🌟', '💫', '🌠'], flowers: ['🌸', '🌼', '🌷', '🌻', '🪻'],
    school: ['📚', '✏️', '📖', '🎨', '🧠'], space: ['🪐', '🌙', '🚀', '🌌', '👾'],
    hearts: ['💖', '❤️', '💗', '💜', '💕'], ocean: ['🐬', '🐠', '🌊', '🐚', '🪸'],
    nature: ['🦋', '🍃', '🍀', '🌿', '🌈'], music: ['🎵', '🎶', '🎧', '🎸', '🎤'],
    animals: ['🐾', '🐶', '🐱', '🐼', '🦊'], treats: ['🧁', '🍩', '🍪', '🍓', '🍬']
  };
  const fonts = ['default', 'rounded', 'storybook', 'simple', 'bubbly', 'friendly', 'handwritten', 'modern', 'typewriter'];
  const defaults = { background: 'default', accent: 'forest', emoji: 'none', font: 'default', customBackground: '#f3f8f3', customPanel: '#ffffff', customAccent: '#244b42' };
  const validColor = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  let choices = readChoices();
  let storageAvailable = true;
  let displayedEmoji = null;

  function readChoices() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
      return {
        background: backgrounds.includes(saved?.background) ? saved.background : defaults.background,
        accent: accents.includes(saved?.accent) ? saved.accent : defaults.accent,
        emoji: Object.hasOwn(emojiSets, saved?.emoji) ? saved.emoji : defaults.emoji,
        font: fonts.includes(saved?.font) ? saved.font : defaults.font,
        customBackground: validColor(saved?.customBackground) ? saved.customBackground : defaults.customBackground,
        customPanel: validColor(saved?.customPanel) ? saved.customPanel : defaults.customPanel,
        customAccent: validColor(saved?.customAccent) ? saved.customAccent : defaults.customAccent
      };
    } catch { return { ...defaults }; }
  }

  function rgb(color) { return [1, 3, 5].map(start => parseInt(color.slice(start, start + 2), 16)); }
  function hex(parts) { return `#${parts.map(part => Math.round(part).toString(16).padStart(2, '0')).join('')}`; }
  function mix(first, second, amount) { return hex(rgb(first).map((part, index) => part * (1 - amount) + rgb(second)[index] * amount)); }
  function luminance(color) {
    const [red, green, blue] = rgb(color).map(value => { const channel = value / 255; return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  }
  function contrast(first, second) { const values = [luminance(first), luminance(second)].sort((a, b) => b - a); return (values[0] + 0.05) / (values[1] + 0.05); }
  function bestText(background) { return contrast('#ffffff', background) >= contrast('#23352f', background) ? '#ffffff' : '#23352f'; }
  function readable(color, background) {
    const target = bestText(background);
    for (let step = 0; step <= 20; step++) {
      const adjusted = mix(color, target, step / 20);
      if (contrast(adjusted, background) >= 4.5) return adjusted;
    }
    return target;
  }

  function renderEmojis() {
    if (displayedEmoji === choices.emoji) return;
    displayedEmoji = choices.emoji;
    const backdrop = $('#emojiBackdrop');
    backdrop.replaceChildren();
    const symbols = emojiSets[choices.emoji];
    const positions = [
      [4, 8], [18, 11], [35, 5], [52, 14], [72, 7], [91, 10],
      [9, 27], [27, 30], [45, 26], [63, 32], [83, 25], [97, 37],
      [5, 48], [21, 53], [39, 45], [56, 54], [76, 47], [93, 58],
      [12, 70], [31, 75], [49, 68], [67, 78], [85, 72],
      [4, 91], [23, 92], [43, 87], [70, 94], [94, 89]
    ];
    positions.forEach(([left, top], index) => {
      if (!symbols.length) return;
      const item = document.createElement('span');
      item.textContent = symbols[index % symbols.length];
      item.style.left = `${left}%`;
      item.style.top = `${top}%`;
      item.style.fontSize = `${32 + index % 5 * 6}px`;
      backdrop.append(item);
    });
  }

  function apply() {
    const root = document.documentElement;
    root.dataset.background = choices.background;
    root.dataset.accent = choices.accent;
    root.dataset.font = choices.font;
    const colors = {
      '--custom-background': choices.customBackground,
      '--custom-panel-tint': mix(choices.customPanel, '#ffffff', 0.78),
      '--custom-accent': choices.customAccent,
      '--custom-accent-text': bestText(choices.customAccent),
      '--custom-readable-accent': readable(choices.customAccent, '#ffffff'),
      '--custom-page-ink': bestText(choices.customBackground),
      '--custom-page-muted': mix(choices.customBackground, bestText(choices.customBackground), 0.82),
      '--custom-page-accent': readable(choices.customAccent, choices.customBackground),
      '--custom-accent-soft': mix(choices.customAccent, '#ffffff', 0.87),
      '--custom-accent-border': mix(choices.customAccent, '#ffffff', 0.65)
    };
    Object.entries(colors).forEach(([name, value]) => root.style.setProperty(name, value));
    $('#customBackground').value = choices.customBackground;
    $('#customPanel').value = choices.customPanel;
    $('#customAccent').value = choices.customAccent;
    $$('#backgroundChoices button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.background === choices.background)));
    $$('#accentChoices button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.accent === choices.accent)));
    $$('#emojiChoices button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.emoji === choices.emoji)));
    $$('#fontChoices button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.font === choices.font)));
    renderEmojis();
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
    else if (kind === 'emoji' && Object.hasOwn(emojiSets, value)) choices.emoji = value;
    else if (kind === 'font' && fonts.includes(value)) choices.font = value;
    else return;
    apply();
    save();
  }

  function selectCustom(field, value) {
    if (!validColor(value)) return;
    choices[field] = value.toLowerCase();
    if (field === 'customAccent') choices.accent = 'custom';
    else choices.background = 'custom';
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
    $$('#emojiChoices button').forEach(button => button.addEventListener('click', () => select('emoji', button.dataset.emoji)));
    $$('#fontChoices button').forEach(button => button.addEventListener('click', () => select('font', button.dataset.font)));
    ['customBackground', 'customPanel', 'customAccent'].forEach(field => {
      const input = $(`#${field}`);
      input.addEventListener('input', () => selectCustom(field, input.value));
      input.addEventListener('change', () => selectCustom(field, input.value));
    });
    $('#resetAppearance').addEventListener('click', () => { choices = { ...defaults }; apply(); save(); });
    globalThis.addEventListener('storage', event => {
      if (event.key === KEY) { choices = readChoices(); apply(); }
    });
  }

  return { init, get: () => ({ ...choices }) };
})();
globalThis.SCHOOL_APPEARANCE.init();
