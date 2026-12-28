const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),assert=require('assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:960,height:540},isMobile:true,hasTouch:true,deviceScaleFactor:1,offline:true})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)})
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log('CONSOLE',m.text().slice(0,500))}})
 await page.route('**/*',r=>{const u=new URL(r.request().url());const f=path.join(process.cwd(),'www',u.pathname);return u.hostname==='localhost'&&fs.existsSync(f)?r.fulfill({path:f}):r.fulfill({status:404,body:''})})
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>0})
 await page.goto('http://localhost/index.html',{timeout:180000})
 const ev=s=>page.evaluate(s)
 await ev(`(()=>{muted=true;chargeLesson.init();chargeLesson.index=chargeLesson.steps.length;begin(2,false);powers.active=0;story.active=false;story.overlay(false);addFoe('lord',0,-7,0);const e=enemies.at(-1);e.boss=true;e.hp=Math.floor(e.max*.1);prayer.pending={e,n:1};if(!prayer.begin())throw Error('prayer begin');for(let i=0;i<400&&prayer.phase!==1;i++)story.step(.05);if(prayer.phase!==1)throw Error('phase')})()`)
 await page.waitForFunction(()=>prayer.view.skyFace.material.map.image?.complete,null,{polling:100,timeout:15000})
 const dir=process.env.CAPTURE||'/tmp/brahma-clouds';fs.mkdirSync(dir,{recursive:true})
 const cap=async name=>{
  const info=await ev(`(()=>{camera(.016);cam.updateMatrixWorld(true);r.render(prayer.view.world,cam);const f=prayer.view.skyFace,head=hero.head.getWorldPosition(new V).project(cam);return {jaw:f.jaw,visible:f.root.visible,head:head.toArray(),scene:prayer.n,vertices:f.upper.geometry.attributes.position.count,depth:(()=>{const a=f.upper.geometry.attributes.position.array;let min=100,max=-100;for(let i=2;i<a.length;i+=3){min=Math.min(min,a[i]);max=Math.max(max,a[i])}return max-min})(),mouth:f.mouth.morphTargetInfluences[0],clouds:f.clouds.length}})()`)
  console.log(name,JSON.stringify(info));assert.ok(info.visible&&info.scene===1&&info.depth>.5&&info.clouds>=10);await page.screenshot({path:dir+'/'+name+'.jpg',type:'jpeg',quality:90,timeout:60000});return info
 }
 await ev(`(()=>{for(let i=0;i<42;i++)story.step(.05)})()`)
 const talk=await cap('talk')
 // Directly evaluate two real rig poses with the same camera, to demonstrate
 // a nonzero geometric lip opening driven by the existing voice samples.
 const poses=await ev(`(()=>{const f=prayer.view.skyFace;let vals=[];for(let i=0;i<70&&prayer.phase===1;i++){story.step(.035);vals.push(f.jaw)}return {min:Math.min(...vals),max:Math.max(...vals),distinct:new Set(vals.map(x=>x.toFixed(2))).size,oldStatue:prayer.view.god.root.parent!==null}})()`)
 console.log('LIP_SYNC',poses);assert.ok(poses.max-poses.min>.3&&poses.distinct>8&&!poses.oldStatue)
 await ev(`(()=>{for(let i=0;i<1000&&prayer.phase<2;i++)story.step(.05);for(let i=0;i<18;i++)story.step(.05);if(prayer.phase!==2)throw Error('no grant phase')})()`)
 await cap('blessing')
 await ev(`(()=>{for(let i=0;i<100&&prayer.active;i++)story.step(.05);if(!powers.owns(1)||prayer.active)throw Error('grant failure')})()`)
 console.log('PASS original Brahmastra grant')
 await ev(`(()=>{begin(3,false);story.active=false;story.overlay(false);powers.active=0;addFoe('keeper',0,-7,0);const e=enemies.at(-1);e.boss=true;prayer.pending={e,n:2};if(!prayer.begin()||prayer.view.skyFace.name!=='Pawan Dev')throw Error('Pawan rig not active');for(let i=0;i<400&&prayer.phase!==1;i++)story.step(.05)})()`)
 await page.waitForFunction(()=>prayer.view.skyFace.material.map.image?.complete,null,{polling:100,timeout:15000})
 await ev(`(()=>{for(let i=0;i<42;i++)story.step(.05)})()`)
 const windInfo=await ev(`(()=>{camera(.016);cam.updateMatrixWorld(true);r.render(prayer.view.world,cam);const f=prayer.view.skyFace;return {name:f.name,visible:f.root.visible,jaw:f.jaw,map:f.material.map.image.src,oldStatue:prayer.view.god.root.parent!==null}})()`)
 console.log('PAWAN',windInfo);assert.ok(windInfo.visible&&windInfo.name==='Pawan Dev'&&windInfo.map.includes('/pawan/')&&!windInfo.oldStatue)
 await page.screenshot({path:dir+'/pawan-talk.jpg',type:'jpeg',quality:90,timeout:60000})
 const windVals=await ev(`(()=>{const f=prayer.view.skyFace,vals=[];for(let i=0;i<70&&prayer.phase===1;i++){story.step(.035);vals.push(f.jaw)}return {min:Math.min(...vals),max:Math.max(...vals),distinct:new Set(vals.map(x=>x.toFixed(2))).size}})()`)
 console.log('PAWAN_LIP_SYNC',windVals);assert.ok(windVals.max-windVals.min>.3&&windVals.distinct>8)
 await ev(`(()=>{for(let i=0;i<1000&&prayer.phase<2;i++)story.step(.05);for(let i=0;i<18;i++)story.step(.05);if(prayer.phase!==2)throw Error('no Pawan grant phase');camera(.016);cam.updateMatrixWorld(true);r.render(prayer.view.world,cam)})()`)
 await page.screenshot({path:dir+'/pawan-blessing.jpg',type:'jpeg',quality:90,timeout:60000})
 await ev(`(()=>{for(let i=0;i<100&&prayer.active;i++)story.step(.05);if(!powers.owns(2)||prayer.active)throw Error('Pawan grant failure')})()`)
 console.log('PASS original Vayu/Vajra grant')
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
