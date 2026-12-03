const PORTRAIT = (() => {
  const source = document.createElement('canvas');
  source.width = source.height = 256;
  const brush = source.getContext('2d');
  const samples = document.createElement('canvas');
  const sampleBrush = samples.getContext('2d', { willReadFrequently: true });
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const palettes = [
    ['钴蓝', '#2434b4', '#eee9dd'], ['朱红', '#a82329', '#fff0da'],
    ['松绿', '#1b5545', '#e9efdb'], ['墨紫', '#532165', '#f1e6ef'],
    ['栗棕', '#774031', '#f3e3d7'], ['炭黑', '#242324', '#efede8'],
  ];
  function drawPhoto(image, { zoom, panX, panY }) {
    brush.fillStyle = '#fff';
    brush.fillRect(0, 0, 256, 256);
    const w = image.naturalWidth || image.width;
    const h = image.naturalHeight || image.height;
    const crop = Math.min(w, h) / (zoom / 100);
    const x = (w - crop) * ((panX + 100) / 200);
    const y = (h - crop) * ((panY + 100) / 200);
    brush.drawImage(image, x, y, crop, crop, 0, 0, 256, 256);
  }

  function clipFrame(ctx, shape) {
    ctx.beginPath();
    if (shape === 'circle') ctx.arc(80, 80, 78, 0, Math.PI * 2);
    if (shape === 'rounded') ctx.roundRect(2, 2, 156, 156, 21);
    if (shape === 'arch') {
      ctx.moveTo(3, 158); ctx.lineTo(3, 80);
      ctx.arc(80, 80, 77, Math.PI, 0);
      ctx.lineTo(157, 158); ctx.closePath();
    }
    if (shape === 'octagon') {
      ctx.moveTo(47, 2); ctx.lineTo(113, 2); ctx.lineTo(158, 47); ctx.lineTo(158, 113);
      ctx.lineTo(113, 158); ctx.lineTo(47, 158); ctx.lineTo(2, 113); ctx.lineTo(2, 47);
      ctx.closePath();
    }
    ctx.clip();
  }

  function prepare(state, image) {
    if (state.mode === 'photo' && image) drawPhoto(image, state);
    else AVATAR.draw(brush, state.mode === 'parts' ? state : AVATAR.presets[0]);
  }

  function render(canvas, state, n) {
    const size = canvas.width;
    const cell = size / n;
    samples.width = samples.height = n;
    sampleBrush.imageSmoothingQuality = 'high';
    sampleBrush.drawImage(source, 0, 0, n, n);
    const { data } = sampleBrush.getImageData(0, 0, n, n);
    const [, ink, paper] = palettes[state.palette];
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, size, size);
    ctx.save();
    ctx.scale(size / 160, size / 160);
    clipFrame(ctx, state.shape);
    ctx.resetTransform();
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = ink;
    const isIllustrated = state.mode === 'parts';
    const contrast = isIllustrated ? 1.22 : 1.5;
    const inkLevel = (isIllustrated ? 0.57 : 0.47) + state.density / 100;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const i = (y * n + x) * 4;
        const luminance = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
        const probability = (0.52 - luminance) * contrast + inkLevel;
        if (luminance > 0.995 || probability <= (bayer[(y % 4) * 4 + (x % 4)] + 0.5) / 16) continue;
        ctx.fillRect(x * cell, y * cell, cell, cell);
      }
    }
    ctx.restore();
  }

  return { palettes, prepare, render };
})();
