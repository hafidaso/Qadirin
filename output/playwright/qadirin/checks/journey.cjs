const { chromium } = require('playwright'),
  assert = require('node:assert/strict'),
  fs = require('fs');
const base = 'http://localhost:4414/#/',
  out = 'output/playwright/qadirin/';
const routes = [
  '',
  'a-propos',
  'projet',
  'comptes',
  'engagements',
  'sources',
  'droits',
  'emploi',
  'amenagement',
  '',
];
(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
  let p = await b.newPage({ reducedMotion: 'reduce', viewport: { width: 1366, height: 850 } });
  p.setDefaultTimeout(9000);
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push([r.status(), new URL(r.url()).pathname]);
  });
  await p.addInitScript(() => localStorage.setItem('qadirin_lang', 'fr'));
  const $ = (s) => p.locator(s).first();
  const go = async (r) => {
    await p.goto(base + r);
    await p.waitForTimeout(100);
    await $('main h1').waitFor();
    assert(!/indisponible/.test(await $('main h1').innerText()), r);
  };
  await go('');
  await p.keyboard.press('Tab');
  await p.keyboard.press('Enter');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'main-content');
  await $('#toggle-decouvrir').focus();
  await p.keyboard.press('Enter');
  await p.keyboard.press('Escape');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'toggle-decouvrir');
  for (let i = 1; i <= 3; i++) {
    for (const r of routes) {
      await go(r);
      if (r === 'amenagement') await $('canvas').waitFor();
    }
    console.log('navigation', i, 'ok');
  }
  await go('a-propos');
  for (let i = 0; i < 4; i++) {
    await p
      .locator('.hiba article')
      .nth(i)
      .evaluate((e) => e.scrollIntoView({ block: 'center' }));
    await p.waitForFunction(
      (i) => document.querySelector('.hiba article[data-current=true]')?.dataset.index === String(i),
      i,
    );
  }
  await go('projet');
  for (let i = 0; i < 4; i++) {
    let el = p.locator('.city button').nth(i);
    await el.focus();
    await p.keyboard.press('Space');
    assert.equal(await el.getAttribute('aria-pressed'), 'true');
    assert.equal(
      await $('.actor-info a').getAttribute('href'),
      ['#/emploi', '#/amenagement', '#/association', '#/decideur'][i],
    );
  }
  await go('comptes');
  await $('.audience-photo').click();
  assert.equal(await $('.audience-photo').getAttribute('aria-pressed'), 'true');
  await go('engagements');
  for (const el of await p.locator('[role=switch]').all()) {
    await el.focus();
    await p.keyboard.press('Space');
  }
  assert.equal(await p.locator('.privacy li').count(), 3);
  await $('.privacy button').click();
  assert.equal(await p.locator('.privacy li').count(), 2);
  await go('sources');
  assert.equal(await p.locator('.sky circle').count(), 1414);
  for (const el of await p.locator('.sky button').all()) {
    await el.click();
    assert.equal(
      (await p.locator('.sky td').allTextContents()).reduce((s, n) => s + Number(n.replace(/\D/g, '')), 0),
      1414,
    );
  }
  for (let i = 0; i < 10; i++) {
    await $('main select').selectOption({ index: i });
    assert.equal(await $('.record').locator('dd').count(), 10);
  }
  await $('.source-tools input').fill('BTS');
  assert.equal(await p.locator('.catalog').count(), 1);
  await $('.source-tools input').fill('');
  await $('.source-tools select').selectOption('MSISF');
  assert.equal(await p.locator('.catalog').count(), 1);
  await $('.catalog summary').click();
  await p.locator('.comparison').evaluate((e) => e.scrollIntoView());
  await p.locator('.ed-band button').last().click();
  assert.equal(await p.locator('.comparison code').count(), 0);
  await $('.comparison a').click();
  await p.waitForTimeout(700);
  assert.match(await $('main').innerText(), /ANAPEC Agence SEFROU/i);
  console.log('stories, roles, privacy and data ok');
  await go('droits');
  assert.equal(await p.locator('.rights-row').count(), 38);
  await $('#rights-search').fill('certificat');
  await $('.rights-toggle').click();
  await $('.doc-check input').check();
  const down = p.waitForEvent('download');
  await $('a[download]').click();
  assert.match(fs.readFileSync(await (await down).path(), 'utf8'), /\[x\]/);
  await p.reload();
  await $('.rights-toggle').click();
  assert(await $('.doc-check input').isChecked());
  await p.emulateMedia({ media: 'print' });
  assert.equal(await p.locator('.rights-row:visible').count(), 1);
  await p.emulateMedia({ media: 'screen' });
  await $('.check-tools button').click();
  await go('emploi?contrat=internship');
  const count = async (n) => {
    assert.equal(await p.locator('.marketplace-job').count(), n);
    assert.match(await $('.marketplace .section-title').innerText(), new RegExp('\\(' + n + '\\)'));
  };
  await count(1);
  await p.locator('.condition-list input').nth(3).check();
  await count(0);
  await $('.filter-total button').click();
  await count(5);
  await p.locator('.condition-list input').nth(1).check();
  await p.locator('.condition-list input').nth(2).check();
  await count(2);
  await $('#offers-search').fill('Excel');
  await count(2);
  await p.locator('.simulation-link').last().click();
  await $('#job-select').waitFor();
  assert.equal(await $('#job-select').inputValue(), 'client-agent');
  await go('emploi?archives');
  assert.match(await $('main').innerText(), /Archives des concours réservés/);
  console.log('checklist, print, download, filters, archives and simulator links ok');
  for (const role of ['person', 'employer', 'association', 'decider']) {
    await go('inscription?profil=' + role);
    assert.equal(await p.locator('#au-org').count(), Number(role !== 'person'));
    assert.equal(await p.locator('#au-region').count(), Number(role === 'association'));
    await $('.login-form button[type=submit]').click();
    assert(await $('.login-form').evaluate((e) => !e.checkValidity()));
  }
  await go('connexion');
  assert.equal(await p.locator('.login-demos:visible').count(), 0);
  await $('.login-top summary').click();
  assert.equal(await p.locator('.login-demos button:visible').count(), 4);
  await go('amenagement');
  await $('canvas').waitFor();
  await $('.model-tools button').press('Enter');
  await $('main input[type=checkbox]').check();
  assert(await $('main input[type=checkbox]').isChecked());
  await go('decideur');
  await $('canvas').waitFor();
  await $('.model-tools button').press('Space');
  let prior = await $('.model-result').innerText();
  await $('.model-list input').check();
  assert.notEqual(await $('.model-result').innerText(), prior);
  const exportFile = p.waitForEvent('download');
  await p.locator('.model-actions button').last().click();
  console.log('map export', (await exportFile).suggestedFilename());
  await p.close();
  p = await b.newPage({ serviceWorkers: 'block' });
  await p.addInitScript(() => {
    const old = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.startsWith('webgl') ? null : old.call(this, type, ...args);
    };
  });
  for (const r of ['amenagement', 'decideur']) {
    await go(r);
    await $('.model-failed').waitFor();
    await $('main input[type=checkbox]').check();
  }
  console.log('form validation, 3D, no WebGL fallback ok', errors);
  assert.equal(errors.length, 0);
  await b.close();
})().catch((e) => {
  console.error(String(e).slice(0, 300), e.stack?.split('\n').slice(-3));
  process.exit(1);
});
