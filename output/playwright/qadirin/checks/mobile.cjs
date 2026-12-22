const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const p = await b.newPage({
    serviceWorkers: 'block',
    viewport: { width: 320, height: 800 },
    isMobile: true,
    hasTouch: true,
  });
  const $ = (s) => p.locator(s).first();
  p.setDefaultTimeout(9000);
  await p.goto('http://localhost:4414/#/');
  await $('.language-picker select').selectOption('ar');
  await $('#toggle-access').tap();
  await p.locator('#header-access .seg-btn').last().tap();
  await $('#header-access .btn-secondary').tap();
  assert.equal(await $('html').getAttribute('data-contrast'), 'high');
  assert.equal(await $('html').getAttribute('data-scale'), 'xlarge');
  await $('#toggle-navigation').tap();
  await $('#header-navigation a[href="#/projet"]').tap();
  await p.locator('.city button').last().tap();
  assert.equal(await $('.actor-info a').getAttribute('href'), '#/decideur');
  await $('#toggle-navigation').tap();
  await $('#header-navigation a[href="#/sources"]').tap();
  await $('.sky button').last().tap();
  for (const button of await p.locator('.sky button').all()) {
    await button.tap();
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 320);
  }
  await $('.facts summary').tap();
  await $('.catalog summary').tap();
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 320);
  console.log('320px touch RTL menu, zoom, contrast, city, data ok');
  await b.close();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
