// Off-line test of the Capacitor web assets. Nothing here ships in www.
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const dir=process.env.CAPTURE||'captures/forest';fs.mkdirSync(dir,{recursive:true})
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
await ev(`muted=true;lobby.render(.016);begin(11);t=2;ms=2000;pose();for(let i=0;i<45;i++)camera(.03);breeze(.016,t);detailLight(t)`)
await ok('place===11&&Object.keys(bossRankAsur.rig.arms).length===4')
for(let key of ['fight','chest']){
 const data=await ev(`(()=>{if('${key}'==='chest'){let v=bossRankAsur.rig.torso.localToWorld(new V(0,6,1));cam.position.copy(v);cam.position.z+=12;cam.lookAt(v)}r.render(scene,cam);return r.domElement.toDataURL('image/jpeg',.97).split(',')[1]})()`)
 fs.writeFileSync(dir+'/'+key+'.jpg',Buffer.from(data,'base64'))
}
for(const key of ['spear','axe','sword','mace']){
 await ok(`(()=>{const anim=bossRankAnim,arm=bossRankAsur.rig.arms['${key}']
 if(!anim.startAttack('${key}'))return false
 let strike=false
 for(let i=0;i<240;i++){
  anim.tick(.025,t+=.025)
  if(anim.state.phase==='strike')strike=true
  if(!arm.weakPoint.getWorldPosition(new V()).toArray().every(Number.isFinite))return false
  if(anim.state.mode==='idle')return strike
 }
 return false})()`)
 console.log('PASS',key)
}
await ok('!graphicsLost&&r.getContext().getError()===0')
assert.deepEqual(errors,[])
console.log('PASS 4 arms, boss render')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
