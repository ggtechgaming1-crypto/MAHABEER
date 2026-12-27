// Off-line test of the Capacitor web assets. Nothing here ships in www.
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const dir=process.env.CAPTURE||'captures';fs.mkdirSync(dir,{recursive:true})
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const p=await b.newPage({viewport:{width:960,height:540},isMobile:true,hasTouch:true,deviceScaleFactor:1,offline:true})
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log('page error',e.stack.slice(0,420))})
p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,300));console.log('browser error',m.text().slice(0,300))}})
await p.route('**/*',req=>{
 const u=new URL(req.request().url())
 if(u.hostname!=='localhost'){errors.push(u.hostname);return req.abort()}
 const file=path.join(process.env.BASE?'original/www':'www',u.pathname)
 if(!fs.existsSync(file))return req.fulfill({status:404,body:''})
 return req.fulfill({path:file})
})
await p.addInitScript(()=>{let seed=213451;Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);window.requestAnimationFrame=()=>0;window.wallNow=performance.now.bind(performance);window.ms=0;performance.now=()=>ms})
await p.goto('http://localhost/index.html',{timeout:240000})
const ev=s=>p.evaluate(s)
const ok=async s=>{if(!await ev(s))throw Error(s)}
const phase=+process.env.PHASE,sharp=require("sharp")
await ev(`muted=true;chargeLesson.init();chargeLesson.index=chargeLesson.steps.length;lobby.render(.016);
gameSettings.graphics='high';gameSettings.apply();muted=true
`)
async function shotStage(id,tag=''){
 const info=await ev(`(()=>{
 kaal.won=true;unlocked=10;begin(${id});immune=200;arrival=0;t=4;ms=4000;shake=0
 focus.copy(hero.p);camSmoothPos=camSmoothLook=null;pose();display()
 for(let k=0;k<24;k++)camera(.033)
 breeze(.016,t);detailLight(t);r.render(scene,cam);const {calls:draws,triangles}=r.info.render;highlightPass()
 return [place,state,draws,triangles,r.domElement.width,r.getContext().getContextAttributes().antialias]
 })()`)
 console.log('VIEW',id,...info)
 await ok('place==='+id);const buf=await p.screenshot({type:'jpeg',quality:90,timeout:45000})
 const name='stage'+id+tag
 fs.writeFileSync(dir+'/'+name+'.jpg',buf)
 const jpg=(await sharp(buf).resize(phase===5?720:480).jpeg({quality:76}).toBuffer()).toString('base64')
 for(let i=0;i<jpg.length;i+=5000)console.log('PROOF_'+name+' '+jpg.slice(i,i+5000))
 await ok('!graphicsLost&&r.getContext().getError()===0')
}
for(const id of (phase===3?[0,2,11]:phase===4?[0,1,2,3,4,5,6,7,8,9,10,11]:[0]))await shotStage(id)
if(phase===5){
 const failures=[]
 for(const [width,height,arena] of [[640,360,0],[780,360,0],[390,780,0],[568,320,1],[915,412,1]]){
  await p.setViewportSize({width,height})
  if(arena&&await ev("place!==11"))await shotStage(11)
  const result=await ev(`(()=>{
    resize()
    if(place===11){
     bossRankPlay.state.intro=false;document.body.classList.remove('bossRankIntro');$('brHud').hidden=false
    }
    hitTime=2;lastMove="अग्नि वायु प्रहार";hitChain=28;display();showStyle();mapOverview()
    camera(.016);r.render(scene,cam);highlightPass()
    const box=el=>el.getBoundingClientRect(),overlap=(a,b)=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom
    const visible=a=>a.width>0&&a.height>0&&a.left>=0&&a.top>=0&&a.right<=innerWidth+.1&&a.bottom<=innerHeight+.1
    const map=box($('locator')),canvas=box(r.domElement),grab=box($('grab')),count=box($('hitCount'))
    const issues=[]
    if(!visible(canvas)||canvas.width!==innerWidth||canvas.height!==innerHeight)issues.push('canvas')
    if(!visible(map))issues.push('map')
    if(place===0){
     if(innerWidth>innerHeight&&overlap(box($('notice')),box($('aimSwitchBtn'))))issues.push('target notice')
     if(!visible(grab)||!visible(count)||overlap(grab,box($('streak'))))issues.push('counter')
     // Project four enemy health bars onto one point to exercise the worst case.
     barColumns.length=barRows.length=0
     enemies.slice(0,4).forEach(e=>{
      e.label.hidden=false;e.label.firstChild.style.width='72%';positionBar(e.label,innerWidth*.42,innerHeight*.38)
     })
    }
    const bars=place===0?enemies.slice(0,4).map(e=>box(e.label)):Array.from(document.querySelectorAll('.br-hand-bar'),box)
    const health=box(document.querySelector('#vitals .track'))
    if(bars.length!==4||bars.some((a,i)=>!visible(a)||overlap(a,map)||overlap(a,health)||bars.slice(i+1).some(b=>overlap(a,b))))issues.push('bars')
    if(place===0&&innerWidth===780){
     $('mission').classList.add('lord');$('boss').hidden=false;$('bossLife').style.width='72%'
     $('status').textContent='कालदंत  ·  4800 / 6720'
     const lord=box($('boss'))
     if(!visible(lord)||overlap(lord,health)||overlap(lord,map))issues.push('boss HP')
    }
    return [issues,bars.length, ...[map,grab,count,...bars].map(b=>[b.x,b.y,b.width,b.height].map(Math.round))]
  })()`)
  console.log('HUD',width,height,JSON.stringify(result))
  failures.push(...result[0])
  const buf=await p.screenshot({type:'jpeg',quality:90}),name='hud'+width
  fs.writeFileSync(dir+'/'+name+'.jpg',buf)
  const jpg=(await sharp(buf).resize({width:700,withoutEnlargement:true}).jpeg({quality:79}).toBuffer()).toString('base64')
  for(let i=0;i<jpg.length;i+=5000)console.log('PROOF_'+name+' '+jpg.slice(i,i+5000))
 }
 assert.deepEqual(failures,[])
}
console.log("PRESET",await ev(`(()=>{gameSettings.graphics="medium";gameSettings.apply();highlightPass();const medium=r.domElement.width;gameSettings.graphics="high";gameSettings.apply();return [medium,r.domElement.width,!!ground.material.normalMap]})()`))
console.log('ADAPT',await ev(`(()=>{sizeBuffer(1900,1000);const a=r.domElement.width;for(let i=0;i<15;i++)adaptQuality(.045);sizeBuffer(1900,1000);const b=r.domElement.width;resize();return [a,b,quality]})()`))
assert.deepEqual(errors,[])
}finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,900));process.exitCode=1})
