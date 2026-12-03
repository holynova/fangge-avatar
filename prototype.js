const shapes = [['circle', '圆形'], ['rounded', '圆角方形'], ['arch', '拱形'], ['octagon', '八角形']];
const qualities = [48, 64, 96, 128];
const pixelsPerCell = 8;
const presets = [
  AVATAR.presets[0],
  AVATAR.presets[1],
  { ...AVATAR.presets[2], name: '卷发圆镜' },
  { ...AVATAR.presets[0], name: '寸头方镜', face: 2, hair: 3, accessory: 2, clothes: 3 },
  { ...AVATAR.presets[1], name: '长发墨镜', face: 0, hair: 4, accessory: 4, clothes: 2 },
  AVATAR.presets[3],
];
const partGroups = [['轮廓', ['face', 'hair']], ['五官', ['eyes', 'nose', 'mouth']], ['配饰与衣领', ['accessory', 'clothes']]];
const partKeys = Object.keys(AVATAR.features);
const exampleLabels = { hepburn: '赫本', jackson: '杰克逊', swift: '泰勒' };
const initial = PORTRAIT_EXAMPLES.find(({ id }) => id === 'trump');
const state = {
  tool: 'source', mode: 'photo', style: 'grid', background: 'transparent', quality: 96,
  autoCutout: true, density: 0, colors: { grid: 0, mono: 1 }, shape: 'circle',
  crop: { ...PORTRAIT.defaultCrop }, showOriginal: false, partGroup: 0, ...presets[0],
};
const app = document.querySelector('#app');
const panel = document.querySelector('#tool-panel');
const surface = document.querySelector('[data-main]');
const fileInput = document.querySelector('#photo-file');
const downloadButton = app.querySelector('[data-action="download"]');
const announcement = document.querySelector('#announcement');
const cutouts = new WeakMap();
const points = new Map();
let photo = null;
let selectedExample = initial;
let photoName = initial.name;
let photoStatus = '';
let imageRequest = 0;
let frameId = 0;
let paintPanel = false;

document.querySelector('[data-version]').textContent = APP_VERSION;

function choices(key, values, current = state[key]) {
  return values.map(([value, label]) => `<button type="button" data-setting="${key}" data-value="${value}"
    aria-pressed="${current === value}">${label}</button>`).join('');
}

function filter(key, label, values) {
  return `<fieldset><legend>${label}</legend><div class="choices">${choices(key, values)}</div></fieldset>`;
}

function photoOptions() {
  const photos = PORTRAIT_EXAMPLES.map(({ id, name, label, src }) =>
    `<button type="button" data-example="${id}" aria-pressed="${selectedExample?.id === id}" title="${name}" aria-label="${name}">
      <img src="${src}" alt="" decoding="async"><span>${exampleLabels[id] || label || name}</span>
    </button>`).join('');
  return `<div class="source-actions">
      <button type="button" data-action="upload">上传照片</button>
      <label class="cutout"><input type="checkbox" data-cutout ${state.autoCutout ? 'checked' : ''}>自动抠图</label>
    </div>
    <div class="gallery" role="group" aria-label="名人示例">${photos}</div>
    ${selectedExample ? '<details class="credit"><summary>照片来源</summary><p data-credit></p></details>' : ''}`;
}

function isPreset(preset) {
  return partKeys.every(key => state[key] === preset[key]);
}

function partsOptions() {
  const tabs = partGroups.map(([name], index) =>
    `<button type="button" data-setting="partGroup" data-value="${index}" aria-pressed="${state.partGroup === index}">${name}</button>`).join('');
  const fields = partGroups[state.partGroup][1].map(key => {
    const [label, ...values] = AVATAR.features[key];
    return filter(key, label, values.map((name, i) => [i, name]));
  }).join('');
  return `<div class="gallery presets" role="group" aria-label="人物模板">${presets.map(({ name }, index) =>
    `<button type="button" data-preset="${index}" aria-pressed="${isPreset(presets[index])}">
      <canvas width="96" height="96" data-preset-art="${index}" aria-hidden="true"></canvas><span>${name}</span>
    </button>`).join('')}</div>
    <div class="segmented" role="group" aria-label="自选部件">${tabs}</div>${fields}`;
}

function sourceOptions() {
  return `<div class="segmented" role="group" aria-label="头像来源">
    ${choices('mode', [['photo', '照片'], ['parts', '自选五官']])}
    </div>${state.mode === 'photo' ? photoOptions() : partsOptions()}`;
}

function styleOptions() {
  const styleCards = PORTRAIT.styles.map(([style, name]) =>
    `<button type="button" data-setting="style" data-value="${style}" aria-pressed="${state.style === style}">
      <canvas width="144" height="144" data-style-art="${style}" aria-hidden="true"></canvas><span>${name}</span>
    </button>`).join('');
  const colors = PORTRAIT.palettes.map(([label, ink], index) =>
    `<button type="button" data-setting="color" data-value="${index}" aria-pressed="${state.colors[state.style] === index}"
      title="${label}" aria-label="${label}"><i style="--ink:${ink}" aria-hidden="true"></i></button>`).join('');
  return `<div class="style-grid" role="group" aria-label="印像风格">${styleCards}</div>
    ${state.style === 'cmyk' ? '' : `<fieldset><legend>墨色</legend><div class="choices swatches">${colors}</div></fieldset>`}
    ${filter('shape', '外框', shapes)}
    <label class="density"><span>墨量 <output>${state.density}</output></span>
      <input type="range" data-density min="-25" max="25" value="${state.density}">
    </label>`;
}

function exportOptions() {
  return `<div class="quality-grid" role="group" aria-label="PNG 分辨率">${qualities.map(grid =>
    `<button type="button" data-quality="${grid}" aria-pressed="${grid === state.quality}">
      <canvas width="128" height="128" data-quality-art="${grid}" aria-hidden="true"></canvas>
      <span>${grid * pixelsPerCell} px</span>
    </button>`).join('')}</div>
    <div class="segmented" role="group" aria-label="PNG 背景">
      ${choices('background', [['transparent', '透明'], ['paper', '保留底色']])}
    </div>`;
}

function creditLink(label, url) {
  const link = document.createElement('a');
  link.textContent = label;
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function renderPanel() {
  panel.innerHTML = ({ source: sourceOptions, style: styleOptions, export: exportOptions })[state.tool]();
  const credit = panel.querySelector('[data-credit]');
  if (credit) {
    const { author, url, license, licenseUrl } = selectedExample;
    credit.append(author, ' · ', creditLink('原图（已裁切）', url), ' · ', licenseUrl ? creditLink(license, licenseUrl) : license);
  }
  for (const canvas of panel.querySelectorAll('[data-preset-art]')) {
    const portrait = { ...state, ...presets[Number(canvas.dataset.presetArt)], mode: 'parts', style: 'grid',
      density: 0, colors: { grid: 0 }, shape: 'circle', background: 'paper' };
    PORTRAIT.prepare(portrait);
    PORTRAIT.render(canvas, portrait, 48);
  }
}

function refreshStage() {
  const isPhoto = state.mode === 'photo';
  const original = app.querySelector('[data-action="original"]');
  const crop = state.crop;
  app.querySelector('[data-photo-name]').textContent = isPhoto ? photoName : '自选头像';
  const reset = app.querySelector('[data-action="reset-crop"]');
  const resetHasFocus = document.activeElement === reset;
  reset.hidden = !isPhoto || !photo || (crop.zoom === PORTRAIT.defaultCrop.zoom && !crop.x && !crop.y);
  original.hidden = !isPhoto || !photo;
  original.textContent = state.showOriginal ? '看印像' : '看原图';
  original.setAttribute('aria-pressed', String(state.showOriginal));
  if (reset.hidden && resetHasFocus) surface.focus({ preventScroll: true });
  surface.toggleAttribute('data-crop', isPhoto && !!photo);
  if (isPhoto && photo) surface.tabIndex = 0;
  else surface.removeAttribute('tabindex');
  surface.setAttribute('aria-label', isPhoto
    ? '头像画布。拖动照片，双指缩放。也可用方向键移动、加减键缩放。' : '自选头像预览');
}

function currentCutout() {
  if (state.mode !== 'photo' || !state.autoCutout || !photo) return null;
  if (cutouts.has(photo)) return cutouts.get(photo);
  const image = photo;
  const result = { status: 'pending', image: null };
  cutouts.set(image, result);
  PORTRAIT_CUTOUT.cut(image).then(mask => {
    result.image = mask;
    result.status = mask ? 'done' : 'empty';
  }).catch(() => {
    result.status = 'error';
  }).finally(() => {
    if (photo === image && state.mode === 'photo' && state.autoCutout) paint(true);
  });
  return result;
}

function refreshStatus(cutout) {
  const messages = {
    pending: '正在抠图…',
    empty: '未识别到人物，已使用原图。',
    error: '抠图暂不可用，已使用原图。',
  };
  const notice = app.querySelector('[data-status]');
  const photoMode = state.mode === 'photo';
  const message = photoMode ? photoStatus || messages[cutout?.status] || '' : '';
  notice.hidden = !message;
  if (notice.textContent !== message) notice.textContent = message;
  downloadButton.disabled = photoMode && (!photo || cutout?.status === 'pending');
}

function paint(all = false) {
  const cutout = currentCutout();
  if (state.mode === 'photo' && state.showOriginal) {
    PORTRAIT.original(surface, state, photo);
  } else {
    PORTRAIT.prepare(state, photo, cutout?.image);
    PORTRAIT.render(surface, state, state.quality);
  }
  if (all && state.tool !== 'source') {
    if (state.mode === 'photo' && state.showOriginal) PORTRAIT.prepare(state, photo, cutout?.image);
    for (const canvas of panel.querySelectorAll('[data-quality-art]')) {
      PORTRAIT.render(canvas, state, Number(canvas.dataset.qualityArt));
    }
    for (const canvas of panel.querySelectorAll('[data-style-art]')) {
      PORTRAIT.render(canvas, { ...state, style: canvas.dataset.styleArt }, 48);
    }
  }
  refreshStage();
  refreshStatus(cutout);
}

function schedulePaint(all = false) {
  paintPanel ||= all;
  if (frameId) return;
  frameId = requestAnimationFrame(() => {
    frameId = 0;
    const updatePanel = paintPanel;
    paintPanel = false;
    paint(updatePanel);
  });
}

async function loadPhoto(src, name, example = null) {
  const request = ++imageRequest;
  const image = new Image();
  image.src = src;
  try {
    await image.decode();
    if (request !== imageRequest) {
      if (!example) URL.revokeObjectURL(src);
      return;
    }
    if (photo?.src.startsWith('blob:')) URL.revokeObjectURL(photo.src);
    const restoreFocus = example && app.contains(document.activeElement) && document.activeElement.dataset.example === example.id;
    photo = image;
    photoName = name;
    selectedExample = example;
    photoStatus = '';
    points.clear();
    state.crop = { ...PORTRAIT.defaultCrop };
    state.showOriginal = false;
    renderPanel();
    paint(true);
    if (restoreFocus) panel.querySelector(`[data-example="${example.id}"]`)?.focus({ preventScroll: true });
    announcement.textContent = `已载入 ${name}。`;
  } catch {
    if (!example) URL.revokeObjectURL(src);
    if (request !== imageRequest) return;
    photoStatus = '无法读取照片，请试试 JPG、PNG 或 WebP。';
    refreshStatus(currentCutout());
  }
}

function download() {
  if (downloadButton.disabled) return;
  const size = state.quality * pixelsPerCell;
  const output = document.createElement('canvas');
  output.width = output.height = size;
  PORTRAIT.prepare(state, photo, currentCutout()?.image);
  PORTRAIT.render(output, state, state.quality);
  const link = document.createElement('a');
  link.href = output.toDataURL('image/png');
  const name = PORTRAIT.styles.find(([style]) => style === state.style)[1];
  link.download = `方格印像-${name}-${size}.png`;
  link.click();
  announcement.textContent = `已导出 ${size} × ${size} PNG。`;
}

function changeTool(button) {
  state.tool = button.dataset.tool;
  for (const tab of app.querySelectorAll('[data-tool]')) {
    tab.setAttribute('aria-pressed', String(tab === button));
  }
  renderPanel();
  paint(true);
}

function setOption(button) {
  const { setting, value } = button.dataset;
  if (setting === 'color') state.colors[state.style] = Number(value);
  else state[setting] = typeof state[setting] === 'number' ? Number(value) : value;
  if (setting === 'mode') {
    points.clear();
    state.showOriginal = false;
  }
  if (['mode', 'style', 'partGroup'].includes(setting)) {
    renderPanel();
    panel.querySelector(`[data-setting="${setting}"][data-value="${value}"]`)?.focus({ preventScroll: true });
  } else {
    for (const choice of panel.querySelectorAll(`[data-setting="${setting}"]`)) {
      choice.setAttribute('aria-pressed', String(choice === button));
    }
    for (const preset of panel.querySelectorAll('[data-preset]')) {
      preset.setAttribute('aria-pressed', String(isPreset(presets[Number(preset.dataset.preset)])));
    }
  }
  paint(true);
}

app.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { action, tool, quality, example, preset, setting } = button.dataset;
  if (tool) return changeTool(button);
  if (setting) return setOption(button);
  if (quality) {
    state.quality = Number(quality);
    for (const item of panel.querySelectorAll('[data-quality]')) item.setAttribute('aria-pressed', String(item === button));
    return paint();
  }
  if (example) {
    const entry = PORTRAIT_EXAMPLES.find(({ id }) => id === example);
    return loadPhoto(entry.src, entry.name, entry);
  }
  if (preset !== undefined) {
    for (const key of partKeys) state[key] = presets[Number(preset)][key];
    renderPanel();
    panel.querySelector(`[data-preset="${preset}"]`).focus({ preventScroll: true });
    return paint();
  }
  if (action === 'upload') fileInput.click();
  if (action === 'download') download();
  if (action === 'original') {
    state.showOriginal = !state.showOriginal;
    paint();
  }
  if (action === 'reset-crop') {
    state.crop = { ...PORTRAIT.defaultCrop };
    paint(true);
  }
});

panel.addEventListener('change', event => {
  if (!event.target.matches('[data-cutout]')) return;
  state.autoCutout = event.target.checked;
  if (state.autoCutout && cutouts.get(photo)?.status === 'error') cutouts.delete(photo);
  paint(true);
});
panel.addEventListener('input', event => {
  if (!event.target.matches('[data-density]')) return;
  state.density = Number(event.target.value);
  event.target.closest('label').querySelector('output').textContent = state.density;
  schedulePaint(true);
});
fileInput.addEventListener('change', () => {
  const file = fileInput.files[0];
  fileInput.value = '';
  if (file) loadPhoto(URL.createObjectURL(file), file.name);
});

function position(event) {
  const bounds = surface.getBoundingClientRect();
  return { x: (event.clientX - bounds.left) / bounds.width - .5, y: (event.clientY - bounds.top) / bounds.height - .5 };
}

function gesture() {
  const [a, b] = points.values();
  return b ? [{ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, Math.hypot(a.x - b.x, a.y - b.y)] : [a, 0];
}

surface.addEventListener('pointerdown', event => {
  if (!surface.hasAttribute('data-crop') || event.button !== 0 || points.size >= 2) return;
  points.set(event.pointerId, position(event));
  surface.setPointerCapture(event.pointerId);
});
surface.addEventListener('pointermove', event => {
  if (!points.has(event.pointerId)) return;
  const [previous, distance] = gesture();
  points.set(event.pointerId, position(event));
  const [midpoint, nextDistance] = gesture();
  state.crop = PORTRAIT.crop(photo, state.crop, midpoint, previous, distance > .005 ? nextDistance / distance : 1);
  schedulePaint();
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  surface.addEventListener(type, event => {
    if (points.delete(event.pointerId)) schedulePaint(true);
  });
}

surface.addEventListener('keydown', event => {
  if (!surface.hasAttribute('data-crop')) return;
  const moves = { ArrowLeft: [-.04, 0], ArrowRight: [.04, 0], ArrowUp: [0, -.04], ArrowDown: [0, .04] };
  const move = moves[event.key];
  const scale = { '+': 1.12, '=': 1.12, '-': 1 / 1.12 }[event.key];
  if (!move && !scale && event.key !== '0') return;
  event.preventDefault();
  const [x, y] = move || [0, 0];
  state.crop = event.key === '0' ? { ...PORTRAIT.defaultCrop } : PORTRAIT.crop(photo, state.crop, { x, y }, { x: 0, y: 0 }, scale);
  schedulePaint(true);
});

renderPanel();
paint();
loadPhoto(initial.src, initial.name, initial);
