// Chapter 8 · rescue cinematic. All movements use the actual hero/boss
// skeletons and the existing Mahakaal weapon. No damage or blood effect
// is simulated during the locked action sequence.
const kaalRescue={
 pending:null,active:false,e:null,finish:false,
 begin(){
  if(!this.pending||story.active||defeat.active||agni.active)return false
  if(place!==7||!enemies.includes(this.pending)){this.pending=null;return false}
  story.start('kaalRescue');return true
 },
 start(){
  const e=this.e=this.pending;this.pending=null;this.active=true;this.finish=false
  this.beats=new Set();this.release=null;this.fadeMats=null;this.lastDust=-1
  kaal.disarm(e);e.open=0;e.recovery=0;e.action=null;e.wind=0;e.flinch=0;e.stun=0;e.birth=0;e.shifting=false
  e.lock.visible=false;e.p.set(0,0,-6);e.body.rotation.set(0,PI,0);e.body.scale.setScalar(1)
  hero.root.visible=true;hero.p.set(.12,0,-3.58);hero.body.rotation.set(0,0,0)
  this.startHero=hero.p.clone();this.land=new V(.12,.10,3.85);this.wallZ=-18.85
  hero.blade.visible=hero.bow.visible=true;hero.body.position.set(0,0,0)
  this.arm=e.arms.find(v=>v.s===-1)||e.arms[0]
  this.savedShadow=[];e.root.traverse(o=>{if(o.isMesh)this.savedShadow.push([o,o.castShadow])})
  trident.staff.visible=false;trident.staff.scale.setScalar(1.6)
  trident.stem.visible=true;trident.stem.scale.y=1
  for(const {fork} of trident.blades){fork.position.set(0,0,0);fork.rotation.set(0,0,0);fork.scale.setScalar(1);fork.visible=true}
  trident.staff.quaternion.setFromUnitVectors(new V(0,1,0),new V(0,0,-1))
  $('skipStory').hidden=true;document.body.classList.add('kaalRescueMovie')
  this.step(0)
 },
 beat(key,when,a,fn){
  if(a>=when&&!this.beats.has(key)){this.beats.add(key);fn()}
 },
 aimArm(target,pole,mix=1){
  const e=this.e,arm=this.arm; e.root.updateWorldMatrix(true,true)
  const local=e.chest.worldToLocal(target.clone()),delta=local.sub(arm.upper.position)
  const d=clamp(delta.length(),.055,1.012),axis=delta.normalize(),l1=.52,l2=.498
  const along=(d*d+l1*l1-l2*l2)/(2*d)
  const bend=pole.clone().addScaledVector(axis,-pole.dot(axis)).normalize().multiplyScalar(Math.sqrt(Math.max(0,l1*l1-along*along))).addScaledVector(axis,along)
  const down=new V(0,-1,0),q=new T.Quaternion().setFromUnitVectors(down,bend.clone().normalize())
  const q2=new T.Quaternion().setFromUnitVectors(down,axis.clone().multiplyScalar(d).sub(bend).normalize())
  arm.upper.quaternion.slerp(q,mix);arm.elbow.quaternion.slerp(q.clone().invert().multiply(q2),mix)
 },
 gripPoint(){this.e.root.updateWorldMatrix(true,true);return this.arm.wrist.localToWorld(new V(0,-.15,-.02))},
 holdHero(blend){
  const h=hero,palm=this.gripPoint()
  h.root.updateWorldMatrix(true,true)
  h.p.addScaledVector(palm.sub(h.chest.getWorldPosition(new V)),blend)
 },
 heroPose(a,air=0,down=0){
  const h=hero;pose()
  h.body.rotation.set(1.47*down-.22*air,0,.10*air,'YXZ')
  h.body.position.y=.10+.22*down
  h.chest.rotation.x=-.12*air;h.head.rotation.x=.23*air-.17*down
  h.right.shoulder.rotation.set(.8*air+.49*down,0,.34+.64*air+.64*down)
  h.left.shoulder.rotation.set(.72*air+.62*down,0,-.34-.75*air-.48*down)
  h.right.elbow.rotation.x=.49+.47*air;h.left.elbow.rotation.x=.43+.57*air
  for(const {s,thigh,knee} of h.legs){thigh.rotation.x=.21+.38*air+.12*s*down;knee.rotation.x=-.31-.52*air}
 },
 bossPose(dt,move=false){
  const e=this.e;run=0
  kaal.pose(e,dt,move,0,0,0);e.body.rotation.set(0,PI,0,'YXZ')
 },
 dust(at,count=13){
  for(let i=0;i<count;i++){
   const a=i*2.399,mat=landingDust
   const o=new T.Sprite(mat);o.position.copy(at);o.position.x+=.36*cos(a);o.position.z+=.36*sin(a);o.position.y+=.08+(i%3)*.19
   o.scale.setScalar(1.05+(i%4)*.26);scene.add(o)
   effect(o,.66+(i%4)*.14,new V(cos(a)*(1+i%3),.72+(i%3)*.55,sin(a)*(1+i%4)))
  }
 },
 spear(tip){
  const staff=trident.staff
  staff.visible=true;staff.position.copy(tip).add(new V(0,0,2.33*staff.scale.y))
  staff.quaternion.setFromUnitVectors(new V(0,1,0),new V(0,0,-1));staff.rotateY(PI*.5)
 },
 fadeBoss(f){
  const e=this.e
  if(!this.fadeMats){
   this.fadeMats=new Map()
   e.root.traverse(o=>{
    if(!o.material)return
    const orig=o.material,arr=Array.isArray(orig)?orig:[orig],copy=arr.map(m=>{
     const n=m.clone();n.transparent=true;n.depthWrite=false;return n
    })
    this.fadeMats.set(o,{orig,copy,opacity:arr.map(m=>m.opacity??1)})
    o.material=Array.isArray(orig)?copy:copy[0]
    if(o.isMesh)o.castShadow=false
   })
  }
  for(const {copy,opacity} of this.fadeMats.values())for(let i=0;i<copy.length;i++)copy[i].opacity=opacity[i]*(1-f)
  e.root.visible=f<.999
 },
 step(dt){
  const a=story.age,e=this.e,h=hero;if(!this.active||!e)return
  if(a<1.92){
   const take=ease(a/.78),rise=ease((a-.78)/.89),twist=ease((a-1.63)/.29)
   e.p.set(0,0,-6+.35*take);this.bossPose(dt)
   e.body.position.y=-.62*take*(1-rise)
   e.chest.rotation.x=.39*take*(1-rise)-.10*rise
   for(const {thigh,knee} of e.legs){thigh.rotation.x=.17+.65*take*(1-rise);knee.rotation.x=-.30-1.16*take*(1-rise)}
   this.heroPose(a,rise,0);h.p.copy(this.startHero)
   if(a<.79){
    h.root.updateWorldMatrix(true,true)
    this.aimArm(h.chest.getWorldPosition(new V()),new V(-.7,-.35,-.3),take)
   }else{
    this.arm.upper.rotation.set(.85+1.22*rise+.60*twist,0,-.28-.31*twist)
    this.arm.elbow.rotation.x=.43+.49*rise-.65*twist
    this.arm.wrist.rotation.x=.28*rise
    this.holdHero(ease((a-.72)/.25))
   }
   this.beat('grab',.76,a,()=>{weaponSfx.play('armorHit',.67);hiss(850,110,.24,.26);kaal.roar()})
  }else if(a<2.79){
   if(!this.release){this.release=h.p.clone();this.release.y=Math.max(.35,this.release.y)}
   const u=clamp((a-1.92)/.76,0,1),s=ease(u)
   this.bossPose(dt);e.p.set(0,0,-5.65)
   this.arm.upper.rotation.set(2.67-.96*s,0,-.42);this.arm.elbow.rotation.x=.2+.26*s
   h.p.lerpVectors(this.release,this.land,u);h.p.y+=1.12*sin(PI*u)
   this.heroPose(a,1-s,s)
   this.beat('throw',1.92,a,()=>hiss(2100,125,.42,.34))
   this.beat('land',2.68,a,()=>{hp=Math.min(hp,Math.max(1,Math.floor(stats.max*.09)));thump();this.dust(this.land.clone().setY(.12));shake=.15})
  }else if(a<4.72){
   h.p.copy(this.land);this.heroPose(a,0,1)
   const u=ease((a-2.79)/1.15),stomp=ease((a-4.02)/.65)
   e.p.set(0,0,-5.65+8.03*u);this.bossPose(dt,u<.999)
   e.chest.rotation.x=-.20-.20*stomp
   e.body.position.y=.09*stomp
   const boot=e.legs.find(x=>x.s===-1)||e.legs[0]
   boot.thigh.rotation.x=.21+1.27*stomp;boot.knee.rotation.x=-.34-.38*stomp
   for(const {s,upper,elbow} of e.arms){upper.rotation.x=.30+.49*stomp;upper.rotation.z=s*(.30+.25*stomp);elbow.rotation.x=.48}
   this.beat('stomp',4.02,a,()=>kaal.roar())
  }else if(a<5.04){
   h.p.copy(this.land);this.heroPose(a,0,1);e.p.set(0,0,2.38);this.bossPose(dt)
   e.chest.rotation.x=-.37
   const boot=e.legs.find(x=>x.s===-1)||e.legs[0];boot.thigh.rotation.x=1.48;boot.knee.rotation.x=-.71
   const q=clamp((a-4.72)/.32,0,1)
   this.spear(new V(0,3.24,15.6+(1.28-15.6)*q))
   this.beat('spear',4.72,a,()=>{weaponSfx.play('chainWhip',.80);hiss(3500,180,.32,.44)})
  }else if(a<6.01){
   h.p.copy(this.land);this.heroPose(a,0,1)
   const u=clamp((a-5.04)/.97,0,1),f=1-(1-u)**1.1
   this.bossPose(dt);e.p.set(0,.62+.82*sin(PI*u),2.38+(this.wallZ-2.38)*f)
   e.body.rotation.x=.18+.23*sin(PI*u);e.chest.rotation.x=-.09+.20*sin(PI*u)
   for(const {s,upper,elbow} of e.arms){upper.rotation.x=.47+.31*sin(a*12+s);upper.rotation.z=s*(.92+.19*sin(PI*u));elbow.rotation.x=.64}
   for(const {s,thigh,knee} of e.legs){thigh.rotation.x=.45+.11*s;knee.rotation.x=-.72}
   this.spear(new V(0,3.24+.62*sin(PI*u),e.p.z-1.10))
   this.beat('hit',5.04,a,()=>{weaponSfx.play('agniBoom',.78);contact.spray(e.p,0x7ceaff,22,2.9);shake=.18})
  }else{
   const f=ease((a-6.47)/1.76),rise=ease((a-7.28)/1.05)
   e.p.set(0,.65,this.wallZ);this.bossPose(dt)
   e.body.rotation.x=.18;e.chest.rotation.x=.21;e.head.rotation.x=-.2
   for(const {s,upper,elbow} of e.arms){upper.rotation.x=.39;upper.rotation.z=s*(1.03-.55*f);elbow.rotation.x=.46}
   for(const {thigh,knee} of e.legs){thigh.rotation.x=.38;knee.rotation.x=-.67}
   this.spear(new V(0,3.24,-20.12))
   h.p.copy(this.land);this.heroPose(a,0,1-rise);h.body.rotation.x=1.47*(1-rise)
   this.beat('wall',6.01,a,()=>{weaponSfx.play('agniBoom',.91);thump();hiss(2200,100,.7,.43);this.dust(new V(0,2.5,-19.67),22);contact.spray(new V(0,0,-19),0xd0bc9f,27,3.2);shake=.26})
   if(f>0){this.fadeBoss(f);if(a-this.lastDust>.18){this.lastDust=a;contact.spray(new V(0,0,this.wallZ),0x91dfff,6,3.0);this.dust(new V(0,2.7,this.wallZ),3)}}
   if(a>=8.35&&!this.finish){this.finish=true;story.event=1;story.finish()}
  }
 },
 camera(){
  const a=story.age,e=this.e,h=hero
  if(a<1.92){
   const rise=ease((a-.78)/.89)
   cam.position.set(9.1+4*rise,3.85+1.9*rise,-4.35);cam.lookAt(0,2.45+2.1*rise,-4.8)
  }else if(a<4.72){
   const mid=clamp((e.p.z+h.p.z)*.5,-4.8,3.3)
   cam.position.set(10.9,4.15,mid+1.2);cam.lookAt(0,2.1,mid)
  }else if(a<6.01){
   const z=a<5.04?2.1:e.p.z+.8
   cam.position.set(12.4,4.1,z+1.25);cam.lookAt(0,2.55,z)
  }else{
   cam.position.set(8.9,4.45,-13.9);cam.lookAt(0,3.25,-18.85)
  }
 },
 restoreMaterials(){
  if(this.fadeMats){for(const [o,x] of this.fadeMats){o.material=x.orig;for(const m of x.copy)m.dispose()}this.fadeMats=null}
  for(const [o,cast] of this.savedShadow||[])o.castShadow=cast
 },
 end(){
  const e=this.e;if(!e||!this.active)return
  this.restoreMaterials();e.hp=0;removeEnemy(e)
  const i=enemies.indexOf(e);if(i>=0)enemies.splice(i,1)
  scene.remove(e.root);kills++;score+=1500
  this.active=false;this.e=null;this.pending=null;this.finish=false
  document.body.classList.remove('kaalRescueMovie')
  hero.body.rotation.set(0,0,0);hero.body.position.set(0,0,0);hero.p.y=0;pose()
  kaal.defeated()
 },
 cancel(){
  this.pending=null
  if(!this.active)return
  this.restoreMaterials();if(this.e)this.e.root.visible=true
  this.active=false;this.e=null;this.finish=false
  trident.staff.visible=false;hero.root.visible=true;hero.body.rotation.set(0,0,0);hero.p.y=0
  document.body.classList.remove('kaalRescueMovie')
 }
}
