const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  for (const route of ['', 'a-propos', 'sources', 'droits', 'emploi', 'projet', 'connexion']) {
    const p = await b.newPage({ viewport: { width: 1440, height: 950 }, serviceWorkers: 'block' });
    await p.addInitScript(() => {
      localStorage.setItem('qadirin_lang', 'fr');
      window.metrics = { lcp: 0, cls: 0 };
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) metrics.lcp = Math.round(e.startTime);
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) if (!e.hadRecentInput) metrics.cls += e.value;
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await p.goto('http://localhost:4414/#/' + route);
    await p.waitForSelector('main h1');
    await p.waitForTimeout(1500);
    console.log(
      route || 'home',
      await p.evaluate(() => ({
        ...metrics,
        localBytes: performance
          .getEntriesByType('resource')
          .filter((e) => e.name.startsWith(location.origin))
          .reduce((n, e) => n + e.transferSize, performance.getEntriesByType('navigation')[0].transferSize),
      })),
    );
    await p.close();
  }
  await b.close();
})();
