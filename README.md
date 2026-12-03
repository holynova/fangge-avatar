# Fangge Avatar

Turn a photo or a portrait you assemble into a square-dot, single-ink halftone, or four-color overprint avatar.

[Open the tool](https://tools.xiaosang.cc/fangge-avatar/) · [简体中文](README.zh-CN.md) · [GitHub](https://github.com/holynova/fangge-avatar)

![The mobile editor with a portrait preview and three print styles](assets/readme/screenshot.png)

## How to use it

- Upload a photo or choose from seven portrait examples. Donald Trump is the default. Drag and pinch the photo to frame it. Optional background removal runs in the browser.
- Start with one of six illustrated presets and customize the face shape, hairstyle, facial features, accessories, or collar.
- Compare 384, 512, 768, and 1024 px previews in Export. Download a transparent PNG or keep the paper color within the frame.

![QR code for the online editor](assets/readme/qr.png)

## Local builds

Run `pnpm run build` to generate `dist/index.html`. Run `pnpm run build:offline` to create the standalone `方格头像生成器.html` in the parent directory, and `pnpm run check` to check JavaScript syntax.

[Example photo credits](examples/sources.json) · [MediaPipe sources and license](cutout/SOURCES.txt)
