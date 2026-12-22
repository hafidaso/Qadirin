// Interface previews that must stay readable in small frames: captured narrow, at double density.
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),os=require('os'),fs=require('fs')
;(async()=>{
const b=await chromium.launch({channel:'chrome'}),tmp=fs.mkdtempSync(os.tmpdir()+'/previews-')
await Promise.all(['fr','ar','en'].map(async lang=>{
const suffix=lang==='fr'?'':'-'+lang
for(const [name,route,selector,width,ratio] of [['job','emploi?offre=off-1','.marketplace-job',600,1.24],['assoc','association','.data-table-wrap',880,0]]){
const p=await b.newPage({viewport:{width,height:1400},deviceScaleFactor:2,serviceWorkers:'block',reducedMotion:'reduce'})
await p.addInitScript(l=>localStorage.setItem('qadirin_lang',l),lang)
await p.goto('http://localhost:4414/#/'+route)
const el=p.locator(selector).first();await el.waitFor();await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400)
await el.scrollIntoViewIfNeeded()
const box=await el.boundingBox()
if(ratio)box.height=Math.min(box.height,box.width/ratio)
const png=tmp+'/'+name+suffix+'.png'
await p.screenshot({path:png,clip:box})
execFileSync('magick',[png,'-quality','84','public/media/story/'+name+suffix+'.webp'])
console.log(name,lang,Math.round(box.width)+'x'+Math.round(box.height));await p.close()}}))
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
