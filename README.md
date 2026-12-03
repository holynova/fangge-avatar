# Fangge Avatar

Turn a photo or a portrait you assemble into a two-color, square-dot avatar. The result reads clearly at avatar size and reveals the grid up close.

[Open the tool](https://tools.xiaosang.cc/fangge-avatar/) · [简体中文](README.zh-CN.md) · [GitHub](https://github.com/holynova/fangge-avatar)

![The custom portrait editor with four grid previews and a blue halftone avatar](assets/readme/screenshot.png)

## How to use it

- Upload a photo or choose from 20 portrait examples. Donald Trump is the default. Automatic background removal is optional and runs in the browser.
- In the portrait editor, start with one of four presets and customize the face shape, hairstyle, facial features, accessories, or collar.
- Compare 48, 64, 96, and 128 grid cells side by side. Select a result to download a 384, 512, 768, or 1024 px square PNG.

![QR code for the online editor](assets/readme/qr.png)

## Local builds

Run `pnpm run build` to generate `dist/index.html`. Run `pnpm run build:offline` to create the standalone `方格头像生成器.html` in the parent directory, and `pnpm run check` to check JavaScript syntax.

[Example photo credits](examples/sources.json) · [MediaPipe sources and license](cutout/SOURCES.txt)
