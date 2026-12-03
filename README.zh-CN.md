# 方格印像

把照片或自选人像做成双色方格头像。缩小时仍能辨认人物，放大后能看到组成轮廓和光影的网点。

[打开工具](https://tools.xiaosang.cc/fangge-avatar/) · [English](README.md) · [GitHub](https://github.com/holynova/fangge-avatar)

![自选五官工作台，显示四种精度预览和蓝色方格头像](assets/readme/screenshot.png)

## 使用方式

- 上传照片，或从 20 张名人照片里选一张。打开时默认显示特朗普。自动抠图在浏览器内运行，可以关闭。
- 从四个人物模板开始，按需调整脸型、发型、五官、配饰和衣领。
- 并排比较 48、64、96 和 128 格的效果，选中后可下载 384、512、768 或 1024 像素的方形 PNG。

![打开在线工具的二维码](assets/readme/qr.png)

## 本地构建

运行 `pnpm run build` 生成 `dist/index.html`。运行 `pnpm run build:offline` 在上一级目录生成可独立打开的 `方格头像生成器.html`。运行 `pnpm run check` 检查 JavaScript 语法。

[示例照片来源](examples/sources.json) · [MediaPipe 来源及授权](cutout/SOURCES.txt)
