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
await ev(`muted=true;chargeLesson.init();chargeLesson.index=chargeLesson.steps.length; lobby.render(.016);
window.initMs=wallNow();begin(10);window.loadTime=wallNow()-initMs;immune=200;t=4;ms=4000
window.look=(x,z,angle=0,tilt=0)=>{
 hero.p.set(x,0,z);hero.body.rotation.y=angle;focus.copy(hero.p)
 camSmoothPos=camSmoothLook=null;orbit.yaw=angle;orbit.pitch=tilt;arrival=0;shake=0;pose();display()
 for(let k=0;k<24;k++)camera(.033)
 breeze(.016,t);detailLight(t);r.render(scene,cam)
 return [r.domElement.toDataURL('image/jpeg',.97).split(',')[1],r.info.render.calls,r.info.render.triangles,r.info.memory.geometries,r.info.memory.textures]
}
for(let i=0;i<90;i++){stepEffects(.016)}
`)
console.log('Chapter11',await ev('[place,chapterEleven.stagePhase,loadTime,handheld,hero.p.toArray(),enemies.length]'))
async function shot(name,...params){
 const [data,...stats]=await ev('look('+params.join(',')+')')
 fs.writeFileSync(dir+'/'+name+'.jpg',Buffer.from(data,'base64'));console.log(name,stats)
}
await shot('start',0,44)
if(process.env.BASE){
 await shot('edge',10,38,-.82)
 await shot('trail',-4,31,.47)
 await shot('trees',14.5,39,-.7,-.15)
 assert.deepEqual(errors,[])
 return
}
await ok('handheld&&stage.userData.meadow.length===9&&stage.userData.groveWind.value===t')
await ok('stage.children.filter(o=>o.name==="naga-trunks").reduce((n,o)=>n+o.count,0)===52')
const plantCount=await ev('stage.userData.meadow.reduce((n,m)=>n+m.count,0)')
console.log('grass planes',plantCount)
assert(plantCount>6000)
await ok(`stage.children.filter(m=>['naga-flowers','naga-fronds','naga-grass'].includes(m.name)).every(m=>{
 const mat=new T.Matrix4()
 for(let k=0;k<m.count;k++){
  m.getMatrixAt(k,mat)
  const x=mat.elements[12],z=mat.elements[14]
  for(const p of chapterEleven.seals.concat(chapterEleven.crystals))
   if(Math.hypot(p.x-x,p.z-z)<3.07)return false
 }
 return true
})`)
await ev('t+=.3;breeze(.016,t)')
await ok('stage.userData.groveWind.value===t&&stage.userData.meadow.some(m=>!m.visible)')
console.log('PASS trees, grass, wind, distance culling and clear puzzle radii')
await shot('edge',10,38,-.82)
await shot('trail',-4,31,.47)
await shot('trees',14.5,39,-.7,-.15)

await shot('bank',17,31,-1.3,.08)
await shot('gate',2,26)
await ok('place===10&&state==="play"&&chapterEleven.active&&nagaWorld.gates.length===2&&enemies.length===5')
await ev(`window.tickNaga=(n=1)=>{for(let i=0;i<n;i++){t+=.02;ms+=20;stepEffects(.02);chapterEleven.tick(.02)}}
window.clearWave=()=>{for(const e of enemies)removeEnemy(e);enemies.length=0;chapterEleven.next()}
window.reachNaga=(x,z,n=2)=>{hero.p.set(x,0,z);chapterEleven.bound(hero.p);tickNaga(n)}
reachNaga(0,0)`)
await ok('hero.p.z>14')
await ev('clearWave();reachNaga(14.5,24)')
await ok('chapterEleven.crystalStep===0')
await ev('reachNaga(-14.5,24);reachNaga(0,19.5);reachNaga(14.5,24,65);reachNaga(0,10)')
await ok('chapterEleven.crystalStep===3&&!nagaWorld.gates[0].barrier.visible&&wave===2&&enemies.length===6')
await shot('forest',-11,3,.92)
await ev('clearWave();reachNaga(-15,-2);reachNaga(15,-2);reachNaga(0,-11.5,65)')
await ok('chapterEleven.seals.every(s=>s.lit)&&!nagaWorld.gates[1].barrier.visible')
await shot('seal',0,-6)
await ev('reachNaga(0,-22,65)')
await ok('chapterEleven.bossSpawned&&enemies.length===1&&enemies[0].type==="mahanaga"')
await shot('bossGrove',0,-21)
await ev('chapterEleven.spawnPoisonRing(3,-26);tickNaga(2)')
await shot('warning',0,-22)
console.log('PASS scripted wave clears, ordered crystals, floor seals, gates, boss spawn and poison warning')

await ok('!graphicsLost&&r.getContext().getError()===0')
await ev(`window.disposed=false;stage.userData.meadow[0].geometry.addEventListener('dispose',()=>window.disposed=true);
 begin(0);arrival=0;pose();camera(.02);breeze(.02,t);detailLight(t);r.render(scene,cam)`)
await ok('disposed&&place===0&&!stage.userData.groveWind&&hero.root.visible')
await ev('begin(10);arrival=0;tickNaga(48)')
await ok('place===10&&chapterEleven.stagePhase==="zone1"&&enemies.length===5&&stage.userData.meadow.length===9')
await shot('return',0,44)
await ok('r.getContext().getError()===0&&!graphicsLost')
assert.deepEqual(errors,[])
console.log('PASS offline chapter switch, disposal and re-entry')
}finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(-1500));process.exitCode=1})
