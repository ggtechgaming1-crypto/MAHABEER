// Off-line test of the Capacitor web assets. Nothing here ships in www.
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const dir=process.env.CAPTURE||'stride-frames';fs.mkdirSync(dir,{recursive:true})
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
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
await ev(`muted=true;chargeLesson.init();chargeLesson.index=chargeLesson.steps.length;lobby.render(.016);gameSettings.graphics='high';gameSettings.apply();muted=true;begin(0);arrival=0;immune=100;hero.p.set(0,0,6);hero.body.rotation.y=0;focus.copy(hero.p);t=2;ms=2000;jx=0;jz=0;moveVel.set(0,0,0)
window.tick=(n=1)=>{while(n--){let dt=1/60;ms+=dt*1000;t+=dt;control(dt);stepEffects(dt);camera(dt)}}
tick(35);breeze(.01,t);detailLight(t)
window.sunShot=(a,d=3.18,y=1.315)=>{
 const saved=cam.clone()
 if(a!=null){
 cam.position.copy(hero.p).add(new V(d*sin(a),y,-d*cos(a)));cam.lookAt(hero.p.x,hero.p.y+y,hero.p.z)}
 r.render(scene,cam)
 let stats=[r.info.render.calls,r.info.render.triangles];highlightPass()
 let img=r.domElement.toDataURL('image/jpeg',.97).split(',')[1]
 cam.copy(saved);cam.updateMatrixWorld()
 return [img,stats,r.getContext().getError()]
}
`)
async function take(name,args){
 let [data,stats,gl]=await ev('sunShot('+args+')')
 console.log(name,stats,gl);assert.equal(gl,0)
 fs.writeFileSync(dir+'/'+name+'.jpg',Buffer.from(data,'base64'))
}
await take('front','0');await take('side','1.57');await take('rear','3.14');await take('portrait','0,1.15,2.12');await take('angle','.64')
await take('play','null')
await ev('jz=-1;tick(42)')
await take('run','1.32,3.5')
assert.deepEqual(errors,[])
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
