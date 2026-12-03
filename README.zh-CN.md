# 方格印像

把照片或自选人像做成方格、单色网点或四色套印头像。

[打开工具](https://tools.xiaosang.cc/fangge-avatar/) · [English](README.md) · [GitHub](https://github.com/holynova/fangge-avatar)

![手机端工作台，显示人物预览和三种印像风格](assets/readme/screenshot.png)

## 使用方式

- 上传照片，或从七张名人照片中选择，默认显示特朗普。直接拖动照片并用双指缩放构图。自动抠图在浏览器内运行，可以关闭。
- 从六个人物模板开始，按需调整脸型、发型、五官、配饰和衣领。
- 在「导出」中对比 384、512、768 和 1024 像素的效果，可下载透明 PNG 或保留框内底色。

![打开在线工具的二维码](assets/readme/qr.png)

## 本地构建

运行 `pnpm run build` 生成 `dist/index.html`。运行 `pnpm run build:offline` 在上一级目录生成可独立打开的 `方格头像生成器.html`。运行 `pnpm run check` 检查 JavaScript 语法。

[示例照片来源](examples/sources.json) · [MediaPipe 来源及授权](cutout/SOURCES.txt)
