// Prevent early advancement during a delayed or interrupted real audio file.
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),assert=require('assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']})
 try{
 const page=await b.newPage({viewport:{width:960,height:540},isMobile:true,hasTouch:true,deviceScaleFactor:1,offline:true})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)})
 await page.route('**/*',r=>{const u=new URL(r.request().url()),f=path.join(process.cwd(),'www',u.pathname);return u.hostname==='localhost'&&fs.existsSync(f)?r.fulfill({path:f}):r.fulfill({status:404,body:''})})
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>0})
 await page.goto('http://localhost/index.html',{timeout:180000})
 const ev=s=>page.evaluate(s)
 await ev(`(()=>{muted=false;gameSettings.muted=false;chargeLesson.init();chargeLesson.index=chargeLesson.steps.length;begin(5,false);solar.owned=false;story.active=false;story.overlay(false);story.start('blessing');for(let i=0;i<90;i++)story.step(.05)})()`)
 await page.waitForFunction(()=>calls.surya.currentTime>.05&&!calls.surya.paused,null,{polling:50,timeout:12000})
 // Advance the game clock much faster than media playback to reproduce
 // a stall/slow device. A duration-based fallback used to cut speech.
 let data=await ev(`(()=>{calls.surya.playbackRate=.5;for(let i=0;i<330;i++)story.step(.05);return {clock:boon.clock,age:story.age,end:boon.end,ended:calls.surya.ended,owned:solar.owned,place}})()`)
 console.log('SURYA_SLOW',data);assert.equal(data.end,null);assert.equal(data.ended,false);assert.equal(data.owned,false);assert.equal(data.place,5)
 await ev(`(()=>{menu('pause');if(!calls.surya.paused)throw Error('pause failed');menu('play');for(let i=0;i<24;i++)story.step(.05);if(boon.end!==null)throw Error('pause caused early handoff')})()`)
 await page.waitForFunction(()=>!calls.surya.paused,null,{polling:50,timeout:8000})
 // Let the actual decoder finish rather than waiting for 20 seconds.
 await ev(`(()=>{calls.surya.playbackRate=1;calls.surya.currentTime=calls.surya.duration-.16})()`)
 await page.waitForFunction(()=>calls.surya.ended,null,{polling:50,timeout:8000})
 data=await ev(`(()=>{for(let i=0;i<10;i++)story.step(.05);return {end:boon.end,ended:calls.surya.ended,owned:solar.owned,place}})()`)
 console.log('SURYA_ENDED',data);assert.ok(data.end!==null&&data.ended&&!data.owned&&data.place===5)
 await ev(`(()=>{for(let i=0;i<120&&story.active&&story.kind==='blessing';i++)story.step(.05);if(!solar.owned||place!==6)throw Error('Surya stage failed')})()`)
 for(const [n,index,type] of [[1,2,'lord'],[2,3,'keeper']]){
  await ev(`(()=>{begin(${index},false);story.active=false;story.overlay(false);powers.active=0;addFoe('${type}',0,-7,0);const e=enemies.at(-1);e.boss=true;prayer.pending={e,n:${n}};if(!prayer.begin())throw Error('prayer not started');for(let i=0;i<15;i++)story.step(.05)})()`)
  for(const phase of [0,1]){
   await page.waitForFunction(()=>voice&&voice.currentTime>.015&&!voice.paused,null,{polling:50,timeout:12000})
   data=await ev(`(()=>{voice.playbackRate=.5;for(let i=0;i<240;i++)story.step(.05);return {phase:prayer.phase,elapsed:prayer.elapsed,media:voice.currentTime,ended:voice.ended}})()`)
   console.log('PRAYER_SLOW',n,phase,data);assert.equal(data.phase,phase);assert.equal(data.ended,false)
   await ev(`(()=>{voice.playbackRate=1;voice.currentTime=voice.duration-.15})()`)
   await page.waitForFunction(()=>voice?.ended,null,{polling:50,timeout:8000})
   await ev(`(()=>{for(let i=0;i<6;i++)story.step(.05);if(prayer.phase!==${phase+1})throw Error('phase did not advance after real end');if(prayer.phase===1)for(let i=0;i<16;i++)story.step(.05)})()`)
  }
  await ev(`(()=>{for(let i=0;i<85&&prayer.active;i++)story.step(.05);if(!powers.owns(${n})||prayer.active)throw Error('prayer grant failure')})()`)
  console.log('PASS',n,'all dialogue ended before grant')
 }
 // Muted playback must never wait on a nonexistent audible track.
 const mutedResult=await ev(`(()=>{const g=new BlessingDialogue(null,2.4,true);for(let i=0;i<40;i++)g.step(.05);if(g.done)throw Error('silent early');for(let i=0;i<20;i++)g.step(.05);return g.done})()`)
 assert.equal(mutedResult,true);assert.deepEqual(errors,[]);console.log('PASS muted full-duration fallback')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
