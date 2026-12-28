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
 v=await snap('grab',.98);assert.ok(v.grip<.5)
 v=await snap('lift',1.68);assert.ok(v.grip<.13&&v.hero[1]>.4)
 v=await snap('throw',2.29);assert.ok(v.hero[1]>.1&&v.grip>1)
 v=await snap('stomp',4.52);assert.ok(v.heroHp<=10&&v.boss[2]>1&&!v.staff)
 v=await snap('flight',5.48);assert.ok(v.staff&&v.boss[2]<-3&&v.boss[1]>.5)
 v=await snap('wall',6.22);assert.ok(v.staff&&v.boss[2]<-18.5&&v.bossVisible)
 v=await snap('fade',7.56);assert.ok(v.fade>0&&v.staff)
 const done=await ev(`(()=>{while(story.kind==='kaalRescue'&&story.active)story.step(.05);return {kind:story.kind,active:kaalRescue.active,remaining:enemies.filter(e=>e.type==='kaalasur').length,heroHp:hp}})()`)
 console.log('END',done);assert.equal(done.kind,'gift8');assert.equal(done.active,false);assert.equal(done.remaining,0)
 assert.deepEqual(errors,[]);console.log('PASS rescue sequence and next cinematic handoff')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
