import { expect, test } from '@playwright/test';

const TAP_WAIT = 360;

async function tap(page, testId) {
  await page.waitForTimeout(TAP_WAIT);
  await page.getByTestId(testId).click();
}

async function startParty(page, style = 'word', realDice = false) {
  await page.goto('/');
  await tap(page, 'begin');
  await tap(page, `style-all-${style}`);
  if (realDice) await tap(page, 'setup-real-dice');
  await tap(page, 'start-party');
}

async function reachBakeryObstacle(page) {
  await tap(page, 'next');
  await tap(page, 'next');
  await tap(page, 'next');
  await tap(page, 'location-bakery');
  await tap(page, 'next');
  await tap(page, 'pass');
}

function isLocalRequest(url) {
  if (url.startsWith('data:') || url.startsWith('blob:') || url.startsWith('about:')) return true;
  try {
    const parsed = new URL(url);
    return parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost';
  } catch {
    return false;
  }
}

test('title screen makes no external network requests', async ({ page }) => {
  const external = [];
  page.on('request', (request) => {
    if (!isLocalRequest(request.url())) external.push(request.url());
  });
  await page.route('**/*', (route) => {
    if (!isLocalRequest(route.request().url())) {
      external.push(route.request().url());
      return route.abort();
    }
    return route.continue();
  });
  await page.goto('/');
  await expect(page.getByTestId('begin')).toBeVisible();
  await expect(page.locator('.scene-layer.color')).toHaveCount(1);
  expect(external, external.join('\n')).toEqual([]);
});

test('tap guard ignores a second Next during the page-change lock', async ({ page }) => {
  await startParty(page, 'word');
  const first = await page.getByTestId('story').innerText();
  await page.waitForTimeout(TAP_WAIT);
  await page.getByTestId('next').click();
  await page.getByTestId('next').click({ force: true });
  const second = await page.getByTestId('story').innerText();
  expect(second).not.toBe(first);
  expect(second).toContain('Last night the lantern went out');
});

test('picture, word, and puzzle obstacle UIs follow the reading-style rules', async ({ page }) => {
  await startParty(page, 'picture');
  await reachBakeryObstacle(page);
  await expect(page.locator('[data-skill]')).toHaveCount(3);
  const pictureLabels = await page.locator('[data-skill]').allInnerTexts();
  expect(pictureLabels.some((label) => label === 'Break the crust' || label === 'Fan the oven')).toBe(true);
  await tap(page, await page.locator('[data-skill]').first().getAttribute('data-testid'));
  await expect(page.getByTestId('go-big')).toHaveCount(0);

  await startParty(page, 'word');
  await reachBakeryObstacle(page);
  await expect(page.locator('[data-skill]')).toHaveCount(4);
  await tap(page, 'skill-strong');
  await expect(page.getByTestId('go-big')).toBeVisible();

  await startParty(page, 'puzzle');
  await reachBakeryObstacle(page);
  await expect(page.locator('[data-skill]')).toHaveCount(4);
  await tap(page, 'skill-strong');
  await expect(page.getByTestId('go-big')).toBeVisible();
});

test('real dice can resolve an obstacle roll and a free picture re-roll', async ({ page }) => {
  await startParty(page, 'picture', true);
  await reachBakeryObstacle(page);
  const skill = await page.locator('[data-skill]').first().getAttribute('data-testid');
  await tap(page, skill);
  await tap(page, 'roll');
  const count = await page.locator('.die').count();
  for (let i = 0; i < count; i += 1) await tap(page, 'face-1');
  await expect(page.getByTestId('reroll')).toBeVisible();
  await tap(page, 'reroll');
  const rerollCount = await page.locator('.die').count();
  for (let i = 0; i < rerollCount; i += 1) await tap(page, 'face-6');
  await expect(page.getByTestId('see-outcome')).toBeVisible();
});

test('mixing the same lantern twice asks for a different second lantern', async ({ page }) => {
  await startParty(page, 'word');
  await tap(page, 'next');
  await tap(page, 'next');
  await tap(page, 'next');
  await tap(page, 'location-tower');
  await tap(page, 'next');
  await tap(page, 'mix-blue');
  await tap(page, 'mix-blue');
  await expect(page.getByTestId('story')).toHaveText('Choose a different second lantern.');
  await tap(page, 'mix-blue');
  await tap(page, 'mix-yellow');
  await expect(page.getByTestId('story')).toContainText('make green');
});

test('phone bakery choices stay reachable without sideways scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 760 });
  await startParty(page, 'word');
  await reachBakeryObstacle(page);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
  const last = page.locator('[data-skill]').last();
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeVisible();
  const box = await last.boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(48);
});

test('Read to me hides when speechSynthesis is missing', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, get: () => undefined });
  });
  await page.goto('/');
  await expect(page.getByTestId('begin')).toBeVisible();
  await expect(page.getByTestId('read-to-me')).toHaveCount(0);
  await tap(page, 'begin');
  await tap(page, 'style-all-word');
  await tap(page, 'start-party');
  await expect(page.getByTestId('hud-read')).toHaveCount(0);
});

test('together succeeds with a simultaneous four-pad hold', async ({ page }) => {
  test.setTimeout(120000);
  await startParty(page, 'word');
  // Drive the chapter with the same helper path as the full playthrough, then hold.
  const { playUntilTogether } = await import('./helpers.js');
  await playUntilTogether(page);
  await page.waitForTimeout(TAP_WAIT);
  for (const color of ['red', 'yellow', 'blue', 'white']) {
    await page.getByTestId(`pad-${color}`).dispatchEvent('pointerdown');
  }
  await expect(page.getByTestId('next')).toBeVisible({ timeout: 4000 });
});
