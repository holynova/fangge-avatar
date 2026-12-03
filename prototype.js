const shapes = [['circle', '圆形'], ['rounded', '圆角方形'], ['square', '方形']];
const qualities = [48, 64, 96, 128];
const pixelsPerCell = 8;
const exampleLabels = { hepburn: '赫本', jackson: '杰克逊', swift: '泰勒' };
const examples = PORTRAIT_EXAMPLES.slice(0, 3);
const initial = examples.find(({ id }) => id === 'trump') || examples[0];

const state = {
  mode: 'photo',
  style: 'grid',
  background: 'paper',
  quality: 96,
  autoCutout: true,
  density: 0,
  colors: { grid: 0, mono: 1 },
  shape: 'circle',
  crop: { ...PORTRAIT.defaultCrop },
  showOriginal: false,
};

const app = document.querySelector('#app');
const surface = document.querySelector('[data-main]');
const fileInput = document.querySelector('#photo-file');
const dropZone = document.querySelector('[data-drop-zone]');
const zoomSlider = document.querySelector('[data-zoom]');
const zoomVal = document.querySelector('[data-zoom-val]');
const resetCropBtn = document.querySelector('[data-action="reset-crop"]');
const originalBtn = document.querySelector('[data-action="original"]');
const bgToggleBtn = document.querySelector('[data-action="bg-toggle"]');
const statusLine = document.querySelector('[data-status]');
const subjectName = document.querySelector('[data-photo-name]');
const resCurrent = document.querySelector('[data-res-current]');
const exampleStrip = document.querySelector('[data-examples]');
const resGrid = document.querySelector('[data-qualities]');
const styleCards = document.querySelector('[data-styles]');
const colorWrap = document.querySelector('[data-color-wrap]');
const swatches = document.querySelector('[data-colors]');
const shapeChips = document.querySelector('[data-shapes]');
const densitySlider = document.querySelector('[data-density]');
const densityOut = document.querySelector('[data-density-out]');
const downloadBtn = document.querySelector('[data-action="download"]');
const copyBtn = document.querySelector('[data-action="copy"]');
const shareBtn = document.querySelector('[data-action="share"]');
const shareDialog = document.querySelector('#share-dialog');
const shareCanvas = document.querySelector('#share-canvas');
const announcement = document.querySelector('#announcement');

const qrImage = new Image();
qrImage.src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJQAAACUCAYAAAB1PADUAAAAAklEQVR4AewaftIAAATASURBVO3BQY4bSRAEwfAC//9l3znmqYBGJ0fSIszwR6qWnFQtOqladFK16KRq0UnVopOqRSdVi06qFp1ULTqpWnRSteikatFJ1aKTqkUnVYs+eQnIb1IzAblRMwG5UTMBmdRMQN5QcwPkN6l546Rq0UnVopOqRZ8sU7MJyBNqnlBzo+YJNROQSc0bajYB2XRSteikatFJ1aJPvgzIE2qeUDMBmdRMaiYgN2reUHMDZFLzBJAn1HzTSdWik6pFJ1WLPvnHAfkmIDdqJiCTmhs1/ycnVYtOqhadVC365B+n5gkgN2omIDdAngAyqfk/OaladFK16KRq0SdfpuZPAjKpmYBMQCY1N0D+JDV/k5OqRSdVi06qFn2yDMhvAjKpeUPNBGRSc6NmAjKpmYBMam6A/M1OqhadVC06qVqEP/IPAzKpuQFyo+YGyCY1/ycnVYtOqhadVC365CUgk5oJyI2aCcgTam6ATGqeADKpuQFyo+YJIJOaGyCTmgnIjZo3TqoWnVQtOqlahD/yi4A8oeYGyKRmE5BJzQRkUjMBeULNBOQJNU8AmdS8cVK16KRq0UnVok/+MmomIN8E5JvUvKFmAjKpuQFyo2bTSdWik6pFJ1WLPnkJyKTmCTU3aiYgTwC5UTMBmdS8AeRGzQRkUnMDZFIzqbkBMql546Rq0UnVopOqRZ8sA/IGkCfUTEAmNTdAngAyqZmA3Kh5Q80NkBs1k5pNJ1WLTqoWnVQtwh9ZBGRSMwG5UXMD5G+m5gbIpOYGyKTmCSBPqHnjpGrRSdWik6pF+CN/EJAn1ExAbtS8AWRScwNkk5oJyI2aCcgTat44qVp0UrXopGoR/sgXAZnUTEAmNZuATGomIJOaCcgTam6ATGomIE+oeQLIpGbTSdWik6pFJ1WLPvnD1ExA3lBzA2RS84aaGyCTmifUTEAmIDdqftNJ1aKTqkUnVYvwR/4hQCY1E5BJzSYgN2qeAHKjZgIyqZmAPKFm00nVopOqRSdViz55Ccik5gkgk5oJyBNq3gDyBpBJzRtAnlAzAZnUfNNJ1aKTqkUnVYs+eUnNDZAbNTdqJiATkBs1E5BJzRNqJiBPAJnUvAFkUvMnnVQtOqladFK16JNlQCY1E5AJyBNqNgH5JiCTmgnIJiB/0knVopOqRSdViz5ZpuZGzSYgb6jZpGYC8oSaJ4A8AeRGzRsnVYtOqhadVC365CUgv0nNE2reADKpuQEyqZmAPAFkUvOEmgnIpGbTSdWik6pFJ1WLPlmmZhOQJ9TcAJnUTEBugExqboBMaiYgN2o2qZmATGreOKladFK16KRq0SdfBuQJNU+ouQHyhJobIDdAJjVPAHlDzQTkN51ULTqpWnRSteiTfxyQN4DcqLkBMqm5AfKEmgnIDZBJzQ2QTSdVi06qFp1ULfrkf0bNE0CeUHMD5Ak1b6i5ATKp+aaTqkUnVYtOqhZ98mVqvknNDZBvAjKpmYBMaiYgT6iZgNyomYBMajadVC06qVp0UrXok2VAfhOQN9RMQJ5Q8wSQJ9TcqJmA/EknVYtOqhadVC3CH6laclK16KRq0UnVopOqRSdVi06qFp1ULTqpWnRSteikatFJ1aKTqkUnVYtOqhadVC36D8DiKzIir6pOAAAAAElFTkSuQmCC';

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

function currentCutout() {
  if (!state.autoCutout || !photo) return null;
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
    if (photo === image && state.autoCutout) paint(true);
  });
  return result;
}

function isCropModified() {
  return Math.abs(state.crop.zoom - PORTRAIT.defaultCrop.zoom) > 0.01 || Math.abs(state.crop.x) > 0.005 || Math.abs(state.crop.y) > 0.005;
}

function refreshStage(cutout) {
  const px = state.quality * pixelsPerCell;
  subjectName.textContent = photoName;
  resCurrent.textContent = `${state.quality}格 · ${px}px`;
  downloadBtn.textContent = `下载 ${px}px`;

  originalBtn.textContent = state.showOriginal ? '印像' : '原图';
  originalBtn.setAttribute('aria-pressed', String(state.showOriginal));
  bgToggleBtn.textContent = state.background === 'paper' ? '纸底' : '透明';
  bgToggleBtn.setAttribute('aria-pressed', String(state.background === 'paper'));

  zoomSlider.value = Math.round(state.crop.zoom * 100);
  zoomVal.textContent = `${Math.round(state.crop.zoom * 100)}%`;
  resetCropBtn.hidden = !photo || !isCropModified();

  const messages = {
    pending: '正在抠图…',
    empty: '未识别到人物，已使用原图。',
    error: '抠图暂不可用，已使用原图。',
  };
  const message = photoStatus || messages[cutout?.status] || '';
  statusLine.hidden = !message;
  if (statusLine.textContent !== message) statusLine.textContent = message;

  const disabled = !photo || cutout?.status === 'pending';
  downloadBtn.disabled = copyBtn.disabled = shareBtn.disabled = disabled;
}

function refreshMiniCanvases() {
  for (const c of resGrid.querySelectorAll('[data-quality-art]')) {
    PORTRAIT.render(c, state, Number(c.dataset.qualityArt));
  }
  for (const c of styleCards.querySelectorAll('[data-style-art]')) {
    PORTRAIT.render(c, { ...state, style: c.dataset.styleArt }, 48);
  }
}

function paint(all = false) {
  const cutout = currentCutout();
  if (state.showOriginal && photo) {
    PORTRAIT.original(surface, state, photo);
  } else {
    PORTRAIT.prepare(state, photo, cutout?.image);
    PORTRAIT.render(surface, state, state.quality);
  }
  if (all) {
    if (state.showOriginal && photo) PORTRAIT.prepare(state, photo, cutout?.image);
    refreshMiniCanvases();
  }
  refreshStage(cutout);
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

function renderExamples() {
  const items = examples.map(ex => `
    <button type="button" class="thumb-btn" data-example="${ex.id}" aria-pressed="${selectedExample?.id === ex.id}">
      <img src="${ex.src}" alt="${ex.name}" decoding="async"><span>${exampleLabels[ex.id] || ex.label || ex.name}</span>
    </button>`).join('');
  const uploadTile = `
    <button type="button" class="upload-tile" data-action="upload" aria-label="上传照片">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
      <span>上传照片</span>
    </button>`;
  exampleStrip.innerHTML = items + uploadTile;
}

function renderControls() {
  resGrid.innerHTML = qualities.map(q => `
    <button type="button" class="res-btn" data-quality="${q}" aria-pressed="${state.quality === q}">
      <canvas width="128" height="128" data-quality-art="${q}" aria-hidden="true"></canvas>
      <strong>${q}格</strong><span>${q * pixelsPerCell}px</span>
    </button>`).join('');

  colorWrap.hidden = state.style === 'cmyk';
  swatches.innerHTML = PORTRAIT.palettes.map(([label, ink], idx) => `
    <button type="button" class="swatch-btn" data-color="${idx}" title="${label}" aria-label="${label}" aria-pressed="${state.colors[state.style] === idx}">
      <i style="--ink-color:${ink}" aria-hidden="true"></i>
    </button>`).join('');

  styleCards.innerHTML = PORTRAIT.styles.map(([id, name]) => `
    <button type="button" class="style-card" data-style="${id}" aria-pressed="${state.style === id}">
      <canvas width="96" height="96" data-style-art="${id}" aria-hidden="true"></canvas><span>${name}</span>
    </button>`).join('');

  shapeChips.innerHTML = shapes.map(([id, label]) => `
    <button type="button" class="chip" data-shape="${id}" aria-pressed="${state.shape === id}">${label}</button>`).join('');

  refreshMiniCanvases();
}

async function loadPhoto(src, name, example = null) {
  const request = ++imageRequest;
  const image = new Image();
  image.src = src;
  try {
    await image.decode();
    if (request !== imageRequest) {
      if (!example && src.startsWith('blob:')) URL.revokeObjectURL(src);
      return;
    }
    if (photo?.src?.startsWith('blob:')) URL.revokeObjectURL(photo.src);
    photo = image;
    photoName = name;
    selectedExample = example;
    photoStatus = '';
    points.clear();
    state.crop = { ...PORTRAIT.defaultCrop };
    state.showOriginal = false;
    renderExamples();
    paint(true);
    announcement.textContent = `已载入 ${name}。`;
  } catch {
    if (!example && src.startsWith('blob:')) URL.revokeObjectURL(src);
    if (request !== imageRequest) return;
    photoStatus = '无法读取照片，请试试 JPG、PNG 或 WebP。';
    refreshStage(currentCutout());
  }
}

function renderOutputCanvas(size = state.quality * pixelsPerCell) {
  const output = document.createElement('canvas');
  output.width = output.height = size;
  PORTRAIT.prepare(state, photo, currentCutout()?.image);
  PORTRAIT.render(output, state, state.quality);
  return output;
}

function renderShareCard(targetCanvas) {
  const W = 750;
  const H = 1000;
  targetCanvas.width = W;
  targetCanvas.height = H;
  const ctx = targetCanvas.getContext('2d');

  const palette = PORTRAIT.palettes[state.colors[state.style]] || PORTRAIT.palettes[0];
  const inkColor = state.style === 'cmyk' ? '#1e2436' : palette[1];
  const paperColor = state.style === 'cmyk' ? '#f5f2eb' : palette[2];
  const styleName = PORTRAIT.styles.find(([s]) => s === state.style)?.[1] || state.style;
  const colorName = state.style === 'cmyk' ? 'CMYK 四色' : palette[0];
  const shapeName = shapes.find(([s]) => s === state.shape)?.[1] || '';
  const px = state.quality * pixelsPerCell;

  ctx.fillStyle = '#faf7f0';
  ctx.fillRect(0, 0, W, H);

  const artSize = 638;
  const artX = (W - artSize) / 2;
  const artY = 56;
  ctx.fillStyle = state.background === 'paper' ? paperColor : '#eef1f6';
  ctx.fillRect(artX, artY, artSize, artSize);

  ctx.drawImage(renderOutputCanvas(artSize), artX, artY, artSize, artSize);

  ctx.fillStyle = '#191714';
  ctx.font = '700 36px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(photoName || '印像作品', 56, 760);

  ctx.fillStyle = inkColor;
  ctx.font = '600 22px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(`${styleName} · ${colorName} · ${shapeName} · ${state.quality}格 ${px}px`, 56, 800);

  ctx.fillStyle = '#e5decb';
  ctx.fillRect(56, 832, W - 112, 1.5);

  ctx.fillStyle = inkColor;
  ctx.fillRect(56, 868, 11, 11);
  ctx.fillRect(70, 882, 11, 11);
  ctx.globalAlpha = 0.35;
  ctx.fillRect(70, 868, 11, 11);
  ctx.fillRect(56, 882, 11, 11);
  ctx.globalAlpha = 1;

  ctx.fillStyle = '#191714';
  ctx.font = '700 24px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('方格印像', 96, 889);

  ctx.fillStyle = '#6c655b';
  ctx.font = '500 18px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('https://tools.xiaosang.cc/fangge-avatar/', 56, 932);

  if (qrImage.complete && qrImage.naturalWidth > 0) {
    const qrSize = 104;
    const qrX = W - 56 - qrSize;
    const qrY = 854;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(qrX - 6, qrY - 6, qrSize + 12, qrSize + 12);
    ctx.drawImage(qrImage, qrX, qrY, qrSize, qrSize);
  }
}

async function copyCanvas(output) {
  if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') return false;
  const blob = await new Promise(resolve => output.toBlob(resolve, 'image/png'));
  if (!blob) return false;
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
  return true;
}

exampleStrip.addEventListener('click', e => {
  if (e.target.closest('[data-action="upload"]')) { fileInput.click(); return; }
  const btn = e.target.closest('[data-example]');
  if (!btn) return;
  const ex = examples.find(x => x.id === btn.dataset.example);
  if (ex) loadPhoto(ex.src, ex.name, ex);
});

resGrid.addEventListener('click', e => {
  const btn = e.target.closest('[data-quality]');
  if (!btn) return;
  state.quality = Number(btn.dataset.quality);
  renderControls();
  paint(false);
});

swatches.addEventListener('click', e => {
  const btn = e.target.closest('[data-color]');
  if (!btn) return;
  state.colors[state.style] = Number(btn.dataset.color);
  renderControls();
  paint(true);
});

styleCards.addEventListener('click', e => {
  const btn = e.target.closest('[data-style]');
  if (!btn) return;
  state.style = btn.dataset.style;
  renderControls();
  paint(true);
});

shapeChips.addEventListener('click', e => {
  const btn = e.target.closest('[data-shape]');
  if (!btn) return;
  state.shape = btn.dataset.shape;
  renderControls();
  paint(true);
});

densitySlider.addEventListener('input', e => {
  const v = Number(e.target.value);
  state.density = v;
  densityOut.textContent = v > 0 ? `+${v}` : v;
  schedulePaint(true);
});

document.querySelector('[data-cutout]').addEventListener('change', e => {
  state.autoCutout = e.target.checked;
  if (state.autoCutout && cutouts.get(photo)?.status === 'error') cutouts.delete(photo);
  paint(true);
});

zoomSlider.addEventListener('input', e => {
  if (!photo) return;
  const targetZoom = Number(e.target.value) / 100;
  state.crop = PORTRAIT.crop(photo, state.crop, { x: 0, y: 0 }, { x: 0, y: 0 }, targetZoom / state.crop.zoom);
  schedulePaint(true);
});

resetCropBtn.addEventListener('click', () => {
  state.crop = { ...PORTRAIT.defaultCrop };
  paint(true);
});

originalBtn.addEventListener('click', () => {
  state.showOriginal = !state.showOriginal;
  paint(false);
});

bgToggleBtn.addEventListener('click', () => {
  state.background = state.background === 'paper' ? 'transparent' : 'paper';
  paint(true);
});

downloadBtn.addEventListener('click', () => {
  if (downloadBtn.disabled) return;
  const size = state.quality * pixelsPerCell;
  const link = document.createElement('a');
  link.href = renderOutputCanvas(size).toDataURL('image/png');
  const styleName = PORTRAIT.styles.find(([s]) => s === state.style)?.[1] || state.style;
  link.download = `方格印像-${styleName}-${size}.png`;
  link.click();
  announcement.textContent = `已导出 ${size} × ${size} PNG。`;
});

copyBtn.addEventListener('click', async () => {
  if (copyBtn.disabled) return;
  const ok = await copyCanvas(renderOutputCanvas()).catch(() => false);
  copyBtn.textContent = ok ? '已复制' : '失败';
  setTimeout(() => { copyBtn.textContent = '复制'; }, 1400);
});

shareBtn.addEventListener('click', () => {
  if (shareBtn.disabled) return;
  renderShareCard(shareCanvas);
  shareDialog.showModal();
});

document.querySelector('[data-action="close-share"]').addEventListener('click', () => shareDialog.close());
document.querySelector('[data-action="save-card"]').addEventListener('click', () => {
  const card = document.createElement('canvas');
  renderShareCard(card);
  const link = document.createElement('a');
  link.href = card.toDataURL('image/png');
  link.download = `方格印像-分享卡片-${photoName || '作品'}.png`;
  link.click();
});
document.querySelector('[data-action="copy-card"]').addEventListener('click', async e => {
  const btn = e.currentTarget;
  const card = document.createElement('canvas');
  renderShareCard(card);
  const ok = await copyCanvas(card).catch(() => false);
  btn.textContent = ok ? '已复制' : '失败';
  setTimeout(() => { btn.textContent = '复制'; }, 1400);
});

fileInput.addEventListener('change', () => {
  const file = fileInput.files[0];
  fileInput.value = '';
  if (file && file.type.startsWith('image/')) {
    loadPhoto(URL.createObjectURL(file), file.name.replace(/\.[^.]+$/, ''));
  }
});

dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop', e => {
  e.preventDefault();
  dropZone.classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if (file && file.type.startsWith('image/')) {
    loadPhoto(URL.createObjectURL(file), file.name.replace(/\.[^.]+$/, ''));
  }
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
  if (!photo || event.button !== 0 || points.size >= 2) return;
  points.set(event.pointerId, position(event));
  surface.setPointerCapture(event.pointerId);
});
surface.addEventListener('pointermove', event => {
  if (!points.has(event.pointerId) || !photo) return;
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
surface.addEventListener('wheel', event => {
  if (!photo) return;
  event.preventDefault();
  const factor = event.deltaY < 0 ? 1.08 : 1 / 1.08;
  state.crop = PORTRAIT.crop(photo, state.crop, { x: 0, y: 0 }, { x: 0, y: 0 }, factor);
  schedulePaint(true);
}, { passive: false });
surface.addEventListener('keydown', event => {
  if (!photo) return;
  const moves = { ArrowLeft: [-.04, 0], ArrowRight: [.04, 0], ArrowUp: [0, -.04], ArrowDown: [0, .04] };
  const move = moves[event.key];
  const scale = { '+': 1.12, '=': 1.12, '-': 1 / 1.12 }[event.key];
  if (!move && !scale && event.key !== '0') return;
  event.preventDefault();
  const [x, y] = move || [0, 0];
  state.crop = event.key === '0' ? { ...PORTRAIT.defaultCrop } : PORTRAIT.crop(photo, state.crop, { x, y }, { x: 0, y: 0 }, scale);
  schedulePaint(true);
});

renderExamples();
renderControls();
paint();
loadPhoto(initial.src, initial.name, initial);
