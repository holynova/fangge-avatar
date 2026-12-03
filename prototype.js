const shapes = [
  ['circle', '圆形'], ['rounded', '圆角方形'], ['arch', '拱形'], ['octagon', '八角形'],
];
const qualities = [48, 64, 96, 128];
const pixelsPerCell = 8;
const initial = {
  mode: 'photo', quality: 96, autoCutout: true, density: 0, palette: 0, shape: 'circle',
  zoom: 100, panX: 0, panY: 0, ...Object.fromEntries(
    Object.keys(AVATAR.features).map(key => [key, AVATAR.presets[0][key]])
  ),
};
const state = { ...initial };
const partGroups = [
  { name: '轮廓', keys: ['face', 'hair'] },
  { name: '五官', keys: ['eyes', 'nose', 'mouth'] },
  { name: '配饰与衣领', keys: ['accessory', 'clothes'] },
];
const defaultExample = PORTRAIT_EXAMPLES.find(({ id }) => id === 'trump');
const app = document.querySelector('#app');
const fileInput = document.querySelector('#photo-file');
const live = document.querySelector('#announcement');
const gallery = document.querySelector('#example-gallery');
const compactLayout = matchMedia('(max-width: 650px)');
const exampleImages = new Map();
let partGroup = 0;
let photo = null;
let selectedExampleId = defaultExample.id;
let photoName = defaultExample.name;
let imageRequest = 0;
let photoStatus = '';
let frame = 0;
const cutouts = new WeakMap();

function header() {
  return `<header class="top"><div class="identity"><span class="mark" aria-hidden="true"></span><span>方格印像</span></div>
    <div class="top-links"><span>${APP_VERSION}</span><a href="https://github.com/holynova/fangge-avatar" target="_blank" rel="noopener noreferrer">GitHub</a></div></header>`;
}

function modes() {
  return `<div class="modes" role="group" aria-label="制作方式">
    <button type="button" data-mode="photo" aria-pressed="${state.mode === 'photo'}">上传照片</button>
    <button type="button" data-mode="parts" aria-pressed="${state.mode === 'parts'}">自选五官</button>
  </div>`;
}

function range(key, title, min, max, suffix = '') {
  return `<label class="range"><span>${title}<output data-value="${key}">${state[key]}${suffix}</output></span>
    <input type="range" data-setting="${key}" data-suffix="${suffix}" min="${min}" max="${max}" value="${state[key]}">
  </label>`;
}

function options(key, title, choices, type = 'text') {
  return `<fieldset class="options"><legend>${title}</legend><div class="choices">${choices.map(([value, label, color, paper]) =>
    `<button type="button" class="choice ${type}" data-setting="${key}" data-value="${value}"
      aria-pressed="${state[key] === value}"${type === 'swatch' ? ` title="${label}" aria-label="${label}" style="--ink:${color};--paper:${paper}"` : ''}>
      ${type === 'swatch' ? '<i aria-hidden="true"></i>' : label}
    </button>`
  ).join('')}</div></fieldset>`;
}

function photoInput() {
  return `<div class="photo-input">
    <div class="source-card">
      <img data-source-preview alt="当前照片" hidden><p data-photo-name></p>
      <div class="source-actions">
        <button type="button" data-action="upload">选择图片</button>
        <button type="button" data-action="examples" aria-haspopup="dialog" aria-controls="example-gallery">选示例</button>
        ${adjustmentsButton('构图与印像')}
      </div>
    </div>
    ${cutoutControl()}
    <p class="notice" data-photo-status hidden></p>
  </div>`;
}

function adjustmentsButton(label) {
  return `<button type="button" class="open-adjustments" data-action="adjustments" aria-haspopup="dialog" aria-controls="adjustment-sheet">${label}</button>`;
}

function cutoutControl() {
  return `<label class="cutout-control"><input type="checkbox" data-cutout aria-describedby="cutout-feedback"${state.autoCutout ? ' checked' : ''}>
    自动抠出人物
  </label>`;
}

function cropControls() {
  return `<div class="range-grid">
    ${range('zoom', '缩放', 100, 210, '%')}${range('panX', '左右移位', -100, 100)}${range('panY', '上下移位', -100, 100)}
  </div>`;
}

function partFields() {
  return partGroups[partGroup].keys.map(key => {
    const [title, ...values] = AVATAR.features[key];
    return options(key, title, values.map((name, index) => [index, name]));
  }).join('');
}

function partsEditor() {
  return `<section class="parts-editor" aria-labelledby="templates-title">
    <div class="parts-heading"><h2 id="templates-title">人物模板</h2>${adjustmentsButton('五官与印像')}</div>
    <div class="preset-grid" role="group" aria-label="人物模板">${AVATAR.presets.map(({ name }, index) =>
      `<button type="button" data-preset="${index}" aria-pressed="false">
        <canvas width="192" height="192" data-preset-art="${index}" aria-hidden="true"></canvas>${name}
      </button>`).join('')}</div>
  </section>`;
}

function partsControls() {
  return `
    <div class="parts-subhead">
      <div class="part-groups" role="group" aria-label="自选部件">${partGroups.map(({ name }, index) =>
        `<button type="button" data-part-group="${index}" aria-pressed="${index === partGroup}">${name}</button>`).join('')}</div>
    </div>
    <div class="part-fields">${partFields()}</div>`;
}

function workDetails() {
  return `<div class="work-details">
    ${state.mode === 'photo' ? `<p class="photo-credit" data-photo-credit hidden></p>
      <p class="hint">照片仅在本机处理。</p>${cropControls()}` : partsControls()}
    <section class="print-section"><h2>印像参数</h2>${appearance()}</section>
    <button type="button" class="text-button reset" data-action="reset">重置参数</button>
  </div>`;
}

function adjustmentSheet() {
  const title = state.mode === 'photo' ? '构图与印像' : '五官与印像';
  return `<dialog id="adjustment-sheet" class="adjustment-sheet" aria-labelledby="adjustment-title">
    <div class="adjustment-header">
      <canvas data-portrait data-preview-size="72" aria-label="当前头像" role="img"></canvas>
      <h2 id="adjustment-title">${title}</h2>
      <form method="dialog"><button type="submit" autofocus>完成</button></form>
    </div>
    <div class="adjustment-body"></div>
  </dialog>`;
}

function openAdjustments() {
  const sheet = app.querySelector('.adjustment-sheet');
  sheet.querySelector('.adjustment-body').append(app.querySelector('.work-details'));
  sheet.showModal();
}

function renderPresets() {
  for (const canvas of app.querySelectorAll('[data-preset-art]')) {
    const options = { ...initial, ...AVATAR.presets[Number(canvas.dataset.presetArt)], mode: 'parts' };
    PORTRAIT.prepare(options);
    PORTRAIT.render(canvas, options, 48);
  }
  updatePresetSelection();
}

function updatePresetSelection() {
  for (const button of app.querySelectorAll('[data-preset]')) {
    const preset = AVATAR.presets[Number(button.dataset.preset)];
    const isSelected = Object.keys(AVATAR.features).every(key => state[key] === preset[key]);
    button.setAttribute('aria-pressed', String(isSelected));
  }
}

function appearance() {
  return `<div class="range-grid">${range('density', '墨量', -25, 25)}</div>
    ${options('palette', '墨色与底色', PORTRAIT.palettes.map(([name, ink, paper], i) => [i, name, ink, paper]), 'swatch')}
    ${options('shape', '外框', shapes)}`;
}

function dimensions(size) {
  return `${size} × ${size}`;
}

function preview() {
  return `<figure class="preview">
    <figcaption><strong>对比方格精度</strong><span data-grid-description></span></figcaption>
    <div class="quality-grid" role="group" aria-label="方格精度">${qualities.map(grid => {
      const size = grid * pixelsPerCell;
      return `<button type="button" data-quality="${grid}" aria-pressed="${grid === state.quality}">
        <canvas width="${size}" height="${size}" data-quality-canvas="${grid}" aria-hidden="true"></canvas>
        <strong>${grid} 格</strong><small>${dimensions(size)}</small>
      </button>`;
    }).join('')}</div>
    <p class="cutout-feedback" id="cutout-feedback" role="status" hidden></p>
    <div class="art-stage">
      <canvas data-portrait aria-label="所选头像的放大预览" role="img"></canvas>
    </div>
  </figure>`;
}

function resultRow() {
  return `<div class="result-row">
    <canvas width="48" height="48" data-portrait data-preview-size="48" class="tiny" aria-label="48 像素头像预览" role="img"></canvas>
    <div class="result-meta"><strong>头像大小</strong><small>48 px 预览</small></div>
    <button type="button" class="primary" data-action="download">下载 PNG</button>
  </div>`;
}

function renderLayout() {
  const restoreAdjustments = compactLayout.matches && app.querySelector('.adjustment-sheet')?.open;
  app.innerHTML = header() + `<main class="workspace" aria-labelledby="main-title">
    <div class="work-intro"><h1 id="main-title">制作方格头像</h1>${modes()}</div>
    <section class="work-output" aria-label="头像预览">${preview()}${resultRow()}</section>
    <section class="work-controls" aria-label="编辑头像">
      ${state.mode === 'photo' ? photoInput() : partsEditor()}
      ${workDetails()}
    </section>
  </main>${adjustmentSheet()}`;
  renderSource();
  if (state.mode === 'parts') renderPresets();
  renderPreview();
  if (restoreAdjustments) {
    app.querySelector('[data-action="adjustments"]').focus({ preventScroll: true });
    openAdjustments();
  }
}

function renderSource() {
  const img = app.querySelector('[data-source-preview]');
  if (img && photo) { img.src = photo.src; img.hidden = false; }
  const name = app.querySelector('[data-photo-name]');
  if (name) name.textContent = photoName;
  const credit = app.querySelector('[data-photo-credit]');
  const sample = PORTRAIT_EXAMPLES.find(({ id }) => id === selectedExampleId);
  if (credit) {
    credit.replaceChildren();
    credit.hidden = !sample?.url;
    if (!credit.hidden) {
      const license = sample.licenseUrl ? creditLink(sample.license, sample.licenseUrl) : sample.license;
      credit.append(sample.author + ' · ', creditLink('原图', sample.url), ' · ', license, ' · 已裁切');
    }
  }
  const notice = app.querySelector('[data-photo-status]');
  if (notice) { notice.textContent = photoStatus; notice.hidden = !photoStatus; }
}

function creditLink(text, url) {
  const link = document.createElement('a');
  link.textContent = text;
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function renderPreview() {
  cancelAnimationFrame(frame);
  frame = 0;
  const cutout = currentCutout();
  PORTRAIT.prepare(state, cutout?.image ?? photo);
  for (const canvas of app.querySelectorAll('[data-quality-canvas]')) {
    PORTRAIT.render(canvas, state, Number(canvas.dataset.qualityCanvas));
  }
  renderSelection();
  renderCutoutFeedback(cutout);
}

function selectedCanvas() {
  return app.querySelector(`[data-quality-canvas="${state.quality}"]`);
}

function renderSelection() {
  const selected = selectedCanvas();
  for (const button of app.querySelectorAll('[data-quality]')) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.quality) === state.quality));
  }
  for (const canvas of app.querySelectorAll('[data-portrait]')) {
    const size = Number(canvas.dataset.previewSize) || selected.width;
    canvas.width = canvas.height = size;
    const context = canvas.getContext('2d');
    context.imageSmoothingQuality = 'high';
    context.drawImage(selected, 0, 0, size, size);
  }
  app.querySelector('[data-grid-description]').textContent = `已选 ${state.quality} 格`;

}

function currentCutout() {
  if (state.mode !== 'photo' || !state.autoCutout || !photo) return null;
  if (cutouts.has(photo)) return cutouts.get(photo);
  const source = photo;
  const record = { status: 'pending', image: null };
  cutouts.set(source, record);
  PORTRAIT_CUTOUT.cut(source).then(image => {
    record.image = image;
    record.status = image ? 'done' : 'empty';
  }).catch(error => {
    console.warn('Portrait segmentation failed:', error);
    record.status = 'error';
  }).finally(() => {
    if (source === photo && state.mode === 'photo' && state.autoCutout) renderPreview();
  });
  return record;
}

function renderCutoutFeedback(cutout) {
  const messages = {
    pending: '正在分离人物和背景…',
    empty: '未检测到清晰的人物，已按原图生成。',
    error: '抠图暂时不可用，已按原图生成。',
  };
  const message = messages[cutout?.status] ?? '';
  const feedback = app.querySelector('#cutout-feedback');
  if (feedback.textContent !== message) feedback.textContent = message;
  feedback.hidden = !message;
  const button = app.querySelector('[data-action="download"]');
  if (button) button.disabled = cutout?.status === 'pending';
}

function loadImage(src) {
  const img = new Image();
  img.src = src;
  return img.decode().then(() => img);
}

function setPhoto(image, name, exampleId = null) {
  if (photo?.src.startsWith('blob:')) URL.revokeObjectURL(photo.src);
  photo = image;
  photoName = name;
  selectedExampleId = exampleId;
  photoStatus = '';
  Object.assign(state, { zoom: 100, panX: 0, panY: 0 });
  renderLayout();
}

function getExampleImage(example) {
  if (!exampleImages.has(example.id)) {
    exampleImages.set(example.id, loadImage(example.src).catch(error => {
      exampleImages.delete(example.id);
      throw error;
    }));
  }
  return exampleImages.get(example.id);
}

function openExamples() {
  const grid = gallery.querySelector('.gallery-grid');
  if (!grid.childElementCount) {
    for (const { id, name, label, src } of PORTRAIT_EXAMPLES) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.example = id;
      button.title = name;
      const thumbnail = document.createElement('img');
      thumbnail.alt = '';
      thumbnail.decoding = 'async';
      thumbnail.src = src;
      button.append(thumbnail, label || name);
      grid.append(button);
    }
  }
  for (const button of grid.children) {
    button.setAttribute('aria-pressed', String(button.dataset.example === selectedExampleId));
  }
  gallery.showModal();
}

gallery.addEventListener('click', async event => {
  const button = event.target.closest('[data-example]');
  if (!button) return;
  const example = PORTRAIT_EXAMPLES.find(({ id }) => id === button.dataset.example);
  const request = ++imageRequest;
  gallery.close();
  try {
    const image = await getExampleImage(example);
    if (request !== imageRequest) return;
    const restoreFocus = document.activeElement === app.querySelector('[data-action="examples"]');
    setPhoto(image, example.name, example.id);
    if (restoreFocus) app.querySelector('[data-action="examples"]')?.focus({ preventScroll: true });
    live.textContent = `已载入${example.name}。`;
  } catch {
    if (request !== imageRequest) return;
    photoStatus = '无法载入这张示例照片，请换一张试试。';
    live.textContent = photoStatus;
    renderSource();
  }
});

function setOption(control) {
  const key = control.dataset.setting;
  state[key] = typeof state[key] === 'number' ? Number(control.dataset.value) : control.dataset.value;
  for (const sibling of control.closest('.choices').querySelectorAll('button')) {
    sibling.setAttribute('aria-pressed', String(sibling === control));
  }
  updatePresetSelection();
  renderPreview();
}

function download() {
  if (frame) renderPreview();
  if (app.querySelector('[data-action="download"]').disabled) return;
  const canvas = selectedCanvas();
  const link = document.createElement('a');
  link.download = `方格头像-${canvas.width}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  live.textContent = `已导出 ${dimensions(canvas.width)} PNG。`;
}

app.addEventListener('click', event => {
  const btn = event.target.closest('button');
  if (!btn) return;
  const { mode, action, setting, quality, preset, partGroup: group } = btn.dataset;
  if (setting) return setOption(btn);
  if (quality) {
    state.quality = Number(quality);
    return renderSelection();
  }
  if (mode) {
    state.mode = mode;
    renderLayout();
    app.querySelector(`[data-mode="${mode}"]`)?.focus({ preventScroll: true });
    return;
  }
  if (preset !== undefined) {
    for (const key of Object.keys(AVATAR.features)) state[key] = AVATAR.presets[Number(preset)][key];
    app.querySelector('.part-fields').innerHTML = partFields();
    updatePresetSelection();
    renderPreview();
    return;
  }
  if (group !== undefined) {
    partGroup = Number(group);
    for (const item of app.querySelectorAll('[data-part-group]')) {
      item.setAttribute('aria-pressed', String(item === btn));
    }
    app.querySelector('.part-fields').innerHTML = partFields();
    return;
  }
  if (action === 'upload') fileInput.click();
  if (action === 'examples') openExamples();
  if (action === 'adjustments') openAdjustments();
  if (action === 'download') download();
  if (action === 'reset') {
    Object.assign(state, initial, { mode: state.mode });
    partGroup = 0;
    renderLayout();
    live.textContent = '已恢复默认参数。';
    app.querySelector('[data-action="reset"]')?.focus({ preventScroll: true });
  }
});

app.addEventListener('close', event => {
  const sheet = event.target;
  const details = sheet.querySelector('.work-details');
  if (sheet.isConnected && details && !sheet.open) app.querySelector('.work-controls').append(details);
}, true);

compactLayout.addEventListener('change', ({ matches }) => {
  const sheet = app.querySelector('.adjustment-sheet');
  if (!matches && sheet.open) sheet.close();
});

app.addEventListener('change', event => {
  if (!event.target.matches('[data-cutout]')) return;
  state.autoCutout = event.target.checked;
  if (state.autoCutout && cutouts.get(photo)?.status === 'error') cutouts.delete(photo);
  renderPreview();
});

app.addEventListener('input', event => {
  const input = event.target;
  if (!input.matches('input[type="range"][data-setting]')) return;
  const key = input.dataset.setting;
  state[key] = Number(input.value);
  input.closest('label').querySelector('output').textContent = input.value + input.dataset.suffix;
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(renderPreview);
});

fileInput.addEventListener('change', async () => {
  const file = fileInput.files[0];
  fileInput.value = '';
  if (!file) return;
  const request = ++imageRequest;
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    if (request !== imageRequest) { URL.revokeObjectURL(url); return; }
    setPhoto(img, file.name);
    live.textContent = '照片已载入。';
  } catch {
    URL.revokeObjectURL(url);
    if (request !== imageRequest) return;
    photoStatus = '无法读取这张图片。可以试试 JPG、PNG 或 WebP。';
    live.textContent = photoStatus;
    renderSource();
  }
});


renderLayout();
getExampleImage(defaultExample).then(image => {
  if (imageRequest !== 0) return;
  photo = image;
  renderSource();
  renderPreview();
}).catch(() => { /* The drawn sample remains usable if the photograph fails to load. */ });
