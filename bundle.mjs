import { mkdir, readFile, writeFile } from 'node:fs/promises';

const publish = process.argv.includes('--site');
const file = name => new URL(name, import.meta.url);
const read = (name, encoding = 'utf8') => readFile(file(name), encoding);
const [template, css, avatar, portrait, app, cutout, sources, license, exampleSources, pkg, icon] = await Promise.all([
  read('index.html'), read('prototype.css'), read('avatar.js'), read('portrait.js'), read('prototype.js'),
  read('cutout.js'), read('cutout/SOURCES.txt'), read('cutout/APACHE-2.0.txt'), read('examples/sources.json'),
  read('package.json'), read('assets/favicon.png', 'base64'),
]);
const assetFiles = {
  module: 'vision_bundle.mjs',
  loader: 'vision_wasm_nosimd_internal.js',
  wasm: 'vision_wasm_nosimd_internal.wasm.gz',
  model: 'selfie_segmenter.tflite',
};
const assets = Object.fromEntries(await Promise.all(Object.entries(assetFiles).map(async ([key, name]) =>
  [key, await read('cutout/' + name, 'base64')]
)));
const cutoutScript = `/*\n${sources}\n${license}\n*/\nconst CUTOUT_ASSETS = ${JSON.stringify(assets)};\n`;
const examples = await Promise.all(JSON.parse(exampleSources).map(async entry => ({
  ...entry,
  src: 'data:image/webp;base64,' + await read('examples/' + entry.id + '.webp', 'base64'),
})));
let offlinePhoto;
try {
  offlinePhoto = await read('sample-photo.jpg', 'base64');
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
const localExamples = offlinePhoto ? [
  { id: 'original', name: '示例照片', label: '原有示例', src: 'data:image/jpeg;base64,' + offlinePhoto }, ...examples,
] : examples;
const sampleScript = entries => [
  `const APP_VERSION = ${JSON.stringify('v' + JSON.parse(pkg).version)};`,
  `const PORTRAIT_EXAMPLES = ${JSON.stringify(entries).replaceAll('<', '\\u003c')};`,
].join('\n') + '\n';
const scripts = {
  'avatar.js': avatar, 'portrait.js': portrait, 'sample.js': sampleScript(publish ? examples : localExamples),
  'cutout-assets.js': cutoutScript, 'cutout.js': cutout, 'prototype.js': app,
};

let html = template
  .replace('<link rel="stylesheet" href="prototype.css">', () => `<link rel="icon" type="image/png" href="data:image/png;base64,${icon}">\n<style>\n${css}</style>`);
for (const [name, source] of Object.entries(scripts)) {
  html = html.replace(`<script src="${name}"></script>`, () => `<script>\n${source}</script>`);
}
if (publish) {
  html = html.replace('</head>', `  <link rel="canonical" href="https://tools.xiaosang.cc/fangge-avatar/">\n  <script defer src="https://cloud.umami.is/script.js" data-website-id="e01c9f78-4607-4e60-b01c-77c8190b12b4"></script>\n</head>`);
  await mkdir(file('dist/'), { recursive: true });
}
await Promise.all([
  writeFile(file('sample.js'), sampleScript(localExamples)),
  writeFile(file('cutout-assets.js'), cutoutScript),
  writeFile(file(publish ? 'dist/index.html' : '../方格头像生成器.html'), html),
]);
