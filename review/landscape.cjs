// Off-line test of the Capacitor web assets. Nothing here ships in www.
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const counts={},dir=process.env.BASE?'captures/before':'captures/after';fs.mkdirSync(dir,{recursive:true})
;(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const p=await b.newPage({viewport:{width:960,height:540},isMobile:true,hasTouch:true,deviceScaleFactor:1,offline:true})
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log('page error',e.stack.slice(0,420))})
p.on('console',m=>{if(m.type()==='error')console.log('browser error',m.text().slice(0,300))})
await p.route('**/*',req=>{
 const u=new URL(req.request().url())
 if(u.hostname!=='localhost'){errors.push(u.hostname);return req.abort()}
 const file=path.join(process.env.BASE?'original/www':'www',u.pathname)
 if(!fs.existsSync(file))return req.fulfill({status:404,body:''})
 return req.fulfill({path:file})
})
await p.addInitScript(()=>{let seed=213451;Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);window.requestAnimationFrame=()=>0;window.wallNow=performance.now.bind(performance);window.ms=0;performance.now=()=>ms})
await p.goto('http://localhost/index.html',{timeout:120000})
const ev=s=>p.evaluate(s)
const ok=async s=>{if(!await ev(s))throw Error(s)}
await ev(`muted=true;chargeLesson.init();chargeLesson.index=chargeLesson.steps.length;lobby.render(.016);window.lobbyDraw=r.info.render.calls;
window.sim=(n)=>{for(let i=0;i<n;i++){ms+=10;t+=.01;control(.01);stepEffects(.01)}}
window.resetHero=()=>{begin(0);arrival=0;immune=100;hero.p.set(0,0,7);hero.body.rotation.y=0;focus.copy(hero.p);t=2;ms=2000;jx=jz=0;moveVel.set(0,0,0);pose()}
resetHero()
window.gripRadius=(arm,w)=>{
 hero.root.updateMatrixWorld(true)
 const m=arm.hand.userData.handRig.mesh,inv=w.matrixWorld.clone().invert()
 const v=new V()
 let min=1
 for(let i=0;i<m.geometry.attributes.position.count;i++){
  m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld).applyMatrix4(inv)
  min=Math.min(min,Math.hypot(v.x,v.z))
 }
 return min
}
window.viewRig=(yaw,centerY,d,offset=0,normal=false)=>{
 const v=hero.p.clone();v.x+=offset;v.y+=centerY
 if(centerY<0)(centerY===-1?hero.blade:centerY===-2?hero.bow:hero.right.hand.userData.handRig.bones[3]).getWorldPosition(v)
 if(normal)camera(.016);else{
 cam.clearViewOffset();cam.position.copy(v).add(new V(d*Math.sin(yaw),.055*d,-d*Math.cos(yaw)));cam.lookAt(v)
 }
 breeze(.016,t);detailLight(t);r.render(scene,cam)
 return [r.domElement.toDataURL("image/jpeg",.95).split(',')[1],r.info.render.calls,r.info.render.triangles]
}
`)
await ok('handheld&&lobbyDraw>0&&state==="play"&&place===0&&hero.root.visible&&hero.root.parent===scene')
const poses={front:[0,1.33,3.45],side:[1.57,1.33,3.45],rear:[Math.PI,1.33,3.45],quarter:[.74,1.33,3.45],arms:[.52,1.52,1.53,.22],hand:[1.68,1.025,.73,.413],rack:[2.58,1.932,2.1]}
async function snap(name,params,preview=true){
 const [data,calls,tri]=await ev('viewRig('+params.join(',')+')')
 fs.writeFileSync(dir+'/'+name+'.jpg',Buffer.from(data,'base64'))
 counts[name]={calls,tri};console.log('RIG '+name,calls,tri)
 if(preview&&!process.env.BASE&&['front','quarter','rear','hand','swordGrip','walk','run','rack','draw','movingBow'].includes(name)){
 const thumb=await p.evaluate(async data=>{
 const img=new Image();img.src='data:image/jpeg;base64,'+data;await img.decode()
 const c=document.createElement('canvas');c.width=360;c.height=280
 c.getContext('2d').drawImage(img,135,0,690,540,0,0,360,280)
 return c.toDataURL('image/jpeg',.84).split(',')[1]
 },data)
 for(let i=0;i<thumb.length;i+=3600)console.log('IMAGE_'+name+' '+thumb.slice(i,i+3600))
 }
}
for(const [k,args] of Object.entries(poses))await snap(k,args)
await ev('window.seams=hero.tails.map(x=>x.geometry.attributes.position.array.slice(0,30));jz=-1;sim(62)')
if(!process.env.BASE)await ok('hero.tails.every((x,j)=>seams[j].every((v,i)=>v===x.geometry.attributes.position.array[i]))')
await snap('run',[1.3,1.3,3.67])
for(let i=0;i<(process.env.FULL?5:0);i++){await ev('sim(6)');await snap('stride'+i,[1.3,1.3,3.67],false)}
await snap('play',[0,0,0,0,true],false)
await ev('resetHero();press("KeyJ");release("KeyJ");sim(14)')
await ok('hero.blade.parent===hero.right.hand')
await snap('sword',[.63,1.65,2.25])
await snap('swordGrip',[.79,-1,.56])
const sword=await ev('gripRadius(hero.right,hero.blade)')
await ev('sim(118);press("KeyK");sim(30)')
await snap('bowEarly',[-.78,-2,.56],false)
await ev('sim(95)')
await ok('chargeLesson.allows("KeyK")')
await ok('archery.drawing&&hero.bow.parent===hero.left.hand')
await snap('draw',[1.17,1.77,2.24])
await snap('bowGrip',[-.78,-2,.56])
await snap('nock',[1.5,-3,.62])
const bow=await ev('gripRadius(hero.left,hero.bow)')
console.log('RIG contact',sword,bow)
if(!process.env.BASE)assert(sword>.0534&&sword<.055&&bow>.052&&bow<.055)
await ev('release("KeyK");sim(145)')
await ok('hero.bow.parent===hero.bowMount&&hero.blade.parent===hero.swordMount&&!hero.arrow.visible')
await snap('restowed',[2.25,1.88,2.28])
await ev('resetHero();jz=-.23;sim(70)')
await ok('moveVel.length()>2&&moveVel.length()<2.2&&hero.p.z<6')
await snap('walk',[1.3,1.3,3.67])
await ev('jz=0;jx=.95;sim(36)')
// Combat strafes retain aim. Check free turning separately with no live target.
await ok('hero.p.x>1.5 && !!nearest() && Math.cos(hero.body.rotation.y-Math.atan2(hero.p.x-nearest().p.x,hero.p.z-nearest().p.z))>.999')
await ev('window.savedTargets=enemies.splice(0);sim(36)')
await ok('Math.abs(hero.body.rotation.y)>1.2&&hero.p.x>1.5')
await ev('enemies.push(...savedTargets)')
await snap('turn',[.04,1.3,3.67])
await ev('jx=0;sim(88)')
await ok('moveVel.length()===0&&veerGait.weight===0')
await snap('stop',[.04,1.3,3.67])
await ev('resetHero();jz=-1;sim(38);press("KeyJ");release("KeyJ");sim(3)')
await ok('hero.blade.parent===hero.right.hand&&isFinite(hero.legs[0].thigh.rotation.x)')
await ev('sim(110);press("KeyK");sim(68)')
await ok('archery.drawing&&moveVel.length()>9&&hero.bow.parent===hero.left.hand')
await snap('movingBow',[1.36,1.3,3.85])
await ev('release("KeyK");jz=0;sim(100)')
console.log('PASS walk, turn, stop, moving sword, moving bow and stow')

// Actual Chrome touch dispatch, including held pointer capture on each side.
const cdp=await p.context().newCDPSession(p)
const touch=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
const center=async(id,n)=>{
 const box=await p.locator('#'+id).boundingBox()
 assert(box&&box.width&&box.height,id)
 return {id:n,x:box.x+box.width*.5,y:box.y+box.height*.5}
}
await ev('resetHero();display();window.p0=hero.p.clone()')
const dodge=await center('dodge',1)
await touch('touchStart',dodge)
await ok('dash>0')
await touch('touchEnd')
await ev('sim(48)')
const dist=await ev('p0.distanceTo(hero.p)')
console.log('RIG dodge',dist)
assert(Math.abs(dist-5.95)<.003)
await ev('resetHero();display()')
const swordTap=await center('slash',1)
await touch('touchStart',swordTap)
await touch('touchEnd')
await ev('sim(13)')
await ok('hero.blade.parent===hero.right.hand')
await ev('sim(108);display()')
const analog={id:1,x:135,y:322},moved={id:1,x:142,y:278},fire=await center('fire',2)
await touch('touchStart',analog)
await touch('touchMove',moved)
await touch('touchStart',moved,fire)
await ev('sim(75);holdSlow.update(.07)')
console.log('RIG touch',await ev('JSON.stringify([jx,jz,archery.drawing,archery.age,holdSlow.scale,holdSlow.bowFocusStep])'))
await ok('floatingPad.id!==null&&jz<-.6&&archery.drawing&&holdSlow.scale<.9&&moveVel.length()>7')
await ev('window.focusAtStart=holdSlow.bowFocusStep;sim(92);holdSlow.update(.07);display();viewRig(0,0,0,0,true)')
await ok('holdSlow.bowFocusStep>focusAtStart&&document.body.classList.contains("bow-time-focus")&&archery.spoken')
await p.screenshot({path:dir+'/touch-hold.jpg',type:'jpeg',quality:93,timeout:10000})
await touch('touchEnd')
await ev('sim(90);holdSlow.update(.2)')
await ok('!archery.drawing&&floatingPad.id===null&&jx===0&&jz===0&&hero.bow.parent===hero.bowMount')
console.log('PASS touch dodge, sword tap, two-finger movement + bow, progressive focus and release')
await ev('begin(1);arrival=0;sim(20);display()')
await ok('place===1&&state==="play"&&hero.root.visible')
await snap('chapter2',[0,0,0,0,true],false)
console.log('PASS second chapter load')

await ev('resetHero();jz=-1;sim(30)')
const numbers=await ev(`(()=>{
 const times=[],up=[]
 for(let batch=0;batch<18;batch++){
  hero.p.z=7
  const start=wallNow()
  for(let j=0;j<80;j++){
   t+=.01;ms+=10;control(.01)
   if(batch>2)up.push(hero.chest.position.y)
  }
  if(batch>2)times.push((wallNow()-start)/80)
 }
 times.sort((a,b)=>a-b)
 return {medianTickMs:+times[7].toFixed(5),p90TickMs:+times[13].toFixed(5),
  verticalChestTravel:+(Math.max(...up)-Math.min(...up)).toFixed(5)}
})()`)
console.log('RIG metrics',JSON.stringify(numbers))
fs.writeFileSync(dir+'/measurements.json',JSON.stringify({simulation:numbers,views:counts},null,2))
if(!process.env.BASE&&!process.env.STILLS){
 fs.mkdirSync('frames',{recursive:true})
 await ev('resetHero();hero.p.z=9;jz=-.23')
 for(let i=0;i<68;i++){
  if(i===15)await ev('jz=-1')
  if(i===28)await ev('jz=0')
  if(i===34)await ev('press("KeyJ");release("KeyJ")')
  if(i===46)await ev('press("KeyK")')
  if(i===62)await ev('release("KeyK")')
  const [data]=await ev('sim(8);viewRig('+(i<34?'1.32,1.31,3.71':i<46?'.69,1.37,4.1':'1.19,1.41,4.06')+')')
  fs.writeFileSync('frames/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(data,'base64'))
 }
 const {execFileSync}=require('node:child_process')
 execFileSync(path.join(__dirname,'node_modules/@ffmpeg-installer/linux-x64/ffmpeg'),['-hide_banner','-loglevel','error','-framerate','25/2','-i','frames/%03d.jpg','-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-pix_fmt','yuv420p','-vcodec','libx264','-crf','17','-movflags','+faststart','-an','captures/Mahaveer-motion.mp4'])
 console.log('PASS fixed-step in-game clip',fs.statSync('captures/Mahaveer-motion.mp4').size)
}
await ok('!graphicsLost&&r.getContext().getError()===0')
assert.deepEqual(errors,[])
console.log('PASS lobby, landscape game, moving hero and weapon poses')
}finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,750));process.exitCode=1})
