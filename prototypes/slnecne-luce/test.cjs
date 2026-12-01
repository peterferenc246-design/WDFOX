const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH });
  const errors = [];
  const html = readFileSync(join(__dirname, 'index.html'), 'utf8');
  const desktop = await browser.newPage({ viewport: { width: 1365, height: 900 } });
  desktop.on('pageerror', error => errors.push(error.message));
  await desktop.setContent(html);
  const angle = page => page.locator('.wheel').evaluate(wheel =>
    parseFloat(wheel.style.getPropertyValue('--rotation')));
  const initial = await angle(desktop);
  await desktop.waitForFunction(value => {
    return Math.abs(parseFloat(document.querySelector('.wheel').style.getPropertyValue('--rotation')) - value) > 2;
  }, initial);
  console.log('PASS desktop auto-rotation');
  const selectRay = async (page, name) => {
    const box = await page.getByRole('button', { name, exact: true }).locator('.ray-label').boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  };
  await selectRay(desktop, 'Príroda');
  assert.equal(await desktop.locator('#activity-title').textContent(), 'Príroda');
  assert.match(await desktop.locator('#activity-description').textContent(), /Vyjdi von/);
  assert.equal(await desktop.getByRole('button', { name: 'Príroda' }).getAttribute('aria-pressed'), 'true');
  await desktop.waitForFunction(() => {
    const wheel = document.querySelector('.wheel').getBoundingClientRect();
    const label = document.querySelector('[aria-pressed=true] .ray-label').getBoundingClientRect();
    return Math.abs(label.x + label.width / 2 - (wheel.x + wheel.width / 2)) < 1
      && label.y > wheel.y + wheel.height / 2;
  });
  await desktop.waitForFunction(() => parseFloat(document.querySelector('.wheel').style.getPropertyValue('--rotation')) === 0);
  const aligned = await angle(desktop);
  await desktop.waitForTimeout(1000);
  assert.equal(await angle(desktop), aligned);
  await desktop.waitForFunction(value => parseFloat(document.querySelector('.wheel').style.getPropertyValue('--rotation')) > value + 1, aligned);
  console.log('PASS click opens matching description, aligns ray at bottom, holds, and resumes');
  await desktop.getByRole('button', { name: 'Zastaviť otáčanie' }).click();
  const stopped = await angle(desktop);
  await desktop.waitForTimeout(250);
  assert.equal(await angle(desktop), stopped);
  const names = ['Tvorba', 'Pohyb', 'Príroda', 'Hudba', 'Hry', 'Čítanie', 'Oddych', 'Objavy'];
  for (const name of names) {
    await desktop.getByRole('button', { name, exact: true }).press('Enter');
    assert.equal(await desktop.locator('#activity-title').textContent(), name);
    assert.equal(await desktop.locator('[aria-pressed=true]').count(), 1);
  }
  await desktop.waitForTimeout(650);
  const selectedAngle = await angle(desktop);
  await desktop.waitForTimeout(250);
  assert.equal(await angle(desktop), selectedAngle);
  await desktop.getByRole('button', { name: 'Spustiť otáčanie' }).click();
  await desktop.waitForFunction(value => parseFloat(document.querySelector('.wheel').style.getPropertyValue('--rotation')) > value + 1, selectedAngle);
  console.log('PASS pause/resume and keyboard selection for all eight rays');
  const mobile = await browser.newPage({
    viewport: { width: 320, height: 650 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce'
  });
  mobile.on('pageerror', error => errors.push(error.message));
  await mobile.setContent(html);
  assert.equal(await mobile.getByRole('button', { name: 'Spustiť otáčanie' }).count(), 1);
  for (const name of names) {
    await mobile.getByRole('button', { name, exact: true }).locator('.ray-label').tap();
    assert.equal(await mobile.locator('#activity-title').textContent(), name);
    assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth), 320);
    const labelsFit = await mobile.locator('.ray-label').evaluateAll(labels => labels.every(label => {
      const { left, right } = label.getBoundingClientRect();
      return left >= 0 && right <= innerWidth;
    }));
    assert(labelsFit);
  }
  assert.deepEqual(errors, []);
  console.log('PASS touch selection, reduced motion and no horizontal overflow at 320px');
  await browser.close();
})().catch(error => {
  console.error(error);
  process.exit(1);
});
