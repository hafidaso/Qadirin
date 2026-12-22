const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const p=await b.newPage({serviceWorkers:'block',viewport:{width:390,height:844},reducedMotion:'reduce'})
const out='output/playwright/qadirin/'
await p.addInitScript(()=>localStorage.setItem('qadirin_lang','ar'))
const go=async r=>{await p.goto('http://localhost:4414/#/'+r);await p.waitForTimeout(300);await p.locator('main h1').first().waitFor()}
const shot=async(s,k)=>{let target=p.locator(s).first();await target.evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(180);await p.screenshot({path:out+k+'.jpg',quality:90})}
await go('droits');await p.locator('.rights-toggle').first().click();await p.locator('.doc-check input').first().check()
await shot('.doc-check','checklist')
await go('sources');await p.locator('.source-tools input').fill('BTS');await shot('.catalog','filtered')
await shot('.comparison + * , main h2:has(+ p > bdi)','quality')
await go('engagements');await shot('.privacy .ed-band','ratios')
await p.locator('.language-picker select').selectOption('fr')
await go('decideur');await p.locator('canvas').first().waitFor();await p.waitForTimeout(1500)
const hits=await p.evaluate(()=>{
const t=document.querySelector('.model-tools').getBoundingClientRect()
return [...document.querySelectorAll('.model-label')].filter(x=>getComputedStyle(x).visibility==='visible').map(x=>x.getBoundingClientRect()).filter(r=>r.right>t.left&&r.left<t.right&&r.bottom>t.top&&r.top<t.bottom).length})
assert.equal(hits,0)
console.log('No visible label under mobile map controls')
await b.close()})().catch(e=>{console.error(e.message);process.exit(1)})
