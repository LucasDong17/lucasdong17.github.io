// Appearance stays in this browser's storage; the site never sends it to a server.
globalThis.SCHOOL_APPEARANCE = (() => {
  const KEY = 'schools-helper-appearance-v1';
  const IMAGE_KEY = 'schools-helper-background-image-v1';
  const backgrounds = ['default', 'sky', 'lilac', 'peach', 'custom', 'galaxy', 'image'];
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
  const themes = {
    default: { ...defaults },
    galaxy: { ...defaults, background: 'galaxy', accent: 'custom', emoji: 'space', font: 'modern', customBackground: '#101632', customPanel: '#b4a5df', customAccent: '#7953c7' },
    ocean: { ...defaults, background: 'sky', accent: 'blue', emoji: 'ocean', font: 'friendly' },
    garden: { ...defaults, background: 'default', accent: 'forest', emoji: 'nature', font: 'rounded' },
    sunset: { ...defaults, background: 'peach', accent: 'coral', emoji: 'flowers', font: 'handwritten' }
  };
  const validColor = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  let imageData = loadImageData();
  let choices = readChoices();
  let storageAvailable = true;
  let displayedEmoji = null;

  function loadImageData() {
    try {
      const data = localStorage.getItem(IMAGE_KEY);
      return typeof data === 'string' && /^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(data) ? data : null;
    } catch { return null; }
  }

  function normalizeSettings(saved) {
    return {
      background: backgrounds.includes(saved?.background) && (saved.background !== 'image' || imageData) ? saved.background : defaults.background,
      accent: accents.includes(saved?.accent) ? saved.accent : defaults.accent,
      emoji: Object.hasOwn(emojiSets, saved?.emoji) ? saved.emoji : defaults.emoji,
      font: fonts.includes(saved?.font) ? saved.font : defaults.font,
      customBackground: validColor(saved?.customBackground) ? saved.customBackground : defaults.customBackground,
      customPanel: validColor(saved?.customPanel) ? saved.customPanel : defaults.customPanel,
      customAccent: validColor(saved?.customAccent) ? saved.customAccent : defaults.customAccent
    };
  }

  function readChoices() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
      const settings = normalizeSettings(saved);
      const savedTheme = saved?.savedTheme && typeof saved.savedTheme === 'object' && !Array.isArray(saved.savedTheme) ? normalizeSettings(saved.savedTheme) : null;
      const changed = Object.keys(defaults).some(key => settings[key] !== defaults[key]);
      const theme = (Object.hasOwn(themes, saved?.theme) || saved?.theme === 'custom' || saved?.theme === 'mine' && savedTheme) ? saved.theme : changed ? 'custom' : 'default';
      return { ...settings, theme, savedTheme };
    } catch { return { ...defaults, theme: 'default', savedTheme: null }; }
  }

  function currentSettings() { return Object.fromEntries(Object.keys(defaults).map(key => [key, choices[key]])); }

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
    root.dataset.theme = choices.theme;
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
    root.style.setProperty('--uploaded-background-image', imageData ? `url("${imageData}")` : 'none');
    const preview = $('#backgroundImagePreview');
    if (imageData) preview.src = imageData;
    else preview.removeAttribute('src');
    preview.hidden = !imageData;
    $('#removeBackgroundImage').hidden = !imageData;
    $('#chooseBackgroundImage').textContent = imageData ? 'Change background image' : '＋ Add a background image';
    $('#customBackground').value = choices.customBackground;
    $('#customPanel').value = choices.customPanel;
    $('#customAccent').value = choices.customAccent;
    $$('#backgroundChoices button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.background === choices.background)));
    $$('#accentChoices button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.accent === choices.accent)));
    $$('#emojiChoices button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.emoji === choices.emoji)));
    $$('#fontChoices button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.font === choices.font)));
    $$('#themeChoices button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.theme === choices.theme));
      if (button.dataset.theme === 'mine') button.disabled = !choices.savedTheme;
    });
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
    if (kind === 'background' && value === 'image' && !imageData) { $('#backgroundImageInput').click(); return; }
    if (kind === 'background' && backgrounds.includes(value)) choices.background = value;
    else if (kind === 'accent' && accents.includes(value)) choices.accent = value;
    else if (kind === 'emoji' && Object.hasOwn(emojiSets, value)) choices.emoji = value;
    else if (kind === 'font' && fonts.includes(value)) choices.font = value;
    else return;
    choices.theme = 'custom';
    apply();
    save();
  }

  function applyTheme(name) {
    const settings = name === 'mine' ? choices.savedTheme : themes[name];
    if (!settings) return;
    choices = { ...choices, ...normalizeSettings(settings), theme: name };
    apply();
    save();
  }

  function saveMyTheme() {
    choices.savedTheme = currentSettings();
    choices.theme = 'mine';
    apply();
    save();
    $('#appearanceStatus').textContent = storageAvailable ? 'My theme saved in this browser.' : 'My theme is available for this visit only.';
  }

  function resizeBackground(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const image = new Image();
        image.onerror = reject;
        image.onload = () => {
          try {
            const scale = Math.min(1, 1280 / image.width, 1280 / image.height);
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(image.width * scale));
            canvas.height = Math.max(1, Math.round(image.height * scale));
            const context = canvas.getContext('2d');
            if (!context) throw new Error('Image canvas unavailable');
            context.fillStyle = '#ffffff';
            context.fillRect(0, 0, canvas.width, canvas.height);
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', 0.75));
          } catch (error) { reject(error); }
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function selectBackgroundFile(file) {
    if (!file) return;
    const status = $('#backgroundImageStatus');
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)) { status.textContent = 'Choose a PNG, JPG, WEBP, or GIF image.'; $('#backgroundImageInput').value = ''; return; }
    if (file.size > 8 * 1024 * 1024) { status.textContent = 'Choose an image under 8 MB.'; $('#backgroundImageInput').value = ''; return; }
    try {
      const data = await resizeBackground(file);
      imageData = data;
      choices.background = 'image';
      choices.theme = 'custom';
      let imageStored = true;
      try { localStorage.setItem(IMAGE_KEY, data); } catch { imageStored = false; try { localStorage.removeItem(IMAGE_KEY); } catch {} }
      apply();
      save();
      status.textContent = imageStored ? 'Background image saved in this browser.' : 'Background image is available for this visit only.';
    } catch { status.textContent = 'I could not open that image. Please try another one.'; }
    finally { $('#backgroundImageInput').value = ''; }
  }

  function removeBackgroundImage() {
    imageData = null;
    try { localStorage.removeItem(IMAGE_KEY); } catch {}
    if (choices.savedTheme?.background === 'image') choices.savedTheme.background = 'default';
    if (choices.background === 'image') { choices.background = 'default'; choices.theme = 'custom'; }
    apply();
    save();
    $('#backgroundImageStatus').textContent = 'Background image removed.';
  }

  function selectCustom(field, value) {
    if (!validColor(value)) return;
    choices[field] = value.toLowerCase();
    if (field === 'customAccent') choices.accent = 'custom';
    else choices.background = 'custom';
    choices.theme = 'custom';
    apply();
    save();
  }

  function init() {
    const dialog = $('#appearanceDialog');
    apply();
    $('#openAppearance').addEventListener('click', () => dialog.showModal());
    $('#closeAppearance').addEventListener('click', () => dialog.close());
    $$('#themeChoices button').forEach(button => button.addEventListener('click', () => applyTheme(button.dataset.theme)));
    $('#saveMyTheme').addEventListener('click', saveMyTheme);
    $$('#backgroundChoices button').forEach(button => button.addEventListener('click', () => select('background', button.dataset.background)));
    $('#chooseBackgroundImage').addEventListener('click', () => $('#backgroundImageInput').click());
    $('#backgroundImageInput').addEventListener('change', event => selectBackgroundFile(event.currentTarget.files?.[0]));
    $('#removeBackgroundImage').addEventListener('click', removeBackgroundImage);
    $$('#accentChoices button').forEach(button => button.addEventListener('click', () => select('accent', button.dataset.accent)));
    $$('#emojiChoices button').forEach(button => button.addEventListener('click', () => select('emoji', button.dataset.emoji)));
    $$('#fontChoices button').forEach(button => button.addEventListener('click', () => select('font', button.dataset.font)));
    ['customBackground', 'customPanel', 'customAccent'].forEach(field => {
      const input = $(`#${field}`);
      input.addEventListener('input', () => selectCustom(field, input.value));
      input.addEventListener('change', () => selectCustom(field, input.value));
    });
    $('#resetAppearance').addEventListener('click', () => { choices = { ...defaults, theme: 'default', savedTheme: choices.savedTheme }; apply(); save(); });
    globalThis.addEventListener('storage', event => {
      if (event.key === KEY || event.key === IMAGE_KEY) { imageData = loadImageData(); choices = readChoices(); apply(); }
    });
  }

  return { init, get: () => ({ ...choices }) };
})();
globalThis.SCHOOL_APPEARANCE.init();
