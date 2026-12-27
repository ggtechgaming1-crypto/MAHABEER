// Off-line test of the Capacitor web assets. Nothing here ships in www.
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const dir=process.env.CAPTURE||'stride-frames';fs.mkdirSync(dir,{recursive:true})
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const p=await b.newPage({viewport:{width:960,height:540},isMobile:true,hasTouch:true,deviceScaleFactor:1,offline:true})
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log('page error',e.stack.slice(0,420))})
p.on('console',m=>{if(m.type()==='error')console.log('browser error',m.text().slice(0,300))})
await p.route('**/*',req=>{
 const u=new URL(req.request().url())
 if(u.hostname!=='localhost'){errors.push(u.hostname);return req.abort()}
 const file=path.join(process.env.ROOT||'www',u.pathname)
 if(!fs.existsSync(file))return req.fulfill({status:404,body:''})
 return req.fulfill({path:file})
})
await p.addInitScript(()=>{let seed=213451;Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);window.requestAnimationFrame=()=>0;window.wallNow=performance.now.bind(performance);window.ms=0;performance.now=()=>ms})
await p.goto('http://localhost/index.html',{timeout:240000})
const ev=s=>p.evaluate(s)
const ok=async s=>{if(!await ev(s))throw Error(s)}
await ev(`muted=true;chargeLesson.init();chargeLesson.index=chargeLesson.steps.length;lobby.render(.016);window.lobbyDraw=r.info.render.calls;
begin(0);arrival=0;immune=100;hero.p.set(0,0,17);hero.body.rotation.y=0;focus.copy(hero.p);t=2;ms=2000;jx=0;jz=-1;moveVel.set(0,0,0)
for(const e of enemies)if(e.root)e.root.visible=false
enemies.length=0
window.tick=()=>{const dt=1/60;ms+=dt*1000;t+=dt;control(dt);stepEffects(dt);camera(dt)}
window.frame=()=>{
 tick()
 const h=hero
 h.root.updateMatrixWorld(true)
 breeze(1/60,t);detailLight(t)
 const xyz=obj=>obj.getWorldPosition(new V()).toArray()
 const data={p:h.p.toArray(),phase:veerGait.phase,head:xyz(h.head),chest:xyz(h.chest),lean:-h.chest.rotation.x,
 hands:[xyz(h.left.hand),xyz(h.right.hand)],feet:h.legs.map(({thigh,knee,foot})=>{
  const pt=z=>foot.localToWorld(new V(0,-.147,z)).toArray()
  return {hip:xyz(thigh),knee:xyz(knee),ankle:xyz(foot),toe:pt(-.246),heel:pt(.114),bend:knee.rotation.x}
 })}
 const snap=()=>{
  const then=wallNow()
  r.render(scene,cam)
  const jpg=r.domElement.toDataURL('image/jpeg',.945).split(',')[1]
  return [jpg,wallNow()-then,r.info.render.calls,r.info.render.triangles]
 }
 // Render the normal game camera first. Only the diagnostic side view
 // uses a separate tracking offset, restored before advancing simulation.
 const play=snap(),saved=cam.clone()
 cam.position.copy(h.p).add(new V(3.59,1.31,0));cam.lookAt(h.p.x,h.p.y+1.31,h.p.z)
 const side=snap()
 data.floor=(1-h.p.clone().project(cam).y)*.5
 data.size=[r.domElement.width,r.domElement.height]
 cam.copy(saved);cam.updateMatrixWorld()
 data.stats=[play.slice(1),side.slice(1)]
 return [data,play[0],side[0]]
}
for(let i=0;i<36;i++)tick()
`)
await ok('handheld&&lobbyDraw>0&&state==="play"&&place===0&&hero.root.visible&&hero.root.parent===scene')
const frames=[]
for(let i=0;i<Number(process.env.FRAMES||120);i++){
 const [data,play,side]=await ev('frame()')
 if(i%10===0)console.log('frame',i,data.p,data.size,data.stats)
 for(const [name,shot] of Object.entries({play,side}))fs.writeFileSync(path.join(dir,name+String(i).padStart(3,'0')+'.jpg'),Buffer.from(shot,'base64'))
 if(i)assert(Math.abs(frames[i-1].p[2]-data.p[2]-9.2/60)<.0001)
 frames.push(data)
}
fs.writeFileSync(path.join(dir,'frames.json'),JSON.stringify(frames))
// Check contacts in world space. Test the lowest rim of the boot, not
// the ankle pivot, which must move when the player rolls onto the toe.
const gaps=frames.map(({feet})=>Math.min(...feet.flatMap(k=>[k.toe[1],k.heel[1]])))
const knees=frames.flatMap(({feet})=>feet.map(k=>k.knee[1]))
const heads=frames.map(f=>f.head[1])
const floatCount=gaps.filter(y=>y>.02).length
const drift=[]
for(let i=1;i<frames.length;i++)for(let j=0;j<2;j++){
 const a=frames[i-1].feet[j],b=frames[i].feet[j]
 const tip=a.toe[1]<=a.heel[1]?'toe':'heel'
 if(Math.max(a[tip][1],b[tip][1])<.005&&tip===(b.toe[1]<=b.heel[1]?'toe':'heel'))
  drift.push(Math.hypot(a[tip][0]-b[tip][0],a[tip][2]-b[tip][2]))
}
console.log('stride metrics',JSON.stringify({floatCount,peakClearance:Math.max(...gaps),kneeDrive:Math.max(...knees),headTravel:Math.max(...heads)-Math.min(...heads),maxDrift:Math.max(...drift)}))
if(!process.env.ROOT||process.env.ROOT==='www'){
 assert(drift.length>frames.length*.20&&Math.max(...drift)<.012)
 assert(Math.min(...gaps)>=0&&Math.max(...gaps)>.13)
 assert(floatCount>frames.length*.20&&floatCount<frames.length*.55)
 assert(Math.max(...knees)>.9&&Math.max(...heads)-Math.min(...heads)<.12)
}
await ok('!graphicsLost&&r.getContext().getError()===0')
assert.deepEqual(errors,[])
console.log('PASS offline gameplay and fixed side views, 60 Hz, 9.2 units/s')
}finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,750));process.exitCode=1})
