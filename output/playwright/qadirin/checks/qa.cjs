const { chromium } = require('playwright'),
  fs = require('fs');
const base = 'http://localhost:4414/#/',
  out = 'output/playwright/qadirin/';
const routes = [
  'a-propos',
  'projet',
  'comptes',
  'engagements',
  'sources',
  'droits',
  'emploi',
  'connexion',
  'inscription',
  '',
  'amenagement',
  'decideur',
];
(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
  const mode = process.argv[2] || 'quick';
  async function run(lang) {
    let p = await b.newPage({ serviceWorkers: 'block', reducedMotion: 'reduce' });
    p.setDefaultTimeout(9000);
    await p.addInitScript((lang) => localStorage.setItem('qadirin_lang', lang), lang);
    p.on('pageerror', (e) => console.log('ERROR', e.message));
    p.on('response', (r) => {
      if (r.status() >= 400) console.log('HTTP', r.status(), new URL(r.url()).pathname);
    });
    await p.goto(base);
    if (mode === 'axe') await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
    for (const w of mode === 'quick'
      ? [1440, 390]
      : mode === 'axe'
        ? [1280, 375]
        : mode === 'zoom'
          ? [320, 1024]
          : [320, 375, 390, 768, 1024, 1280, 1440, 1920]) {
      await p.setViewportSize({ width: w, height: w < 600 ? 844 : 950 });
      if (mode === 'zoom')
        await p.evaluate(() => {
          document.documentElement.dataset.scale = 'xlarge';
          document.documentElement.dataset.contrast = 'high';
        });
      if ((w===390||w===1440)&&lang!=='en') {
        await p.goto(base)
        await p.reload()
        await p.waitForSelector('#talent-title')
      }
      for (const r of routes) {
        await p.evaluate((hash) => (location.hash = '/' + hash), r);
        await p.waitForTimeout(80);
        await p.locator('main h1').first().waitFor();
        await p.evaluate(() => document.fonts.ready);
        let id = lang + '-' + w + '-' + (r || 'home');
        let result = await p.evaluate(() => {
          let bad = [...document.querySelectorAll('main *,header *,footer *')]
            .filter((el) => {
              const x = el.getBoundingClientRect();
              return (
                x.width > 0 &&
                (x.left < -1 || x.right > innerWidth + 1) &&
                !el.closest(
                  '.sr-only, .data-table-wrap, .model-stage, .audience-photo, .map-frame, .leaflet-container',
                )
              );
            })
            .slice(0, 4)
            .map((x) => [x.tagName, x.className?.toString(), x.textContent.slice(0, 24)]);
          return {
            overflow: document.documentElement.scrollWidth - innerWidth,
            bad,
            title: document.querySelector('h1').textContent,
            dir: document.documentElement.dir,
          };
        });
        if (
          result.overflow ||
          result.bad.length ||
          /indisponible|unavailable|غير متاحة/.test(result.title) ||
          result.dir !== (lang === 'ar' ? 'rtl' : 'ltr')
        )
          console.log('CHECK', id, JSON.stringify(result));
        if (mode === 'axe') {
          const err = await p.evaluate(async () =>
            (
              await axe.run({
                runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
              })
            ).violations.map((e) => [
              e.id,
              e.nodes.length,
              e.nodes[0].target,
              e.nodes[0].failureSummary.slice(0, 170),
            ]),
          );
          if (err.length) console.log('AXE', id, JSON.stringify(err));
        }
        if ((w === 1440 || w === 390) && lang !== 'en') {
          await p.evaluate(async () => {
            const imgs = Array.from(document.images);
            for (let i of imgs) i.loading = 'eager';
            await Promise.all(imgs.map((i) => i.decode().catch(() => null)));
          });
          if (await p.evaluate(() => [...document.images].some((x) => !x.naturalWidth)))
            console.log('image error', id);
          if (['amenagement', 'decideur'].includes(r)) await p.waitForTimeout(700);
          const height = await p.evaluate(()=>document.documentElement.scrollHeight);
          if(height>12000){
            const cdp = await p.context().newCDPSession(p);
            const tmp=fs.mkdtempSync(require('os').tmpdir()+'/qadirin-');
            const parts=[];
            for(let y=0;y<height;y+=6000){
              const {data}=await cdp.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y,width:w,height:Math.min(height-y,6000),scale:1}});
              const file=tmp+'/'+y+'.png';fs.writeFileSync(file,Buffer.from(data,'base64'));parts.push(file)
            }
            require('child_process').execFileSync('magick',[...parts,'-append','-quality','87',out+id+'.jpg'])
            await cdp.detach()
          }else await p.screenshot({ path: out + id + '.jpg', quality: 87, fullPage: true });
        }
      }
      console.log('done', lang, w);
    }
    await p.close();
  }
  await Promise.all((mode === 'quick' ? ['fr', 'ar'] : ['fr', 'ar', 'en']).map(run));
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
