# Progress

## Done

1. Foundation: Vite, strict TypeScript, engine loop, loading and error screens, GitHub Pages workflow.
2. Museum: entrance, grounds, reception, five further rooms, doorway signs, furniture, empty exhibit frames, lighting. Textures are drawn in code, so there are no third-party assets.
3. Walking: keyboard, pointer lock with drag fallback, basic touch controls, sprint, collision with walls and furniture, pause menu.

## Verified

- `npm run check` and `npm run build` pass.
- Browser tests in Chrome with software WebGL: walking in through the front door, pausing, a screenshot of every room, a phone-sized touch layout, and the missing-WebGL message.
- Screenshots were looked at.

## Not verified

- The GitHub Actions workflow on GitHub.
- Frame rate on real hardware; real phones and touch gestures; pointer lock with a real mouse; Firefox and Safari.

Graphics settings: Auto, Low, Medium and High, with an FPS readout. Auto starts at Medium and drops to Low below 45 FPS.

People: a guide, two guards, a recruiter, a student and two walking visitors, built in code as low-poly figures (not Blender or GLB models), with blinking, head turning and dialogue.

Minimap (M to enlarge), a logo, an arched gateway, pediment, dome, windows, arched doorways, pilasters and ceiling beams. Day and night cycle (4 minutes per day) that affects the outdoors only.

Roaming people with pathfinding between rooms, an information desk attendant and a guided tour. Figures have jointed legs and more detail; Low graphics hides the three extra visitors.

31 exhibits (including four Technical Lab diagrams) written from the CV and LinkedIn with a reading panel (no screenshots or certificate images yet), deeper dialogue, chats between people and speech bubbles.

Character voices using the device speech engine, with Web Audio murmurs as a fallback and for chats. Not yet checked by ear.

## Still to do

Screenshots and certificate images, the portfolio directory and search, directory and search (6), audio and atmosphere (7), mobile tuning (8), final testing and deployment (9).
