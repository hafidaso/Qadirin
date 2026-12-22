const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  for (const r of ['droits', 'amenagement']) {
    let p = await b.newPage({ serviceWorkers: 'block' });
    let attempts = 0;
    await p.route(/assets\/(RightsGuideView|JobAdapterView)-.+\.js$/, (route) =>
      ++attempts === 1 ? route.abort() : route.continue(),
    );
    await p.goto('http://localhost:4414/#/' + r);
    await p.locator(r === 'droits' ? '#rights-search' : '#job-select').waitFor({ timeout: 9000 });
    console.log(r, attempts, 'attempts');
    assert.equal(attempts, 2);
    await p.close();
  }
  await b.close();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
