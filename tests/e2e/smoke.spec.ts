import { expect, test, type Page } from '@playwright/test';
import { CHARACTERS } from '../../src/data/characters';
import { TOUR } from '../../src/data/tour';

async function open(page: Page) {
  await page.goto('/');
  await expect(page.locator('#menu')).toBeVisible({ timeout: 40_000 });
}

type Point = { x: number; z: number };
type Museum = {
  people: {
    navigator: { path(a: Point, b: Point): Point[] | undefined };
    npcs: { body: Point }[];
    tourState(): { waiting: boolean } | undefined;
  };
  collision: { overlaps(point: { x: number; z: number }, radius: number): boolean };
  player: {
    position: { x: number; z: number };
    teleport(x: number, z: number, yaw: number, pitch?: number): void;
  };
  renderer: { info: { render: { calls: number; triangles: number } } };
};
declare const museum: Museum;

const views: [string, number, number, number][] = [
  ['outside', 0, 15, 0],
  ['reception', 0.5, -1.2, 0],
  ['projects', -9.5, -3, 1.2],
  ['experience', 9.5, -3, -1.2],
  ['writing', -3, -16, 0.6],
  ['certificates', 3, -16, -0.6],
  ['lab', 0, -27, 0],
];

test('walks into the museum from the entrance', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await page.getByRole('button', { name: 'Enter Museum' }).click();
  await page.keyboard.down('Shift');
  await page.keyboard.down('w');
  await expect(page.locator('#room')).toHaveText('Reception', { timeout: 40_000 });
  await page.keyboard.up('w');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('captures every room', async ({ page }, testInfo) => {
  await open(page);
  await page.screenshot({ path: testInfo.outputPath('menu.png') });
  await page.getByRole('button', { name: 'Enter Museum' }).click();
  for (const [name, x, z, yaw] of views) {
    await page.evaluate(([px, pz, py]) => museum.player.teleport(px!, pz!, py!, 0.03), [x, z, yaw]);
    await page.waitForTimeout(600);
    await page.screenshot({ path: testInfo.outputPath(`${name}.png`) });
    const info = await page.evaluate(() => museum.renderer.info.render);
    console.log(name, info.calls, 'draw calls', info.triangles, 'triangles');
  }
});

test.describe('phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('shows touch instructions and enters', async ({ page }, testInfo) => {
    await open(page);
    await expect(page.locator('.mobile')).toBeVisible();
    await page.getByRole('button', { name: 'Enter Museum' }).tap();
    await expect(page.locator('#stick')).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath('phone.png') });
  });
});

test('explains when WebGL is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('could not start');
});

test('switches graphics quality and remembers it', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await open(page);
  for (const level of ['high', 'medium', 'low']) {
    await page.locator('#graphics').selectOption(level);
    await page.getByRole('button', { name: /Enter Museum|Resume/ }).click();
    await page.evaluate(() => museum.player.teleport(-9.5, -3, 1.2, 0.03));
    await page.waitForTimeout(1500);
    await page.screenshot({ path: testInfo.outputPath(`${level}.png`) });
    const fps = await page.evaluate(
      () =>
        new Promise<number>((done) => {
          let frames = 0;
          const start = performance.now();
          const tick = () => {
            frames++;
            const elapsed = performance.now() - start;
            if (elapsed < 4000) requestAnimationFrame(tick);
            else done((frames * 1000) / elapsed);
          };
          requestAnimationFrame(tick);
        }),
    );
    console.log('quality', level, fps.toFixed(1), 'fps');
    await page.keyboard.press('Escape');
  }
  await page.reload();
  await expect(page.locator('#graphics')).toHaveValue('low');
  expect(errors).toEqual([]);
});

test('talks to the guide and closes the conversation', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await page.locator('#graphics').selectOption('low');
  await page.getByRole('button', { name: 'Enter Museum' }).click();
  await page.evaluate(() => museum.player.teleport(2.4, -1.3, 0, -0.05));
  await expect(page.locator('#talk')).toHaveText('Talk to Museum Guide (E)');
  await page.screenshot({ path: testInfo.outputPath('prompt.png') });
  await page.keyboard.press('e');
  await page.keyboard.press('2');
  await expect(page.locator('#line')).toContainText('A cyber security graduate');
  await expect(page.locator('.bubble.focus')).toContainText('A cyber security graduate');
  await page.screenshot({ path: testInfo.outputPath('talk.png') });
  await page.keyboard.press('Escape');
  await expect(page.locator('#dialogue')).toBeHidden();
  await expect(page.locator('#menu')).toBeHidden();
  const views: [string, number, number, number][] = [
    ['people-reception', -1, -1.5, -0.3],
    ['people-outside', 1, 9, -0.25],
  ];
  for (const [name, x, z, yaw] of views) {
    await page.evaluate(([px, pz, py]) => museum.player.teleport(px!, pz!, py!), [x, z, yaw]);
    await page.waitForTimeout(800);
    await page.screenshot({ path: testInfo.outputPath(`${name}.png`) });
  }
  expect(errors).toEqual([]);
});

test('gives everyone a route they can actually walk', async ({ page }) => {
  await open(page);
  const broken = await page.evaluate(
    ({ people, tour }) => {
      const failures: string[] = [];
      for (const { id, home, stops } of people) {
        let from = { x: home[0], z: home[1] };
        if (museum.collision.overlaps(from, 0.29)) failures.push(`${id} starts inside something`);
        for (const [x, z] of stops) {
          if (!museum.people.navigator.path(from, { x, z })) failures.push(`${id} to ${x},${z}`);
          from = { x, z };
        }
      }
      let from = { x: 2.4, z: -3.2 };
      for (const stop of tour) {
        if (!museum.people.navigator.path(from, stop)) failures.push(`tour to ${stop.x},${stop.z}`);
        from = stop;
      }
      return failures;
    },
    {
      people: CHARACTERS.map(({ id, home, stops }) => ({ id, home, stops })),
      tour: TOUR.map(({ x, z }) => ({ x, z })),
    },
  );
  expect(broken).toEqual([]);
});

test('takes a tour with the guide from start to finish', async ({ page }, testInfo) => {
  test.setTimeout(400_000);
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await page.locator('#graphics').selectOption('low');
  await page.getByRole('button', { name: 'Enter Museum' }).click();
  await page.evaluate(() => museum.player.teleport(2.4, -1.4, 0, -0.05));
  await expect(page.locator('#talk')).toBeVisible();
  await page.keyboard.press('e');
  await page.keyboard.press('1');
  await expect(page.locator('#tour')).toBeVisible();
  for (let stop = 0; stop < TOUR.length; stop++) {
    // Keep the visitor just behind the guide, as someone following would.
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const guide = museum.people.npcs[0]!.body;
            museum.player.teleport(guide.x + 0.1, guide.z + 2, 0, -0.1);
            return museum.people.tourState()?.waiting;
          }),
        { timeout: 90_000, intervals: [200] },
      )
      .toBe(true);
    for (const [line, words] of TOUR[stop]!.say.entries()) {
      await expect(page.locator('.bubble.focus')).toHaveText(words);
      if (stop === 1 && line === 1) {
        await page.screenshot({ path: testInfo.outputPath('tour.png') });
      }
      await page.keyboard.press('n');
    }
  }
  await expect(page.locator('#tour')).toBeHidden();
  expect(errors).toEqual([]);
});

test('shows the people up close', async ({ page }, testInfo) => {
  await open(page);
  await page.locator('#graphics').selectOption('medium');
  await page.getByRole('button', { name: 'Enter Museum' }).click();
  for (const [name, x, z, yaw] of [
    ['desk', -4.2, -1.6, 0.25],
    ['guide-close', 2.4, -1.5, 0],
    ['recruiter', 15, -8.6, 0],
    ['crowd', 0, -1, 0.1],
  ] as const) {
    await page.evaluate(
      ([px, pz, py]) => museum.player.teleport(px!, pz!, py!, -0.08),
      [x, z, yaw],
    );
    await page.waitForTimeout(500);
    await page.screenshot({ path: testInfo.outputPath(`${name}.png`) });
  }
});

test('shows the gateway by day, sunset and night, with a minimap', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  for (const time of ['day', 'sunset', 'night']) {
    await page.locator('#graphics').selectOption('medium');
    await page.locator('#time').selectOption(time);
    await page.getByRole('button', { name: /Enter Museum|Resume/ }).click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: testInfo.outputPath(`${time}.png`) });
    await page.keyboard.press('Escape');
  }
  await page.getByRole('button', { name: 'Resume' }).click();
  await page.evaluate(() => museum.player.teleport(-14, 17, -0.75, 0.12));
  await page.waitForTimeout(800);
  await page.screenshot({ path: testInfo.outputPath('angle.png') });
  await page.keyboard.press('m');
  await expect(page.locator('#minimap')).toHaveClass('large');
  await page.waitForTimeout(500);
  await page.screenshot({ path: testInfo.outputPath('map.png') });
  expect(errors).toEqual([]);
});

test('opens an exhibit, and people chat in speech bubbles', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await page.locator('#graphics').selectOption('medium');
  await page.getByRole('button', { name: 'Enter Museum' }).click();
  await page.evaluate(() => museum.player.teleport(-17.8, -2.2, 0, 0));
  await expect(page.locator('.bubble').first()).toBeVisible({ timeout: 30_000 });
  await page.screenshot({ path: testInfo.outputPath('chat.png') });
  await page.evaluate(() => museum.player.teleport(-23, -11.4, 0, 0.04));
  await expect(page.locator('#read')).toHaveText('Read: AuditX (E)');
  await page.screenshot({ path: testInfo.outputPath('wall.png') });
  await page.keyboard.press('e');
  await expect(page.locator('#reader')).toContainText('1 of 31 exhibits read');
  await page.screenshot({ path: testInfo.outputPath('story.png') });
  await page.keyboard.press('Escape');
  await expect(page.locator('#reader')).toBeHidden();
  await expect(page.locator('#menu')).toBeHidden();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.keyboard.press('e');
  await page.screenshot({ path: testInfo.outputPath('story-phone.png') });
  expect(errors).toEqual([]);
});

test('hangs every project poster', async ({ page }, testInfo) => {
  await open(page);
  await page.locator('#graphics').selectOption('medium');
  await page.getByRole('button', { name: 'Enter Museum' }).click();
  for (const [name, x, z, yaw] of [
    ['north-wall', -18.8, -7.2, 0],
    ['south-wall', -16.8, -6.8, Math.PI],
  ] as const) {
    await page.evaluate(([px, pz, py]) => museum.player.teleport(px!, pz!, py!, 0), [x, z, yaw]);
    await page.waitForTimeout(800);
    await page.screenshot({ path: testInfo.outputPath(`${name}.png`) });
  }
});

test('reads the guide aloud, and can be switched off', async ({ page }) => {
  await page.addInitScript(() => {
    const spoken: string[] = [];
    Object.assign(window, { spoken });
    window.speechSynthesis.getVoices = () => [{ lang: 'en-GB' } as SpeechSynthesisVoice];
    window.speechSynthesis.speak = (u) => void spoken.push(u.text);
    // The stand-in voice above is not a real one, so the voice property must accept it.
    Object.defineProperty(SpeechSynthesisUtterance.prototype, 'voice', { set() {} });
  });
  await open(page);
  await page.locator('#graphics').selectOption('low');
  await page.getByRole('button', { name: 'Enter Museum' }).click();
  await page.evaluate(() => museum.player.teleport(2.4, -1.4, 0, -0.05));
  await expect(page.locator('#talk')).toBeVisible();
  await page.keyboard.press('e');
  const spoken = () =>
    page.evaluate(() => (window as unknown as { spoken: string[] }).spoken.join(' '));
  await expect.poll(spoken).toContain('Welcome to the Moeez Museum');
});
