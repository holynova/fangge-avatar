const PORTRAIT = (() => {
  const source = document.createElement('canvas');
  source.width = source.height = 256;
  const brush = source.getContext('2d');
  const samples = document.createElement('canvas');
  const sampleBrush = samples.getContext('2d', { willReadFrequently: true });
  const sampled = new Map();
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const palettes = [
    ['钴蓝', '#2434b4', '#eee9dd'], ['孔雀蓝', '#0786ad', '#f7f4ec'], ['朱红', '#a82329', '#fff0da'],
    ['松绿', '#1b5545', '#e9efdb'], ['墨紫', '#532165', '#f1e6ef'],
    ['栗棕', '#774031', '#f3e3d7'], ['炭黑', '#242324', '#efede8'],
  ];
  const styles = [['grid', '方格'], ['mono', '单色网点'], ['cmyk', '四色套印']];
  const plates = [
    // Screen angle and press registration are measured in degrees and cells.
    ['#0085b5', 15, -.44, .17], ['#d51650', 75, .34, -.26],
    ['#f5bf00', 0, .24, .45], ['#232025', 45, 0, 0],
  ];
  const defaultCrop = { zoom: 1.12, x: 0, y: 0 };
  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));

  function dimensions(image, zoom) {
    const width = image.naturalWidth;
    const height = image.naturalHeight;
    const scale = zoom / Math.min(width, height);
    return [width * scale, height * scale];
  }

  function crop(image, before, midpoint, previous, scale = 1) {
    const zoom = clamp(before.zoom * scale, 1, 3);
    const ratio = zoom / before.zoom;
    const [width, height] = dimensions(image, zoom);
    const maxX = (width - 1) / 2;
    const maxY = (height - 1) / 2;
    return {
      zoom,
      x: clamp(midpoint.x - (previous.x - before.x) * ratio, -maxX, maxX),
      y: clamp(midpoint.y - (previous.y - before.y) * ratio, -maxY, maxY),
    };
  }

  function drawPhoto(ctx, image, original, crop, size) {
    const [width, height] = dimensions(original, crop.zoom);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image,
      (.5 + crop.x - width / 2) * size, (.5 + crop.y - height / 2) * size, width * size, height * size);
  }

  function frame(shape, size) {
    const path = new Path2D();
    if (shape === 'circle') path.arc(80, 80, 78, 0, Math.PI * 2);
    if (shape === 'rounded') path.roundRect(2, 2, 156, 156, 21);
    if (shape === 'square') path.rect(2, 2, 156, 156);
    if (shape === 'arch') {
      path.moveTo(3, 158); path.lineTo(3, 80);
      path.arc(80, 80, 77, Math.PI, 0);
      path.lineTo(157, 158); path.closePath();
    }
    if (shape === 'octagon') {
      path.moveTo(47, 2); path.lineTo(113, 2); path.lineTo(158, 47); path.lineTo(158, 113);
      path.lineTo(113, 158); path.lineTo(47, 158); path.lineTo(2, 113); path.lineTo(2, 47); path.closePath();
    }
    const result = new Path2D();
    result.addPath(path, new DOMMatrix().scale(size / 160));
    return result;
  }

  function original(canvas, state, image) {
    const size = canvas.width;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, size, size);
    if (!image) return;
    drawPhoto(ctx, image, image, state.crop, size);

    const outline = frame(state.shape, size);
    const mask = new Path2D(outline);
    mask.rect(0, 0, size, size);
    ctx.fillStyle = '#15213b99';
    ctx.fill(mask, 'evenodd');
    ctx.save();
    ctx.clip(outline);
    ctx.strokeStyle = '#ffffff96';
    ctx.lineWidth = size / 330;
    ctx.beginPath();
    for (const part of [1 / 3, 2 / 3]) {
      const p = part * size;
      ctx.moveTo(p, 0); ctx.lineTo(p, size);
      ctx.moveTo(0, p); ctx.lineTo(size, p);
    }
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = size / 220;
    ctx.stroke(outline);
  }

  function prepare(state, image, mask) {
    sampled.clear();
    if (state.mode === 'photo' && image) {
      brush.fillStyle = '#fff';
      brush.fillRect(0, 0, source.width, source.height);
      drawPhoto(brush, mask || image, image, state.crop, source.width);
    } else {
      AVATAR.draw(brush, state.mode === 'parts' ? state : AVATAR.presets[0]);
    }
  }

  function sample(count) {
    if (!sampled.has(count)) {
      samples.width = samples.height = count;
      sampleBrush.imageSmoothingQuality = 'high';
      sampleBrush.drawImage(source, 0, 0, count, count);
      sampled.set(count, sampleBrush.getImageData(0, 0, count, count).data);
    }
    return sampled.get(count);
  }

  function lightness(rgb, i) {
    return (.2126 * rgb[i] + .7152 * rgb[i + 1] + .0722 * rgb[i + 2]) / 255;
  }

  function grid(ctx, state, size, count) {
    const data = sample(count);
    const drawn = state.mode === 'parts';
    const contrast = drawn ? 1.22 : 1.5;
    const inkLevel = (drawn ? .57 : .47) + state.density / 100;
    const cell = size / count;
    for (let y = 0; y < count; y++) {
      for (let x = 0; x < count; x++) {
        const light = lightness(data, (y * count + x) * 4);
        if (light >= .995 || (.52 - light) * contrast + inkLevel <= (bayer[(y % 4) * 4 + x % 4] + .5) / 16) continue;
        const left = Math.floor(x * cell);
        const top = Math.floor(y * cell);
        ctx.fillRect(left, top, Math.floor((x + 1) * cell) - left, Math.floor((y + 1) * cell) - top);
      }
    }
  }

  function noise(x, y) {
    const value = Math.imul(x + 1, 0x85ebca6b) ^ Math.imul(y + 1, 0x9e3779b1);
    return ((value ^ (value >>> 16)) & 1023) / 1023 - .5;
  }

  function dot(path, x, y, radius) {
    path.moveTo(x + radius, y);
    path.arc(x, y, radius, 0, 2 * Math.PI);
  }

  function monochrome(ctx, state, size, count) {
    const data = sample(count);
    const cell = size / count;
    const dots = new Path2D();
    for (let y = 0; y < count; y++) {
      for (let x = 0; x < count; x++) {
        const light = lightness(data, (y * count + x) * 4);
        if (light > .975) continue;
        const variation = noise(x, y);
        const amount = clamp((.93 - light) * (1.24 + state.density / 44) + variation * .22);
        if (amount < .055) continue;
        const dx = (.5 + x + variation * .31) * cell;
        const dy = (.5 + y + noise(y + 19, x) * .31) * cell;
        dot(dots, dx, dy, cell * .57 * Math.sqrt(amount));
      }
    }
    ctx.fill(dots);
  }

  function separations(count) {
    const data = sample(count);
    const channels = plates.map(() => new Float32Array(count * count));
    for (let i = 0, pixel = 0; i < data.length; i += 4, pixel++) {
      const cyan = 1 - data[i] / 255;
      const magenta = 1 - data[i + 1] / 255;
      const yellow = 1 - data[i + 2] / 255;
      const shadow = Math.min(cyan, magenta, yellow);
      const undercolor = shadow * .96 + .018;
      const colorScale = 1 - .47 * clamp((shadow - .43) * 2);
      const coolBias = clamp((cyan - yellow) * 2.1);
      const cyanUnderprint = clamp((shadow - .46) * 1.18) * (.42 + .15 * coolBias);
      // Remove the shared gray from the color plates and reserve black for the deepest tones.
      channels[0][pixel] = (cyan - undercolor) * 1.47 * colorScale + cyanUnderprint;
      channels[1][pixel] = (magenta - undercolor) * 1.62 * colorScale;
      channels[2][pixel] = (yellow - undercolor) * 1.44 * colorScale;
      channels[3][pixel] = clamp((shadow - .26) * 1.37 - .23 * coolBias);
    }
    return channels;
  }

  function overprint(ctx, state, size, count) {
    const resolution = Math.min(count * 2, source.width);
    const channels = separations(resolution);
    const cell = size / count;
    const reach = Math.ceil(count * Math.SQRT1_2) + 1;
    ctx.globalCompositeOperation = 'multiply';
    for (const [index, [ink, angle, offsetX, offsetY]] of plates.entries()) {
      const radians = angle * Math.PI / 180;
      const cosine = Math.cos(radians);
      const sine = Math.sin(radians);
      const channel = channels[index];
      const dots = new Path2D();
      for (let row = -reach; row <= reach; row++) {
        for (let col = -reach; col <= reach; col++) {
          const x = col * cosine - row * sine + count / 2;
          const y = col * sine + row * cosine + count / 2;
          if (x < 0 || x >= count || y < 0 || y >= count) continue;
          const ix = Math.floor(x * resolution / count);
          const iy = Math.floor(y * resolution / count);
          const tone = channel[iy * resolution + ix];
          if (tone < .040) continue;
          const amount = clamp(tone * (1 + state.density / 47) + noise(col + index * 23, row) * .085);
          if (amount < .048) continue;
          dot(dots, (x + offsetX) * cell, (y + offsetY) * cell, cell * .63 * Math.sqrt(amount));
        }
      }
      ctx.fillStyle = ink;
      ctx.fill(dots);
    }
  }

  function render(canvas, state, count) {
    const size = canvas.width;
    const ctx = canvas.getContext('2d');
    const [, ink, paper] = palettes[state.colors[state.style] ?? 0];
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.clip(frame(state.shape, size));
    if (state.background === 'paper') {
      ctx.fillStyle = state.style === 'cmyk' ? '#efdaa8' : paper;
      ctx.fillRect(0, 0, size, size);
    }
    ctx.fillStyle = ink;
    if (state.style === 'cmyk') overprint(ctx, state, size, count);
    else if (state.style === 'mono') monochrome(ctx, state, size, count);
    else grid(ctx, state, size, count);
    ctx.restore();
  }

  return { palettes, styles, defaultCrop, crop, prepare, render, original };
})();
