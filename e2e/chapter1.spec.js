import { expect, test } from '@playwright/test';

const TAP_WAIT = 360;

async function tap(page, testId) {
  await page.waitForTimeout(TAP_WAIT);
  await page.getByTestId(testId).click();
}

async function maybeTap(page, testId) {
  if (await page.getByTestId(testId).count()) {
    await tap(page, testId);
    return true;
  }
  return false;
}

async function solveRunes(page) {
  const prompt = await page.getByTestId('story').innerText();
  const glyphs = await page.locator('[data-rune]').evaluateAll((nodes) => nodes.map((node) => node.dataset.rune));
  const order = /backwards/i.test(prompt) ? [...glyphs].reverse() : glyphs;
  for (const glyph of order) {
    await tap(page, `rune-${glyph}`);
  }
}

async function solveMix(page) {
  const text = await page.locator('body').innerText();
  if (/green/i.test(text)) {
    await tap(page, 'mix-blue');
    await tap(page, 'mix-yellow');
    return;
  }
  await tap(page, 'mix-blue');
  await tap(page, 'mix-red');
}

async function holdTogether(page) {
  await page.waitForTimeout(TAP_WAIT);
  for (const color of ['red', 'yellow', 'blue', 'white']) {
    const pad = page.getByTestId(`pad-${color}`);
    await pad.dispatchEvent('pointerdown');
    await pad.dispatchEvent('pointerup');
  }
  await expect(page.getByTestId('next')).toBeVisible({ timeout: 5000 });
  await tap(page, 'next');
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

async function playChapter(page, style) {
  const errors = [];
  const external = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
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
  await tap(page, 'begin');
  await tap(page, `style-all-${style}`);
  await tap(page, 'start-party');

  let guard = 0;
  while (guard < 250) {
    guard += 1;
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);

    if (await page.getByTestId('again').count()) break;
    if (await maybeTap(page, 'pass')) continue;
    if (await maybeTap(page, 'campfire')) continue;

    let choseLocation = false;
    for (const id of ['bakery', 'tower', 'workshop']) {
      if (await page.getByTestId(`location-${id}`).count()) {
        await tap(page, `location-${id}`);
        choseLocation = true;
        break;
      }
    }
    if (choseLocation) continue;

    if (await page.locator('[data-skill]').count()) {
      const skill = await page.locator('[data-skill]').first().getAttribute('data-skill');
      await tap(page, `skill-${skill}`);
      if (await page.getByTestId('special').count()) {
        await tap(page, 'special');
      } else {
        await tap(page, 'roll');
        if (await page.getByTestId('reroll').count()) await tap(page, 'reroll');
        if (await page.getByTestId('see-outcome').count()) await tap(page, 'see-outcome');
      }
      continue;
    }

    if (await page.getByTestId('see-outcome').count()) {
      await tap(page, 'see-outcome');
      continue;
    }

    if (await page.locator('[data-mix]').count()) {
      await solveMix(page);
      continue;
    }

    if (await page.locator('[data-rune]').count()) {
      await solveRunes(page);
      continue;
    }

    if (await page.getByTestId('choice-invited').count()) {
      await tap(page, 'choice-invited');
      continue;
    }

    if (await page.getByTestId('gust-roll').count()) {
      await tap(page, 'gust-roll');
      continue;
    }

    if (await page.getByTestId('pad-red').count()) {
      await holdTogether(page);
      continue;
    }

    if (await page.locator('[data-grow]:not([disabled])').count()) {
      const skill = await page.locator('[data-grow]:not([disabled])').first().getAttribute('data-grow');
      await tap(page, `grow-${skill}`);
      continue;
    }

    if (await maybeTap(page, 'next')) continue;

    throw new Error(`Could not advance the chapter UI at loop ${guard}`);
  }

  await expect(page.getByTestId('again')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Chapter 1 complete' })).toBeVisible();
  expect(errors, errors.join('\n')).toEqual([]);
  expect(external, external.join('\n')).toEqual([]);
}

test('plays Chapter 1 start to finish with word readers', async ({ page }) => {
  await playChapter(page, 'word');
});

test('plays Chapter 1 with picture readers', async ({ page }) => {
  await playChapter(page, 'picture');
});

test('plays Chapter 1 with puzzle masters', async ({ page }) => {
  await playChapter(page, 'puzzle');
});
