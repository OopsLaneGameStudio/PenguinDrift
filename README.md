# Penguin Drift

**Northern Lights · v1.0.0**

[简体中文](README.zh-CN.md) · [Development baseline](DEVLOG.md) · [Design](docs/design.zh-CN.md)

Pull back, let go and slide Pip into a friend's waiting flippers. Bank off an ice wall, catch a gust or thread a pair of flags. Miss by a whisker? Your last trail stays on the rink.

An independent browser game by **OopsLane Game Studio**. Eight islands, 80 main courses, eight secret routes, 240 stars and eight outfits. Try a daily precision run or take turns in a three-round duel on one screen.

## Play

Drag backward anywhere on the ice. Return to the starting point of the drag to cancel. Cross every flag line and ring numbered bells in order when present. Stop inside the golden circle. Fish and trick stars can be earned on separate successful runs.

Tap the stars for objectives, the crosshair for tap-to-aim and sliders, or the bulb for a route guide. Arrow keys adjust angle and power, Shift makes fine adjustments, Space launches, R retries and Escape pauses. Use Pause to switch language or motion settings. Progress stays in this browser on this origin. A blocked save falls back to memory.

## Develop

Use Node 22.13 or newer in the Node 22 line. The tested version is pinned in `.node-version`.

```sh
npm ci
npm run dev
```

| Command | What it checks or creates |
| --- | --- |
| `npm test` | Deterministic physics, progression, storage and platform tests |
| `npm run analyze` | Route witnesses and 5 × 5 tolerance grids in `test-results/routes.md` |
| `npm run build` | Type checking and the static site in `dist/` |
| `npm run preview` | Local HTTP preview of the static build |
| `npm run build:mock` | Separate studio lab in `dist-mock/` |
| `npm run test:engines` | Cross-engine checks and the local course bench |
| `npm run test:browser` | Builds both variants and exercises the game, touch, embedding and package limits |
| `npm run press` | Generates two cover concepts, three gameplay screenshots and a silent clip under `test-results/press/` |

Install test browsers with `npx playwright install chromium webkit` before browser tests or capture. Open `/tools/board.html` on the local development server for the course bench. Changes there stay in memory. To inspect the mock lab, serve `dist-mock` with `npx vite preview --outDir dist-mock` and choose Pause → Studio lab.

## Cloudflare Pages

Connect this repository on `main`. Use the repository root, `npm run build` and `dist`. The standalone build uses relative assets, local fonts, Canvas 2D and synthesized Web Audio. No account, backend, third-party SDK, ads or remote telemetry. The preview is marked noindex. Anyone who knows a public URL may open it.

Private studio project. All rights reserved for original code and art. Lilita One and Nunito are distributed under their respective SIL Open Font Licenses in [public/fonts](public/fonts).

For questions or issues, contact [ceo@oopslane.com](mailto:ceo@oopslane.com).
