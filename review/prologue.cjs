// Offline smoke test against the actual lobby Start button.
const {chromium}=require('playwright-core')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']})
 try{
 const page=await browser.newPage({viewport:{width:960,height:540},isMobile:true,hasTouch:true,deviceScaleFactor:1,offline:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('requestfailed',req=>errors.push(req.url()+' '+req.failure()?.errorText))
 await page.route('**/*',r=>{
  const u=new URL(r.request().url()),file=path.join(process.cwd(),'www',u.pathname)
  if(u.hostname!=='localhost'||!fs.existsSync(file))return r.fulfill({status:404,body:''})
  return r.fulfill({path:file})
 })
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;const realNow=performance.now.bind(performance);window.realNow=realNow;const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(this.src.includes('narration.mp3'))window.prologueAudio=this;return play.call(this)}})
 await page.goto('http://localhost/index.html',{timeout:120000})
 await page.evaluate(()=>{lobby.render(.016);gameSettings.muted=false;gameSettings.apply();muted=false})
 assert.equal(await page.evaluate(()=>state),'title')
 const launch=page.locator('#lobbyPlayBtn')
 await launch.click()
 const snapshot=()=>page.evaluate(()=>{const el=document.getElementById('prologueOverlay'),img=el.querySelector('img');return {scene:el.dataset.scene,hidden:el.hidden,state,place,active:prologueScroll.active,story:story.active?story.kind:null,imgVisible:!img.hidden,loaded:img.complete&&img.naturalWidth>0,caption:el.querySelector('.pro-caption').textContent,title:el.querySelector('.pro-title').textContent,skip:!el.querySelector('.pro-skip').hidden}})
 let current=await snapshot();assert.equal(current.scene,'disclaimer');assert.equal(current.state,'pause');assert.equal(current.skip,false)
 const dir=process.env.CAPTURE||'/tmp/maha-prologue';fs.mkdirSync(dir,{recursive:true})
 if(process.env.CAPTURE)await page.screenshot({path:dir+'/disclaimer.jpg',type:'jpeg',quality:88})
 for(const scene of ['invasion','fall','rescue','training','after']){
  await page.waitForFunction(s=>document.getElementById('prologueOverlay').dataset.scene===s,scene,{polling:50,timeout:10000})
  current=await snapshot()
  assert.equal(current.state,'pause');assert.equal(current.story,null)
  if(scene==='after'){assert.equal(current.title,'20 साल बाद');assert.equal(current.imgVisible,false);assert.equal(current.skip,false)}
  else {await page.waitForFunction(()=>document.querySelector('.pro-img').complete&&document.querySelector('.pro-img').naturalWidth>0,null,{polling:50,timeout:2000});assert.equal(current.imgVisible,true);if(scene==='invasion'){const audio=await page.evaluate(()=>({time:window.prologueAudio?.currentTime,duration:window.prologueAudio?.duration,paused:window.prologueAudio?.paused}));assert.ok(audio.time>0&&!audio.paused&&audio.duration>21,JSON.stringify(audio))}if(process.env.CAPTURE)await page.waitForTimeout(500)}
  if(process.env.CAPTURE)await page.screenshot({path:dir+'/'+scene+'.jpg',type:'jpeg',quality:88})
  console.log('PASS',scene)
 }
 await page.waitForFunction(()=>!prologueScroll.active&&story.active&&story.kind==='descent',null,{polling:50,timeout:6000})
 assert.equal(await page.evaluate(()=>state),'play')
 console.log('PASS original Chapter One descent starts after 22-second opening')
 await page.evaluate(()=>menu('title'))
 await page.evaluate(()=>begin(1,false))
 assert.equal(await page.evaluate(()=>prologueScroll.active),false)
 console.log('PASS Chapter Two unaffected')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
