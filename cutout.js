const PORTRAIT_CUTOUT = (() => {
  let segmenterPromise;

  function decode(base64) {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(base64);
    return Uint8Array.from(atob(base64), character => character.charCodeAt(0));
  }

  async function loadSegmenter() {
    const { module, loader, wasm, model } = CUTOUT_ASSETS;
    const decompressed = new Blob([decode(wasm)]).stream().pipeThrough(new DecompressionStream('gzip'));
    const binary = await new Response(decompressed).arrayBuffer();
    const urls = [
      URL.createObjectURL(new Blob([decode(module)], { type: 'text/javascript' })),
      URL.createObjectURL(new Blob([decode(loader)], { type: 'text/javascript' })),
      URL.createObjectURL(new Blob([binary], { type: 'application/wasm' })),
    ];
    const [moduleUrl, wasmLoaderPath, wasmBinaryPath] = urls;
    try {
      const { ImageSegmenter } = await import(moduleUrl);
      return await ImageSegmenter.createFromOptions({ wasmLoaderPath, wasmBinaryPath }, {
        runningMode: 'IMAGE',
        baseOptions: { modelAssetBuffer: decode(model), delegate: 'CPU' },
        outputConfidenceMasks: true,
      });
    } finally {
      for (const url of urls) URL.revokeObjectURL(url);
    }
  }

  async function cut(image) {
    segmenterPromise ??= loadSegmenter().catch(error => {
      segmenterPromise = null;
      throw error;
    });
    const segmenter = await segmenterPromise;
    const input = document.createElement('canvas');
    const scale = Math.min(1, 768 / Math.max(image.naturalWidth, image.naturalHeight));
    input.width = Math.max(1, Math.round(image.naturalWidth * scale));
    input.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const ctx = input.getContext('2d');
    ctx.drawImage(image, 0, 0, input.width, input.height);
    let foundPerson = false;

    segmenter.segment(input, ({ confidenceMasks }) => {
      // The Selfie model can expose either one foreground mask or separate background and person masks.
      const mask = confidenceMasks[1] ?? confidenceMasks[0];
      const scores = mask.getAsFloat32Array();
      const matte = document.createElement('canvas');
      matte.width = mask.width;
      matte.height = mask.height;
      const matteContext = matte.getContext('2d');
      const rgba = matteContext.createImageData(mask.width, mask.height);
      let pixels = 0;
      for (let i = 0; i < scores.length; i++) {
        const confidence = scores[i];
        if (confidence > 0.65) pixels++;
        rgba.data[4 * i + 3] = Math.max(0, Math.min(255, (confidence - 0.22) * 425));
      }
      foundPerson = pixels > scores.length * 0.005;
      if (!foundPerson) return;
      matteContext.putImageData(rgba, 0, 0);
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(matte, 0, 0, input.width, input.height);
    });
    return foundPerson ? input : null;
  }

  return { cut };
})();
