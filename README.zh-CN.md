# Penguin Drift · 企鹅漂漂冰

**极光归港 · v1.0.0**

[English](README.md) · [开发基线](DEVLOG.md) · [设计文档](docs/design.zh-CN.md)

向后拉住小企鹅噗噗，松手滑行。借墙转弯，顺风穿旗，最后停进伙伴张开的翅膀里。没滑到也能从冰面留下的轨迹判断下一发怎么调整。

八座岛有 80 条主线和 8 条隐藏航线，最多 240 星，8 套装扮。每日一滑按 UTC 换题，双人同屏轮流比三局。

## 操作

按住冰面任意位置反向拉动，拉回按下处取消。穿过所有旗门、按序敲铃，在金色雪窝内停稳。鱼星和技巧星可分次获得。点击星星看目标，点准星精确调角度与力度，点灯泡看提示。暂停菜单可切换简体中文与低动态模式。

方向键调整，Shift 微调，空格发射，R 重试，Esc 暂停。存档保存在当前浏览器与域名下，禁用存储时只能临时游玩。

## 开发与部署

使用项目指定的 Node 22，运行 `npm ci`、`npm run dev`。先读开发基线。开发服务器下的 `/tools/board.html` 支持拖动几何体、扫描容错区和回放。编辑结果只存在内存。

- `npm test` 和 `npm run analyze` 检查规则和见证输入。
- 用 `npx playwright install chromium webkit` 安装测试浏览器，再运行 `npm run test:engines`、`npm run test:browser` 和 `npm run press`。
- `npm run build` 输出独立试玩包，`npm run preview` 本地预览。模拟平台单独运行 `npm run build:mock` 和 `npx vite preview --outDir dist-mock`。
- Cloudflare Pages 使用 main 分支，根目录留空，构建命令 `npm run build`，输出目录 `dist`。独立包无广告、无外部 SDK、无联网统计。禁止索引不能替代访问控制。

OopsLane Game Studio 私有项目。原创代码和美术保留所有权利。Lilita One、Nunito 的 SIL 开放字体许可证见 [public/fonts](public/fonts)。

有问题请联系 [ceo@oopslane.com](mailto:ceo@oopslane.com)。
