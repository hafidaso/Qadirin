const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  let p = await b.newPage();
  p.on('response', (r) => {
    if (/RightsGuide|JobAdapter/.test(r.url())) console.log(r.status(), r.headers()['content-type']);
  });
  p.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 120));
  });
  await p.goto('http://localhost:4414/#/');
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await p.reload();
  await p.waitForTimeout(700);
  await p.context().setOffline(true);
  for (let r of ['droits', 'amenagement']) {
    await p.evaluate((r) => (location.hash = '/' + r), r);
    await p.waitForTimeout(500);
    console.log(r, await p.locator('h1').allTextContents());
  }
  await b.close();
})();
