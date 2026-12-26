# The Moeez Museum

A first-person 3D cybersecurity portfolio museum for Abdul Moeez Siddiqui.

**Status:** Stages 1 to 3 done: you can walk through the museum. Exhibits come from the CV (src/data/exhibits.ts); press E at a picture to read one. Controls: WASD or arrows, mouse or drag to look, Shift to run, Esc for the menu. On touch screens, drag the left half to walk and the right half to look.

## Run

Needs Node 22.12 or newer.

```sh
npm ci
npm run dev
```

| Command            | Purpose                                                     |
| ------------------ | ----------------------------------------------------------- |
| `npm run check`    | Lint, formatting, type check, unit tests                    |
| `npm run build`    | Production build in `dist/`                                 |
| `npm run test:e2e` | Browser tests against the build (run `npm run build` first) |

For browser tests, run `npx playwright install chromium` once, or set `CHROME_PATH`.

## Deploy

Push to `main`, then in the repository choose **Settings > Pages > Source: GitHub Actions**. `.github/workflows/deploy.yml` checks, builds and publishes `dist/`.

See [docs/PLAN.md](docs/PLAN.md) for the architecture, layout, dependencies and roadmap, and [docs/PROGRESS.md](docs/PROGRESS.md) for what has been done and verified.
