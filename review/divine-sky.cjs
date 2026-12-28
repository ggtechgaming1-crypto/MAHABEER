// Visual smoke test: play existing blessing timelines without changing grants.
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),assert=require('assert/strict')
;(async()=>{
 const chrome=process.env.CHROME||'/usr/bin/chromium'
 const b=await chromium.launch({executablePath:chrome,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:960,height:540},isMobile:true,hasTouch:true,deviceScaleFactor:1,offline:true})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)})
 await page.route('**/*',r=>{const u=new URL(r.request().url());const f=path.join(process.cwd(),'www',u.pathname);return u.hostname==='localhost'&&fs.existsSync(f)?r.fulfill({path:f}):r.fulfill({status:404,body:''})})
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>0})
 await page.goto('http://localhost/index.html',{timeout:180000})
 await page.evaluate(()=>{muted=true;chargeLesson.init();chargeLesson.index=chargeLesson.steps.length})
 const ev=s=>page.evaluate(s)
 const dir=process.env.CAPTURE||'/tmp/maha-divine';fs.mkdirSync(dir,{recursive:true})
 const render=()=>ev(`(()=>{camera(.016);cam.updateMatrixWorld(true);r.render(prayer.active?prayer.view.world:scene,cam);divineSky.draw();const c=document.querySelector('#divineSkyLayer'),v=divineSky.current;return {scene:v?.key,power:v?.power,visible:!!c&&!c.hidden,kind:story.kind,hero:hero.root.getWorldPosition(new V).project(cam).toArray(),head:hero.head.getWorldPosition(new V).project(cam).toArray(),target:v?.target.clone().project(cam).toArray()}})()`)
 const shot=async name=>{let v=await render();console.log(name,JSON.stringify(v));assert.equal(v.scene,name);assert.ok(v.visible&&v.power>.25);await page.screenshot({path:dir+'/'+name+'.jpg',type:'jpeg',quality:90,timeout:60000});return v}
 for(const [n,index,type,name] of [[1,2,'lord','brahma'],[2,3,'keeper','vayu']]){
  await ev(`(()=>{begin(${index},false);story.active=false;story.overlay(false);powers.active=0;addFoe('${type}',0,-7,0);const e=enemies.at(-1);e.boss=true;e.hp=Math.floor(e.max*.1);prayer.pending={e,n:${n}};if(!prayer.begin())throw Error('prayer not started');for(let i=0;i<500&&prayer.phase<2;i++)story.step(.05);if(prayer.phase!==2)throw Error('prayer phase');for(let i=0;i<15;i++)story.step(.05)})()`)
  const v=await shot(name);assert.ok(v.hero[1]<.25&&v.target[1]<.25)
  await ev(`(()=>{for(let i=0;i<100&&prayer.active;i++)story.step(.05);if(!powers.owns(${n})||prayer.active||divineSky.current)throw Error('grant/cleanup')})()`)
  console.log('PASS reward and cleanup',name)
 }
 await ev(`(()=>{begin(5,false);story.active=false;story.overlay(false);story.start('blessing');for(let i=0;i<800&&boon.end===null;i++)story.step(.05);if(boon.end===null)throw Error('Surya dialogue never ended');for(let i=0;i<38;i++)story.step(.05)})()`)
 await shot('surya')
 await ev(`(()=>{for(let i=0;i<160&&story.kind==='blessing'&&story.active;i++)story.step(.05);if(!solar.owned||divineSky.current)throw Error('Surya grant/cleanup')})()`)
 console.log('PASS reward and cleanup surya')
 await ev(`(()=>{kaal.won=false;unlocked=7;begin(7,false);story.active=false;story.overlay(false);story.start('gift8');for(let i=0;i<110;i++)story.step(.05)})()`)
 await shot('mahadev')
 await ev(`(()=>{for(let i=0;i<120&&story.active&&story.kind==='gift8';i++)story.step(.05);if(!kaal.won||place!==8||divineSky.current)throw Error('Mahadev grant/cleanup')})()`)
 console.log('PASS reward and cleanup mahadev')
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
