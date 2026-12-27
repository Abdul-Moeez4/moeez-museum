# The Moeez Museum

A walkable 3D museum that doubles as the cybersecurity portfolio of **Abdul Moeez Siddiqui**. Explore it in first person, right in the browser.

**[Visit the museum](https://abdul-moeez4.github.io/moeez-museum/)**

[LinkedIn](https://linkedin.com/in/abdul-moeez-siddiqui) · [Medium](https://medium.com/@abdulmoeezsiddiqui4)

## What's inside

| Room          | On the walls                                                             |
| ------------- | ------------------------------------------------------------------------ |
| Outside       | FAST NUCES campus and a timeline from 2022 to today                      |
| Reception     | Information desk and the way to every gallery                            |
| Projects      | AuditX, J.A.T Wallet, the threat detection lab, AWS projects and more    |
| Experience    | Teaching, internships and research                                       |
| Writing       | SOC Chronicles, blue team and forensics write-ups, lab series and essays |
| Certificates  | Education, certifications and training                                   |
| Technical Lab | Diagrams of how the alerting pipeline, AuditX and the lab work           |

There are 36 exhibits, each with a story you can read.

- A guide who gives a tour, and visitors who walk around and chat in speech bubbles
- Minimap, neon signs, statues and a day and night cycle
- Graphics settings (Auto, Low, Medium, High) for slower computers

## Controls

| Action             | Keyboard and mouse | Touch screen        |
| ------------------ | ------------------ | ------------------- |
| Walk               | WASD or arrow keys | Drag the left half  |
| Look               | Mouse or drag      | Drag the right half |
| Run                | Shift              |                     |
| Talk / read        | E                  | Tap the button      |
| Next stop on tour  | N                  | Tap the button      |
| Enlarge the map    | M                  |                     |
| Menu / close panel | Esc                | Tap the button      |

## Built with

TypeScript, [Three.js](https://threejs.org/) and Vite, with no backend. The building, people, statues and textures are all made in code, so there are no third-party art assets. Collision and pathfinding are written for this project.

## Run it yourself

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

## Editing the content

- Exhibits: `src/data/exhibits.ts`
- Characters and dialogue: `src/data/characters.ts` and `src/data/chats.ts`
- Guided tour: `src/data/tour.ts`
- Floor plan and picture positions: `src/world/layout.ts`

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml`, which checks, builds and publishes to GitHub Pages. In a fork, first set **Settings > Pages > Source** to **GitHub Actions**.

More detail: [plan](docs/PLAN.md) and [progress](docs/PROGRESS.md).
