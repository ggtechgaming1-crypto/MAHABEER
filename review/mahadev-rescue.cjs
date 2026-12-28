const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),assert=require('assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:960,height:540},isMobile:true,hasTouch:true,deviceScaleFactor:1,offline:true}),errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)})
 await page.route('**/*',r=>{const u=new URL(r.request().url()),f=path.join(process.cwd(),'www',u.pathname);return u.hostname==='localhost'&&fs.existsSync(f)?r.fulfill({path:f}):r.fulfill({status:404,body:''})})
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>0})
 await page.goto('http://localhost/index.html',{timeout:180000})
 const ev=s=>page.evaluate(s);const dir=process.env.CAPTURE||'/tmp/kaal-rescue';fs.mkdirSync(dir,{recursive:true})
 let v=await ev(`(()=>{muted=true;chargeLesson.init();chargeLesson.index=chargeLesson.steps.length;solar.owned=true;unlocked=7;kaal.checkpoint='boss';begin(7,false);const e=enemies.find(x=>x.type==='kaalasur');if(!e)throw Error('missing boss');e.phase=2;e.shifting=false;e.solarSealed=false;e.hp=Math.ceil(e.max*.13);hit(e,Math.ceil(e.max*.06),'blade');return {pending:kaalRescue.pending===e,hp:e.hp,max:e.max,place,active:story.active}})()`)
 console.log('THRESHOLD',v);assert.ok(v.pending&&v.hp===Math.floor(v.max*.1)&&v.place===7)
 await ev(`(()=>{if(story.active)throw Error('unexpected story');play(.016);if(story.kind!=='kaalRescue'||!kaalRescue.active)throw Error('rescue not started')})()`)
 const snap=async(name,at)=>{
  const q=await ev(`(()=>{while(story.kind==='kaalRescue'&&story.age<${at}){story.step(.025);stepEffects(.025)}camera(.016);cam.updateMatrixWorld(true);breeze(.016,story.age);r.render(scene,cam);const e=kaalRescue.e,h=hero;return {age:story.age,hero:h.p.toArray(),boss:e?.p.toArray(),grip:e?kaalRescue.gripPoint().distanceTo(h.chest.getWorldPosition(new V)):null,staff:trident.staff.visible,staffPos:trident.staff.position.toArray(),bossVisible:e?.root.visible,fade:kaalRescue.fadeMats?.size||0,heroHp:hp,kind:story.kind}})()`)
  console.log(name,q);await page.screenshot({path:dir+'/'+name+'.jpg',type:'jpeg',quality:88,timeout:60000});return q
 }
 const done=await ev(`(()=>{while(story.kind==='kaalRescue'&&story.active)story.step(.025);return {kind:story.kind,active:mahadevBoon.active,heroHp:hp}})()`)
 console.log('HANDOFF',done);assert.equal(done.kind,'gift8');assert.equal(done.active,true);assert.equal(done.heroHp,9)
 await page.waitForFunction(()=>mahadevBoon.sky.material.map.image?.complete&&mahadevBoon.sky.material.map.image.naturalWidth>0,{},{timeout:30000,polling:100});
 if(process.env.AUDIBLE==='1'){
  await ev(`(()=>{muted=false;while(story.age<2.17)story.step(.025);mahadevBoon.rec.playbackRate=.5})()`)
  await page.waitForFunction(()=>mahadevBoon.rec.currentTime>.1&&!mahadevBoon.rec.paused,{},{timeout:30000,polling:100})
  const slow=await ev(`(()=>{while(story.age<22)story.step(.025);return {kind:story.kind,active:story.active,clock:mahadevBoon.clock,ended:mahadevBoon.end,actualEnded:mahadevBoon.rec.ended}})()`)
  console.log('AUDIBLE_SLOW',slow);assert.equal(slow.kind,'gift8');assert.ok(slow.active&&slow.clock<2&&slow.ended===null&&!slow.actualEnded)
  await ev(`(()=>{const rec=mahadevBoon.rec;rec.playbackRate=1;rec.currentTime=rec.duration-.18})()`)
  await page.waitForFunction(()=>mahadevBoon.rec.ended,{},{timeout:15000,polling:100})
  const ended=await ev(`(()=>{for(let i=0;i<12;i++)story.step(.025);return {kind:story.kind,endedAt:mahadevBoon.end,actual:mahadevBoon.rec.ended,clock:mahadevBoon.clock}})()`)
  console.log('AUDIBLE_END',ended);assert.ok(ended.endedAt&&ended.actual&&ended.clock>=9.7)
  assert.deepEqual(errors,[]);console.log('PASS real MP3 playback gate');return
 }
 const say=await ev(`(()=>{while(story.age<4.5)story.step(.025);camera(.016);breeze(.016,story.age);r.render(scene,cam);return {kind:story.kind,clock:mahadevBoon.clock,jaw:mahadevBoon.sky.jaw,face:mahadevBoon.sky.root.visible,staff:trident.staff.visible,ended:mahadevBoon.end}})()`)
 console.log('DIALOGUE',say);assert.ok(say.face&&say.staff&&say.ended===null&&say.clock>0)
 await page.screenshot({path:dir+'/mahadev.jpg',type:'jpeg',quality:88,timeout:60000})
 const held=await ev(`(()=>{while(mahadevBoon.end===null&&story.age<25)story.step(.025);return {clock:mahadevBoon.clock,age:story.age,end:mahadevBoon.end,kind:story.kind}})()`)
 console.log('COMPLETION',held);assert.ok(held.clock>=9.8);assert.ok(held.end>12)
 const gift=await ev(`(()=>{while(story.age<mahadevBoon.end+2.7)story.step(.025);camera(.016);breeze(.016,story.age);r.render(scene,cam);return {kind:story.kind,staff:trident.staff.visible,staffPos:trident.staff.position.toArray(),palm:hero.right.hand.getWorldPosition(new V).toArray()}})()`)
 console.log('GIFT',gift);assert.ok(gift.staff)
 await page.screenshot({path:dir+'/mahadev-gift.jpg',type:'jpeg',quality:88,timeout:60000})
 const gate=await ev(`(()=>{while(story.active&&story.kind==='gift8')story.step(.025);const live={place,wave,hp,owned:trident.owned,trial:kaal.trial(),low:trident.allowed()};hp=10;live.at10=trident.allowed();hp=100;live.full=trident.allowed();hp=9;live.lowAgain=trident.allowed();return live})()`)
 console.log('TRIAL',gate);assert.equal(gate.place,8);assert.ok(gate.owned&&gate.trial&&gate.low&&!gate.at10&&!gate.full&&gate.lowAgain)
 assert.deepEqual(errors,[]);console.log('PASS rescue, Mahadev speech gate, gift and emergency-only trishul')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
