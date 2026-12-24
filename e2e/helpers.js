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

export async function playUntilTogether(page) {
  let guard = 0;
  while (guard < 250) {
    guard += 1;
    if (await page.getByTestId('pad-red').count()) return;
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
      if (await page.getByTestId('special').count()) await tap(page, 'special');
      else {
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
      const text = await page.locator('body').innerText();
      if (/green/i.test(text)) {
        await tap(page, 'mix-blue');
        await tap(page, 'mix-yellow');
      } else {
        await tap(page, 'mix-blue');
        await tap(page, 'mix-red');
      }
      continue;
    }
    if (await page.locator('[data-rune]').count()) {
      const prompt = await page.getByTestId('story').innerText();
      const glyphs = await page.locator('[data-rune]').evaluateAll((nodes) => nodes.map((node) => node.dataset.rune));
      const order = /backwards/i.test(prompt) ? [...glyphs].reverse() : glyphs;
      for (const glyph of order) await tap(page, `rune-${glyph}`);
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
    if (await maybeTap(page, 'next')) continue;
    throw new Error(`Could not reach Together at loop ${guard}`);
  }
  throw new Error('Together pads never appeared');
}
