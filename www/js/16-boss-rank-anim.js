// ============================================================================
// BOSS RANK FIGHT — STEP 3+4 UPGRADE: REALISTIC LOGICAL BOSS ATTACK ANIMATIONS
// - Sword: Deep forward hunch + full Right-to-Left sweep across the entire arena
// - Mace: Pulls/steps back -> hunches forward -> heavy center slam + 3D dust & dirt debris impact
// - Spear: Steps back -> draws spear arm far back -> throws real 3D spear projectile across arena
// - Axe: Pullback anticipation -> hunched diagonal cleave + sparks/dust
// - Hit reactions, hand break, 20s stunned forward fall & recovery preserved 100%
// ============================================================================
const bossRankAnim=(()=>{
 const ARM_KEYS=['spear','mace','axe','sword']
 const BASE_ROOT=new V(0,-7.8,-22.2)
 const state={
  mode:'idle', // 'entry' | 'idle' | 'attack' | 'fall' | 'stunned' | 'recover'
  entryRoared:false,entryDust:false,
  attackKey:null,
  phase:'windup', // 'windup' | 'strike' | 'recover'
  timer:0,
  stunTimer:0,
  autoCycle:true,
  nextAuto:2.4,
  autoIdx:0,
  broken:{spear:false,mace:false,axe:false,sword:false},
  shieldBroken:false,
  hitFlash:{spear:0,mace:0,axe:0,sword:0,head:0,shield:0},
  breakAnim:{spear:0,mace:0,axe:0,sword:0},
  spearAimX:0,
  maceAimX:0,
  maceAimZ:0,
  spearLaunched:false,
  maceImpacted:false,
  sweepSparkT:0
 }
 let fxGroup=null,teleMesh=null,teleMat=null,shockMesh=null,shockMat=null,stunRing=null,stunMat=null
 let slashArc=null,slashMat=null,thrownSpear=null,entryWave=null,entryWaveMat=null
 let roarSource=null,roarBuffer=null,roarContext=null
 const ENTRY_SEC=3.25
 let testBar=null
 const dustPuffs=[]
 const dirtChunks=[]
 const spearFlight={active:false,t:0,dur:.34,from:new V(),to:new V(),impacted:false}
 const disposables=[]
 const _tmpV=new V()
 function track(r){if(r)disposables.push(r);return r}

 function clearFXParticles(){
  for(const p of dustPuffs){if(p.m.parent)p.m.parent.remove(p.m)}
  dustPuffs.length=0
  for(const c of dirtChunks){if(c.m.parent)c.m.parent.remove(c.m)}
  dirtChunks.length=0
  spearFlight.active=false
  if(thrownSpear)thrownSpear.visible=false
  if(slashArc)slashArc.visible=false
 }

 function clear(){
  stopRoar()
  clearFXParticles()
  if(fxGroup&&fxGroup.parent)fxGroup.parent.remove(fxGroup)
  fxGroup=null;teleMesh=null;teleMat=null;shockMesh=null;shockMat=null;stunRing=null;stunMat=null
  slashArc=null;slashMat=null;thrownSpear=null;entryWave=null;entryWaveMat=null
  if(testBar&&testBar.parentElement)testBar.remove()
  testBar=null
  for(const d of disposables){try{d.dispose()}catch(_){}}
  disposables.length=0
  resetState(true)
 }

 function resetState(keepAuto=true){
  state.mode='idle';state.attackKey=null;state.phase='windup';state.timer=0;state.stunTimer=0
  state.nextAuto=2.2;state.autoIdx=0;state.entryRoared=false;state.entryDust=false
  if(entryWave)entryWave.visible=false
  stopRoar()
  state.spearLaunched=false;state.maceImpacted=false;state.sweepSparkT=0
  if(!keepAuto)state.autoCycle=false
  for(const k of ARM_KEYS){state.broken[k]=false;state.hitFlash[k]=0;state.breakAnim[k]=0}
  state.shieldBroken=false;state.hitFlash.head=0;state.hitFlash.shield=0
  clearFXParticles()
  const rig=bossRankAsur.rig
  if(rig){
   rig.root.position.copy(BASE_ROOT)
   rig.waist.rotation.set(0,0,0)
   rig.torso.rotation.set(0,0,0)
   rig.head.rotation.set(.06,0,0)
   rig.shield.visible=true
   for(const k of ARM_KEYS){
    const a=rig.arms[k]
    a.weapon.visible=true
    a.shoulder.rotation.copy(a.baseS)
    a.elbow.rotation.copy(a.baseE)
    a.wrist.rotation.set(0,0,k==='spear'?.15:k==='mace'?-.25:k==='axe'?-.12:.22)
    if(k==='sword')a.weapon.rotation.set(.15,-.1,-.42)
   }
  }
  hideTelegraph()
 }

 function makeDustTexture(){
  const c=document.createElement('canvas')
  c.width=c.height=64
  const x=c.getContext('2d')
  const g=x.createRadialGradient(32,32,4,32,32,30)
  g.addColorStop(0,'rgba(225,196,154,0.92)')
  g.addColorStop(.45,'rgba(176,142,102,0.68)')
  g.addColorStop(1,'rgba(110,84,58,0)')
  x.fillStyle=g;x.fillRect(0,0,64,64)
  const tex=new T.CanvasTexture(c)
  return track(tex)
 }
 let dustTex=null,rockGeo=null,dirtMat=null,stoneMat=null

 function buildThrownSpear(){
  const g=new T.Group()
  const shaftMat=track(new T.MeshStandardMaterial({color:0x4a2f1c,roughness:.5,metalness:.45}))
  const goldMat=track(new T.MeshStandardMaterial({color:0xffc44d,roughness:.28,metalness:.85,emissive:0xff6a18,emissiveIntensity:.65}))
  const tipMat=track(new T.MeshStandardMaterial({color:0xfff1c4,roughness:.2,metalness:.9,emissive:0xff9422,emissiveIntensity:.9}))
  const shaft=new T.Mesh(track(new T.CylinderGeometry(.14,.18,12.5,10)),shaftMat)
  shaft.rotation.x=PI/2
  g.add(shaft)
  const collar=new T.Mesh(track(new T.CylinderGeometry(.32,.26,1.1,10)),goldMat)
  collar.rotation.x=PI/2;collar.position.z=5.6
  g.add(collar)
  const head=new T.Mesh(track(new T.ConeGeometry(.55,2.6,8)),tipMat)
  head.rotation.x=PI/2;head.position.z=7.4
  g.add(head)
  const streak=new T.Mesh(track(new T.CylinderGeometry(.42,.08,9.5,8,1,true)),track(new T.MeshBasicMaterial({color:0xffaa36,transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false})))
  streak.rotation.x=PI/2;streak.position.z=-2.2
  g.add(streak)
  g.visible=false
  return g
 }

 function buildFX(){
  if(fxGroup&&fxGroup.parent)fxGroup.parent.remove(fxGroup)
  fxGroup=group(stage,0,.06,0)
  teleMat=track(new T.MeshBasicMaterial({color:0xff4422,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}))
  teleMesh=put(fxGroup,new T.Mesh(track(new T.PlaneGeometry(1,1)),teleMat),0,0,0)
  teleMesh.rotation.x=-PI/2;teleMesh.visible=false

  shockMat=track(new T.MeshBasicMaterial({color:0xffa638,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}))
  shockMesh=put(fxGroup,new T.Mesh(track(new T.RingGeometry(.68,1,40)),shockMat),0,.04,0)
  shockMesh.rotation.x=-PI/2;shockMesh.visible=false

  stunMat=track(new T.MeshBasicMaterial({color:0xffdc5e,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}))
  stunRing=put(fxGroup,new T.Mesh(track(new T.RingGeometry(2.8,3.35,40)),stunMat),0,.05,-2.4)
  stunRing.rotation.x=-PI/2;stunRing.visible=false

  // Wide sweeping crescent slash arc for Sword full-arena Right-to-Left sweep
  slashMat=track(new T.MeshBasicMaterial({color:0xff9c2c,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}))
  slashArc=put(fxGroup,new T.Mesh(track(new T.RingGeometry(6.5,12.2,40,1,-PI*.82,PI*.64)),slashMat),0,1.05,-4.5)
  slashArc.rotation.x=-PI/2;slashArc.visible=false

  // A pale expanding pressure front, not a damaging attack telegraph.
  entryWaveMat=track(new T.MeshBasicMaterial({color:0xf3e1c9,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));
  entryWave=put(fxGroup,new T.Mesh(track(new T.RingGeometry(.79,1,56)),entryWaveMat),0,.12,-13.5);
  entryWave.rotation.x=-PI/2;entryWave.visible=false;
  thrownSpear=buildThrownSpear()
  fxGroup.add(thrownSpear)

  dustTex=makeDustTexture()
  rockGeo=track(new T.DodecahedronGeometry(.32,0))
  dirtMat=track(new T.MeshStandardMaterial({color:0x6d5642,roughness:.92,metalness:.05}))
  stoneMat=track(new T.MeshStandardMaterial({color:0x9c8b74,roughness:.85,metalness:.08}))
 }

 function spawnDustImpact(cx,cz,scale=1.0,count=18){
  if(!fxGroup||!dustTex)return
  // Billowing volumetric dust clouds rising & expanding outward
  for(let i=0;i<count;i++){
   const ang=(i/count)*TAU+(Math.random()-.5)*.35
   const r=(.5+Math.random()*2.2)*scale
   const mat=new T.SpriteMaterial({map:dustTex,transparent:true,opacity:.86,depthWrite:false,color:i%3===0?0xd8b482:0xb8966e})
   const sp=new T.Sprite(mat)
   sp.position.set(cx+cos(ang)*r,.35+Math.random()*.6,cz+sin(ang)*r)
   const sz=(2.2+Math.random()*2.4)*scale
   sp.scale.set(sz,sz,1)
   fxGroup.add(sp)
   dustPuffs.push({
    m:sp,mat,
    vx:cos(ang)*(3.2+Math.random()*4.8)*scale,
    vy:(2.4+Math.random()*3.2)*scale,
    vz:sin(ang)*(3.2+Math.random()*4.8)*scale,
    grow:(2.6+Math.random()*2.2)*scale,
    life:0,maxLife:.75+Math.random()*.55
   })
  }
  // Flying 3D dirt & stone debris chunks with gravity
  const rocks=Math.round(count*1.1)
  for(let i=0;i<rocks;i++){
   const ang=Math.random()*TAU
   const spd=(3.5+Math.random()*7.5)*scale
   const m=new T.Mesh(rockGeo,i%2===0?dirtMat:stoneMat)
   m.position.set(cx+cos(ang)*.8,.35,cz+sin(ang)*.8)
   const s=(.55+Math.random()*1.15)*scale
   m.scale.set(s,s*.8,s)
   fxGroup.add(m)
   dirtChunks.push({
    m,
    vx:cos(ang)*spd,
    vy:(6.2+Math.random()*6.8)*scale,
    vz:sin(ang)*spd,
    rx:(Math.random()-.5)*11,
    ry:(Math.random()-.5)*11,
    life:0,maxLife:.85+Math.random()*.45
   })
  }
 }

 function updateFXParticles(dt){
  for(let i=dustPuffs.length-1;i>=0;i--){
   const p=dustPuffs[i]
   p.life+=dt
   const u=p.life/p.maxLife
   if(u>=1){
    if(p.m.parent)p.m.parent.remove(p.m)
    p.mat.dispose()
    dustPuffs.splice(i,1)
    continue
   }
   p.m.position.x+=p.vx*dt*(1-u*.65)
   p.m.position.y+=p.vy*dt*(1-u*.55)
   p.m.position.z+=p.vz*dt*(1-u*.65)
   const sc=p.m.scale.x+p.grow*dt
   p.m.scale.set(sc,sc,1)
   p.mat.opacity=(1-u)*(1-u)*.82
  }
  for(let i=dirtChunks.length-1;i>=0;i--){
   const c=dirtChunks[i]
   c.life+=dt
   if(c.life>=c.maxLife){
    if(c.m.parent)c.m.parent.remove(c.m)
    dirtChunks.splice(i,1)
    continue
   }
   c.vy-=19.5*dt
   c.m.position.x+=c.vx*dt
   c.m.position.y=Math.max(.12,c.m.position.y+c.vy*dt)
   c.m.position.z+=c.vz*dt
   c.m.rotation.x+=c.rx*dt
   c.m.rotation.y+=c.ry*dt
   if(c.life>c.maxLife*.7){
    const f=1-(c.life-c.maxLife*.7)/(c.maxLife*.3)
    c.m.scale.multiplyScalar(clamp(f,.01,1))
   }
  }
  if(spearFlight.active&&thrownSpear){
   spearFlight.t+=dt
   const u=clamp(spearFlight.t/spearFlight.dur,0,1)
   thrownSpear.position.lerpVectors(spearFlight.from,spearFlight.to,u)
   thrownSpear.lookAt(spearFlight.to)
   if(u>=1&&!spearFlight.impacted){
    spearFlight.impacted=true
    spawnDustImpact(spearFlight.to.x,spearFlight.to.z,.82,12)
    if(typeof sparks==='function')sparks(new V(spearFlight.to.x,.5,spearFlight.to.z),'#ffaa38',16)
    if(typeof tone==='function')tone(110,32,.32,.3,'sine')
    shake=Math.max(shake,.28)
   }
   if(spearFlight.t>spearFlight.dur+.32){
    spearFlight.active=false
    thrownSpear.visible=false
   }
  }
  if(slashArc&&slashArc.visible){
   slashMat.opacity=Math.max(0,slashMat.opacity-dt*2.4)
   if(slashMat.opacity<=.01)slashArc.visible=false
  }
 }

 function hideTelegraph(){
  if(teleMesh)teleMesh.visible=false
  if(shockMesh)shockMesh.visible=false
  if(stunRing)stunRing.visible=false
 }

 // Logical, physical attack specs
 const ATTACKS={
  spear:{
   name:'महा-भाला प्रहार',windup:1.18,strike:.46,recover:.90,
   zone:{x:0,z:.6,sx:3.8,sz:14.5,col:0xff5a22},
   impact:{x:0,z:2.4,r:4.5}
  },
  mace:{
   name:'महा-गदा भूचाल',windup:1.15,strike:1.88,recover:1.05,
   zone:{x:0,z:-.4,sx:9.6,sz:9.6,col:0xff3b18},
   impact:{x:0,z:-.4,r:7.5}
  },
  axe:{
   name:'परशु चक्र-काट',windup:1.08,strike:.44,recover:.85,
   zone:{x:0,z:-2.0,sx:17.5,sz:5.8,col:0xff841c},
   impact:{x:0,z:-2.0,r:6.8}
  },
  sword:{
   name:'महा-खड्ग प्रलय',windup:1.05,strike:1.48,recover:.95,
   zone:{x:0,z:.8,sx:23.0,sz:11.0,col:0xff9d24},
   impact:{x:0,z:.8,r:10.5}
  }
 }

 function startAttack(key){
  if(state.mode==='entry'||!ATTACKS[key]||state.broken[key])return false
  if(state.mode==='fall'||state.mode==='stunned'||state.mode==='recover')return false
  state.mode='attack';state.attackKey=key;state.phase='windup';state.timer=0
  state.spearLaunched=false;state.maceImpacted=false;state.sweepSparkT=0
  const spec=ATTACKS[key]
  if(key==='spear'){
   state.spearAimX=clamp(hero?.p?.x||0,-7.5,7.5)
   spec.zone.x=state.spearAimX
   spec.impact.x=state.spearAimX
  }else if(key==='mace'){
   state.maceAimX=clamp(hero?.p?.x||0,-6.5,6.5)
   state.maceAimZ=clamp(hero?.p?.z||0,-2.0,3.2)
   spec.zone.x=spec.impact.x=state.maceAimX
   spec.zone.z=spec.impact.z=state.maceAimZ
  }
  if(teleMesh){
   teleMesh.visible=true
   teleMesh.position.set(spec.zone.x,0,spec.zone.z)
   teleMesh.scale.set(spec.zone.sx,spec.zone.sz,1)
   teleMat.color.setHex(spec.zone.col)
   teleMat.opacity=.18
  }
  if(typeof say==='function')say('⚠ '+spec.name,1.15)
  return true
 }

 function triggerHitReact(part='spear'){
  if(state.hitFlash[part]!==undefined)state.hitFlash[part]=.32
  shake=Math.max(shake,.12)
 }

 function breakHand(key){
  if(!ATTACKS[key])return
  state.broken[key]=true
  state.breakAnim[key]=1.0
  state.hitFlash[key]=.5
  const rig=bossRankAsur.rig
  if(rig?.arms[key])rig.arms[key].weapon.visible=false
  if(state.mode==='attack'&&state.attackKey===key){
   state.mode='idle';state.attackKey=null;hideTelegraph()
  }
  shake=Math.max(shake,.32)
  if(typeof say==='function')say('हाथ टूट गया! ('+key.toUpperCase()+')',1.3)
 }

 function startStunFall(){
  const rig=bossRankAsur.rig
  if(!rig)return
  for(const k of ARM_KEYS){
   state.broken[k]=true
   rig.arms[k].weapon.visible=false
  }
  state.shieldBroken=true
  rig.shield.visible=false
  state.mode='fall';state.timer=0;state.stunTimer=20.0
  hideTelegraph()
  clearFXParticles()
  shake=Math.max(shake,.45)
  if(typeof say==='function')say('कवच टूटा! असुर 20 सेकंड के लिए गिरा!',2.2)
 }

 function startRecovery(){
  if(state.mode!=='stunned'&&state.mode!=='fall')return
  state.mode='recover';state.timer=0
  if(stunRing)stunRing.visible=false
  if(typeof say==='function')say('असुर पुनः उठ रहा है!',1.8)
 }

 function lerpRot(rot,tx,ty,tz,k){
  rot.x+=(tx-rot.x)*k;rot.y+=(ty-rot.y)*k;rot.z+=(tz-rot.z)*k
 }

 // Original procedural creature vocalization. A rough low voice and filtered
 // breath/noise create a single non-musical growl-to-roar, routed through SFX.
 function stopRoar(){
  if(roarSource){try{roarSource.stop()}catch(_){}roarSource=null}
 }
 function playRoar(){
  if(!audio||muted)return
  const volume=window.gameSettings?.sfxVol??1
  if(volume<=.01)return
  if(roarContext!==audio||!roarBuffer){
   roarContext=audio
   const rate=24000,dur=2.05
   roarBuffer=audio.createBuffer(1,Math.floor(rate*dur),rate)
   const out=roarBuffer.getChannelData(0)
   let phase=0,sub=0,nLow=0,nMid=0,rng=7771
   const noise=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/2147483648-1}
   for(let i=0;i<out.length;i++){
    const x=i/rate,u=x/dur
    const env=Math.min(1,x/.15)*Math.pow(Math.max(0,1-u),.75)
    const f=62+28*Math.sin(Math.PI*u)-20*u+5*Math.sin(19*x)+2*noise()
    phase+=TAU*f/rate;sub+=TAU*(f*.49)/rate
    const pulse=Math.tanh(2.7*(Math.sin(phase)+.52*Math.sin(phase*2+.8)+.28*Math.sin(phase*3)))
    const n=noise();nLow+=(n-nLow)*.035;nMid+=(n-nMid)*.16
    const rough=pulse*(.72+.28*Math.sin(91*x))+Math.sin(sub)*.34
    const throat=(Math.sin(phase*4)*.15+Math.sin(phase*7)*.085)*(1+.23*Math.sin(13*x))
    out[i]=Math.tanh(env*(rough*.73+throat+(nMid-nLow)*.63+n*.065))*.83
   }
  }
  stopRoar()
  const src=audio.createBufferSource(),g=audio.createGain(),lp=audio.createBiquadFilter()
  src.buffer=roarBuffer;g.gain.value=.82*volume;lp.type='lowpass';lp.frequency.value=2000
  src.connect(lp).connect(g).connect(getSfxBus()||audio.destination)
  roarSource=src;src.onended=()=>{if(roarSource===src)roarSource=null;src.disconnect();lp.disconnect();g.disconnect()}
  src.start()
 }
 function startEntry(){
  state.mode='entry';state.timer=0;state.entryRoared=false;state.entryDust=false
  state.attackKey=null;hideTelegraph()
 }
 function entryPose(rig,dt){
  state.timer=Math.min(ENTRY_SEC,state.timer+dt)
  const a=state.timer
  const spread=ease((a-.28)/.76)*(1-ease((a-2.30)/.86))
  const anticipate=ease(a/.27)*(1-ease((a-.27)/.58))
  const roaring=ease((a-.9)/.15)*(1-ease((a-2.12)/.33))
  rig.root.position.copy(BASE_ROOT)
  rig.waist.rotation.set(.09*anticipate-.045*spread,0,0)
  rig.torso.position.y=.8+.44*spread-.15*anticipate
  rig.torso.rotation.set(.15*anticipate-.18*spread,0,.016*sin(a*19)*roaring)
  rig.head.rotation.set(.16*anticipate-.34*spread+.03*sin(a*23)*roaring,0,0)
  rig.jaw.rotation.x=.04+.74*roaring
  for(const key of ARM_KEYS){
   const arm=rig.arms[key],s=arm.side,upper=key==='spear'||key==='axe'
   arm.shoulder.rotation.set(arm.baseS.x+.21*anticipate-.16*spread,arm.baseS.y*(1-.72*spread),arm.baseS.z+s*((upper?.43:-.33)*spread-.16*anticipate))
   arm.elbow.rotation.set(arm.baseE.x*(1-.7*spread)+.12*anticipate,arm.baseE.y*(1-.8*spread),arm.baseE.z*(1-.72*spread))
  }
  if(a>=.98&&!state.entryRoared){state.entryRoared=true;playRoar()}
  const w=clamp((a-.98)/1.52,0,1)
  if(entryWave){entryWave.visible=a>=.98&&w<1;entryWave.scale.set(1+27*w,1+27*w,1);entryWaveMat.opacity=.52*Math.sin(PI*w)}
  if(a>=1.56&&!state.entryDust){state.entryDust=true;spawnDustImpact(-6,-3.7,.75,7);spawnDustImpact(6,-3.7,.75,7)}
  if(a>=ENTRY_SEC){
   rig.jaw.rotation.x=.04
   if(entryWave)entryWave.visible=false
   state.mode='idle';state.timer=0;state.nextAuto=1.8
  }
 }

 function tick(dt=.016,now=t){
  const rig=bossRankAsur.rig
  if(!rig)return
  const blend=1-Math.exp(-dt*9.5)

  updateFXParticles(dt)

  // Decay hit flashes & break bursts
  for(const k of Object.keys(state.hitFlash)){
   if(state.hitFlash[k]>0)state.hitFlash[k]=Math.max(0,state.hitFlash[k]-dt)
  }
  for(const k of ARM_KEYS){
   if(state.breakAnim[k]>0)state.breakAnim[k]=Math.max(0,state.breakAnim[k]-dt*1.4)
  }

  // Shockwave fade
  if(shockMesh&&shockMesh.visible){
   shockMat.opacity=Math.max(0,shockMat.opacity-dt*1.7)
   shockMesh.scale.addScalar(dt*15)
   if(shockMat.opacity<=.01)shockMesh.visible=false
  }

  // --- STATE 1: IDLE / AUTO ATTACK CYCLE ---
  if(state.mode==='entry'){entryPose(rig,dt)}
  else if(state.mode==='idle'){
   const br=sin(now*1.35)
   rig.root.position.lerp(BASE_ROOT,blend)
   lerpRot(rig.waist.rotation,0,0,0,blend)
   lerpRot(rig.torso.rotation,0,sin(now*.45)*.04,0,blend)
   rig.torso.position.y=.8+br*.22
   lerpRot(rig.head.rotation,.06+br*.035,0,0,blend)
   rig.jaw.rotation.x=.04+Math.max(0,br)*.05
   for(const k of ARM_KEYS){
    const a=rig.arms[k],s=a.side
    const hitRecoil=state.hitFlash[k]*1.2
    if(state.broken[k]){
     lerpRot(a.shoulder.rotation,.35+hitRecoil*.4,s*.15,-s*.85-state.breakAnim[k]*.5,blend)
     lerpRot(a.elbow.rotation,.45,0,-s*.35,blend)
    }else{
     const sw=(k==='spear'||k==='axe'?-s:s)*br*.032
     lerpRot(a.shoulder.rotation,a.baseS.x-hitRecoil*.55,a.baseS.y,a.baseS.z+sw+s*hitRecoil*.35,blend)
     lerpRot(a.elbow.rotation,a.baseE.x,a.baseE.y,a.baseE.z,blend)
     lerpRot(a.wrist.rotation,0,0,k==='spear'?.15:k==='mace'?-.25:k==='axe'?-.12:.22,blend)
     if(k==='sword')lerpRot(a.weapon.rotation,.15,-.1,-.42,blend)
    }
   }
   if(state.autoCycle){
    state.nextAuto-=dt
    if(state.nextAuto<=0){
     const alive=ARM_KEYS.filter(k=>!state.broken[k])
     if(alive.length){
      const key=alive[state.autoIdx%alive.length];state.autoIdx++
      startAttack(key)
     }
     state.nextAuto=2.6
    }
   }
  }

  // --- STATE 2: REALISTIC LOGICAL WEAPON ATTACKS ---
  else if(state.mode==='attack'){
   const key=state.attackKey,spec=ATTACKS[key],a=rig.arms[key]
   state.timer+=dt
   const kWind=1-Math.exp(-dt*6.8),kHit=1-Math.exp(-dt*16),kRec=1-Math.exp(-dt*5.8)

   if(state.phase==='windup'){
    const u=clamp(state.timer/spec.windup,0,1)
    const e=u*u*(3-2*u)
    rig.jaw.rotation.x=.24*e
    if(teleMesh)teleMat.opacity=.18+.32*(.5+.5*sin(now*18))*u

    if(key==='sword'){
     // SWORD WINDUP: Hunch forward & rotate greatsword flat (cutting edge horizontal!) to far RIGHT
     rig.root.position.lerp(new V(.6,-6.0,-17.6),kWind)
     lerpRot(rig.waist.rotation,.26,-.02,0,kWind)
     lerpRot(rig.torso.rotation,.10,-.02,0,kWind)
     lerpRot(rig.head.rotation,-.18,.26,0,kWind)
     lerpRot(a.shoulder.rotation,0,-.82,-.08,kWind)
     lerpRot(a.elbow.rotation,0,-.14,0,kWind)
     lerpRot(a.wrist.rotation,0,-.18,.42,kWind)
     lerpRot(a.weapon.rotation,PI/2-.12,0,-PI/2,kWind)
    }else if(key==='mace'){
     // MACE WINDUP: Track Veer's live position until 72% windup, pull back & hoist mace high!
     if(u<.72&&hero?.p){
      state.maceAimX=clamp(hero.p.x,-6.5,6.5)
      state.maceAimZ=clamp(hero.p.z,-2.0,3.2)
      spec.zone.x=spec.impact.x=state.maceAimX
      spec.zone.z=spec.impact.z=state.maceAimZ
      if(teleMesh)teleMesh.position.set(state.maceAimX,0,state.maceAimZ)
     }
     rig.root.position.lerp(new V(state.maceAimX*.35,-7.4,-24.6),kWind)
     lerpRot(rig.waist.rotation,-.24,.18-state.maceAimX*.03,.04,kWind)
     lerpRot(rig.torso.rotation,-.18,.28,.06,kWind)
     lerpRot(rig.head.rotation,-.2,-.18,0,kWind)
     lerpRot(a.shoulder.rotation,0,1.02,-.98,kWind)
     lerpRot(a.elbow.rotation,0,.32,-.45,kWind)
     lerpRot(a.wrist.rotation,-.25,0,-.28,kWind)
    }else if(key==='spear'){
     // SPEAR WINDUP: Step/lean BACK & draw spear arm far behind shoulder like a javelin!
     rig.root.position.lerp(new V(-.6,-7.5,-24.5),kWind)
     lerpRot(rig.waist.rotation,-.18,.28,.06,kWind)
     lerpRot(rig.torso.rotation,-.14,.48,.08,kWind)
     lerpRot(rig.head.rotation,.04,-.46,0,kWind)
     lerpRot(a.shoulder.rotation,-.68,.75,-1.08,kWind)
     lerpRot(a.elbow.rotation,-.35,.42,-1.12,kWind)
     lerpRot(a.wrist.rotation,.15,.22,-.32,kWind)
    }else{
     // AXE WINDUP: Pull back & raise double-bladed axe high on right
     rig.root.position.lerp(new V(0,-7.5,-23.6),kWind)
     lerpRot(rig.waist.rotation,-.14,-.22,-.04,kWind)
     lerpRot(rig.torso.rotation,-.12,-.42,-.06,kWind)
     lerpRot(a.shoulder.rotation,-.52,-.88,.82,kWind)
     lerpRot(a.elbow.rotation,.1,-.45,.85,kWind)
    }

    if(state.timer>=spec.windup){
     state.phase='strike';state.timer=0
     if(teleMesh)teleMesh.visible=false
     if(key==='sword'&&slashArc){
      slashArc.visible=true;slashMat.opacity=.72;slashArc.rotation.z=-.45
     }
    }
   }else if(state.phase==='strike'){
    const u=clamp(state.timer/spec.strike,0,1)
    const sw=u*u*(3-2*u)
    rig.jaw.rotation.x=.38

    if(key==='sword'){
     // SWORD STRIKE (1.48s): Flat horizontal SLICING slash (sharp edge leading, wrist turning smoothly Right -> Center -> Left!)
     const bell=sin(sw*PI)
     rig.root.position.set(T.MathUtils.lerp(.6,-1.2,sw),-6.0,-17.6)
     rig.waist.rotation.set(.26,T.MathUtils.lerp(-.02,-.34,sw),0)
     rig.torso.rotation.set(.10,T.MathUtils.lerp(-.02,-.38,sw),0)
     rig.head.rotation.set(-.18,T.MathUtils.lerp(.26,-.36,sw),0)
     a.shoulder.rotation.set(0,T.MathUtils.lerp(-.82,-1.52,sw),T.MathUtils.lerp(-.08,.02,sw))
     a.elbow.rotation.set(0,-.14,0)
     a.wrist.rotation.set(0,T.MathUtils.lerp(-.18,.22,sw),T.MathUtils.lerp(.42,.08,sw)+.09*bell)
     a.weapon.rotation.set(PI/2-.12,0,-PI/2)
     if(slashArc&&slashArc.visible){
      slashArc.position.set(0,1.45,0)
      slashArc.rotation.z=T.MathUtils.lerp(-.65,.75,sw)
      slashMat.opacity=.62*(1-sw*.35)
     }
     state.sweepSparkT-=dt
     if(state.sweepSparkT<=0){
      state.sweepSparkT=.09
      const sx=T.MathUtils.lerp(10.5,-10.5,sw)
      spawnDustImpact(sx,1.2,.32,2)
      if(typeof sparks==='function')sparks(new V(sx,.6,1.2),'#ffba44',6)
     }
     if(u<.12&&typeof weaponSfx!=='undefined'&&!state.maceImpacted){
      state.maceImpacted=true
      weaponSfx.play('swordHeavy',.88)
      shake=Math.max(shake,.32)
     }
    }else if(key==='mace'){
     // MACE STRIKE: Deep forward waist hunch slamming directly onto Veer's locked position (maceAimX, maceAimZ) + 1.50s GROUND HOLD!
     const slam=clamp(state.timer/.38,0,1),se=slam*slam*(3-2*slam)
     const holdTrem=slam>=1?sin(now*16)*.015:0
     const tx=state.maceAimX-2.19,tz=state.maceAimZ-16.78
     rig.root.position.set(T.MathUtils.lerp(state.maceAimX*.35,tx,se),T.MathUtils.lerp(-7.4,-7.63,se)+holdTrem,T.MathUtils.lerp(-24.6,tz,se))
     rig.waist.rotation.set(T.MathUtils.lerp(-.24,.58,se)+holdTrem,T.MathUtils.lerp(.18,.14,se),0)
     rig.torso.rotation.set(T.MathUtils.lerp(-.18,.18,se),T.MathUtils.lerp(.28,.12,se),0)
     rig.head.rotation.set(T.MathUtils.lerp(-.2,-.30,se),T.MathUtils.lerp(-.18,-.08,se),0)
     a.shoulder.rotation.set(0,T.MathUtils.lerp(1.02,1.42,se),T.MathUtils.lerp(-.98,-.82,se))
     a.elbow.rotation.set(0,T.MathUtils.lerp(.32,.15,se),T.MathUtils.lerp(-.45,.05,se))
     a.wrist.rotation.set(T.MathUtils.lerp(-.25,1.55,se),0,T.MathUtils.lerp(-.28,.25,se))
     if(slam>=.95&&!state.maceImpacted){
      state.maceImpacted=true
      spawnDustImpact(state.maceAimX,state.maceAimZ,1.2,20)
      if(shockMesh){
       shockMesh.visible=true
       shockMesh.position.set(state.maceAimX,.08,state.maceAimZ)
       shockMesh.scale.set(1.5,1.5,1)
       shockMat.color.setHex(0xff7a22)
       shockMat.opacity=.92
      }
      if(typeof sparks==='function')sparks(new V(state.maceAimX,.4,state.maceAimZ),'#ffaa38',22)
      if(typeof tone==='function')tone(76,22,.52,.44,'sine')
      shake=Math.max(shake,.46)
     }
    }else if(key==='spear'){
     // SPEAR STRIKE: Snap forward & THROW real 3D spear projectile across the arena!
     rig.root.position.lerp(new V(.3,-8.05,-20.6),kHit)
     lerpRot(rig.waist.rotation,.30,-.22,-.04,kHit)
     lerpRot(rig.torso.rotation,.22,-.48,-.06,kHit)
     lerpRot(rig.head.rotation,-.08,.28,0,kHit)
     lerpRot(a.shoulder.rotation,1.12,-.42,.18,kHit)
     lerpRot(a.elbow.rotation,.12,-.1,.05,kHit)
     lerpRot(a.wrist.rotation,-.2,0,.1,kHit)
     if(u>=.22&&!state.spearLaunched){
      state.spearLaunched=true
      a.weapon.visible=false
      if(thrownSpear){
       rig.root.updateMatrixWorld(true)
       a.wrist.getWorldPosition(_tmpV)
       spearFlight.from.copy(_tmpV)
       spearFlight.to.set(state.spearAimX,.45,4.2)
       spearFlight.t=0;spearFlight.dur=.32;spearFlight.active=true;spearFlight.impacted=false
       thrownSpear.position.copy(spearFlight.from)
       thrownSpear.lookAt(spearFlight.to)
       thrownSpear.visible=true
      }
      if(typeof hiss==='function')hiss(3200,260,.28,.36)
      shake=Math.max(shake,.22)
     }
    }else{
     // AXE STRIKE: Hunched diagonal cleave + dust/sparks
     rig.root.position.lerp(new V(0,-8.3,-20.1),kHit)
     lerpRot(rig.waist.rotation,.38,.18,.05,kHit)
     lerpRot(rig.torso.rotation,.22,.44,.08,kHit)
     lerpRot(a.shoulder.rotation,.88,.84,-.18,kHit)
     lerpRot(a.elbow.rotation,.26,.55,-.15,kHit)
     if(u>=.25&&!state.maceImpacted){
      state.maceImpacted=true
      spawnDustImpact(0,-2.0,.88,12)
      if(shockMesh){
       shockMesh.visible=true;shockMesh.position.set(0,.08,-2.0);shockMesh.scale.set(1.2,1.2,1)
       shockMat.color.setHex(spec.zone.col);shockMat.opacity=.82
      }
      shake=Math.max(shake,.34)
     }
    }

    if(state.timer>=spec.strike){state.phase='recover';state.timer=0}
   }else{
    // RECOVER: Un-hunch smoothly back to base stance; recall thrown spear if unbroken
    if(key==='spear'&&!state.broken.spear&&state.timer>.28&&!a.weapon.visible){
     a.weapon.visible=true
     if(typeof sparks==='function'){
      a.wrist.getWorldPosition(_tmpV)
      sparks(_tmpV,'#ffd666',10)
     }
    }
    rig.root.position.lerp(BASE_ROOT,kRec)
    lerpRot(rig.waist.rotation,0,0,0,kRec)
    lerpRot(rig.torso.rotation,0,0,0,kRec)
    lerpRot(rig.head.rotation,.06,0,0,kRec)
    lerpRot(a.shoulder.rotation,a.baseS.x,a.baseS.y,a.baseS.z,kRec)
    lerpRot(a.elbow.rotation,a.baseE.x,a.baseE.y,a.baseE.z,kRec)
    lerpRot(a.wrist.rotation,0,0,key==='spear'?.15:key==='mace'?-.25:key==='axe'?-.12:.22,kRec)
    if(key==='sword')lerpRot(a.weapon.rotation,.15,-.1,-.42,kRec)
    if(state.timer>=spec.recover){
     state.mode='idle';state.attackKey=null;state.nextAuto=2.3
    }
   }

   // Other 3 arms maintain natural balance / broken droop
   for(const k of ARM_KEYS){
    if(k===key)continue
    const oa=rig.arms[k],s=oa.side
    if(state.broken[k]){
     lerpRot(oa.shoulder.rotation,.35,s*.15,-s*.85,blend)
     lerpRot(oa.elbow.rotation,.45,0,-s*.35,blend)
    }else{
     lerpRot(oa.shoulder.rotation,oa.baseS.x,oa.baseS.y,oa.baseS.z,blend*.5)
     lerpRot(oa.elbow.rotation,oa.baseE.x,oa.baseE.y,oa.baseE.z,blend*.5)
    }
   }
  }

  // --- STATE 3: FALLING FORWARD ONTO ARENA (After 4 Hands + Forehead Shield Break) ---
  else if(state.mode==='fall'){
   state.timer+=dt
   if(state.timer<.48){
    lerpRot(rig.waist.rotation,-.22,0,0,1-Math.exp(-dt*10))
    rig.jaw.rotation.x=.42
    lerpRot(rig.head.rotation,-.28,0,0,1-Math.exp(-dt*10))
   }else{
    const u=clamp((state.timer-.48)/1.15,0,1),e=u*u*(3-2*u)
    rig.root.position.set(0,-7.8-e*1.4,-22.2+e*7.6)
    rig.waist.rotation.set(e*1.12,0,0)
    rig.torso.rotation.set(e*.18,0,0)
    rig.head.rotation.set(-e*.35,0,0)
    rig.jaw.rotation.x=.28
    for(const k of ARM_KEYS){
     const a=rig.arms[k],s=a.side
     lerpRot(a.shoulder.rotation,.65,s*.22,-s*1.05,1-Math.exp(-dt*6))
     lerpRot(a.elbow.rotation,.55,0,-s*.25,1-Math.exp(-dt*6))
    }
    if(u>=1){
     state.mode='stunned';state.stunTimer=20.0
     spawnDustImpact(0,-4.2,1.15,16)
     if(stunRing){stunRing.visible=true;stunMat.opacity=.72}
     shake=Math.max(shake,.45)
    }
   }
  }

  // --- STATE 4: 20-SECOND STUNNED HEAD-ON-ARENA POSE ---
  else if(state.mode==='stunned'){
   state.stunTimer=Math.max(0,state.stunTimer-dt)
   const wheeze=sin(now*3.4)
   rig.root.position.set(0,-9.2,-14.6)
   rig.waist.rotation.set(1.12+wheeze*.022,0,0)
   rig.torso.rotation.set(.18,0,sin(now*1.9)*.02)
   const headHit=state.hitFlash.head*.55
   rig.head.rotation.set(-.35-headHit,sin(now*2.1)*.03,0)
   rig.jaw.rotation.x=.22+Math.max(0,wheeze)*.14
   if(stunRing&&stunRing.visible){
    stunMat.opacity=.45+.32*(.5+.5*sin(now*6.5))
    const sc=1+.06*sin(now*5)
    stunRing.scale.set(sc,sc,1)
   }
   if(state.stunTimer<=0)startRecovery()
  }

  // --- STATE 5: RECOVERY (Rises back up & restores all 4 hands + Forehead Shield!) ---
  else if(state.mode==='recover'){
   state.timer+=dt
   const u=clamp(state.timer/2.1,0,1),e=u*u*(3-2*u)
   rig.root.position.set(0,-9.2+e*1.4,-14.6-e*7.6)
   rig.waist.rotation.set(1.12*(1-e),0,0)
   rig.torso.rotation.set(.18*(1-e),0,0)
   rig.head.rotation.set(-.35*(1-e)+.06*e,0,0)
   rig.jaw.rotation.x=.4*sin(e*PI)
   if(u>.55&&state.shieldBroken){
    state.shieldBroken=false
    rig.shield.visible=true
    for(const k of ARM_KEYS){
     state.broken[k]=false
     rig.arms[k].weapon.visible=true
    }
    shake=Math.max(shake,.28)
   }
   for(const k of ARM_KEYS){
    const a=rig.arms[k]
    lerpRot(a.shoulder.rotation,a.baseS.x,a.baseS.y,a.baseS.z,1-Math.exp(-dt*4.5))
    lerpRot(a.elbow.rotation,a.baseE.x,a.baseE.y,a.baseE.z,1-Math.exp(-dt*4.5))
   }
   if(u>=1){
    state.mode='idle';state.nextAuto=2.2
    if(typeof say==='function')say('असुर तैयार! चारों हाथ और कवच फिर जुड़ गए!',2.0)
   }
  }

  // Live magma crack intensity + shield shimmer
  const flashSum=Math.min(1,Object.values(state.hitFlash).reduce((s,v)=>s+v,0))
  if(rig.crackMat)rig.crackMat.emissiveIntensity=1.55+sin(now*2.8)*.35+flashSum*1.8
  if(rig.shieldHalo&&rig.shield.visible){
   const s=1.75+sin(now*3.1)*.08
   rig.shieldHalo.scale.set(s,s,1)
  }
 }

 function status(){
  if(state.mode==='stunned')return 'स्टन अवस्था · सिर पर प्रहार करें ('+state.stunTimer.toFixed(1)+'s)'
  if(state.mode==='fall')return 'कवच टूटा · असुर गिर रहा है!'
  if(state.mode==='recover')return 'असुर पुनः उठ रहा है · हथियार बहाल!'
  if(state.mode==='attack'&&ATTACKS[state.attackKey])return ATTACKS[state.attackKey].name+(state.phase==='windup'?' (वॉर्निंग)':' (प्रहार!)')
  return 'बॉस रैंक चैलेंज · शिखर युद्धभूमि'
 }

 return {
  buildFX,tick,clear,resetState,status,startEntry,ENTRY_SEC,
  startAttack,triggerHitReact,breakHand,startStunFall,startRecovery,
  getActiveZone:()=>state.attackKey&&ATTACKS[state.attackKey]?ATTACKS[state.attackKey].zone:null,
  get state(){return state}
 }
})()
window.bossRankAnim=bossRankAnim
