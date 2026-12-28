// Chapter X boss, independent of all preceding stages. Uses the shared articulated
// demon rig, but owns its own armour, silhouette, material palette and animation.
const rakta={
 boss:null, drops:[], pools:[], attackCount:0, phaseAge:0, serial:0,
 tintCache:[new WeakMap(),new WeakMap()],
 // Cache colour variants, preserving the old chapter models/material objects.
 tint(root,strong=true){
  const variants=this.tintCache[strong?0:1]
  root.traverse(o=>{
   if(!o.material||Array.isArray(o.material))return
   const mat=o.material
   if(!mat.color)return
   if(!variants.has(mat)){
    let m=mat.clone(),c=mat.color
    if(mat===scaleHide){m.color.set(0xb8584c);m.emissive?.set(0x130001);m.emissiveIntensity=.5}
    else if(mat===nightIron){m.color.set(0x856167);m.roughness=.42}
    else if(c.g>c.r*1.3&&c.g>c.b*1.12){
     m.color.set(strong?0xff303e:0xf42a40)
     if(m.emissive){m.emissive.set(0x9e0d16);m.emissiveIntensity=.65}
    }else if(c.b>c.r*1.2&&c.b>c.g*1.18){
     m.color.set(strong?0x71132b:0x661a29)
    }else if(c.r>c.b*1.2&&c.g>c.b*1.2){
     m.color.set(strong?0xc1866c:0x9c5b62)
    }else if(m.isMeshStandardMaterial){
     m.color.set(strong?0x402831:0x48212b)
    }
    variants.set(mat,m)
   }
   o.material=variants.get(mat)
  })
  return variants
 },
 make(){
  const e=kalasur();
  e.type='raktabeej';e.boss=true;e.heavy=false;e.solarSealed=false;e.phase=1;
  e.max=6200;e.hp=e.max;e.finishReady=false;e.shifting=false;
  // Vajrakay's scale is 2.55 / 2.28 / 2.46. This giant is twice that.
  e.root.scale.set(5.1,4.56,4.92);e.birth=0;e.cool=1.5
  this.tint(e.root)
  const obsidian=surface(0x281e28,'steel'),crimson=surface(0x971526,'steel')
  const brass=surface(0xcc815a,'steel'),bone=surface(0xd4b695,'steel')
  const flesh=surface(0x7c222c,'decay'),black=surface(0x171118,'steel')
  e.raktaArmor=group(e.chest)
  e.raktaVeins=group(e.chest);e.raktaVeins.visible=false
  // Layered rune-rib breastplate and broad spiked shoulders. Make the outer
  // chest shell detachable for the rage reveal, without changing the rig.
  for(let s of [-1,1]){
   const panel=group(e.raktaArmor,s*.25,.49,-.363)
   for(let j=0;j<4;j++){
    const p=organic(panel,j%2?crimson:obsidian,s*.014*j,.16-.108*j,0,.285-j*.031,.095,.082)
    p.rotation.z=s*(.46-j*.055)
    organic(panel,brass,0,.225-.108*j,-.061,.239-j*.026,.017,.025).rotation.z=s*.45
    organic(panel,brass,s*.15,.13-.109*j,-.083,.021,.021,.018)
   }
   fork(panel,'#c04247',[[s*-.085,.199,-.095],[s*.032,.117,-.095],[s*-.016,-.02,-.105],[s*.13,-.152,-.084]].map(v=>new V(...v)),.016)
   packDetails(panel)
   const shoulder=group(e.arms[s<0?0:1].upper,0,.13,0)
   organic(shoulder,black,s*.041,.035,0,.39,.27,.32)
   organic(shoulder,crimson,s*.067,.067,-.035,.32,.22,.27)
   for(let n=0;n<4;n++){
    const thorn=box(shoulder,black.color.getHex(),s*(.035+.105*n),.267-.044*n,-.075+(n%2)*.12,.115,.55-.065*n,.11,cone)
    thorn.rotation.z=-s*(.21+.36*n)
    organic(shoulder,brass,s*(.04+.095*n),.13-.05*n,-.284,.037,.037,.029)
   }
   const horns=[[.225,.22,.085],[.37,.275,.03],[.54,.41,-.013],[.57,.57,-.073],[.49,.687,-.124]].map(([x,y,z])=>[s*x,y,z])
   curved(e.head,obsidian,'raktaCrownHorn'+s,horns,v=>.102*(1-v)**.62,.13)
   curved(e.head,crimson,'raktaInnerHorn'+s,[[s*.11,.23,.04],[s*.155,.399,.015],[s*.118,.492,-.057]],v=>.063*(1-v)**.62,.11)
   // The main monster's red eyes sit well in front of the irises from the rig.
   organic(e.head,black,s*.10,.046,-.26,.093,.044,.036).rotation.z=s*.31
   const eye=box(e.head,'#ff5c4c',s*.096,.055,-.301,.072,.027,.018,globe);eye.rotation.z=s*.3
   halo(e.head,0xff121d,s*.096,.056,-.312,.12)
   box(e.head,'#18070d',s*.096,.055,-.32,.013,.024,.008,globe)
   organic(e.head,flesh,s*.163,.006,-.228,.084,.063,.062)
   // Ivory, saber-like tusks distinguish the face at gameplay distance.
   curved(e.jaw,bone,'raktaLongTusk'+s,[[s*.15,-.146,-.15],[s*.22,-.21,-.245],[s*.261,-.094,-.325],[s*.24,.133,-.355]],v=>.061*(1-v)**.7,.04)
   for(let n=0;n<5;n++){
    const top=.36+n*.045
    fork(e.raktaVeins,'#ff122c',[[s*.11,top,-.312],[s*(.21+n*.023),top+.033,-.31],[s*(.29+n*.02),top-.037,-.27]].map(v=>new V(...v)),.012)
   }
   packDetails(shoulder)
   const gauntlet=group(e.arms[s<0?0:1].elbow)
   for(let n=0;n<3;n++){
    organic(gauntlet,crimson,0,-.12-.115*n,0,.231,.06,.224)
    organic(gauntlet,brass,0,-.151-.115*n,0,.238,.014,.238)
   }
   packDetails(gauntlet)
  }
  const sigil=group(e.raktaArmor,0,.48,-.473)
  organic(sigil,brass,0,0,0,.24,.31,.075)
  organic(sigil,obsidian,0,0,-.034,.204,.263,.063)
  organic(sigil,crimson,0,0,-.074,.157,.198,.047)
  box(sigil,'#ffa16a',0,0,-.125,.032,.105,.023,rock).rotation.z=.785
  organic(sigil,black,0,.095,-.101,.073,.05,.028)
  for(let i=0;i<6;i++){
   const a=i*PI/3;box(sigil,0xc88d61,.16*sin(a),.193*cos(a),-.055,.026,.082,.03).rotation.z=-a
  }
  packDetails(sigil)
  e.raktaAura=group(e.root);e.raktaAura.visible=false
  e.auraRings=[]
  for(let i=0;i<3;i++){
   const ring=flat(e.raktaAura,circle,i===1?0xffa743:0xf52135,.64,.06+i*.035)
   ring.scale.setScalar(3.2+i*.55);e.auraRings.push(ring)
  }
  e.raktaGlow=halo(e.raktaVeins,0xf30b28,0,.49,-.39,1.6)
  packDetails(e.raktaVeins);return e
 },
 makeMinion(){
  const e=forgeMinion('ash')
  e.type='bloodspawn';e.max=115;e.hp=e.max;e.heavy=false;e.boss=false;e.birth=.68;e.bloodBirth=.68;e.cool=1.2
  this.tint(e.root,false);e.root.scale.multiplyScalar(1.12)
  for(let s of [-1,1]){
   box(e.head,'#ff4954',s*.079,.021,-.278,.052,.024,.018,globe)
   halo(e.head,0xff2034,s*.081,.022,-.294,.13)
   box(e.head,0x571323,s*.157,.181,.045,.086,.46,.082,cone).rotation.z=-s*.38
  }
  return e
 },
 spawnCount(){return enemies.filter(e=>e.type==='bloodspawn'&&e.hp>0).length},
 onDamage(e,dmg){
  if(!dmg||dmg<0||e.hp<=0||e.finishReady)return
  // One clearly visible falling blood bead per damage event. Pending births are
  // bounded to eight on low-end phones; saturation does not interrupt the effect.
  const cap=e.phase===2?7:4
  const i=this.serial++,ang=i*2.399963+.44,dist=3.1+(i%4)*.62
  const point=e.p.clone().add(new V(sin(ang)*dist,0,cos(ang)*dist))
  clampPosition(point);point.y=.04
  if(point.distanceTo(hero.p)<2.5){
   point.addScaledVector(point.clone().sub(hero.p).setY(0).normalize(),2.4)
   clampPosition(point);point.y=.04
  }
  const birth=this.spawnCount()+this.drops.filter(d=>d.birth).length<cap
  const origin=e.chest.getWorldPosition(new V());origin.y=Math.max(2,origin.y-.75)
  const node=group(scene);const bead=box(node,'#9f102b',0,0,0,.20,.36,.20,globe)
  halo(node,0xf41233,0,0,0,.55)
  for(let j=0;j<3;j++){
   const p=box(node,'#d52640',(j-1)*.19,.45+j*.1,.11,.10,.16,.10,globe)
   p.rotation.z=(j-1)*.3
  }
  node.position.copy(origin)
  if(this.drops.length>=12){
   // Keep previously reserved minion births, discard the oldest cosmetic bead.
   const index=this.drops.findIndex(d=>!d.birth)
   if(index>=0){scene.remove(this.drops[index].node);this.drops.splice(index,1)}
   else{scene.remove(node);return}
  }
  this.drops.push({node,origin,point,age:0,birth})
 },
 tick(dt){
  for(let i=this.drops.length-1;i>=0;i--){
   const d=this.drops[i],u=clamp((d.age+=dt)/.72,0,1)
   d.node.position.lerpVectors(d.origin,d.point,u)
   d.node.position.y+=(1-u)*u*1.1
   if(u<1)continue
   scene.remove(d.node);this.drops.splice(i,1)
   const pool=flat(scene,area,0x8b1024,.64,.044);pool.position.copy(d.point);pool.position.y=.043
   pool.scale.setScalar(.26);this.pools.push({pool,age:0})
   ripple(d.point,0xb51a38,1.4,.55)
   if(d.birth&&this.boss&&enemies.includes(this.boss)&&!this.boss.finishReady){
    const cap=this.boss.phase===2?7:4
    if(this.spawnCount()<cap){
     addFoe('bloodspawn',d.point.x,d.point.z,this.serial%4)
     const minion=enemies.at(-1)
     if(minion?.type==='bloodspawn'){minion.cool=1.3;minion.birth=minion.bloodBirth=.68}
     effect(smoke(scene,d.point.x,.45,d.point.z,2.3),.85,new V(0,1.3,0))
     sparks(d.point,'#f42d43',9);tone(145,65,.35,.12,'sine')
    }
   }
  }
  for(let i=this.pools.length-1;i>=0;i--){
   const p=this.pools[i],f=clamp((p.age+=dt)/1.7,0,1);p.pool.scale.setScalar(.26+1.05*ease(f/.34))
   p.pool.material.opacity=.64*(1-ease((f-.42)/.58))
   if(f>=1){scene.remove(p.pool);p.pool.material.dispose();this.pools.splice(i,1)}
  }
 },
 stopDrops(){
  for(const d of this.drops)scene.remove(d.node)
  this.drops.length=0
 },
 cancel(e){
  if(e.type!=='raktabeej')return
  if(e.zone)e.zone.visible=false;e.wind=0;e.kind=null
  if(e.raktaMeteor){scene.remove(e.raktaMeteor);e.raktaMeteor=null}
  if(e.hp<=0||e.finishReady)this.stopDrops()
 },
 clear(){
  this.stopDrops()
  for(const p of this.pools){scene.remove(p.pool);p.pool.material.dispose()}
  this.pools.length=0;this.boss=null;this.serial=0
 },
 roar(){
  tone(67,28,1.18,.31,'sawtooth');tone(89,39,1.27,.25,'triangle');hiss(950,55,1.3,.31)
 },
 pose(e,dt,move,raise=0,slam=0,roar=0){
  demonPose(e,dt,move,raise,slam)
  e.chest.rotation.x+=.16*roar
  e.head.rotation.x+=.21*roar
  e.jaw.rotation.x=-.02-.51*roar-.09*raise
  e.jaw.position.y=-.061-.035*roar;e.jaw.position.z=-.045-.057*roar
  for(const arm of e.arms){
   arm.upper.rotation.z+=arm.s*(roar*.43+.17*raise)
   arm.elbow.rotation.x+=roar*.28
  }
  if(e.raktaAura.visible)for(let i=0;i<e.auraRings.length;i++){
   const ring=e.auraRings[i];ring.material.opacity=.42+.12*sin(gameTime*4.6+i);ring.scale.setScalar(3.2+.55*i+.12*sin(gameTime*3.7+i))
  }
 },
 entry(e){
  this.boss=e;this.entryEnd=e.p.clone();this.entryStart=e.p.clone();this.entryStart.z-=9.2
  clampPosition(this.entryStart);e.p.copy(this.entryStart);face(e,hero.p)
  this.clock=0;this.nextStep=.44;this.spoke=false;this.spokeAt=0
  $('storyText').textContent='रक्तबीज  ◆  असुरों का महासम्राट'
  $('skipStory').hidden=true
  tone(83,24,1.42,.28,'sine')
 },
 entryStep(a){
  const e=this.boss;if(!e)return
  const elapsed=Math.min(.075,Math.max(0,a-this.clock));this.clock=a
  const walk=ease(a/3.25);e.p.lerpVectors(this.entryStart,this.entryEnd,walk);face(e,hero.p)
  const roar=a<3.95?ease((a-3.15)/.45)*(1-ease((a-3.64)/.45)):0
  this.pose(e,elapsed,a<3.25,0,0,roar)
  if(a>=this.nextStep&&this.nextStep<3.4){
   this.nextStep+=.68;const p=e.p.clone().add(new V(sin(this.nextStep)*1.55,0,.45))
   ripple(p,0xa62e42,2.25,.56);tone(82,23,.41,.29,'sine');hiss(390,37,.29,.16);shake=.11
  }
  if(a>=3.8&&!this.spoke){
   this.spoke=true;this.spokeAt=a;this.roar()
   story.line('raktaEntry','महावीर, मेरे रक्त की हर बूँद तुम्हारे लिए एक नया विनाश जन्म देगी। वार करो... और अपने भय को बढ़ते देखो।')
  }
  if(this.spoke){
   const rec=calls.raktaEntry
   e.jaw.rotation.x=-.03-.22*Math.abs(sin((rec?.currentTime||a-this.spokeAt)*15.4))
   const time=a-this.spokeAt
   if((time>=10.06&&(!rec||rec.ended||rec.paused||rec.error))||time>12.2){story.event=1;story.finish()}
  }
 },
 entryCamera(a){
  const e=this.boss;if(!e)return
  const f=ease(a/3.2),talk=ease((a-3.9)/1.6)
  const neck=e.head.getWorldPosition(new V())
  const target=e.p.clone().setY(5.5).lerp(neck,.67*talk)
  const dist=Math.max(23,13.2/cam.aspect)*(1-.27*talk)
  cam.position.set(target.x+4.6*(1-f),Math.max(2.8,target.y-3)+.7*f,target.z+dist)
  cam.lookAt(target)
 },
 endEntry(){
  const e=this.boss;if(!e)return
  e.p.copy(this.entryEnd);this.pose(e,0,false);face(e,hero.p)
  $('skipStory').hidden=false;focus.copy(hero.p);e.cool=1.3
  say('रक्तबीज  ◆  हर चोट से रक्तदानव पैदा होंगे।',4)
 },
 shift(e){
  this.boss=e;this.cancel(e);e.shifting=true;e.recovery=0
  this.phaseBlast=false;this.phaseClock=0;this.phaseAge=0
  $('skipStory').hidden=true;$('storyText').textContent='रक्तबीज  ◆  रक्त प्रलय'
  tone(59,113,1.1,.23,'sine')
 },
 shiftStep(a){
  const e=this.boss;if(!e)return
  const dt=Math.min(.075,Math.max(0,a-this.phaseClock));this.phaseClock=a
  const scream=ease(a/.67)*(1-ease((a-1.6)/.9))
  this.pose(e,dt,false,.2*scream,0,scream)
  if(a>=.88&&!this.phaseBlast){
   this.phaseBlast=true;e.raktaArmor.visible=false;e.bands.visible=false
   for(let {plate} of e.plates)plate.visible=false
   e.raktaVeins.visible=true;e.raktaAura.visible=true
   for(let i=0;i<16;i++){
    let angle=i*2.4
    let o=box(scene,i%3===1?0x972435:0x36242b,e.p.x+.8*cos(angle),4.8+(i%4)*.56,e.p.z+.7*sin(angle),.48,.62,.31,rock)
    effect(o,.8+(i%3)*.2,new V(6*cos(angle),3.2+(i%4)*.94,6*sin(angle)))
   }
   ripple(e.p,0xe41b35,8.3,.86);ripple(e.p,0xff653a,5.2,.64);sparks(e.p,'#ed2a3d',24)
   this.roar();shake=.18
  }
  if(a>3.04){story.event=1;story.finish()}
 },
 shiftCamera(a){
  const e=this.boss;if(!e)return
  const h=e.head.getWorldPosition(new V()),u=ease(a/2.8)
  const d=Math.max(20,12.3/cam.aspect),ang=.39-.69*u
  cam.position.set(e.p.x+d*sin(ang),3.4+3.2*u,e.p.z+d*cos(ang))
  cam.lookAt(e.p.x,Math.min(8,h.y-.7),e.p.z)
 },
 endShift(){
  const e=this.boss;if(!e)return
  // Robust to a future authorized skip action: the rage visuals and rules still apply.
  e.phase=2;e.shifting=false;e.raktaArmor.visible=false;e.bands.visible=false
  for(const {plate} of e.plates)plate.visible=false
  e.raktaVeins.visible=true;e.raktaAura.visible=true;e.cool=.75;e.recovery=.2;e.attack=0
  this.pose(e,0,false)
  $('skipStory').hidden=false;focus.copy(hero.p)
  say('रक्त प्रलय  ◆  अब ज़्यादा तेज़ वार और रक्तदानव!',4.2)
 },
 begin(e,kind){
  const rage=e.phase===2,aim=hero.p.clone()
  let radius=4.2,duration=rage?1.26:1.66,tip='रक्त कम्पन  ◆  घेरे से बाहर निकलो'
  if(kind==='raktaStomp'){aim.copy(e.p);radius=rage?7.6:6.15;duration=rage?1.48:1.95}
  else if(kind==='raktaRush'){radius=rage?4.6:3.55;duration=rage?1.05:1.43;tip='रक्त धावा  ◆  निशाने से बचो'}
  else if(kind==='raktaEruption'){radius=rage?4.8:3.9;duration=rage?1.16:1.57;tip='रक्त ज्वाला  ◆  लाल निशान छोड़ो'}
  else{radius=rage?5.4:4.4;duration=rage?1.27:1.63;tip='विनाशक पंजा  ◆  पीछे हटो'}
  prepare(e,kind,radius,duration,aim)
  e.destination=aim.clone()
  if(kind==='raktaRush'){
   const delta=e.destination.clone().sub(e.p)
   e.destination.addScaledVector(delta.normalize(),-Math.min(3.8,e.p.distanceTo(aim)*.67));clampPosition(e.destination)
  }
  if(kind==='raktaEruption'){
   e.raktaMeteor=group(scene,aim.x,11,aim.z)
   box(e.raktaMeteor,'#f72738',0,0,0,.81,.94,.81,globe);halo(e.raktaMeteor,0xff1433,0,0,0,4.3)
  }
  say(tip,duration+.1)
 },
 strike(e){
  const point=e.zone.position.clone(),kind=e.kind
  const hitDamage=kind==='raktaStomp'?38:kind==='raktaRush'?31:kind==='raktaEruption'?41:34
  if(hero.p.distanceTo(point)<=e.radius+.08)hurt(hitDamage+(e.phase===2?7:0))
  this.cancel(e);e.recovery=e.phase===2?.78:1.15;e.cool=e.recovery+.58
  ripple(point,0xed273e,e.radius,.58)
  ripple(point,0xff8454,e.radius*.73,.33)
  groundStrike(point,true);sparks(point,'#f23848',kind==='raktaStomp'?24:14)
  tone(98,24,.67,.33,'sine');hiss(1150,75,.48,.35);shake=.16
 },
 minionAI(e,dt){
  if(e.bloodBirth>0){
   e.bloodBirth=Math.max(0,e.bloodBirth-dt);e.birth=e.bloodBirth
   // Rising body, then an idle grace interval before its first telegraph.
   demonPose(e,dt,false,.24);face(e,hero.p);return
  }
  for(let k of ['cool','flinch','stun','recovery','open','air'])e[k]=Math.max(0,(e[k]||0)-dt)
  const p=hero.p,d=e.p.distanceTo(p)
  let move=false,draw=0,slam=0
  if(e.wind>0){
   e.wind=Math.max(0,e.wind-dt);const u=1-e.wind/e.total
   draw=ease(u/.55)*(1-ease((u-.8)/.2));slam=ease((u-.81)/.19)
   e.timer.scale.setScalar(u)
   if(!e.wind){
    e.zone.visible=false;e.recovery=.44;e.cool=1.38
    if(p.distanceTo(e.zone.position)<=e.radius)hurt(13)
    ripple(e.zone.position,0xe4494e,e.radius,.3);hiss(1300,130,.27,.17)
   }
  }else if(!e.recovery&&!e.stun){
   face(e,p)
   if(d<3.2&&!e.cool)prepare(e,'bloodClaw',1.75,.9,p)
   else if(d>1.95){
    move=true;e.p.lerp(p,Math.min(1,dt*2.65/d))
    for(const other of enemies)if(other!==e&&other.type==='bloodspawn'&&e.p.distanceTo(other.p)<1.1)
     e.p.addScaledVector(e.p.clone().sub(other.p).normalize(),dt*1.15)
    clampPosition(e.p)
   }
  }
  demonPose(e,dt,move,draw,slam)
 },
 ai(e,dt){
  if(e.type==='bloodspawn')return this.minionAI(e,dt)
  this.boss=e
  if(e.finishReady){this.cancel(e);this.pose(e,dt,false);e.chest.rotation.x+=.65;e.head.rotation.x-=.35;return}
  for(let k of ['cool','flinch','stun','recovery','open','air'])e[k]=Math.max(0,(e[k]||0)-dt)
  if(e.raktaMeteor&&!(e.wind>0)){scene.remove(e.raktaMeteor);e.raktaMeteor=null}
  const p=hero.p,d=e.p.distanceTo(p)
  let moving=false,raise=0,slam=0
  if(e.wind>0){
   e.wind=Math.max(0,e.wind-dt);const u=1-e.wind/e.total
   raise=ease(u/.59)*(1-ease((u-.82)/.18));slam=ease((u-.79)/.21)
   e.timer.scale.setScalar(u)
   e.fill.material.opacity=.14+.23*u
   if(e.kind==='raktaRush'){e.p.lerpVectors(e.takeoff,e.destination,ease((u-.65)/.35));clampPosition(e.p)}
   if(e.raktaMeteor){e.raktaMeteor.position.y=11-10.6*ease((u-.65)/.35);e.raktaMeteor.rotation.y=u*4.2}
   if(!e.wind)this.strike(e)
  }else if(!e.recovery&&!e.stun){
   face(e,p)
   if(!e.cool&&d<25){
    const seq=e.phase===2?['raktaEruption','raktaRush','raktaStomp','raktaClaw','raktaRush']:['raktaStomp','raktaClaw','raktaRush','raktaEruption']
    this.begin(e,arts.pick(e,seq,d>8?'raktaRush':'raktaClaw'))
   }else if(d>5.5){
    moving=true;e.p.lerp(p,Math.min(1,dt*(e.phase===2?4.05:2.7)/d));clampPosition(e.p)
   }
  }else slam=.38*ease(e.recovery/.35)
  this.pose(e,dt,moving,raise,slam)
  if(e.kind==='raktaClaw'&&e.wind>0){
   const arm=e.arms[e.attack%2]
   arm.upper.rotation.x+=.68*raise;arm.upper.rotation.z+=arm.s*.75*raise
   arm.wrist.rotation.x=-.32*raise
  }
 }
}

// Chapter X flow, independent from the two gates and boss modules.
const chapterTen={
 available(){return unlocked>=9||kaal.won&&(kaal.checkpoint==='clear'||difficulty.unlocked)},
 start(){
  remember(9);gates.build(stage);hp=stats.max;arrival=0;wave=0;hero.p.set(0,0,13);focus.copy(hero.p);orbit.yaw=orbit.pitch=0
  spawn();say('अध्याय 10  ◆  रक्तबीज का महादुर्ग',4)
 },
 slots(){
  return wave===1?[[-5,8],[5,8],[0,4],[-8,16],[8,16],[0,19]]:wave===2?[[-6,-9],[6,-8],[0,-15],[-9,-14],[9,-16],[-3,-5],[3,-5]]:[[0,-34]]
 },
 foe(type){
  if(type==='raktabeej')return rakta.make()
  if(type==='bloodspawn')return rakta.makeMinion()
  const e=fortressGuard(type)
  e.max=Math.round(e.max*1.45)
  // A consistent crimson iron guard faction, unlike the previous blue fortress.
  const tint=surface(type==='breaker'?0x6f333e:0x42202d,'steel')
  for(const {plate} of e.plates)plate.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial)o.material=tint})
  return e
 },
 hint(){return wave===1?'पहला पड़ाव  ◆  रक्त प्रहरियों को हराओ':wave===2?'दूसरा पड़ाव  ◆  तीन अग्नि बाण का द्वार':'रक्तबीज  ◆  रक्त से नए दानव जन्म लेते हैं'},
 status(){
  const boss=enemies.find(e=>e.type==='raktabeej')
  if(boss)return 'रक्तबीज  ◆  चरण '+boss.phase+'  ·  '+boss.hp+' / '+boss.max
  if(puzzle.active)return (wave===1?'मुहरें':'ऊँचे क्रिस्टल')+'  ◆  '+puzzle.count+' / 3'
  return (wave===3?'रक्त सेना':wave===1?'पहला पड़ाव':'दूसरा पड़ाव')+'  ◆  '+enemies.length+' दानव'
 },
 bound(p){
  // The two retired gates have no collider in the final encounter.
  // Players, bosses, summons, impact positions and dashes use this same edge.
  bloodWorld.perimeter(p)
  if(wave<3)gates.bound(p)
 },
 next(){
  if(wave<3){gates.start(wave);return}
  if(!enemies.length)this.complete()
 },
 cross(w){
  // Each completed section begins the next only after actually crossing the gate.
  hp=Math.min(stats.max,hp+(w===1?24:40));stats.lastScore=score;stats.lastKills=kills
  clearControls();resetAction();orbit.yaw=orbit.pitch=0
  // Discard finished encounter debris and transient crystals before the next scene.
  for(const f of fallen)scene.remove(f.e.root)
  fallen.length=0
  for(const f of effects){scene.remove(f.o);if(f.grow)f.o.material.dispose()}
  effects.length=0
  for(const x of floaters)x.el.remove();floaters.length=0
  for(const b of bolts)scene.remove(b.o);bolts.length=0
  if(w===2){
   for(const gate of gates.sections)gate.node.visible=false
   hero.p.set(0,0,-23);focus.copy(hero.p)
  }
  else {hero.p.z=-2.1;focus.copy(hero.p)}
  spawn()
  if(w===2)story.start('raktaEntry')
 },
 camera(){
  const boss=enemies.find(e=>e.type==='raktabeej');if(!boss)return
  const p=hero.p,v=boss.p.clone().sub(p).applyAxisAngle(up,-orbit.yaw)
  const d=v.length(),asp=cam.aspect,slope=Math.tan(cam.fov*PI/360)
  // Rise above the giant when he stands between the hero and the camera.
  const behind=ease((v.z+.4)/7)*(1-ease((Math.abs(v.x)-2)/6))
  const pitch=.34+.095*ease((d-9)/15)+.64*behind
  const back=new V(0,sin(pitch),cos(pitch)),vertical=new V(0,cos(pitch),-sin(pitch))
  // Follow the hero at long range rather than zooming out to the whole fort.
  const span=Math.min(1,26/Math.max(d,.1),Math.max(14,32*asp)/Math.max(.1,Math.abs(v.x)))
  v.multiplyScalar(span)
  const center=v.clone().multiplyScalar(.425);center.y=4.3
  let distance=Math.max(23,11.1/asp)
  for(const [point,extent] of [[new V(0,.25,0),1.04],[new V(0,2.7,0),.89],
    [v.clone().setY(.4),1.6],[v.clone().setY(10.9),1.58]]){
   const u=point.sub(center)
   const r=Math.max((Math.abs(u.x)+extent)/(slope*asp*.83),(Math.abs(u.dot(vertical))+extent)/(slope*.77))
   distance=Math.max(distance,u.dot(back)+r)
  }
  // Keep the hero's boots clear of the caption when retreating.
  const heel=center.clone().negate()
  distance=Math.max(distance,heel.dot(back)-heel.dot(vertical)/(slope*.604))
  const mid=center.applyAxisAngle(up,orbit.yaw).add(p)
  const offset=back.applyAxisAngle(up,orbit.yaw).multiplyScalar(distance)
  cam.position.copy(mid).add(offset);cam.position.x+=shake*sin(t*100)
  cam.lookAt(mid)
 },
 deathCamera(e,fall,a){
  const dir=hero.p.clone().sub(e.p).setY(0).normalize();if(dir.lengthSq()<.1)dir.z=1
  dir.applyAxisAngle(up,-.46+.4*a);const d=Math.max(18,12.8/cam.aspect)
  cam.position.copy(e.p).addScaledVector(dir,d);cam.position.y=7.1+3.4*fall;cam.lookAt(e.p.clone().setY(4.8-2.8*fall))
 },
 complete(){
  if(enemies.length)return
  try{localStorage.setItem('arkRaktaClearV1','1')}catch{}
  finishChapter()
 }
}

// A separate ceremonial space lets the camera orbit the actual hero near a
// wall or a chain. Combat positions and timers are not advanced in this shot.
function makePrayer(n){
 const wind=n===2,accent=wind?'#91f8ff':'#ffcb63',lightColor=wind?0x30bfff:0xff8c24
 const world=new T.Scene(),anchor=group(world)
 const sky=texture(512,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,wind?'#030d29':'#34283b')
  g.addColorStop(.5,wind?'#123969':'#65515e')
  g.addColorStop(.74,wind?'#377ca0':'#a47b60')
  g.addColorStop(1,wind?'#110e24':'#352b35')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  const rng=seeded(543)
  for(let i=0;i<390;i++){
   const x=rng()*w,y=rng()*h*.7
   c.fillStyle='rgba(245,238,255,'+(.12+rng()*.73)+')';c.fillRect(x,y,.6+rng(),.6+rng())
  }
 })
 world.background=sky
 world.add(new T.HemisphereLight(0xffecd6,0x9f9dda,1.78))
 const key=put(world,new T.DirectionalLight(0xffe7c4,2.28),4,6,-4)
 put(world,new T.DirectionalLight(wind?0x80eeff:0xffb362,2.42),-2,4,3)
 const ground=group(world,0,0,-1.6)
 box(ground,wind?0x0d1a37:0x251329,0,-.145,0,14,.28,14,form('prayerDais',()=>new T.CylinderGeometry(.5,.5,1,64)))
 const rings=(parent,radius,y=0)=>{
  const ring=box(parent,accent,0,y,0,radius,radius,radius,form('boonCircle',()=>new T.TorusGeometry(1,.006,5,72)))
  ring.rotation.x=-PI/2;return ring
 }
 for(const radius of [2.91,3,5.1,5.14])rings(ground,radius)
 const star=group(ground,0,.008,0)
 for(let k=0;k<48;k++){
  const a=TAU*k/48
  box(star,accent,3.16*sin(a),0,3.16*cos(a),.033,.017,k%4?.12:.32,rock).rotation.y=a
 }
 packDetails(star)
 const motes=group(world),rnd=seeded(416)
 for(let j=0;j<85;j++){
  const a=rnd()*TAU,d=1.8+rnd()*5.6,r=.006+.018*rnd()
  box(motes,accent,d*cos(a),rnd()*6,d*sin(a)-1.4,r,1.7*r,r,smallGlobe)
 }
 packDetails(motes)
 const god=makeSurya(n)
 world.add(god.root)
 const {root,head,body,chest,arms,aura,lotus}=god
 root.position.set(0,.37,-3.55);root.rotation.y=PI+.51
 const trim=surface(wind?0xc2f9ff:0xffcb66,'steel'),cloth=surface(wind?0x00a7bd:0xcc382f)
 const mandala=group(aura)
 for(const r of [.695,.73,.85])rings(mandala,r).rotation.x=0
 for(let i=0;i<28;i++){
  const a=i*TAU/28
  box(mandala,accent,.818*sin(a),.818*cos(a),0,.032,i%2?.075:.154,.027,smallGlobe).rotation.z=-a
 }
 packDetails(mandala)
 halo(aura,lightColor,0,0,.16,3.3)
 const spirals=[]
 if(!wind){
  const silver=surface(0xede0ca)
  for(let i=-4;i<=4;i++){
   const d=Math.abs(i)
   organic(head,silver,i*.029,-.252+d*.018,-.148+.005*d,.038,.164-d*.013,.051).rotation.z=i*.06
  }
  for(const s of [-1,1])organic(head,silver,s*.065,-.094,-.188,.084,.021,.019).rotation.z=-s*.32
  packDetails(head)
  // Four faces and two more arms holding a lotus and a manuscript.
  for(let i=1;i<4;i++){
   const face=head.clone()
   chest.add(face);face.rotation.y=i*PI/2
   face.position.x=-.183*sin(face.rotation.y);face.position.z=.129-.174*cos(face.rotation.y)
   face.position.y-=.026;face.scale.setScalar(.88)
  }
  for(const {s,shoulder} of arms){
   const extra=shoulder.clone()
   chest.add(extra);extra.position.z=.12;extra.position.y-=.135
   extra.rotation.set(.11,0,1.12*s)
   const arm=extra.children.find(x=>x.isGroup)
   arm.rotation.x=1.53
   const obj=group(arm,0,-.54,0)
   obj.quaternion.copy(extra.quaternion).multiply(arm.quaternion).invert()
   if(s===1){
    for(let j=0;j<10;j++){
     const a=j*TAU/10
     organic(obj,surface(0xff809d),.089*sin(a),.13,.089*cos(a),.056,.139,.051).rotation.set(.65,a,0,'YXZ')
    }
    organic(obj,trim,0,.17,0,.06,.097,.06)
   }else{
    for(let j=0;j<5;j++)box(obj,j%2?0x95360e:0xf6c577,0,.092+j*.024,0,.38,.023,.21)
    box(obj,0x912305,0,.14,0,.044,.126,.218)
   }
   packDetails(obj)
  }
 }else{
  // Flowing turquoise ribbons curve around the wind deity.
  lotus.visible=false
  for(let j=0;j<4;j++){
   const pts=[]
   for(let k=0;k<=30;k++){
    const a=k*.188,r=.48+k*.016
    pts.push(new V(r*cos(a),k*.021,r*sin(a)))
   }
   const mesh=box(root,j%2?accent:'#3bacf7',0,.02+.136*j,0,1,1,1,
    form('windStream',()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts),36,.012,5,false)))
   spirals.push(mesh)
  }
  for(let s of [-1,1])for(let i=0;i<4;i++){
   organic(head,i%2?cloth:trim,s*(.161+.032*i),.275-.044*i,.02,.038,.196,.049).rotation.z=-s*(.28+.093*i)
  }
  packDetails(head)
 }
 const dais=group(world,0,.018,0)
 rings(dais,.98);rings(dais,1.04);halo(dais,lightColor,0,0,0,2.42)
 const offering=group(world),flare=halo(offering,lightColor,0,0,0,1.18)
 if(!wind){
  for(let j=-1;j<=1;j++){
   const bow=group(offering,.115*j,0,0)
   bow.rotation.z=-j*.32
   const arrow=arrowModel();bow.add(arrow);arrow.rotation.x=PI/2
   arrow.scale.set(1.3,1.3,j?.48:.67);arrow.position.y=-.38
   halo(bow,0xffcf52,0,j?.25:.51,0,.45)
  }
 }else{
  const paths=[[-.035,.53],[-.195,-.042],[.028,.008],[-.085,-.47],[.218,.145],[.002,.11],[.192,.53]]
  const shape=new T.Shape(paths.map(v=>new T.Vector2(...v)))
  box(offering,'#bcffff',0,0,-.036,1,1,1,new T.ExtrudeGeometry(shape,{depth:.072,bevelEnabled:false}))
  for(const s of [-1,1]){
   const path=new T.CatmullRomCurve3([new V(.1*s,.36,0),new V(.31*s,.1,0),new V(.23*s,.02,.02),new V(.32*s,-.2,0)])
   box(offering,'#51baff',0,0,0,1,1,1,new T.TubeGeometry(path,10,.012,4,false))
  }
 }
 const ray=box(world,accent,0,0,0,.017,.017,1)
 const source=halo(world,lightColor,0,0,0,1.42)
 const palms=[]
 // Fingers in the sword grip are a combined mesh. Fit open gloved hands
 // to the same two wrist joints for the duration of the salutation.
 for(let s of [-1,1]){
  const g=group(world),leather=veerFinish.boot
  organic(g,leather,0,.057,0,.039,.089,.08)
  for(let i=0;i<4;i++){
   const len=[.062,.072,.069,.055][i]
   organic(g,leather,0,.12+len*.65,(i-1.5)*.035,.018,len,.019)
   organic(g,trim,s*.016,.133,(i-1.5)*.035,.006,.009,.015)
  }
  organic(g,leather,0,.068,.076,.026,.066,.028).rotation.x=-.51
  organic(g,trim,s*.036,.064,0,.008,.034,.028)
  packDetails(g);palms.push(g)
 }
 const skyFace=n===1?makeBrahmaSky(world):null
 if(skyFace)god.root.removeFromParent()
 return {world,anchor,god,dais,source,motes,offering,ray,spirals,palms,star,flare,accent,skyFace}
}
const prayer={
 lines:[{"line": "हे ब्रह्मदेव, आपको मेरा नमन।", "length": 2.4695, "jaw": "599999439999999732999999410000000049999910006977899979988999998531100000000", "src": "data:audio/mpeg;base64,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VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU="}, {"line": "महावीर, मेरा ब्रह्मास्त्र स्वीकार करो।", "length": 3.5889583333333333, "jaw": "899998999998699999996421000000000005999999999977999886679997331134842316999422999999742999799752110000000000", "src": "data:audio/mpeg;base64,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ZbqixsVzvRMR6FUUq9RGyNeSML+5MsmmT2M1hxc1KQC6VYEjNGQVXRXQoQEswsS5LirUNXZBUbCYkOcoNVMqmFQzQn11bK42zWuIUaFGgxcQo0F7mL5NJoXLIWUkWx9IqFRNZCKXLIkLOLCoVNhUERUuKRT/84TE4CTsMgRUeYZ5ksCIVNdEi3xjHy8Y5KVoUyVlIVPVQu91qrOLCpmTUryXituXGMVhVkkW/eqhtDlSvJJomioIsBYNLksvSJMKkqQqZqUkTSaHIxppNDkm1UgwFVAT6qkzNGNVwwFWY1WrspRm1Vapba8X2P1Lq+GahUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TE/y8EOcwAekdcVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU="}, {"line": "हे वायु देव, आपको मेरा नमन।", "length": 2.443875, "jaw": "69999954999999995329999953100000001999981001998999997996898899531100000000", "src": "data:audio/mpeg;base64,SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYxLjcuMTAzAAAAAAAAAAAAAAD/84TEACIh5nFnSUAAgAQATIZ7nOe1NGjFYrFZPpACYJk7c//NK5d3uHe+XexQBcP2BQAIAAACAsUUFFDsFYC4Lw/GA3BuLv/7u9+iILi4uLg3D8XPt3fhEQwXFz3d3//+EQXFz3ygIcocrBwEDmD4Ph+UBAEAwXBBwnD+Qwff+IAf/lAfP+oEHAhB8HwcBAEAQcsHwfVkbCEMnNkBABmRXV/4nK4If86xYkXxgRqSry/DD1NmmtXe2JkIMt4iEMv/84TEKjJ8AqZVmHgArKfuX9WmMtPVNSMlZH7LhWEwQ9F4ud6XgalOg5ILCyHorlZMq21eJ3aPZGHsc7la2LRaSPKY3NDgw4TmpdVhQIFI1N/eMQHtsxrxaSRJsy7tBn8e+5v4fmzi+/m9843eLi2/vF9UrumN49M6r8W1/e/9YX1quL1xvf/+5fnGPL85znWs+N/8ee3zvN/////Wv+Mz7/zjH////lt/qBR8PgCAYAAiNzEPrAmcvA481p9jFtT/84TEEynrRqmd2lgAIXspmzJDAAAfyBlb4fmIlVv2YnI7+rQ6z9m5wyVQorHeYCIWOaSyUMgSAJB8H4ypYkHB2IHGEUgkXgmE4sHcfU07QOvP3vkl0Sze0y84IOlvleLnuHshjJ+Pi3TX99Xf/tuo2v5fMfy+/+Lj//nZs/7ZDPl1N7ibZT0zxys49SV4hrjKJOKLiziBeLJPNNe4mTEoVH1ABIPy1FDCxAEXjUXAiE0UoaZsVEIYx59Cuff1fT//84TEHi5D0qg008rdFPMtik1XFvcqRWpnh5a04wN0FdKhcSoEl5cyFEYL6Fed5cE+hzMeqJR6+1nUWw2FCPhLHgcDSnKNbAxuLCxRXe1Ch6kQ9bV6mcDg3CxGvHpj4Unta6/R6uedzEi4uIFFBAouCh8YCiT42yoc7sQjsSxeVEQ5R7ixj3oiXnQjEMdKFaPHmY6jyGUkquzsRna2/19ImYzGYh4hS3uFABABWfyuqLGTFQd1wSGCd9Ks6UMZCwT/84TEGCqrsrDW08bdfjHBwoV+n2ONQQW05WFn72Ix2Yp3JkhMy5TDibo7AbDETIR4Wc7iSHCjDwN8/4KKejzKYW0YJO0ShqmhrbMxzrhqhOOGhNNiuZVOtIuEgViFPXO87/JDzS7Feef7alZLkdXIxSiHMbwqb8fOFwrlMyht0vtPytnkj03g3JS9MzzVbFtL6ZZf/P//cU4VMmrQBjCqgAXiQACEBQiG5uAKEYIX/rRwMATB4wWLJ+cR2TLKAd//84TEIClzzrI+28Tdh0lo3+7gkxnzliDOODVpEdTwW0sETNUSaEI7gYQFIBEWGFWkJONwZqGPV9cMY+WRSltUCHx5XsClLPoL+ymZ1HJnJflDdmnfVznH0eUFrd3VGpL06PdiklUpj0CqOrl6Pd3lVWrVEd3Ler6mvRladF3MtPYXOoK87dW7t7f5kRFYpkCxyvZAAYAgGHiK3ef4DBJQjQWMBQFDjV98jMFC5ZABCPGGAyIjPcVhXXzuQCoRA+X/84TELTFL2p302UfFXlSh8X/sdcztfB9mxw/asv6JBkegteIUHTJBBHByIVEBIEoow0kuqxZxIkjcXxf6HMLcGXbfyl/beFPMySblcpZzCHDlz/LDN+7kLxpqfX9IsjiJGdiTvL/EWaprIQ6iyuERp05jliRJuOKBFVIAyxzNVrLWaWsmWf5w3MEJGF7RgA2wQmWEzNLMrATb07+f//sdhIMkQEpVgAhAAGIpabi1LKhgUxqItiSgOgtA7FmSx3j/84TEGiK71rGe0kqdGUBhHEgJGGprkwqlMjblKNImtqUqWPsgGAkSCIDILlCRgoMAkuhmFQJyCWs+N/KKlzGcRKoIww5RZ1TiTNv+qrp6G6rSjDRScSO0RHENMiI6surN9er/tWn9iHKahbmzGFp2OXq3Rv/+bu72VTCzeKiAAABwQ871h/30JEBMllT4LBA70dQGxSFvCnkKFaxDMfT5gilse1ft5/ZdOqIbGb0WStycJFOM8PBSyrhaL8XpXqX/84TEQiJ7Kqn208ScJ+m0+lZnFyVGYEKHrVmMaqPaWQO5DqDONZpnLBt//SpP+bo9mOZncMrTRREdnMqo77P//9P+plL1VjGIIPoOx23o8SG0mISZCAVJVqHwQXGDpo0MwAFRMwmiOAnzYA1e5goSgNMKBYpBzUoGZmytPRTNACXYRDa0xVpAKATAwJaawpa1/ZCrcW2b5yXS80ltUyIVa6aVKjMkiLkXw3eodP6t0+YtaxcxtFEtYMUpTAwEE4D/84TEayfzFowO28UplSU1DL/9Jmemv29SoYKY1fQpSlYz//Q2yIZXM/v6l8xugZwkVLeFs2Ym53xXWW/1HwlZhWkBm2rcrrYMQrDExJf6ZRjiWZEIpTrAByAut9CUAcaGos0trrXV0FnERlzJvJYperhfp1asMjq0JMrSkaihsmVVmhLExw0HgKLA2zSlfKz30ktuRQCiEscys3p0p7ZJjLQzVZ6NeeyEwdHM1XXR5O2l6GKyqyslzK1lKjrIqf3/84TEfiMrxoQW2kUNd+/ftN/7Gr+kKQ8Ifw/SQIED7bc5G2cHagJWL3bgbcChCwifzBVzPY1NnECdVIySGU9i3jTMUe4ZXZYh2tKKghlxNVlGU5j457hXfIIIDsUBoWeXcU7kb0foae0EgtMEQQh9WMOPe3d2c+laPu6xAhcR9x06yYKnBDvBkKxEpSmdL8/0ziaU5N9J0/tfQ8i/L/5SnPf8jKFiE9zt/zzffz+ue4eQAbQUSbttt+eVUlEjQDv/84TEpCWDyo12ygcUyOhxRyOjoE3bkMVxswD45CwOMMKBJMFD36bsVQYKFsvcUqhQUHd6GnTd/FxXDyupIr1YczNfzIV8wpDDiqjDwMSEJgHDhlITFkVm9jqd8vMCwOJWHsDcKowhxQ2jpX/RP9OtZT5ibpVtWaru5lObJTRKoV4gEDEik8hv9dcqiStHGrZ4c9fGSUlDtYF0rVtuSy61SkoDX79VkaoaCgQEmIQgkExgylBDHRNRJbkBACxWrBD/84TEwSYaerG+0wUU0FMKXRECCsFDqNo2JMUaRADB6cA2DLTAdMo3w9z+3CeQUD4ZGwLE5LBScbqMlIykkys0hDZIRCBCs1J+QyedF/yk+fSI69kEL3LBRyCI8rtpTxBlvV1r45AD8LJRJJpmYx4tGJe+8D31OA7NMVGMtkEBXy+42MlfS5b6OmBFdMd048F2Su8rnHWw4WBHfC5iPvY8LTohCBqiSCfkAl50ZQTCTqAUeJlCB4dCoO89eC0jrWH/84TE2yYycsGW4kcWdiid6y0aomVveW1K9tHrUOF0ALW1Vq4YLjhiIitlItY58JWnV5Lo8Evxi2bCfxb5Uf+NNv0/OWhdA+WMFWkNjGqLmqIGdR+Jo9R6RPqbT+3ttp306dLlUljmdCtZuQrIV3KyejWFRRAoTeI1OXUqAT0jqP+YUqhlG4jzGLHREZLrS9MPgQCAtOJBE3rWDkFioWWTfIgaLaNN8ezlL4HBhaUWbeNLJSk5YgSIaYDlTbDTgfX/84TE9SwLxpQG28swESIODc9uqcEL5UdmfzfF4LGL1MUyjIgBZO/77AGoHEID6yD0Ylkw2PDOgZc/F6GnhfvJ4WXv/bVlLWK4mGELnYJKZJK7+E8ggzRn3//+d/OyOc97ZkUkQQhFM8SfdgZDOpPuRXCjptEg9klxH34063jYbz83/62/K1u+9vnZsfXZn8fffz7jxlM+t3Z+0ymILSIH+vFkgAAMBzz30zqC3er462eCRrnCiMM7xSMG16jwCSr/84TE9zaDwpAG3k0VRpmGYkclSSpMMVjuuIGCGpX4QiMRBLzTizAQ4qR9HAs2277J1K4k80+0CXbLwtPo4k79+Jogl1FYG4IpInMsljtQCruVUh/CVYr5iOJksqkS4/GxPoHIKCIcLobuKjTz1hVvndFpbhauIavartbodF0a3Z5duPnpUq1Tdp+Z/TimuTISHr7/SNq/5j9EmSxcexYN2tBSuRRZuWxoulTc1AetlBqOT711WeoFr+6kDC7es8b/84TE0DGTyqFW0xGFF1hkQKmZVIHS6CcdqLYzPMVa3keIVFj0WUTbXUfrMWTmUlZvxlQ2X2FKmAz0ZZUYNAUFuQgcCv7B94OEh7O1ieIWxpMlq09TAn4mjJo9xiKjT1zjwlatayik/Hu9Z2eGW1wiJgM4TNGMB1HbD3UodrH/8xHDxzdamztd+dzr3jRRNHsaQ9oWask9zwn/bTNLMVTr2u/j02HD3ckTwosIkyLBRYCoWRQ9CLoYEO40PfUA3If/84TEvDIrtpwE09FPYIryJr8Rq0ONq8D+JTAAAQbdeIDIyBrJ33AMNEzuydGEQiRoLYBt502qKXICZubTlcRUFaTiADEgCGqsMvJqVX3o3ZmX5l1WYR6h2UsxCoIHA9LXVtRkeSJMOX5R6pp7kdf1uPKuNxekTJijolMSQsaXNUqtGpyArE8EE7QpJF3sXhYCtXhcSszX+/+WXVU4wYZQQZWqhAGrQZcRvc4e2zn9vAr/l5P8LnErGPDpQWYdiwj/84TEpiw7Xphy2weErHi04JPof6/OS1BwBP1BK+gokmgHitqiwEqSDoHQYWHW+L3LjlltD5j1fkfKAXLO6kzhrSmfe7Vvou6aM9+W2xRukxyAIEroHDGZ5u5LhkZxMrbMIEq9irv0066Sd+uVV4wjDKnezD402la9H4Dmp+aDkfylaqtHn9kf3ERr1K/qyK/S0I7beuWNo9mSEGJEFMKIlhW2KzZd6z2iS0U0FIrumZLtFmkzJ2DQopaaj7q3zav/84TEqDOzxogw3lLdtpj14FJwPajGUWSiLzKRIJIqRfX1u9av0ru/V///x37bXh27ksrqACLqAAEAa1eo0bAilag5beHQOIqCwuWp2Tn6apSYfADFfxvsH/KXF3JPUf9R2j116JF+7bV8ONIHgGX5aLMRblqH3y1MMwnf1ci2tda0/gbCzY0jdUPrIREYsyYAUOzewu+F5fb64j3p8ucz+ZnbczMmzpRPQdKll1GXBBkoNUyIixQJNoZriMbEbMb/84TEjCrLsp282seNXIkG8oSMhs7XWOb0SYuhTI5/Ofaff5/DPCmgJCotFNUAO25MAEJ9v644KIU4WAqKnQkg6BLwfxYFRCFQCiPCa0tUkq2flSfCUVq47FfVC0th0/MLnVFNS2G5JPTDSEgorWru1XuQAqRptJSPBGcdf3eFSry7Or/ZzYtiZwKGgEEjUCcV//9/8iIv6hfC96ZOhwG46O9gUXUiIS3IyIy0p6tkTkHNsz9/4p/PIu5lrCcw0HH/84TEkykLPqpU2YeF4gLSeIlvvfD//i8FHYlkn8gqAAkljARNKM2W7gwU/8NtbBtY8x11FyEz9WVsDhPytc6vcZhTBZ09k8F3UQdGD42+73O86DLEBYlttsEWvNDnQIoE40CoEisYVxhJXIWlaVcq2MomJBYjIZjp8tSVfbVqCV/peVHVFdyiLqk716qh/Nv5jLL/Uv9enKTdUGCISOoFzqvf8UUoqJRC1dUEEwRNqyz0+TBIhU7SQhM5nVdMEhr/84TEoSLLIr5eyksooYZrfappS/sty1KpdWlVmmjT/RZ/YxPPC7ThKmdbcZMVrXsrTl1pcdDiBlatOVM61WtcsY0tHWpauUOlAUCtXlbrzGf839/0N+ImelqiJkNqVu9S9v//5n9PQxjCwiQxhZ7LmB3nZU6p4LB0FYNJERVMQU1FVVWABlGcvKMggBC/OVBJBSGmCZAmNqUGL4cDxrGF4ymJQPmAAEGBgQruZ8qFYzXovrK3qGn7vSmGovOTTC7/84TEyCGDLpy2ywsoGVYVSuy7sRpMpdUuU01S543q+/cppzSYEXMMBq0s3b///rMuObXQnULJgVE2LN3mXn7P/XM+qPXdvQzlM9IUEpoocpzQIUitWx29E1Kyt/tqAiUdHb6CnCl5c0KCqjwUqJL6PWGzyUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVWIROtt7JwCHzG5rOqHUoDJimlmnDaOhczGNQwbs7GA4ED/84TE7yjDQlw26kVoOQ3WCkUrn7lSdqZS2pXso0gigRh5AGHUO8sSdRrdKcVtjTcH4e2EMS1lVr7/55dPPSvRsyC+4fx//xVO4nln8/V1/fd7ri7llMq5OgUs1rHyKQkviUS9KwqdcqdpYn222d9zLkdtKjHNrTqAUzLIBDpllDBFwjV/GTY8JDMokTGM7jJoRTk0kTBg1jBQF1rAIGCwAplAJxMJinbJYOhm0nSZF6btya8bUFTD7o/OIIxAiFr/84TE1CHaJlw/XFgABI5Rowg4xxw06uAZZnEm/dyk7GXsNmtM+HNELOC/NiJYMjFIPtVy5Co52cl9IfyIF15wzYjMmrVmnF1bDYF+xahwymYYgSGohIT2TjeLgU0CwU0Kc1JE9CTH/3zf9/cssfhhUw6CT5pRptDAGIQl43+VwFhH//65/4c1zmu63nzHDnLBkAisBoy4BBGcEGzQmPCoVrUaqW/N8S13f6z/Hn81/P//yx738t/zv/+gCfM+Bh//84TE/1CsKjgBndAAUoRwNIWDhD8NnXRK11uGpe/yYn/rf//f/v///////97e/w/LX//6/////5SZwgChC9AcHZklYZMWiPyq+7rqfYhVpOVAsDt1OpMiERmx1qpaRRZr8GjQRKGJFJ7KDpCpQEzwcMdAxiCInLCgBFhLOLMW9YcFsShDTCExGMcBZLTCkEUyJhjOYfIN9Dz0ZU+bhjNp+c8DETy7DUAiGlBKQ3ygbUu0+iSWUswYyzyFhSi+Z7b/84TEb0JMGspfmXgDqyNQ8Dri2kepwyFua6cRZsFyV0AZE5blG9szQoLLBbp71+/vMMmqmlE6L+0qpGK0W9QkJxiRnVzM4yfcSslX7JHVzLTUDMhWk6cXypMEuKnhN54HtAORFJTOtR4nvTPu9m3nGqZge3w9gMdpsawRl5AhNhcmZwH9BhJc/i3KWn//7a9tm+cPs+8XeM///+HEmfPI18by1P9PRKoAAzkADADm5S4JrBqfZSDGzSOh9uphdjT/84TEGCtzPrI32YAAXSuykRHLSwK4aK4uer9V5MUiOLVIh650l0kiLFQyHKIGYl4EMKiSBiO03MRjSqYEOGKLJICLNC4AvMRcbLSdXOpqQJtFaQ0DRIcYohqUS4lKBOXSapF9m9NNf0q9SCVnTSQSQWfZFi8jczrWm6nV9T1P3SpIM9foV03tZdFFnQstcxU7LSRRQPQw4LqjPqgoLgMsJzBCDwEA7W4KMKycinh05hVljSiEuHd2/lC53k3Qtzn/84TEHS3b3qjM0UfFfp4ZdvK3FO3JLb/GR57j3/Su7D9Z0ljtMaoLBjGBFIS9pSwkOsiZm47YUfS+blwey1pmLKYYpKCNWc7kjjFFDsehxsTW13qZqqssdOfnpbPxWdz1z/uenKn+r6bCiGOLCQmExcg8PsBhAZYpOeGC5IaXrnX9NzpPDhNEqAsnFJXkUMzliDSBuOREff5+R/////mCBNsqVGYh6zXQN2AAam98s5ZGVCJ9ug7ZHVXqY7E1a6L/84TEGCVLqsWewkVpoYJlF3/v1Y/VppTT97U/ufN9qU1TWq2F+lleECv2mi89y3H5y/IAcYLkBZiDatfY1Sc7teUpjZVgootCktu5//s+5Wu2m937ZWW50inREdQow9R0I1mRUIVMvKdHebf3fNVillLIYiVo7KrCNiFnrO5dt+TRloEmLqBrlf2qoAAIABCi5D8pZeIT3VoAogx8vEDEDyaBUzN3TpM6SZytyupGpBper62Jo08eksOBG1K3MzD/84TENSZ6mrYey8bcKYekxQ4B7ksVDMXWRPlsIUbx2nxDZ3cGV54svj3jQ4GLMMrx4tynSqlhUxIbzev9/Yz4x/Mv//+2UlslhnhKC0hmc1zPk8i3cpJ0Z4asoGKRFgoNJOKkSaBRo1JhDHfpjYKqDtmQHpAAIknO4oNpXU9Ip+JLwAotvA3lHmQNzBUQNMtNok0KjauM1sKrKlVRtWbhSFBcTTMIUTsEK0i0/rf8dMuk5xxzgpCi22vsZ3Rmfsn/84TETiAbXtGewkqe0/6dHlbMiGWtTKd0JXRq3vV3SWyWTXq9OR9bNcymMMUqig8g5zurCYRBwgufjigETq3qUGh93Fe0qi4BIyoGAAVkiTBRB1akMu7Q2d3965SHp9au8yUs/xf7c6YcbMMqcJ64HKAVIOMrW44kLLsPSgTwM58l2Lvo8bevXEKtWvEGBRFsmy7PmRDaeLEl3u1ghUplf///9KKyWCsoYcUGcxzWUpLNamSb2NUtnv9bmQh/9I7/84TEgCWDwrQsw8TdVSucsqQR3DMhavSpqFYpiKweLpEnkgdUALslbrKfmFIvizqXPWFAlGUX26wBEgsSomp7jrxXi7yEtncupquTE6UyMIEQ66HZP2p+3nOFGLeWxmxCv6Z9LUxf08sVq01ITEcvA3f3pJeDi8WsXZoz87j6KpB4CNCodFhKpR1+eAWk69PRAQcHHAsFhVRW9yxRSX+rPOEtAC4CVRK+GFOWpM4WFcFkTIi6wQpSh0t14ROLyLH/84TEnR/pmrj2wZ6QVdykb3R47V57q+7r2Own5aZH8xGgCR2OLA5JQqWh6hE663nut9ed7OzKYw4RcpQYTdiqhb7xxjIVB6sk2W7RIEIHykElUzO8sysU4sn/NZDIY5daLN///5UKyHKQxxFRpLXtw17hi+v/7VwmEI3W1dCiZiqgYWUiSy8xagw8SMUKQYWGcCBskuaYHhxCXuYGlzDU0/sSgZxaC7HoDfJ3coy6UNvI8068ymTc3EUbVUUvLWj/84TE0CMTJq12wwqfICzEgWCUvUiVFEmmoFUBUsV8hipFYYeInCIDTVLHWUTWoUstI+SuQkxfgMJzAhYmFRKKo5BFsGZSjMf/t6/IxqXNfX/9ur///fhsx/9KqTHf+GXtc1//8/Uo1bVGOlqjDhVQMZx143WvzWoJZmCrQRpG1UxBTUUzLjEwMFVVDIShwNUicAojCIZUhjBECQ1LwysIMPPDFUQDSSICsbKWYvlA9egrx65uHePq/cYk8CQDEK7/84TE9i1TznAE2kdp2R9WuvtQSuOROKX5qaktnK23Jz2IsxTCgalLI854qteTfr6+GqZ8NSODsS+f/5VfDN97NimWCE5MpBQCq8dpTjpkXMnz6h+3YHaK2DFBsr9j+7CQcTCQNKBpoKPlVNhpM6VewFklGlTUQIzvKz8Rw0oY4okemqMgTRBQcHHihnDJZFnTNUEchw3QxD0W3KUurGXEvSQfA/ltDUeLMf6jZi+rqJCWXqKfr0ynVCTUZ/Ho4JX/84TE6Cb6ZlgO2YdofgMYufasMx/97kdU1OoogRgDCUCMVqzak/IqOlpmomzu7F93gkON2+fXqJunqse2ONSqd7uzw/KvEHZm+OzOoq4en+5evt6VPS+PkR37GDhx1JOlGVbRssWQSI/7BdEqrK5rRZrxpQyS0yISGFhiMkHFIqIGFACfJEBJqhAqIydXJl5UNDzqtahpDV/GONia+ttktJEo26IlvMoEiEFZHcColMLpXHUl1tbRKTSqiPTwxYb/84TE/y17rkAM08yYiRQda13RtQKTPbRhZHAk1AUGz8tUvjIvnJYQqX8HIRrLucJNEKuf7g1sUx0KQ9Lebx51K72L9J27ZGRv9t/6ye21srbntHys261ToZXw8o1cmeGNNYwr1iUc1aEYVohwIiTQeY2czCpZRTY1hyoFldBUs8+zTCBXxeFPZ22mF8hAqOgguFdEjcJ3s5NDq8exQfiaFJwbLhKsfnJoHQvcPTEhPIZizMXrZXOnpWXlVadQ+9T/84TE/C2LvjQM2wztVaXJQi2pn6SHOYAglUii6ImoEkPpoSq2wULI3hxweqSu0TQMlp0vEERlyRc1OfjF6b3Sc/HIzy4IUmX6URzzs+Z7KSa5ipemNm1N67brvNm4dWP5iaxHNneC1KvOKX5lnRMcoqGfbbcejp5yfFbGgZGkZjWZYYIDhb0ss8K80xAoNEgSa6QbQIGDIuNKoQFWQHjwKqRDhIWbEJQaB2ehkmM0VcCJZSVWCAE8An4RxSZpzDH/84TE+CzzviyyywzVA4mYUSsPBWugkOCsKIl0tWqAuEXLFQpGTQMkWd8LTG2XN6TIiYexaLPtpk0dIynCeihyiU9Rtd02o05uc5QUTYaBUDNmEo6Rra2i4ks+HerXhxeSVCNVtv/ejFFp5DLpv+UvXSIypGcd6p3Myr1IAmBQwFWq6zwDExAoOSDzDCNaoaaGRwKCEOr3SDLGyjaYaWy81urRZm57yw0O4fBUHhDCcQzJYSwOAaUEsRj9SDMjHw7/84TE9y6DxhgI0kyU5eFosCw5WF60SE0bmqcSTs7OFI/rUrqE+SWlh6+WIEEv8VSUvOyyJ6GtPCqTI2zkyXGiEX1rzBu8wyTCc+uJB4VjZYeGxZJEcJmuOD4pxGJ3J/Yx0qnqlU2vMTEiuukzzdL0JJcjLZ49CdNn+LS+rWHMuOH9hyKMDZeoIRUOkI79s5O15BQlx4RUpQeYxLWNiErrtHlWeXcZ5aZMllCOizUrqI6rVUVasViYiVsQGTihDgb/84TE8D+D8gQA3lgVmHob9CmbewMsoxjGa10UQ1DMRTTDU9YZSkMEixQQgWAUeZSONQxTKUMeFi6+m5PcreslpDnUT/RV4I81mnZTDTTmIM/aS4LsOwSw0Mzg8OjQqEt8OBNJIcj2XCYPjxsWzSAdUFAdLK4uHLtlxHM0BnC4IJxo+GhsZEofSutQFjy+IdvKQllQR2FzSNSkMoSmrNzle20PCVajdPFSzmTd5YYqT9JV6kCV0jtpjnZcbVFM+JT/84TEpUAkAgQo3hg9TSSwdGCaAvu3uuOVzS05ZiEsuF0whLhwmP10T6x1t4dKQEkd0y9Iu5I7UrYrE8nOVkkt65R55GTcWMxptZKaGuq00WyYZQaulCMD9G4+/B/VeVKNp2NQUpnhv8ozRjOmSjUw0Q4CgcIyX5uCfktQ0h43ywq83FyeDAA2FgDTNAkUIFw+oGgXwFw0oT6TAwKtTRA6SmEQ/ihArGUHO1QdPrKlbZRpjNh2ZC7RJS01hJJGfQr/84TEVzTz7ggA29IRUyZYVnpTw2KjJLbBhg81NlRN/UxchZzpdtCSsp0VjxU2HkSkj7Cj5UrA5qaqSFYiZYYWYRLUNyWW/Mnk8QLWSyYQo7VgzSrTRntQYmk+baJAiNJMkR9WC24hkdosmRkJgijFNbY31CJKl0SFybbs+KkqtNQ1dkyXm8qmuw66cmvGeBhbJmLOsKSnnsqd+qeX25dumoe2MT+QKPL5J2pm83pnZvldrCjCBaCBtpYFAgANkEH/84TENiY7uiASyYbclH9Q3B6CTIW/J0nDrUfp5mtJqS4bBIVDOBnM3BZgVLcoggxM0GoBcEVSERixQZTFESK4yizZ6dgYlsQHYiIpdB7aHnqyZ5FmRyZKX9BFJkNJxz3JGI0gnGNAg1Z9M4jSpknVFuRx1MCCorrhwCQ5I8a2HYUKpkcnuSM0kMkVyxAqmLgzhaZCxyDswp4+1B9hkCSMTKhoq0mRxTxHcvhZdQOTTpCp07ruYOCk1B+Vl6uJ5aX/84TEUBvSBjhcwYYBw1Ydn6wQOI7M59jD6Lr1Tf1q7uf9zv77uvSUTCL/TxUWIBIqEAi2dhkMfblEVcghMcCLJGGnmElIpVKJ5MxhC2lCDKjIxrLljCLpmISYaP0yKDJzMwTafazNg/KRtemQe9UtjR5e7pkIhy1nNkwes0ohpdRLXOlNdKzDZlpNToz5bJS9XTqjITdi7mGuCnhT3eteu8pzr+HYhPtmyHouC7aMpM+8tflF9x1tj623WPuy70r/84TEkyZryiAA08wJey2SvU2g0kJx0rg6ylQmvK77bQ/J4zSS+U9oJdG6CN0Nqau1qeseSPxUKJpKqsNpwbVgu1CZR91GUCOSmdJKoMtoEU2kMriiX3bmqOz5nMNzWb1RNXJn2dvwQ61kEFU25Iqf6mqa0zBePthJ5JHEp1J1lOayBdJDslpQiravOI8bQqp1fgpqkTTiNmVSq8hayijCzjbO7f+Q7EfE2gQy6/n5Ve4sxNW2e+T9jUp6tNaa01r/84TErCvb3iQBWUgBe9HlVXS6XjYJRu91ar2PhsJnIlJp28E+Ldlb4WnQfLJm8x60HYaOrGdOjmtOBfdm4QF19l0zhLFM1gswsEAgJsglrN31V2iOaLB5lpMGpi0aTE7apD7nkxGJtfiEUMmIYzkMDFQ6MXBhYqaiw7MXScSclk5HLN0zEPhklmZRaYoBQNCYsC4Edt5nvjFPlnL4HsU8XeFgwKAhhECpRoAAEH5TTRR3IZcenwzt6///x4TgoAD/84TEr0lEGs5fm+IjYE3LcebWHcdzJFAlqr/83////////7txeNy+pIr3Gdu/L0b5iizysfdzx7Nwz//////////7B7kLpPhiQU85Xtyzefdy+W0demn5ixzvP53Df/////////////////+eeOf17f59/////uesKkzG8cpBWxr3ZIQgAq3r7mbPsimNDq0ja98RnjNV0JPi2FbmLdSAXcndsVICstw7DFP0XULNWnKoM1ZN4ni5y6zK7rSLa0X/84TEPTd76s4X2HgDjWkexUyXt7Oo9aiWxvWKTZvG+Ir2ipMqEW9OPGxivhrtM2PKr00WWe+K4+d//5c39GXd9uO8vY6nW3jAjGd+dGn7HalKfFNyv6x2pOsMZxd0fqRte71rsDG/P+CiULVLChTKzw4h/v3FEJxMwUPXV48JURZ6T6r/vOKYzSld/Gt31e+KR4cd4/jvGBwY2NHm4aZxrhUKiWFaI2PGRrfx8ACnQMcco7iU5cbO4lFnwDEe+GH/84TEEh/TvtFOwgUXRaHM4ixz6wsWc0zaduLLvYLyWZx9Vni9A6mdWT8DuYqL8r9MQSqUqofyb5T74fgWTDl7Kji/U7lv//vBakJFHcCIQKRkGzdG0epUACo17CaL0UZ0BucaktDk5Ue1P//r/zJYz9ogFGBOGUmupyqALJ4eBgebQAKcNLBTy/UBiE0FgyIlUiJkWUo2GRIY0JEocby7AaQRvMGbQcWNaAB2aUTDQOShhmdCNLaOoOSAchwAKgz/84TERTXDtpSi2MvlEGlEo6VhFZ9V+wu/aVgxgFWDB9XskU9Ab8TMlVxDoUCzHARAe6JdVf8AsphUfaS5N+kYi88VZy0+ItabNelCrJGmKoBOvi+sodlgLYIctPND8tnJf+s8sv3zm/58V9rneMrMr0khpMtb8kFiAgIOwoGZu7Jn1kCTET0om0r71/b//8yO7GM7mOdREOCRjEEVqWTBa4GqoFChWtHACSZJI0liIhRLSAReH1ZhR8mpmMOznAL/84TEISvTxqik08sxPp6kyV5HFIULMoYEAE7odoSqwsyoqz1wJg3JX+EcUTSRm7c4+RL3ypYHTCywG8H0eEsRR3YU5MxI5whKaHirNZuUbgriXF4aj+U2oKhV8FOiwiJB93M2+/51YzFY6mYxj3MSqJK787I7OZFKh1K7PpzLV6E7fRqps////7OymVDs4kNQOC4OMBRJhO03pargsAqJqScgChQEit0ojLpwwMQihQS/VYECJiOCqYFaGqFuToD/84TEJCizuq3m0kWFO8+BYIDwSUDg8z5NhzRTANndlyPLkfMtr2s3bfzMCdqy239bPspo8dvrR2lgoNi0Rcm/2VE9qjsIiHcLE+qokEQrIwiKvxVBBY3wEYln//8+zmM6GVyod75X1zkldDIhlUpH7ad1K2ZqLVnYzXKrJN///96NS8hYoJQIuVrvZoCQAgu5ZHM0gJQFbO8AUTgfn4A5HIuQjSVbBawBC8N4Op3cuRks9QDZLQVpU5gFKZR2MOj/84TENCCrpsIWegUOx5ybe18m5Y68Oh/NfeYurI7bsoUTctlLUSjnKhy//marXmqXLemVnKxstSyiUmPIrKXQ2bKZEFVsiZnoZDGNm///+5ilSju0yhQEGgq7VQAZ9toIgYCnR9ZxryAKZAS0ySQKIxA5YCDlyBpIwjwsQnQpzejzCS7Ldn/gRBKtBCovDSXaR3pLXsWqrPCRt5WU8EtIwkCgQU+JM+fnf1LJj2gMSxq5MhrG1omiVy//y/7/n2r/84TEZCGCdoQeyYco/1Snf4zGc4zkzMVLATIikhEsRXHWd/t/+SCoLJERIKmCLQCCeuNCMEnUBSB53wGnFpUbX5gBwXyftwUjmHpvgQoYIOXqDA0MTknsbdt24VTOrEI5mdBAlrp28w/+Y3bxqosYkDJVrv/2NVnr5NQEYVaIOCvi4Iyw0WvVDLhO8cgsHRL5dNEmoq7X4XgdVPb9FOX964pala0sqqQkioZgQLJesHNJ5I5QhojH13gQECEUwNL/84TEkR0hjlxW0YcMAespQOol+Wzw62RnSWqrVnAZKNRZB5XQwkDAeFcsSsNzhAnUAiiRNAQHKH+WWTKhr0FD9RICAjj0KLxpZZVTCIfQaJQMB3OpPHjRUEgMtQVys8yVWZuVBu+9KK1BpWp5IqdKnRKlq2tAUhmlBAixAUyd0qAYRtgald6OFldC44dDhj3TNQYL1GropQY6C71NHrV6o0xFAKRYANQ6gGoDWC4UplczJpbLdFaa3MVFM6eL6Jr/84TEzyHhZkAMyYcAT6KzE6VWQMJ4tGBqaI1mBXTPqPIMYq3WZEWQWjorOrSWYrdl9F1rMnc0p6KSL3VRSOLprsyjR0aKaaa6SzjOcdBFbshTQdSSNN0zq1ZslSQWSYyOeVSjHxhwcmXGas6UBK8X7VNIM///SgCAv4BjSQgxEZMdfjICExMbFQooBTAhEBHLWhpVeYwiLMqNwsMg58C5KaOWg7RCQ/ItskyHAjwy91UC+42y4TijBDUmb3kKkTr/84TE+iwa0igBWZABhZNAtHGLj0vZPtJgu9E/isolz/4uLZjN+HZVKY5bf1+pQ8MfhcAQ693X9stNjkPZO/C69+apJ6GYafy9WgyD7kb7Dc3LX0uTUai9JTWbdm5KfkF5/N5Sybnq+edupUpqsrq4bmY1W1GKnatmw+lSxY3S15/edSaymp/GTYUkixpqaU0tDjzlm5jOSy1rkro6t2/zc9NRXt7vaCpK5uryznnMy3Okpql6zGuSuWz8/j+Wv5n/84TE/EgkIhjLm8gAYS6mhinr500PVIxnGY3S5Wc8+/lyQzXL2qt2YsU0xW1L7/WxSpMEAAUKjo8hULXAAEDTHQwJiY6NMiXc5RYidF7RqEa0WWwQgMWDWKcTMdJUZkKQAAgQAbxwTCUZuhp4RJsjhkw6a8/fDG4BBKboME1YwAZbjisAeSG3Li8BLdeCHmiK6gWKxGjvvo8k+w9l6Y8Pui7sVpnAgKVzMw+7BJZDjX43D66JVUlUTgl4YVes3o3/84TEjkkEImG9mtAAxuUcjFI88owkz/yOUPM4UtbC3V9GkR6np4zDjL1sLebSLy2kwzz7hhzef25BCb8ouU+diI3J+xWvYXblmtYxzl9Xv4f+GHM+4S/v7zl1WHaKCaZ/onAENONSWZ27VpYnXj0IxiETeS/NSu5Xmcu2MOf////vvP/////Oxj/Na1Y5zn9/////5XN1Pocpfall3KEal1LbYFAALn/kjj7X21S9FEY9STGhQgAn1fmJMGRYgN7/84TEHS7btp5f2pgAmRFu3ArPF2y62miaE2WjWESTLOPlSkSLRXLxiTBFFsak+lMElolYc8nzo5ArcQTJwN+AOYAwMBQAdOAAIDEAG2AjEZYNWC3jvFADQIcGpijBa4I0C0MW4G1AFlAejD7CyMckL3kHMiZJcnFudN6SKm9B32stS19WtPUh03uXDTTQ7bf003smn2vuzqun/Uv22/q////7fzZmMz40QW2VAgJ8gGNOX90BYLXNXggdPMvKsNP/84TEFCs75q2ey9DOLihQSR74sqTccMKKlEzOfIDIXVh2xFf/YQ+noUG7QF17xD5WtdiP2UFOsBYTS8xCDK9zFQYaLWopaQs1SPzMf7SpapVMkjTZPGh1D5ltRGejMICiBMimOImBqmaXX9Y0oZY0iJ7ipa3s9K7udpu7vxk3OjPXc6EurnktA1FtibtUtlVj4KWqiRrOOQO4CAsIyTmJOFLPzx0kA8BylN2tETE1QIBgIQAh3We6eoO6qFaXPKz/84TEGiS7tphW0wTZ/5eF1GqAgGadsHKl4DgPE4liSVlziGsHZQnfRNtP9eBtGwh89aGlnWjsgjrCgHR1SzK3PZW8hGyE88zC745nurob/Xmp1a5ZH167PR3LXoiodavebYszmM9FY1DOj/+ttdbPo8rGVkMqFa02lPo/yww4MSMlhHGuFQGAFr9LdGhUbIopk0MgYgmO2Oc/WgkPhkEmFRGNDlWFUqsTDXkRuAsj2xl45I4NR9UYUEYK7Bcydn3/84TEOi2DJnQW5hCc/2/h2WTEuyqXrVuN3K0rn71SGIzioOChlUbCEJBbEmEzdw3GpMKexqou55Q01lhHgVMMqHm2/+e7/2gziK4mImPf4m7q5cgwgiUMEQXDsoE0cRB7lidaIO6T/5m5m+qv//xvRgd7CGRbFxFVNi9Y9YejwEDATOCLLJ2C6gRA0SZdxAdEzZVgeBh0DMZoS/a9F9sUlMrVvir26Gvk4dCGqQVwc6aurnTA6x05mLWN6X1isaf/84TENyQzIpTW286eviesd6nIJwhvHGKWhieknzbfzkzc72PcuKzHrYw/SiVXs92daIcfbW+vZWGhpMflCgtLmAuUfHTXHxxzztF/7P/9N3bLliw0ITH9Cxwo4xFgQF1Ko+CglL5BBsA0RFZQiPQ/ZGgwwlnM2pBZDJQ0yohLwgoACBhe1mS0tRqkfhlynASqHABRVkryt9UjFuchynvS/C1asX7Uol9iG5ZJGvsAEQBiXeEYIDgdCc152b167Vv/84TEWSZy9ogW2M+IeuZcUutwjI6zDKcp1Eiv+ed0JRRQvnZ/9HZUHRuNzXYuQICEig4MsPi1mTM//1//MmDzvImmT6bXyQlFz5w4vmFApHAZIm79bWDRJyLBRotd8YfghchMR4mIcwhjDChvUxakN3jEGPIwnWpjjJ4OBCKazfLzUkCm6SK1gp/jP+df/xLwJu/h0X2eM2oePwc4h5e2BrZ4lI+tQ39ohXOhJ9uqLIX/9blm6qQVaQ5F2W/9X2b/84TEciaLysWew8rfvV//IqeLkal6hrhwVPvIk4gNdCnK5FdjuVqXzFUTFwHD4uA4uNAUk6oMWyk7lVITs1vgzMTjgQGXqzFu2g1Fm8lcV1JL+ZanI+3p3erNbu0vWhy7cnmheGMlcoKB8EVguvMKE5n17a3/TfL0nbUcejGkwaAgO8KCkMEiyK/5MzPMf/z/8f/////9X9cVEfX3XVDb1vSIXGp1/8/9S8LvCFGyMVC6EAWU05Q4Lc4e8O5RkC//84TEiidj6ri2wxDeC3ETx6fFboWKYclIHli4LfEVy0oAmUAALmlvriAFi8cIasqMarhxbRGPB71qsues+En0ijNd35c958xvjfk3qfW0JhpAJ2ZdI+RieWL9jZwxGF3tt/k8v6PdlGrGBKWOBNzTEfbL58z//9Ke7qaWRSBg1Phy7vJ4skOsRzBtIWCDQfB8oCROPMBFDXkFnG+uQQRPgiLCV9VMQU1FVQAASJGSCR/XPvJfD3UohHIeFrJGz8j/84TEnyDKKrGey86crMHcFEiQuQRDuJ3shz8pO2ZacmvzX8f2pMoFyNMGQ6NHVarXdJkBWbqt+rt5+rZEMsroVwIDkFMp5X5SPJ///6+yodFZyjoeUxf9aV9bqX//76pqlGoRCLV3FqaH0nAeu7lqHtvPoQcADANuCBGhShU5kxmZOBuiaqTlY6Igs4AkafaCgOyeVIlRtnzW5+nb/Ou6luCb+EXhykbhemHufxrqEhYifgGwFhH4qa4EKaGs+Xn/84TEyR8zPsL+wwS4NeSIVsFApNsKRnZOyqNxyHYZh6tP6s1LF+fqValSmsRG5KJBEoFWq8VlYs7PySrjOZ4FMcl//9Nun6Vma7KSr27UZLUVWamhtbUc136qhnY5WBFkHBmYwQUhXcEPAcKyjYlTySpFNlVCUKUWASyNEMf00uwAEjDBTdOzDqi75oQgQWAw8LilVINYi5cWoIEpo1IHlc2Ntzi8JZTFGsP4pgDQZKDT7BItI1xQoJU1LjSl8Gb/84TE/y0rdpTs3gTcilLNW8aK1lhxcRNRH1eTgMFjrXJyJTclq7VVLHKVI10TZoLJFIAmCQWHwSInEpLh72yeLy4SJneX38uFp/8miI7u7m446DEkiTTJOZtziRPy+ehbizr+fkq6CxwFI56v6emgwCDvL9M1q47Ho8eyXgA/ABTl02v4pvF4dQQPNJmQSKngKx9EXze0NQAiNGiUci1aRjhwAny1KDl5poQ3Nw8yx5GsLzTHrqEuMisNAIjr/gv/84TE/S5zXogE0keFjUASqfrTsWlGL6TzySpkrSWTr1gOFPXDj75w/WhExORPOpLZdYkuo3G3PjrE1NmgzzhQK7DD4IlkCQdPw4AKBNAcE0q/URU88dd8Jx3NVMvfE3qKITjQ8gGhoN8G4j0CwaFxDEcpWiehWN4enp7r19v3nW8a0OYxcfmFo9OMhwvJC4dLnx6g2HsxO6iO8TR3QjU7LaaXqWYnqdNOrrOLt8AYAGkzaa6qkZEQ8kfCwUIUQlb/84TE9ji70q2eyhnNiBD6m9QKmjfxQgGuYEqhK2y9HoMXr8ekvK2KBHJUEsQY7yXE0u0ChgcvAQ4aJCwRb+1VmsxN/nfkDuwK98Si0RilHLW5RBn0fpHkh+WQXTzyklsnV0TD51h6nPC6dHkZTcGJCbMS2DepqqVlx4/cK8//7M7s/s9RtG07pVGepzzuL0chx7sUi0Iqk9ko0iu7O2un39Vb9DXrZ3ctGQ6CqqY0hWkdigOxCDwBCn7tXfeo6QP/84TExjAzwq120wuJcbtTJIXI7S+TAGaY4wAtBdcvW0aTZMVXRBMwNLuH1VUSKKNKVI3r/Z0YIAQguFnoVAcyGgmBkBwhCETIUokplAkkUtpBCLZgXhGEEtwB0ZrlhW1Wujfido22zRlIuUIz7yoZB+Qh8ZGYNz5cKACWWl///+fe5ZR84UzNeEW3qICUGLcndtcxiv/Ce0Obok9/QpTm+XXn/+e97kfW3cTorXcpFhqOBWC/u7aAAAiYpWlj9hT/84TEuCu7rrAEywcxKHTep4REpIRyH6TFJis7Qmo4y59Ybay8uLdmHSOwpUtWWV38YdF2NF0nfnqBrz9XotW4wJR9WCXaF86bovvRWVR1Y05PctXp1l2Zr0ztZ+swHy4xWHw9BU2wDh0wkLLq3+np/fN0fcrKKqKlFRgecKh0sIiv2OER5uKgrdAV3QEyx6VEQNFQ7SJQWW60SygOfVOhwMchDIwBtzDj40IpKCRjZMHCIBVZaMEDwMJQ0+pdRNX/84TEvCW6Xq1WwwswGnSK9V44FuNprMgFkqzWOBFNKHsrNl5Cc4EjE7xiGyRGVFP3uluEpiZhgsMiEZzAdGXW6vpRnVFUjnIH2cARdyspTKZaIqNtv+uqTCw5IuUoWJCxwUSQQcVIVEP/9C3t/TETSCZHOyfdfoYbFnId3FVnHMUSZ3C4WKsxikyAAIKdyolbjLtc9nYXgHrcEq0kUF2pJCFnG5lw0g5W/jM4P3E5Q7D8MTh+aUaSIbwE1QkAHEP/84TE2CgbepAO28q4Ld4ImHI41jhhW49v0Qx3ypUc0smy8+OX7nO6HPkbyEqc5gB7MOdRzOQjVOn0//+1baHnDCUFgCBCju5DnIQk717uqM8nd662X2+fOL7khTDFCBTnY7hwwAAACkJzyEHIgAACKgYAQgbl7wCMpMlXCYKCwyaOCDRIXGMWBzOxYHBQyUGuk5nhObUyHvIQZxBA2YGakyCkUUEJMLlpjFiAgF1HTHyUHHwySgkdMzdQAVGAjhj/84TE6SczzqVOywUPUKBAgmyW3QFNTU3QuWK3NGxt3VaQijMwMnQpNWx1XCch1J9gClCT8SaOmGnA7DwsKgicdVqbX4Cht45FGXragqduMHqol+y7YqAMtUulS62M2IdfoGh4QPNX0n3/fzt+ah9ul8bIbtq2tZSlnHmTjw0nySLhAE4P50jmZoamgeLie9v054IWWF57r/NfXfaxvl5lkXshVnO6AW5Ql01WgbfEHprDR3z4neCIwvL9o6I3ECz/84TE/z87vowE2s3J3HPg2QmbjDCtU6jIM2KUbx5hmBlqB8uFqCdyqT5dlEf5BWgzS2CZJZWMSqeyeCjSjQ8080NmTtT7q5Zr4a0ZLpLiD8OWBSFBGooeUaMlY7NK223/1/1bbajojSCSGAgSgJCKY6iDCyOpn6GkEoFcAouVCZgmGq9rFYCNEZURKHySwEtx3rVMQU0JDcvykQpwyKnaK/R4NeMIRRRpFh2UsFUadd3WBTESfF1J8SKzcnFhR5H/84TEtSHiusQ2egUyJzJjptDZma98bvbd7Y8W89GNjXVtkpbT/JqfD8cUz95bOkXypYxwFFw6woYtBFhCwgU4Ra6nSz////fe6GOjiOLoYTMgq8X//IRb+lTPUWcY5x7Hp+yOpHVGVhOLDkLVMJOtf3/6JQC7NJHmAlSOAEKB425ChohAUOmexohSxsWB0UbOrC/XWassd7RZ4ycJTBwQMZCIBEItuCgTAMGuJTPk/0/HL1SW3ZXSTU7Gp2JyGGH/84TE3SQzWpwO08rz+YusOthKpQNKxbSdKCwKDZgcAFpSgEI/QTUo4i/SK8G3gvGhUodHiZ8+e5aS3o060LB8gHyRp9CRQ+r7W///vVprHjZwgoDwSh8JjhQKTjDndvxxWP//RmPHnKv/igKBIHgIJgSB8FHDXVQ4lQSCpthRsKhEXEJo5fMBRTLoTKCkJplQ44INDLMG0OEANWSN5MCIgsXQzM+nMsFHAYVkALYu40yo4KUy4tb4JBqBMJZs0CL/84TE/y4i7oAG4w+EkDx+RvxUhyVQ5DdaAJx1Hrgx42PvS7kXZq6d173OQxdlmbuxf2XwPnUqM7ftua679PD5fxkih5hwqv0v1dvvPyuffugm+3qSWBIOB85xMxFOjk/ar/3dfloaVkNQ0rEFjDEEBxBST53O6kWd9JzK96pvPVIsvcjUTKKommGyDkCqUXLCigohKGX6gogZWMADB4NAYAIBgUAYwKGMbhSDEmEMSUxpgMuOAxAZqIlZJS1yjwD/84TE+Tmz7oim0VPOc1NEClPgTYw0RJABjVzjQ0DVaVvIgiURQhl0AFlBkh4LeiJvvH6+HKtzK7apb9q9lKrFWL3I381nVlldu8zm9+D8XZuzUoOwXYlDsxFznsYezBnjiv2/cVlkfl1eaw3vTAUURyudyUIV7bDg4qkdYowgom4wdOisv+q7JNId0Tah1SXNv70rtSvzW/avvt3mqyLGPEDTArHRQmjklHFcS7YVoAP7b4PctzeFdON9lU9ISpb/84TExSzT2qgOwVPT0/F2YyaRosKfRrWqm5drCycp8noPUPMYhqKNbgOG8Pq8JUQ+S8UvD4huOPIHss1RWjRWaoPKAyx4iiGIzCHZ6jWjCFQ7FptsVOAjKS9f/b//vVXU7kdCt7Il3lIydGUl69XvafdGkRpG70U5CmACscjGEBzMABRyB3VhJ0xBTUVVrSXUpygCHMOCou1h96B/IqwxQFWBE0LlKghpSfODuutSL+iTrwQ8EbZFDS9n5FSs0c3/84TExCNDwsC2egUxcSNw5K6nfMwPId2V8TZx5d1bZa8EgzKjSEO0CqD8W3XeuyNYnIpKfEYKSqAwQRGXFBkwjMrxlO6OZXVafzqQrMt+v//2takqI6LW/vWjv1p1r/oiHzX2TZWVFWxwTwY1oONSgp7/6kxBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqDrntkMxYIg7FB6KtsYhmW31zP03FyVSx5ynVzh2OyGGcKWmpYZZy5LuymKt0LbMFhqL/84TE5SYreqgGwwUx0qOj5c89fq25cmPjK7CslME8QkK8rmlzVvrW1rWta18aaXAkqKoNRFYqyenJ71gxgrSt/+gUpW3////lKVkUokrZilarFylK31/WYxjGAjGVDGMb7/8yGcpSmSrFYspSltmKJKJcmsFATNDWsxKpzD+iMPtwHG0wAVQKGTEQsFQWEAUwMLgMKh0Cl/QsQaGqJYcQpEQC6jQkB6XrgNq7j6s6TlFBI3A36aBaYLnDjagVf6j/84TE5SYj3pwOwwUw6uFqMAsRf1zmeL6TTTvewtwiGICJLBCWbiEoACuRnUI3+uK9qNqRVUZYAVEgfB6IgTkg2kRxjDVOKGksJUWhirGNgZY18ZJEPP/8/3f//8cN/1tZJENYwq78U+sWstBofMmwMSc8N3XU1bqMIms2+gDLZ3M3yswaMzQBMKGGm2Y6BYGEAIAYGCBaIeCQWArEZAg2rGu9QFzxkT6vYryXUsSsUTPgdJ8C2IICluviDW3dGCb/84TE/y1KclQC5hCeIUUvm5qAaFsEPw6prAbLYEJQFokToxAkHUsQqzlrD/H3e/STrWzGysIjbLxLITMPd6CSI0z3W5iFrJqhIcXTJiBDO9+eZ+DDoegVzxk6vf9/2NlGKa/2md/+aJnwoMGRF3Or3/Nn/+0xc5TkHRPLWo2vCTuitNFh0y2HjDgOMigIwWFCIZIiEQKYaYCCKMqWCabIC+IyAi+AKD6RiKMOqESr3JQVZanCv5Q8wMAQMIm1TFf/84TE/Cwx2kwE5gyd6aovZ6p2VMWbR/19ZrfS5IAKmAoWiKoGlYuZnrYUmdsNgWvVjJ3K9x/3bQTFKv8IO6a0WsxK1mhnDOqgSAHWEMekudiVEuSh2mSgpDqNrneunvnPJ7orNR1d5Gd371FCt9RcRMYJWirKjUwDQ9CGVREedSOVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVQCCrcjbQ4nCYqUI8GbcGZJIGwZJ32l0kgbCYdF6H+idBkVCElhFKKf/84TE/i/S4jgA4kWICSIRCoRgBEzkVsxdqq8bg1FLUKpKhMkRMKWZkRM/OnFa06V23ZAqCNfRjp2iWFNf4YMYUc8sUHPP2VRJqD8Kenin9KGNWLnK2lgZik8tE6axo0YFm1PI2CJSkMEo0wYF5GojQxZINExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqocbpbrG5J1g0JbuABoaxSj5cn/84TE2yO6dkhe0ka8dDU9euy2UzuhjOVtZwEQcKAuUvy8kk5V45Gc4Ki0y+V/cV+cv8lZElTVczJGnaeS14xqfxvZFYKlg8eOlXYqoKg0JALIVubJFWYSAqahK7kh5vvWGpYFq3DYGEqQ6VWHlGhuHS1d6UxBTUUzLjEwMKqqqqqQ2Z1liRgegARqiD7jE+XDkfrQk5MpZEkbwVSXb9qciUk+NTyUuac0xKW3ORLR+HJEUaa0ZOSNw713ypzfLU//84TExR5Btjz+wIywP9HWRK2dk6Eq03K7fZynzovmkYJVpqUonJgGAre2y2vLTMU7bP+zNWicl6JaRRaq9blPL5M+tlkiyTzOU1FpdyMb6epbfs5Wc60W2Z01FjgoSjTFonJTlPVOj/WvT+tNRYllV601FUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TE8ilsMeRUwwwlVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TETAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU="}, {"line": "महावीर, तुम्हारी तलवार में अब वज्र का तेज है।", "length": 3.906, "jaw": "9999999999559999996321000000009999999999999347998855999996889999643998453994432477229994422999996435799432100000000000", "src": "data:audio/mpeg;base64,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bclTPe/EEUr8u8museTssfyTSz6CljLSWvzM278ASxaCyoYduzRyIt1E4ZZVA1uVUlSrL6bHJr8ecGM8l8v7jIql6PS7WVbGRymmlPcP/+auVKSLz8fdiDJqV47yy1vHVWl5h///7wy/8+9wz3ncwlkq7Z1ZtSjuv/fP1VrU3d2cJmM73z/y+7Paz7lqtlVvc/8uf/////////0tVVkAAAFqGUCZAHLAEZAI9bckxzT/84TEEyxCtpRVmXgB715mdyzoCDmYU4JPy9gu6+Q+UwaZI0fDVJcSExlk6x6VOzl3GRiCX0FEJmFYASAN5BicH4W4Ictl+FyD5BgnSexzmgyJcyIafc2SHCZo9bMyHFIJunH0d5smCci1fx8okTEsPo+3Alg21rf+fSlN7/tv1rj///61fGL/f////+f///////84xDgYu81aJEn+/D4iBcIf4L//4MEgyFaFEEAAodyRtgFvGnPnOTCti5RwS2H/84TEFS0bMph3mXgCd5li0h8V7XxnIvYA2grggqlO4u4YZOx/sUWEvvmtgKVUMicKp+SghJJmYnyXcl5VJxKM8ZknnnrR8xZo9gQyXv48SmV5cxXc81j+X30aSlU5Ay8mxumol5q4p82hQ6a/7P5nPdfnybhT01vf9cWvq3hV9swK61T7p+8rR/nWt/O8fdPX+3r9bxDpnGaxYTE13v9afw7uFKR8dWKz///zKnmC2lXEyy02Ed9/7Yg1ExYEgaP/84TEEy0DKqJfmXgAgMhuQ2EpHcTCUqCxosm/pEHF0IpdFXRpIYoFRCfK6C9JSCyV8aOmpXp+izNoroiwGkZJyLBpotVqp8pTkLFizFBYT9TioeM6vhyzVrBYYyGzevsdDB4mK+yGsuI38bbbFhQdfurbxEvPnxdYjb+P///jOcbxn///f+tR///nFvjH/+7Zrj+2asMK1///r3vvH1TH//+a4tb5gg0Lf//8KholJqxRNgoGJxKyOBsABmCuFDz/84TEEisC8pJfmXgCviy+UvYZkSmJk80hdA+wRKsUcNNJSNlGgmxajtRpvMEGj4estWeDBbie/yxics4tZUYTyibjqgq7TzG06CcRrEQQiE85KVTRjtjOGtUoAuHUeotjGe1i5Gi9UsWTUWJf63y5yMisdTUvMqsNT9lli4rH99Yz////r/W//81xquINd7//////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"}],pending:null,active:false,sets:[],
 limit(e,damage){
  if(this.active||this.pending?.e===e)return 0
  const n=place===2&&e.type==='lord'?1:place===3&&e.type==='keeper'?2:0
  if(!n||!e.boss||powers.owns(n)||damage<=0)return damage
  const threshold=Math.max(1,Math.floor(e.max/10))
  if(e.hp-damage>threshold)return damage
  this.pending={e,n}
  return Math.max(0,e.hp-threshold)
 },
 begin(){
  if(!this.pending||agni.active||story.active||defeat.active)return false
  const {e,n}=this.pending
  this.pending=null
  if(!enemies.includes(e)||powers.owns(n))return false
  this.n=n;this.boss=e;this.active=true
  this.view=this.sets[n]??=makePrayer(n)
  document.body.classList.toggle('brahmaCloudPrayer',n===1)
  this.savedYaw=hero.body.rotation.y
  this.savedOrbit=[orbit.yaw,orbit.pitch]
  voice?.pause();voice=null
  clearControls();archery.pending=null;archery.zoom=0
  arsenal.resetProjectiles();rain.clear();thunder.clear(false);resetMotion();veerGait.reset()
  for(const b of bolts)scene.remove(b.o)
  bolts.length=0;shake=flash=run=swing=shot=dash=chain=0;impact=true;notice=0
  story.kind='prayer';story.active=true;story.age=0;story.overlay(true)
  const ui=$('story')
  ui.classList.add('blessing');ui.style.setProperty('--gift',this.view.accent)
  $('skipStory').hidden=true
  this.view.anchor.position.copy(hero.p).multiplyScalar(-1)
  this.view.anchor.add(hero.root)
  hero.body.rotation.y=0;hero.bow.visible=hero.blade.visible=false
  this.phase=0;this.elapsed=0;this.started=false;this.awarded=false;this.text('','')
  tone(196,196,1.45,.13,'sine');tone(293.66,293.66,1.3,.095,'sine',.12)
  this.animate()
  return true
 },
 text(who,line){
  const el=$('storyText');el.dataset.speaker=who;el.textContent=line
 },
 speak(){
  const line=this.lines[2*(this.n-1)+this.phase]
  this.line=line;this.stall=this.soundTime=0;this.fallback=muted
  this.text(this.phase?(this.n===1?'ब्रह्मदेव':'वायु देव'):'महावीर',line.line)
  if(!muted){
   const rec=voice=new Audio(line.src)
   rec.play().catch(()=>{if(voice===rec&&state==='play')this.fallback=true})
  }
  this.started=true
 },
 step(dt){
  this.elapsed+=dt
  if(this.phase<2){
   const delay=this.phase?.73:.42
   if(!this.started&&this.elapsed>=delay)this.speak()
   if(this.started){
    const rec=voice
    if(!this.fallback&&rec&&!rec.ended){
     if(rec.currentTime>this.soundTime+.001)this.stall=0
     else this.stall+=dt
     this.soundTime=rec.currentTime
     if(rec.error||this.stall>1.6){rec.pause();this.fallback=true}
    }
    const end=this.elapsed>=delay+this.line.length+.16
    if(end&&(this.fallback||!rec||rec.ended)){
     voice?.pause();voice=null;this.text('','')
     this.phase++;this.elapsed=0;this.started=false;this.soundTime=0
     if(this.phase===1){hiss(360,2600,1.16,.21);tone(392,392,1.7,.11,'sine')}
     else{tone(270,940,.93,.13,'sine');hiss(420,2300,.9,.11)}
    }
   }
  }else{
   if(this.elapsed>=1.53&&!this.awarded){
    this.awarded=true
    $('story').classList.add('received')
    this.text('नई शक्ति प्राप्त',this.n===1?'ब्रह्मदेव का ब्रह्मास्त्र':'वज्र तलवार')
    for(const [i,f] of [392,493.88,587.33,783.99].entries())tone(f,f,1.23,.115,'sine',i*.093)
   }
   if(this.elapsed>=3.48){this.complete();return}
  }
  this.animate()
 },
 animate(){
  const v=this.view,h=hero,a=story.age,p=this.phase,u=this.elapsed
  const {god,offering,ray,source}=v
  const show=p===0?0:p===1?ease(u/.72):v.skyFace?1-ease((u-2.52)/.81):1-ease((u-.82)/.51)
  const bow=ease((a-.63)/.93)*(1-ease((a-2.38)/1.62))
  const fold=ease(a/.78),receive=p===2?ease(u/.94):0
  const part=receive*(1-ease((u-2.7)/.72))
  const join=fold*(p===2?1-ease((u-2.76)/.71):1)
  const jaw=this.started?Number(this.line.jaw[Math.floor(30*(this.fallback?u-(p?.73:.42):this.soundTime))]||0)/9:0
  pose()
  h.chest.rotation.x=-.23*bow
  h.head.rotation.set(-.41*bow+.19*show*(1-bow)-.14*part,0,0)
  h.head.userData.speak(p===0?jaw:0)
  const center=new V()
  for(let i=0;i<2;i++){
   const s=i*2-1,arm=s<0?h.left:h.right,glove=v.palms[i]
   const x=.0395+.123*part+.13*(1-join)
   reachHand(arm,new V(s*x,.456-.046*part,-.475-.091*part),new V(s,-.92,.12),join)
   arm.hand.visible=join<.055;glove.visible=!arm.hand.visible
   arm.hand.getWorldPosition(glove.position)
   glove.rotation.set(-.12-.49*part,-.04*s,PI*(1-join)*s+.98*part*s,'YXZ')
   center.addScaledVector(glove.position,.5)
  }
  v.dais.rotation.y=a*.38;v.star.rotation.y=-a*.06
  v.motes.rotation.y=a*.092;v.motes.position.y=.2*sin(.8*a)
  let from
  if(v.skyFace){
   // The actual deity face has a volumetric surface and a mouth morph.
   // No jaw animation is applied to the hidden original full-body deity.
   const sec=this.fallback?u-(p?.73:.42):this.soundTime
   const k=Math.max(0,(Number.isFinite(sec)?sec:0)*30),i=Math.floor(k),f=k-i
   const data=this.started&&p===1?this.line.jaw:''
   const sync=(Number(data[i]||0)*(1-f)+Number(data[i+1]||0)*f)/9
   center.y+=.10
   const blessing=p===2?ease(u/.35)*(1-ease((u-2.17)/.74)):p===1?.10*ease((u-1.8)/.8):0
   v.skyFace.update(show,sync,a,blessing,center.clone())
   center.y-=.10
   from=v.skyFace.sourcePoint.clone()
  }else{
  god.root.visible=show>0
  god.root.scale.setScalar(1.47*(.73+.27*show))
  god.root.position.y=.38+.065*sin(1.74*a)+1.95*(1-show)
  god.aura.rotation.z=-a*.18
  god.head.rotation.x=-.16-.05*show
  god.jaw.position.y=-.125-.043*(p===1?jaw:0)
  for(const [j,o] of v.spirals.entries())o.rotation.y=j*1.71+a*1.14
  const bless=p===0?0:p===1?ease((u-1.15)/1.49):1
  for(const {s,shoulder,elbow} of god.arms){
   shoulder.rotation.z=.45*s
   shoulder.rotation.x=s===1?.4+.68*bless:.15
   elbow.rotation.x=s===1?1.51+.28*bless:1.16
  }
  from=god.arms[1].hand.getWorldPosition(new V)
  from.y+=.16
  }
  const fly=p===2?ease(u/1.06):0
  const appear=p===2?1-ease((u-2.42)/.52):p===1?ease((u-1.74)/.8):0
  center.y+=.46;center.z-=.19
  offering.visible=source.visible=appear>.002
  if(offering.visible){
   offering.position.lerpVectors(from,center,fly)
   offering.position.y+=.34*sin(fly*PI)
   offering.scale.setScalar(appear*(.83-.21*fly))
   offering.rotation.y=1.64*(1-fly)+.27*sin(a*3)
   source.position.copy(from);source.scale.setScalar(1.6*appear*(1-fly))
   v.flare.scale.setScalar(1.27+.19*sin(a*5)+2.55*ease((u-2.24)/.51)*(p===2?1:0))
  }
  ray.visible=!v.skyFace&&fly>0&&fly<1
  if(ray.visible){
   ray.position.lerpVectors(from,offering.position,.5)
   ray.lookAt(from);ray.scale.set(.028,.028,from.distanceTo(offering.position))
  }
 },
 camera(){
  const u=this.elapsed,p=this.phase,aspect=cam.aspect,tall=aspect<.92
  if(this.view.skyFace&&p!==0){
   const k=ease((story.age-3)/4.27),d=Math.max(8.4,6.45/aspect)
   cam.position.set(1.28-.32*k,2.72,d)
   cam.lookAt(0,3.32,-3.1)
   return
  }
  if(p===0||p===2&&u>=1.13){
   const final=p===2
   const d=Math.max(final?2.62:2.03,(final?1.87:1.54)/aspect)
   const arc=final?-.65+.22*ease((u-1.13)/2.15):.44-.37*ease(u/3)
   cam.position.set(d*sin(arc),final?1.69:2.03,-d*cos(arc))
   cam.lookAt(0,final?1.83:1.94,-.175)
  }else{
   const k=ease((story.age-3)/4.27)
   const d=tall?Math.max(8.24,4.46/aspect):Math.max(6.64,7.04/aspect)
   const angle=tall?.56+.12*k:.96+.21*k
   cam.position.set(d*sin(angle),tall?1.65:2.14,d*cos(angle)-1.74)
   cam.lookAt(0,tall?2.42:2.56,tall?-1.51:-1.74)
  }
 },
 clear(){
  this.pending=null
  if(!this.active)return
  voice?.pause();voice=null
  this.active=story.active=false
  scene.add(hero.root)
  hero.body.rotation.y=this.savedYaw
  ;[orbit.yaw,orbit.pitch]=this.savedOrbit
  hero.left.hand.visible=hero.right.hand.visible=hero.blade.visible=hero.bow.visible=true
  hero.head.userData.speak(0)
  $('story').classList.remove('blessing','received')
  document.body.classList.remove('brahmaCloudPrayer')
  $('skipStory').hidden=false
  this.text('','');story.overlay(false);story.kind=''
  clearControls();pose();focus.copy(hero.p)
  this.boss=this.view=null
 },
 complete(){
  const n=this.n,e=this.boss
  this.clear();powers.grant(n)
  // Give the player time to intentionally use the new button.
  immune=Math.max(immune,1.1)
  if(n===2){
   e.open=e.recovery=Math.max(e.open,3.28);e.cool=Math.max(e.cool,3.94)
  }
  say(n===1?'ब्रह्मास्त्र तैयार है • बाणवर्षा चलाएँ':'वज्र तैयार है • बिजली का वार करें',3)
 }
}

// Sample a fresh skeleton every step. The overlay never mutates AI or world coordinates.
const joints={
 reset(e){
  if(!e.layers)return
  while(e.used>0){
   const x=e.layers[--e.used]
   x.bone.quaternion.copy(x.q)
   x.bone.position.y=x.y
  }
 },
 bend(e,bone,pitch=0,yaw=0,bank=0,drop=0){
  if(!bone)return
  if(!e.layers){e.layers=[];e.used=0}
  const j=e.layers[e.used++]??={q:new T.Quaternion()}
  j.bone=bone;j.q.copy(bone.quaternion);j.y=bone.position.y
  bone.rotation.x+=pitch;bone.rotation.y+=yaw;bone.rotation.z+=bank;bone.position.y-=drop
 }
}

// Keep the travel root and yaw independent of the visual shoulder pivot.
const tumble={
 v:new V,axis:new V,inv:new T.Matrix4,local:new T.Matrix4,
 clear(h){
  if(!h.rollPivot.userData.active)return
  h.rollPivot.quaternion.identity();h.rollPivot.position.set(0,0,0)
  h.rollPivot.userData.active=false;h.rack.visible=true;h.rack.scale.setScalar(1)
  for(const o of h.tails)o.scale.setScalar(1)
  for(const {mesh} of h.coat)mesh.scale.setScalar(1)
 },
 dust(p,scale=1){
  const count=scale>1?6:4
  for(let j=0;j<count;j++){
   const a=j*(TAU/count)+.35,f=put(scene,new T.Sprite(landingDust),p.x+.32*cos(a),p.y+.07,p.z+.32*sin(a))
   f.scale.set(.92*scale,.36*scale,1)
   effect(f,.26+.04*j,new V((1.65*cos(a)-direction.x*1.1)*scale,1.35*scale,(1.65*sin(a)-direction.z*1.1)*scale))
  }
 },
 // AAA 3-phase martial-arts diagonal shoulder roll:
 //   Phase 1 (0.00-0.18): explosive low crouch & lead-shoulder dive
 //   Phase 2 (0.18-0.70): tight diagonal ukemi shoulder roll across deltoid/back
 //   Phase 3 (0.70-1.00): athletic uncoil into a grounded split-lunge combat stance
 pose(h){
  if(!h.rollPivot){h.rollPivot=group(h.root);h.rollPivot.add(h.body)}
  const pivot=h.rollPivot,u=clamp(1-dash/DODGE_TIME,0,1)
  pivot.userData.active=true
  const launch=ease(u/.16)*(1-ease((u-.28)/.18))
  const tuck=ease((u-.08)/.18)*(1-ease((u-.66)/.24))
  const recover=ease((u-.62)/.20)*(1-ease((u-.88)/.12))
  // Crisp S-curve roll rotation during Phase 2, settling smoothly before landing uncoil.
  const turn=ease((u-.11)/.64)
  const bank=direction.x*cos(dodgeYaw)-direction.z*sin(dodgeYaw)<0?-1:1
  const yaw=Math.atan2(-direction.x,-direction.z)
  const delta=Math.atan2(sin(yaw-dodgeYaw),cos(yaw-dodgeYaw))
  // Align smoothly toward dodge direction and hold through recovery into combat stance.
  const yawBlend=ease(u/.18)*(1-ease((u-.82)/.18)*.35)
  const target=nearest()
  // During a combat dodge retain target-relative body yaw, instead of
  // rotating away with a retreating roll. Free exploration is unchanged.
  if(target&&target.p.distanceToSquared(h.p)>.0064)face(h,target.p)
  else if(!target)h.body.rotation.y=dodgeYaw+delta*yawBlend
  h.body.position.y=0
  // Low athletic crouch on launch & recovery, compact coiled torso during shoulder roll.
  h.chest.position.set(
   .06*bank*tuck,
   1.34-.22*launch-.14*tuck-.26*recover,
   -.14*launch-.08*tuck-.12*recover
  )
  h.chest.rotation.set(
   -.58*launch-1.18*tuck-.42*recover,
   .48*bank*tuck+.22*bank*launch-.14*bank*recover,
   -.38*bank*tuck-.16*bank*launch,
   'YXZ'
  )
  // Chin tucked cleanly toward opposite shoulder during roll; eyes snap forward on recovery!
  h.head.rotation.set(
   .22*launch-.88*tuck+.34*recover,
   -.36*bank*tuck+.14*bank*recover,
   .22*bank*tuck
  )
  for(const {s,thigh,knee,foot} of h.legs){
   const lead=bank*s // +1 = lead side, -1 = trail side
   // Asymmetric martial-arts leg pose: explosive push-off -> tight tucked roll -> split-lunge plant.
   const lungeDrive=recover*(lead>0?.86:-.58)
   const lungeKnee=recover*(lead>0?-1.28:-.64)
   const launchDrive=launch*(lead>0?.72:-.42)
   const launchKnee=launch*(lead>0?-1.18:-.52)
   thigh.position.set(.158*s,1.305-.21*launch-.14*tuck-.25*recover,.046*s+.06*recover*lead)
   thigh.rotation.set(
    .145+launchDrive+tuck*(1.88+.26*lead+.16*sin(TAU*u))+lungeDrive,
    .12*s*tuck,
    s*(.13+.05*recover)
   )
   knee.rotation.set(-.27+launchKnee-tuck*(1.98+.24*lead)+lungeKnee,0,0)
   foot.rotation.set(.14-.38*tuck+.24*recover*(lead>0?1:-.6),0,0)
   const arm=s<0?h.left:h.right
   // Lead arm guides diagonally across chest for the shoulder roll; both arms balance out on recovery.
   arm.shoulder.rotation.set(
    .08+.75*launch*(lead>0?1:-.35)+tuck*(1.34+.34*lead)+recover*(lead>0?.48:-.28),
    s*(.52*tuck+.18*launch),
    s*(.22-.42*tuck+.16*recover),
    'YXZ'
   )
   arm.elbow.rotation.set(.28+.85*launch+1.78*tuck+.62*recover,0,0)
  }
  // Keep weapon rack, scarf tails & coat full-scale (no jarring pop/shrink during roll!).
  h.rack.visible=true;h.rack.scale.setScalar(1)
  for(const o of h.tails)o.scale.setScalar(1)
  for(const {mesh} of h.coat)mesh.scale.setScalar(1)
  // Diagonal shoulder-roll axis (tilted slightly off pure lateral so roll crosses shoulder -> opposite hip).
  const tilt=.16*bank*Math.sin(PI*turn)
  const axis=this.axis.set(direction.z+direction.x*tilt,0,-direction.x+direction.z*tilt).normalize()
  pivot.quaternion.setFromAxisAngle(axis,TAU*turn)
  pivot.position.copy(this.v.set(0,-1.08,0).applyQuaternion(pivot.quaternion))
  pivot.position.y=0
  // Exact world-space ground contact probe so boots, shoulder & curled back stay grounded.
  let floor=Infinity
  const probe=(bone,x,y,z,r)=>{
   const v=this.v.set(x,y,z).applyMatrix4(bone.matrixWorld)
   floor=Math.min(floor,v.y-r)
  }
  for(const bone of [h.head,h.left.hand,h.right.hand,...h.legs.map(l=>l.foot)])bone.updateWorldMatrix(true,false)
  probe(h.head,0,.04,0,.26);probe(h.chest,0,.38,0,.33);probe(h.chest,0,0,0,.25)
  for(const arm of [h.left,h.right]){
   probe(arm.shoulder,0,0,0,.15);probe(arm.elbow,0,0,0,.11);probe(arm.hand,0,-.05,0,.085)
  }
  for(const {knee,foot} of h.legs){
   probe(knee,0,0,0,.12);probe(foot,0,-.071,-.19,.105);probe(foot,0,-.071,.055,.104)
  }
  pivot.position.y=h.p.y-floor
 }
}

// Reopen the keeper's original doorway. The 3-D passage is part of the
// chapter, with a continuous floor, voussoirs and staggered torch alcoves.
const gateFilm={
 playing:false,
 build(){
  // Pitch-black abyssal interior behind Narak ka Dwar so Mahaveer walks cleanly into pure darkness
  const hall=this.hall=group(stage,0,0,-13.2)
  const voidMat=new T.MeshBasicMaterial({color:0x000000,fog:false})
  const mkVoid=(x,y,z,w,h,d)=>{const m=new T.Mesh(cube,voidMat);m.position.set(x,y,z);m.scale.set(w,h,d);hall.add(m);return m}
  // Seamless pitch-black chamber walls, ceiling, floor, and deep abyssal back wall (clear of Mahaveer's z=-2..-23 path)
  mkVoid(-4.55,4.4,-9.5,.7,9.6,21.5)
  mkVoid(4.55,4.4,-9.5,.7,9.6,21.5)
  mkVoid(0,9.0,-9.5,9.8,.8,21.5)
  mkVoid(0,-.18,-9.8,9.4,.36,21.2)
  mkVoid(0,4.4,-20.2,9.8,9.6,.6)
  // Dark carved stone doorway sill right at the threshold lip (z = -0.35) transitioning into the black void
  box(hall,0x140e19,0,-.12,-.25,8.4,.28,.95)
  packDetails(hall)
  this.bolt=arrowModel();stage.add(this.bolt)
  halo(this.bolt,0xffa71b,0,0,-1.28,1.48)
  this.trail=box(stage,'#ffe08f',0,0,0,.056,.056,1)
  this.reset()
 },
 reset(){this.bolt.visible=this.trail.visible=false;this.done=false},
 begin(){
  this.reset();this.playing=true;abyss.phase='breach';abyss.chain.visible=false
  this.start=hero.p.clone();this.stand=new V(0,0,-2)
  this.walk=Math.max(.68,this.start.distanceTo(this.stand)/4.7)
  this.dest=new V(0,4,-12.02)
  this.spoke=this.fired=this.burst=false
  $('skipStory').hidden=true;hero.bow.visible=false
 },
 blast(){
  this.burst=true;abyss.door.visible=false;this.bolt.visible=this.trail.visible=false
  weaponSfx.play('agniBoom',.97);thump();hiss(3900,110,.91,.36)
  const burst=halo(scene,0xffba48,0,4,-11.72,12)
  effect(burst,.55);effects.at(-1).travel=f=>burst.scale.setScalar(12*(1-f))
  const rnd=seeded(304)
  const rubble=new T.InstancedMesh(rock,surface(0x68494a),56)
  rubble.frustumCulled=false;scene.add(rubble)
  const parts=Array.from({length:56},(_,i)=>{
   const x=(i%7-3)*1.07,y=.58+Math.floor(i/7)*1.04
   return {x,y,side:Math.sign(x)||(rnd()<.5?-1:1),v:1+rnd()*5,z:1.4+rnd()*6,size:.45+rnd()*.4}
  })
  effect(rubble,3.35)
  effects.at(-1).travel=u=>{
   const time=u*3.35
   parts.forEach(({x,y,side,v,z,size},i)=>{
    const land=(v+Math.sqrt(v*v+42*y))/21,k=Math.min(time,land),bounce=Math.max(0,time-land)
    dummy.position.set(x+side*(2.3+v*.42)*k,.25+Math.max(0,y+k*v-10.5*k*k)+.65*Math.abs(sin(bounce*9))*Math.exp(-4*bounce),-12.42+k*z)
    dummy.rotation.set(i+k*5,x-k*6,y+k*3)
    dummy.scale.set(.95,1,.71).multiplyScalar(size*(1-ease((u-.67)/.33)))
    dummy.updateMatrix();rubble.setMatrixAt(i,dummy.matrix)
   })
   rubble.instanceMatrix.needsUpdate=true
   if(u>=1)rubble.dispose()
  }
  effects.at(-1).travel(0)
  for(let i=0;i<16;i++){
   const dust=put(scene,new T.Sprite(landingDust),(i%6-2.5)*1.21,.75+Math.floor(i/6)*2.82,-11.7)
   dust.scale.set(4.7,3,1);effect(dust,.8+rnd()*.6,new V(sin(i)*3.7,3+rnd()*2,3))
  }
  for(let i=0;i<3;i++)ripple(new V(0,0,-12),[0xffb834,0xff6521,0xffef9f][i],8-i,.74-i*.11)
  sparks(this.dest,'#ffcc66',18)
 },
 step(dt){
  const a=story.age-this.walk,h=hero
  if(a<0){
   h.p.lerpVectors(this.start,this.stand,ease(story.age/this.walk));face(h,this.stand)
   run=sin(PI*story.age/this.walk);stride+=dt*11;pose();return
  }
  h.p.copy(this.stand);face(h,this.dest);run=0
  const draw=ease((a-.11)/.55),f=a-2.92
  if(a<2.92){
   h.bow.visible=true;archery.drawing=true;archery.age=clamp(a*.72,0,1.94)
   archery.spoken=a>.66;pose()
   h.bow.scale.setScalar(Math.max(.04,draw))
   if(a>.14&&!this.called){this.called=true;tone(280,1100,.58,.12);hiss(500,2000,.62,.17)}
   if(a>=1.23&&!this.spoke){
    this.spoke=true;voice=chant;chant.currentTime=0;chant.muted=muted;chant.play().catch(()=>{})
    $('storyText').textContent='ब्रह्मास्त्र!'
   }
   if(this.spoke)h.head.userData.speak(chant.paused?0:.45*Math.abs(sin(chant.currentTime*18)))
   return
  }
  if(!this.fired){
   this.fired=true;this.origin=h.bow.getWorldPosition(new V)
   this.dir=this.dest.clone().sub(this.origin).normalize()
   archery.drawing=archery.spoken=false
   weaponSfx.play('arrowRelease',.96);hiss(4400,160,.53,.34);$('storyText').textContent=''
  }
  archery.follow=Math.max(0,.61-f)
  if(f<.53){
   this.bolt.visible=this.trail.visible=true
   const point=this.origin.clone().lerp(this.dest,f/.53)
   this.bolt.position.copy(point).addScaledVector(this.dir,-1.39)
   this.bolt.scale.set(2.15,2.15,1);this.bolt.quaternion.setFromUnitVectors(new V(0,0,-1),this.dir)
   this.trail.position.lerpVectors(this.origin,point,.5);this.trail.lookAt(point);this.trail.scale.z=point.distanceTo(this.origin)
  }else if(!this.burst)this.blast()
  if(f>1.99){
   const x=clamp((f-1.99)/4.93,0,1)
   h.p.z=-2-21*x;run=ease(x/.09)*(1-ease((x-.91)/.09));stride+=dt*11
   if(x===1){this.done=true;story.finish();return}
  }
  pose()
 },
 camera(){
  const a=story.age-this.walk,f=a-2.92,p=hero.p
  if(a<0){
   cam.position.set(p.x*.64+3,3.95,p.z+Math.max(7.5,5/cam.aspect))
   cam.lookAt(p.x,1.43,p.z-.89)
  }else if(f<-.21){
   const draw=ease(a/2.7),d=Math.max(4.23,2.82/cam.aspect)
   cam.position.set(d,1.82+.58*draw,-3.48+3.46*draw);cam.lookAt(0,1.72,-2.42)
  }else if(f<1.99){
   const k=ease((f+.21)/.96),kick=.13*sin(PI*clamp((f-.53)/.19,0,1))
   cam.position.set(1.62-k,3.37+kick,Math.max(6.82,5.45/cam.aspect)-2.52*k)
   cam.lookAt(0,3.3,-10.2)
  }else{
   cam.position.set(.71,2.2,p.z+Math.max(5.42,3.3/cam.aspect));cam.lookAt(0,1.51,p.z-1.68)
  }
 },
 end(){
  this.reset();this.playing=this.called=false;run=0;archery.cancel()
  hero.bow.visible=true;hero.bow.scale.setScalar(1);$('skipStory').hidden=false
 }
}

// One strip reused for the whole encounter. Both edges come from the moving head.
const cyclone={
 init(){
  if(this.ribbon)return
  const g=new T.PlaneGeometry(1,1,1,17)
  const m=new T.MeshBasicMaterial({color:0xff982c,side:T.DoubleSide,transparent:true,opacity:.57,blending:T.AdditiveBlending,depthWrite:false})
  this.ribbon=new T.Mesh(g,m);this.ribbon.frustumCulled=false
  this.path=Array.from({length:18},()=>new V)
 },
 trace(e,dt){
  const path=this.path
  const head=e.club.getWorldPosition(new V)
  if(!this.samples)for(const v of path)v.copy(head)
  this.timer+=dt
  if(this.timer>=.012){this.timer=0;path.unshift(path.pop());this.samples++}
  path[0].copy(head)
  const pos=this.ribbon.geometry.attributes.position
  for(let i=0;i<18;i++){
   const q=path[i],w=(1-i/17)*.69
   pos.setXYZ(i*2,q.x,q.y+w,q.z);pos.setXYZ(i*2+1,q.x,q.y-w,q.z)
  }
  pos.needsUpdate=true;this.ribbon.visible=this.samples>2
 },
 start(e){
  this.init();this.samples=this.timer=0;this.ribbon.visible=false;scene.add(this.ribbon)
  e.fury={beat:0,rage:e.hp<=e.max*.5,prev:0}
  this.next(e,0);weaponSfx.play("demonLaugh",.78)
 },
 next(e,n){
  const f=e.fury;f.beat=n;f.prev=0;f.yaw=e.body.rotation.y
  if(!n){f.initial=new V(0,0,1).applyQuaternion(e.mace.quaternion).multiply(e.root.scale).normalize();f.startYaw=f.yaw}
  f.from=e.club.getWorldPosition(new V).sub(e.arms[0].wrist.getWorldPosition(new V)).normalize()
  const slam=n===4
  const duration=[3.20,.98,.93,.88,1.66][n]-(f.rage&&n?.06:0)
  const center=slam?hero.p:e.p
  prepare(e,slam?'maceFall':n?'maceSweep':'maceSpin',slam?4.32:6.18,duration,center)
  if(!n){e.fill.material.color.set(0xffb323);say('गदा चक्र  ◆  तीन वार · फिर धरा प्रहार',3.15)}
  else if(slam){
   const dir=center.clone().sub(e.p).normalize()
   e.destination=center.clone().addScaledVector(dir,-Math.min(4.34,center.distanceTo(e.p)))
   face(e,center);f.goal=e.body.rotation.y;e.body.rotation.y=f.yaw;say('धरा प्रहार  ◆  लाल घेरे से निकलो',1.46)
  }else say('गदा चक्र  ◆  '+n+' / 3',duration)
 },
 stop(e){
  if(this.ribbon)this.ribbon.removeFromParent()
  if(e.fury)e.body.rotation.y=e.fury.goal??e.fury.yaw
  for(const {thigh,s} of e.legs)thigh.rotation.z=.17*s
  e.fury=null;e.zone.visible=false;e.wind=0;e.chest.rotation.y=0;e.chest.rotation.z=0;e.head.rotation.y=0
  for(const a of e.arms){a.upper.rotation.y=0;a.elbow.rotation.z=0}
 },
 step(e,dt){
  const f=e.fury,n=f.beat,spin=!n,slam=n===4
  e.wind=Math.max(0,e.wind-dt)
  const u=1-e.wind/e.total,hit=ease((u-.59)/.41)
  const sweep=!slam&&!spin
  e.timer.scale.setScalar(u)
  e.fill.material.opacity=.085+.26*ease((u-.36)/.64)
  e.border.material.color.set(spin?0xffb532:u>.67?0xffdf92:0xff4123)
  if(slam)e.p.lerpVectors(e.takeoff,e.destination,ease((u-.4)/.57))
  const phase=spin?TAU*3*clamp((u-.12)/.88,0,1):sweep?TAU*(n+1+u*.22+.78*ease((u-.29)/.71)):TAU*5
  const high=spin?ease(u/.12):n===1?1-ease(u/.42):slam?ease(u/.39)*(1-hit):0
  const weight=spin?.42+.36*sin(phase):slam?hit:sin(PI*u)
  if(spin)e.body.rotation.y=f.startYaw+phase/3
  if(sweep)e.body.rotation.y=f.yaw+(phase-TAU*(n+1))
  if(slam)e.body.rotation.y=f.yaw+Math.atan2(sin(f.goal-f.yaw),cos(f.goal-f.yaw))*ease(u/.54)
  demonPose(e,dt,false)
  e.chest.rotation.set(-.11+.24*high-(slam?.83*hit:.22*weight),slam?-.48*sin(PI*u)+.48*hit:(spin?.62:.34)*sin(phase),-(spin?.23:.11)*cos(phase)*(1-hit))
  e.head.rotation.set(-.51*e.chest.rotation.x,-e.chest.rotation.y*.63,0)
  for(const {s,thigh,knee} of e.legs){
   thigh.rotation.x+=.38*weight+s*.21*e.chest.rotation.y
   knee.rotation.x-=.61*weight
   thigh.rotation.z=s*(.18+.055*weight)
  }
  e.body.position.y-=.19*weight
  const [arm,other]=e.arms
  arm.upper.rotation.set(.89+2.17*high+.44*hit+(spin?.15*cos(phase):0),-.43*sin(phase),-.96+.79*high+.55*(slam?hit:0)+(spin?.20*sin(phase):0),'YXZ')
  arm.elbow.rotation.x=.29+.41*high+(spin?.16*cos(phase):0)
  other.upper.rotation.set(.65+.57*high+.76*weight,0,.74-.38*high)
  other.elbow.rotation.x=.97-.53*weight
  const grip=arm.wrist.getWorldPosition(new V)
  const arc=(spin?phase:0)-.78
  const v=spin?new V(sin(arc),.32+.23*cos(phase),-cos(arc)).applyAxisAngle(up,f.startYaw):new V(sin(arc),.07*high-.24*(1-high),-cos(arc)).applyAxisAngle(up,e.body.rotation.y)
  if(spin&&u<.12)v.lerp(f.from,1-high)
  if(sweep&&u<.16)v.lerp(f.from,1-ease(u/.16))
  if(slam){
   v.lerp(new V(0,1,-.15).applyAxisAngle(up,e.body.rotation.y),high)
   v.lerp(e.zone.position.clone().setY(.97).sub(grip).normalize(),hit)
  }
  // Rigid length in world space despite the scaled boss skeleton.
  const end=grip.clone().addScaledVector(v.normalize(),4.35)
  if(slam)end.lerp(e.zone.position.clone().setY(.88),hit)
  if(!slam&&end.y<1.1)end.y=1.1
  const base=e.root.worldToLocal(grip)
  const local=e.root.worldToLocal(end).sub(base)
  e.mace.position.copy(base);e.mace.scale.z=local.length()/2.13
  e.mace.quaternion.setFromUnitVectors(new V(0,0,1),local.normalize())
  this.trace(e,dt)
  const beat=x=>f.prev<x&&u>=x
  if(spin&&(beat(.23)||beat(.49)||beat(.79))||!spin&&beat(.55)){
   hiss(1200,84,.44,.43);weaponSfx.play('swordHeavy',.83);tone(117,39,.36,.19,'triangle')
  }
  f.prev=u
  if(e.wind>0)return
  if(!spin){
   const point=e.zone.position
   e.missed=hero.p.distanceTo(point)>e.radius||immune>0
   if(!e.missed)hurt(slam?32:14)
   if(slam){
    groundStrike(point,true);weaponSfx.play('agniBoom',.89)
    ripple(point,0xff5625,e.radius,.35);ripple(point,0xffdc90,e.radius+1,.61);shake=.135
   }else{
    ripple(point,0xffa741,e.radius,.22);tone(97,34,.23,.26)
    if(!e.missed){weaponSfx.play('armorHit',.79);sparks(hero.p,'#ffe377',8)}
   }
  }
  if(!slam){e.body.rotation.y=f.yaw;this.next(e,n+1)}
  else{this.stop(e);e.recovery=1.52;e.cool=2.33}
 }
}

// A finite hand per phase: react to spacing without starving a move or
// changing its locked destination once the telegraph has appeared.
const arts={
 pick(e,order,prefer){
  if(e.deckPhase!==e.phase||!e.deck?.length){
   e.deck=order.slice();e.fresh=e.deckPhase!==e.phase;e.deckPhase=e.phase
  }
  let i=e.fresh?0:e.deck.findIndex(k=>k===prefer&&k!==e.previous)
  if(i<0)i=e.deck.findIndex(k=>k!==e.previous)
  e.attack++;e.fresh=false
  return e.previous=e.deck.splice(Math.max(0,i),1)[0]
 },
 cue(e,kind){
  e.cued=kind;e.motionId=(e.motionId||0)+1;e.beatTime=-1;e.warned=false
  if(kind==='chain')e.chainSide=-(e.chainSide||1)
 },
 legs(e,weight,twist){
  for(const {s,thigh,knee} of e.legs){
   const load=Math.max(0,weight+twist*s*.33)
   joints.bend(e,thigh,.24*load,.095*twist,s*.073*load)
   joints.bend(e,knee,-.41*load)
  }
 },
 keeper(e){
  const u=e.wind>0?1-e.wind/e.total:0
  const drag=sin(PI*u),resist=e.open?sin(e.open*5)*.16+.36:0
  this.legs(e,drag*.81+resist,.64*drag)
  joints.bend(e,e.chest,.18*drag,-.08*resist,.16*drag,.046*drag)
  joints.bend(e,e.arms[1].upper,.82*drag+.65*resist,0,.62*drag)
  joints.bend(e,e.arms[1].elbow,.52*drag)
  abyss.swingChain(e)
 },
 mace(e,lift,fall){
  const twist=.49*lift-.34*fall
  joints.bend(e,e.chest,-.16*fall,twist,.11*lift,.074*fall)
  joints.bend(e,e.head,.12*fall,-.71*twist)
  joints.bend(e,e.arms[1].upper,.63*lift,.37*fall,.21*lift)
  this.legs(e,.69*fall+.28*lift,twist)
 },
 pose(e,dt){
  if(!e.motionId||e.fury||e.finishReady||e.stun>0||e.solarBreak>0||e.shifting)return
  const k=e.cued,wind=e.wind>0
  if(!wind&&e.beatTime>.62&&!e.action)return
  if(!wind&&e.beatTime<0&&!e.action&&!e.recovery)return
  if(!wind)e.beatTime=e.beatTime<0?0:e.beatTime+dt
  const u=wind?clamp(1-e.wind/e.total,0,1):1
  if(wind&&!e.warned&&e.wind<Math.min(.31,.28*e.total)){
   e.warned=true;hiss(k==='fan'?2460:835,103,.24,.21)
   tone(e.type==='eater'?321:121,62,.21,.08,'triangle')
  }
  if(!wind&&e.beatTime===0&&k!=='fan')tone(89,32,.25,.145,'triangle')
  if(e.type==='keeper'||e.type==='warlord')return
  const b=joints.bend,s=e.motionId%2?1:-1
  const follow=e.beatTime<0?1:1-ease(e.beatTime/(k==='slice'?.32:k==='leap'?.45:.58))
  const load=ease(u/.61)*(1-ease((u-.69)/.31)),land=ease((u-.71)/.29)*follow
  const gather=sin(PI*clamp(u/.65,0,1)),weight=land+.42*gather
  let turn=0,pitch=.11*load-.28*land,lean=0,brace=weight,drop=.063*weight
  const arm=(i,x,y,z,fold=0,curl=0)=>{
   const a=e.arms[i];b(e,a.upper,x,y,z);b(e,a.elbow,fold);b(e,a.wrist,curl)
  }
  switch(e.type){
   case 'lord':
    if(k==='leap'){
     turn=s*(.49*load-.52*land)
     b(e,e.legs[s>0?1:0].thigh,.73*load)
     arm(0,1.63*load+.4*land,0,-.39*load,.24*load)
     arm(1,.39*load+.53*land,0,.57*load)
    }else if(k==='slam'){
     pitch+=.31*load-.16*land
     for(let i=0;i<2;i++)arm(i,2.58*load+.66*land,0,(2*i-1)*.34*load,.28*load)
    }else{
     turn=.27*load-.34*land
     for(let i=0;i<2;i++)arm(i,.81*load+land,0,(2*i-1)*(.17*load+.76*land),.63*load)
    }
    break
   case 'eater':
    lean=s*.35*load;turn=s*(.41*load-.32*land)
    for(const {wing,s:side} of e.wings)b(e,wing,.26*side*load,.58*side*load,.41*side*land)
    if(k==='dive'){pitch-=.4*load;arm(0,-1.18*load,0,-.46*load);arm(1,.27*load,0,-.43*land)}
    else for(let i=0;i<2;i++)arm(i,-.64*load,0,(2*i-1)*.64*land,.73*load)
    break
   case 'warden':
    if(k==='slice'){turn=.64*load-.63*land;arm(0,-1.08*load,.41*load,-.96*load+.45*land,0,.34*land)}
    else{turn=-.13*load;pitch-=.17*land;arm(1,1.38*load+.46*land,0,-.48*load,.52*load)}
    break
   case 'kaalasur':
    if(k==='shadow'){turn=.56*load-.52*land;pitch-=.43*load;lean=-.27*load}
    else if(k==='rift'){
     for(let i=0;i<2;i++)arm(i,.39*load+.34*land,0,0,.35*load,-.37*land)
     brace*=.5;drop*=.5
    }else{
     const channel=e.action?ease((e.age-e.total)/.24):0
     turn=.44*load+.32*channel*sin(4.24*e.age)
     arm(1,.49*load,0,.23*channel,.21*load,.45*channel)
     arm(0,-.37*load,0,-.21*channel,.54*load,-.34*channel)
    }
    break
   case 'vajrakay':
    if(k==='vajraDash'){turn=-.76*load+.43*land;pitch-=.56*load;arm(0,-1.33*load,0,-.5*load,.8*load)}
    else if(k==='vajraWave'){
     turn=.42*load-.48*land;arm(1,-.42*load,0,.75*load,.47*load);brace*=1.32
    }else{lean=.25*load;arm(1,1.17*load+.5*land,0,-.23*load,.51*load,-.59*land);arm(0,-1.85*load,0,-.42*load)}
    break
   case 'raktabeej':
    if(k==='raktaStomp'){
     b(e,e.legs[0].thigh,1.17*load);b(e,e.legs[0].knee,-.82*load)
     lean=.19*load-.09*land;turn=.33*load;arm(0,-1.53*load,0,-.34*load)
    }else if(k==='raktaRush'){
     pitch-=.54*load;turn=-.56*load+.41*land
     arm(1,-2.31*load,0,.37*load);arm(0,-1.15*load+.43*land,.26*load,0,.71*load)
    }else if(k==='raktaClaw'){
     turn=(e.attack%2?1:-1)*(.82*load-.93*land);lean=turn*.22
     arm(e.attack%2,-1.39*load,turn*.68,turn*.31,.36*load,-.44*land)
    }else{
     pitch+=.2*load
     for(let i=0;i<2;i++)arm(i,.43*load+.7*land,0,(2*i-1)*(-.38*load+.47*land),.33*load)
    }
    break
  }
  this.legs(e,brace,turn)
  b(e,e.chest,pitch,turn,lean,drop);b(e,e.neck||e.head,-.61*pitch,-.72*turn,-.53*lean)
 }
}

const contact={
 pool:[],cursor:0,freeze:0,hurt:0,pulse:0,until:-1,
 clear(){
  this.hurt=this.freeze=this.pulse=0;this.until=-1;this.audio=-1
  for(const v of this.pool)v.life=0
  if(this.mesh)this.mesh.visible=false
 },
 delta(dt){
  if(!this.freeze)return dt
  if(state!=='play'||dash>0||story.active||film.active||defeat.active||agni.active||rain.casting){this.freeze=0;return dt}
  // Crisp AAA hit-stop: pauses 85% of world motion for tactile impact weight
  const part=Math.min(dt*.85,this.freeze);this.freeze-=part
  return dt-part
 },
 spray(p,col,n,height){
  if(!this.mesh){
   const count=handheld?88:144
   this.mesh=new T.InstancedMesh(rock,new T.MeshBasicMaterial({toneMapped:false}),count)
   this.mesh.frustumCulled=false;this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(this.mesh)
   this.temp=new T.Object3D();this.forward=new V(0,0,1);this.unit=new V
   this.pool=Array.from({length:count},()=>({life:0,p:new V,v:new V,color:new T.Color()}))
  }
  for(let i=0;i<n;i++){
   const v=this.pool[this.cursor++%this.pool.length]
   v.p.copy(p);v.p.y+=height
   v.v.set(random()-.5,random()-.32,random()-.5).normalize().multiplyScalar(3+random()*7)
   v.life=.18+random()*.21;v.color.set(i%3?col:0xffe6a2)
  }
 },
 update(dt){
  this.hurt=Math.max(0,this.hurt-dt);this.pulse=Math.max(0,this.pulse-dt)
  let count=0
  if(!this.mesh)return
  for(const x of this.pool){
   if(x.life<=0||(x.life-=dt)<=0)continue
   const o=this.temp,k=Math.min(1,8*x.life)
   x.v.y-=14*dt;x.p.addScaledVector(x.v,dt);o.position.copy(x.p)
   o.quaternion.setFromUnitVectors(this.forward,this.unit.copy(x.v).normalize())
   o.scale.set(.022*k,.022*k,.022*k*x.v.length());o.updateMatrix()
   this.mesh.setMatrixAt(count,o.matrix);this.mesh.setColorAt(count++,x.color)
  }
  this.mesh.count=count;this.mesh.visible=count>0
  if(count)this.mesh.instanceMatrix.needsUpdate=this.mesh.instanceColor.needsUpdate=true
 },
 strike(e,k,src){
  const blade=k==='blade',heavy=blade&&(combo>=4||arsenal.level),pierce=k==='shot'
  const rel=hero.p.clone().sub(e.p).setY(0)
  if(rel.lengthSq()<.001)rel.set(0,0,1)
  rel.normalize().applyAxisAngle(up,-e.body.rotation.y)
  const side=-rel.x
  const isCounter=src==='perfectCounter'
  e.recoilDepth=-rel.z;e.jolt=isCounter?.36:.31;e.force=(pierce?.62:isCounter?1.45:heavy?1.32:1.12)*(e.boss?.46:e.heavy?.78:1);e.side=side
  const color=isCounter?0xffe57f:src==='divyaAgni'?0xff430c:k==='thunder'||k==='pralaya'?0x6edefe:blade?0xff8c38:0xffd061
  this.spray(e.p,color,pierce?8:k==='rain'?6:isCounter?26:heavy?20:14,(e.boss?2.54:1.36)+Math.max(0,e.body.position.y))
  if(blade&&!arsenal.level&&gameTime>this.until&&dash<=0){
   this.freeze=isCounter?.058:heavy?.048:.032;this.until=gameTime+.14;this.pulse=.14
  }
  const now=performance.now()
  if(now<this.audio)return
  this.audio=now+76
  tone(pierce?201:heavy?110:148,pierce?91:48,pierce?.084:.14,pierce?.06:.116,'triangle')
  if(k==='thunder'||k==='rain')weaponSfx.play('armorHit',k==='thunder'?.49:.28)
  if(heavy||k!=='shot'&&!blade){
   for(let j=-1;j<2;j++){
    const puff=put(scene,new T.Sprite(landingDust),e.p.x,e.p.y+.1,e.p.z)
    puff.scale.set(1.35,.52,1);effect(puff,.32,new V(j*2,1.76,j?-.94:1.8))
   }
  }
 },
 react(e,dt){
  if(!(e.jolt>0))return
  e.jolt=Math.max(0,e.jolt-dt)
  if(e.fury||e.type==='warlord'&&e.wind>0||e.type==='keeper'&&!e.open||e.shifting||e.finishReady)return
  const u=clamp(1-e.jolt/.31,0,1),a=e.force*sin(PI*Math.pow(u,.52))*(1-.52*u),s=e.side*a,z=(e.recoilDepth||0)*a
  const b=joints.bend
  // The giant snake's chest aliases its entire body; humanoid hip recoil
  // would tilt the grounded coil into the soil. Recoil its head only.
  if(e.type==='mahanaga'){b(e,e.head,.20*z,-.15*s,.11*s);mahaLiveCoil(e,e.head.position.y);return}
  b(e,e.chest,.36*z,.40*s,-.28*s,.055*a);b(e,e.neck||e.head,.24*z,-.22*s,.16*s)
  for(const arm of e.arms)b(e,arm.upper,-.23*z,.22*s,.16*arm.s*a)
  for(const leg of e.legs){b(e,leg.thigh,.15*z);b(e,leg.knee,-.25*a)}
 },
 pose(h,u,blade,bow){
  if(story.active||dash>0)return
  if(this.hurt>0&&!blade&&!bow){
   const recoil=sin(PI*(this.hurt/.22)**2)
   h.chest.rotation.x+=.18*recoil;h.chest.rotation.z+=.084*recoil
   h.head.rotation.x+=.13*recoil
  }
  if(!blade||!move||swing<=0&&!thunder.posing)return
  const a=clamp(u,0,1),wind=sin(PI*clamp(a/.44,0,1)),drive=sin(PI*clamp((a-.29)/.71,0,1))
  const reversed=move===2||move===4?-1:1,punch=(move>3?1.27:.89)*(drive-wind*.66)
  h.chest.rotation.y+=reversed*punch*.162;h.chest.rotation.x-=.087*punch
  h.head.rotation.y-=.087*reversed*punch
  h.left.shoulder.rotation.x+=.41*wind-.38*drive
  h.left.elbow.rotation.x+=.39*wind+.18*drive
  h.right.elbow.rotation.x+=.131*wind-.078*drive
  h.right.shoulder.rotation.x+=.071*punch
  if(move===6)h.left.shoulder.rotation.z-=.53*wind
 }
}

// Guided first chapter: exact attacks trigger progression; real skill code stays unchanged.
const chargeLesson={
 steps:[
  {kind:'sword',level:1,key:'KeyJ',id:'slash',title:'तलवार का साधारण वार',hint:'तलवार के बटन को एक बार टैप करें।'},
  {kind:'bow',level:1,key:'KeyK',id:'fire',title:'साधारण तीर',hint:'तीर के बटन को एक बार टैप करें।'},
  {kind:'bow',level:2,key:'KeyK',id:'fire',title:'दिव्य बाण',hint:'तीर का बटन दबाकर रखें।',ready:'सुनहरा चार्ज तैयार • अब छोड़ें।',duration:CHARGE_TIMING.normal},
  {kind:'sword',level:2,key:'KeyJ',id:'slash',title:'वायु प्रहार',hint:'तलवार का बटन दबाकर रखें।',ready:'सुनहरा चार्ज तैयार • अब छोड़ें।',duration:CHARGE_TIMING.normal},
  {kind:'bow',level:3,key:'KeyK',id:'fire',title:'दिव्य अग्नि प्रहार',hint:'तीर का बटन लाल चार्ज तक दबाकर रखें।',ready:'लाल चार्ज तैयार • तीन तीर छोड़ें।',duration:CHARGE_TIMING.agni},
  {kind:'sword',level:3,key:'KeyJ',id:'slash',title:'अग्नि वायु प्रहार',hint:'तलवार का बटन लाल चार्ज तक दबाकर रखें।',ready:'लाल चार्ज तैयार • अब छोड़ें।',duration:CHARGE_TIMING.agni}
 ],
 index:0,pending:null,last:null,retry:false,
 init(){if(this.loaded)return;this.loaded=true;try{this.index=clamp(Number(localStorage.getItem('mahavirTrainingV2'))||0,0,this.steps.length)}catch{}},
 reset(){this.init();this.pending=null;this.retry=false;this.hide()},
 active(){this.init();return state==='play'&&place===0&&this.index<this.steps.length},
 allows(key){return !this.active()||!this.pending&&key===this.steps[this.index].key},
 hide(){const el=$('chargeLesson');if(el)el.hidden=true;$('trainingShade').hidden=true;document.body.classList.remove('trainingLock','trainingPrompt');for(const id of ['fire','slash'])$(id)?.classList.remove('lessonFocus');this.last=null},
 action(kind,level){
  if(!this.active()||this.pending)return
  const step=this.steps[this.index],success=step.kind===kind&&step.level===level
  this.pending={success,elapsed:0};this.retry=!success
  $('trainingShade').hidden=true;document.body.classList.remove('trainingPrompt')
  for(const id of ['fire','slash'])$(id).classList.remove('lessonFocus');this.last=null
 },
 tick(dt){
  if(!this.active()||!this.pending)return
  this.pending.elapsed+=dt
  if(this.pending.elapsed<.55||agni.active||archery.drawing||archery.follow>0||archery.pending||arsenal.wait>0||swing>0)return
  const success=this.pending.success;this.pending=null
  if(success){this.index++;this.retry=false;try{localStorage.setItem('mahavirTrainingV2',String(this.index))}catch{}}
  if(this.index>=this.steps.length){this.hide();say('प्रशिक्षण पूरा! अब युद्ध करो।',2.2)}
 },
 update(){
  if(!this.active()||story.active||defeat.active||arrival>0){if(this.last!==null||!$('trainingShade').hidden)this.hide();return}
  document.body.classList.add('trainingLock')
  if(this.pending||agni.active){$('trainingShade').hidden=true;document.body.classList.remove('trainingPrompt');return}
  const step=this.steps[this.index],bow=step.kind==='bow',holding=bow?archery.drawing:arsenal.held,age=bow?archery.age:arsenal.age
  const ready=!!step.duration&&holding&&age>=step.duration
  const over=step.level===2&&holding&&age>=CHARGE_TIMING.agni
  const key=this.index+'|'+ready+'|'+over+'|'+this.retry
  const el=$('chargeLesson')
  $('trainingShade').hidden=false;document.body.classList.add('trainingPrompt');el.hidden=false
  if(this.last!==key){
   this.last=key
   el.querySelector('strong').textContent='प्रशिक्षण '+(this.index+1)+' / '+this.steps.length+'  •  '+step.title
   el.querySelector('span').textContent=over?'चार्ज आगे निकल गया • फिर कोशिश करें।':ready?step.ready:step.hint
   el.querySelector('small').textContent=this.retry?'यह वार अभी पूरा नहीं हुआ। फिर से सही चार्ज करें।':step.duration?'चार्ज पूरा होने पर बटन छोड़ना है।':'केवल चमकता हुआ बटन दबाएँ।'
   for(const b of ['fire','slash'])$(b).classList.toggle('lessonFocus',b===step.id)
  }
  const progress=step.duration&&holding?clamp(age/step.duration,0,1):0
  el.style.setProperty('--lesson-progress',progress.toFixed(2))
  el.style.setProperty('--lesson-ink',step.level===3?'#ff8066':bow?'#ffd871':'#ffe09b')
 }
}
const DIVYA_GRAB_MAT=new T.MeshBasicMaterial({color:0xffdc78});
// Grab runs independently from skill input and unlock progression.
const grabMove={
 active:false,phase:'',age:0,left:0,target:null,parts:[],projectile:null,
 allowed(e){return !!(e&&!e.boss&&!e.crystal&&!e.solarSealed&&!e.shifting&&e.hp>0&&e.body&&e.arms?.length&&e.legs?.length)},
 mountSword(pitch=0){const h=hero;mountWeapon(h.blade,h.right.hand);h.blade.visible=true;h.body.updateWorldMatrix(true,true);const inv=h.right.hand.getWorldQuaternion(new T.Quaternion()).invert();h.blade.quaternion.setFromEuler(new T.Euler(pitch,0,0)).premultiply(inv.multiply(h.body.getWorldQuaternion(new T.Quaternion())))},
 start(){
  if(this.active||state!=='play'||chargeLesson.active()||cinematic()||prayer.pending||prayer.active||puzzle.active||objective||kaal.trial()||graphicsLost||swing>0||arsenal.held||arsenal.wait>0||archery.drawing||rain.active||dash>0||thunder.posing)return;
  const ordered=enemies.filter(e=>e.hp>0).sort((a,b)=>a.p.distanceToSquared(hero.p)-b.p.distanceToSquared(hero.p)),e=ordered.find(e=>this.allowed(e)&&e.p.distanceTo(hero.p)<=2.9);
  if(!e){say(ordered[0]?.boss&&ordered[0].p.distanceTo(hero.p)<4?'बॉस को पकड़ा नहीं जा सकता।':'सामान्य दानव के पास जाएँ।',1.55);return}
  clearControls();resetMotion();arrival=0;run=sprint=0;this.bystanders=enemies.filter(f=>f!==e).map(f=>({f,visible:f.root.visible}));for(const x of this.bystanders)x.f.root.visible=false;this.active=true;this.phase='catch';this.age=0;this.target=e;this.origin=e.p.clone();this.startP=hero.p.clone();this.front=hero.p.clone().sub(e.p).setY(0).normalize();if(this.front.lengthSq()<.1)this.front.set(0,0,1);
  this.side=new V().crossVectors(up,this.front).normalize();this.yaw=Math.atan2(this.front.x,this.front.z);this.size=e.root.scale.y;
  this.shield=e.grabShield?.visible?e.grabShield:null;this.axe=e.grabAxe?.visible?e.grabAxe:null;this.axeProp=null;this.axeStrike=false;this.axeSnatched=false;this.axeSwingSound=false;this.didBreak=false;this.shieldProp=null;this.shieldReleased=false;this.shieldLanded=false;this.didFinish=false;this.arrowHit=false;this.savedClipping=r.localClippingEnabled;notice=0;this.left=0;this.parts=[];this.projectile=null;this.originalScale=e.root.scale.clone();this.skyHeight=0;this.bowVoiced=false;this.takeoffSound=false;this.plungeSound=false;this.landed=false;this.swordArc=null;this.swordArcMat=null;
  e.wind=0;e.zone.visible=false;e.stun=0;face(e,hero.p);this.enemyYaw=e.body.rotation.y;document.body.classList.add('grabScene');weaponSfx.play('swordSwing',.45);this.hud()
 },
 input(key){if(this.phase==='choose'&&(key==='KeyJ'||key==='KeyK')){this.phase=key==='KeyJ'?'sword':'bow';this.age=0;this.hud()}},
 hud(){
  const b=$('grab'),show=state==='play'&&this.active;
  b.classList.toggle('cooling',this.left>0);b.dataset.seconds=this.left>0?String(Math.ceil(this.left)):'';
  b.style.setProperty('--arc',360*(1-this.left/10)+'deg');
  document.body.classList.toggle('grabScene',show);document.body.classList.toggle('grabChoice',show&&this.phase==='choose');
  const el=$('grabPrompt');el.hidden=true;el.firstElementChild.textContent=this.phase==='choose'?'फिनिशर चुनें':this.phase==='shield'?'ढाल भंग':this.phase==='sword'?'आकाश प्रहार':this.phase==='bow'?'आकाश बाण':'पकड़';
  el.lastElementChild.textContent=this.phase==='choose'?'तलवार या धनुष दबाएँ':'';
 },
 stop(reset=false){
  if(this.shieldProp){scene.remove(this.shieldProp);this.shieldProp=null}
  if(this.axeProp){scene.remove(this.axeProp);this.axeProp=null}if(this.active&&this.axe&&!this.didFinish&&enemies.includes(this.target))this.axe.visible=true;
  for(const x of this.bystanders||[])x.f.root.visible=x.visible;this.bystanders=[];
  for(const p of this.parts){scene.remove(p.node);p.mat.dispose()}this.parts=[];
  if(this.active)r.localClippingEnabled=this.savedClipping;
  if(this.projectile){scene.remove(this.projectile);this.projectile=null}
  if(this.boltTrail){scene.remove(this.boltTrail);this.boltTrail.material.dispose();this.boltTrail.geometry.dispose();this.boltTrail=null}
  if(this.streak){scene.remove(this.streak);this.streak.material.dispose();this.streak=null}
  if(this.active&&this.target&&enemies.includes(this.target)){this.target.root.visible=true;this.target.root.scale.copy(this.originalScale);this.target.p.copy(this.origin);this.target.body.position.y=0}
  if(this.swordArc){scene.remove(this.swordArc);this.swordArc.geometry.dispose();this.swordArc.material.dispose();this.swordArc=null}if(this.active){hero.body.rotation.x=hero.body.rotation.z=0;hero.body.position.set(0,0,0);hero.bow.scale.setScalar(1);hero.arrow.scale.setScalar(1);archery.cancel();resetMotion();hero.arrow.visible=false;hero.magic.visible=false;hero.glow.intensity=0;pose()}
  this.fixedSwordCamera=null;this.fixedSwordLast=-1;this.fixedSwordTilt=null;this.fixedSwordLens=null;if(this.active&&this.phase==='sword'){cam.fov=48;cam.updateProjectionMatrix()}this.active=false;this.phase='';this.target=null;this.age=0;if(reset)this.left=0;this.hud()
 },
 basePose(distance=1.12){
  const h=hero,e=this.target;
  if(!this.didFinish){e.p.copy(this.origin);e.body.rotation.y=this.enemyYaw}
  h.p.copy(this.origin).addScaledVector(this.front,distance);clampPosition(h.p);h.body.position.set(0,0,0);h.body.rotation.set(0,this.yaw,0,'YXZ');pose();
 },
 grip(){const h=hero,e=this.target;h.chest.rotation.x=-.16;h.left.shoulder.rotation.set(1.32,-.12,-.48);h.left.elbow.rotation.x=.5;h.right.shoulder.rotation.set(1.1,.18,.41);h.right.elbow.rotation.x=.44;for(const a of e.arms){a.upper.rotation.set(.7,0,a.s*.58);a.elbow.rotation.x=.63}e.chest.rotation.x=.12},
 snatchShield(a){
  const e=this.target,h=hero;this.basePose(1.03);
  const reach=ease(a/.24),pull=ease((a-.24)/.27),throwing=ease((a-.51)/.23);
  this.grip();h.chest.rotation.set(-.18*reach+.12*pull,-.36*pull+.48*throwing,0);
  // Move the free hand toward the original shield's actual world position.
  h.root.updateWorldMatrix(true,true);e.root.updateWorldMatrix(true,true);
  if(!this.didBreak){
   const actual=this.shield.getWorldPosition(new V());
   reachHand(h.left,h.chest.worldToLocal(actual.clone()),new V(-1,-.2,0),reach);
   if(a>=.24){
    this.didBreak=true;this.shieldProp=this.shield.clone(true);
    const node=this.shieldProp;scene.add(node);this.shield.matrixWorld.decompose(node.position,node.quaternion,node.scale);
    this.shieldOrigin=node.position.clone();this.shieldOrient=node.quaternion.clone();this.shieldSize=node.scale.clone();this.shield.visible=false;
    weaponSfx.play('chainPull',.48);
   }
  }
  if(this.shieldProp){
   const node=this.shieldProp;
   h.left.shoulder.rotation.set(1.36-.78*pull+.44*throwing,0,-.32-1.02*pull-.52*throwing);h.left.elbow.rotation.x=.55+.42*pull-.63*throwing;
   h.right.shoulder.rotation.set(.94-.42*pull,0,.35);h.right.elbow.rotation.x=.55;
   h.root.updateWorldMatrix(true,true);const palm=h.left.hand.getWorldPosition(new V());
   if(a<.71){
    const handQ=h.left.hand.getWorldQuaternion(new T.Quaternion());
    // A continuous pull from the enemy's arm to the player's palm.
    node.position.copy(this.shieldOrigin).lerp(palm,pull);node.quaternion.copy(this.shieldOrient).slerp(handQ,pull);
   }else{
    if(!this.shieldReleased){
     this.shieldReleased=true;this.shieldReleasePoint=node.position.clone();this.shieldReleaseQ=node.quaternion.clone();
     this.shieldLanding=this.shieldReleasePoint.clone().addScaledVector(this.side,3.0).addScaledVector(this.front,.32).setY(.13);
     clampPosition(this.shieldLanding);weaponSfx.play('dodge',.75);
    }
    const u=clamp((a-.71)/.52,0,1);node.position.lerpVectors(this.shieldReleasePoint,this.shieldLanding,u);node.position.y+=.65*sin(PI*u);
    node.quaternion.copy(this.shieldReleaseQ).multiply(new T.Quaternion().setFromAxisAngle(new V(.4,.8,.3).normalize(),TAU*u));
    if(u>=1){node.rotation.set(0,this.enemyYaw,0);if(!this.shieldLanded){this.shieldLanded=true;weaponSfx.play('armorHit',.60)}}
   }
  }
  if(a>=1.44){this.phase='choose';this.age=0}
 },
 axeFinish(a){
  const e=this.target,h=hero;this.basePose(1.18);this.grip();
  const pull=ease((a-.18)/.35),wind=ease((a-.53)/.32),strike=ease((a-.85)/.33),rest=ease((a-1.18)/.43);
  h.chest.rotation.set(-.15+.12*wind,.24*pull-.67*wind+.91*strike,0);
  h.root.updateWorldMatrix(true,true);e.root.updateWorldMatrix(true,true);
  if(!this.axeSnatched){
   const point=this.axe.getWorldPosition(new V());
   reachHand(h.right,h.chest.worldToLocal(point.clone()),new V(1,-.25,0),ease(a/.18));
   if(a>=.18){this.axeSnatched=true;this.axeProp=this.axe.clone(true);scene.add(this.axeProp);this.axe.matrixWorld.decompose(this.axeProp.position,this.axeProp.quaternion,this.axeProp.scale);this.axeStart=this.axeProp.position.clone();this.axeStartQ=this.axeProp.quaternion.clone();this.axe.visible=false;weaponSfx.play('chainPull',.44)}
  }
  if(this.axeProp){
   h.right.shoulder.rotation.set(1.03+.93*wind-.57*strike,-.82*wind+.50*strike,.4);h.right.elbow.rotation.x=.73-.46*strike;h.left.shoulder.rotation.set(1.25-.45*strike,0,-.31);h.left.elbow.rotation.x=.53;
   h.root.updateWorldMatrix(true,true);
   const palm=h.right.hand.getWorldPosition(new V());
   this.axeProp.position.copy(this.axeStart).lerp(palm,pull);
   const angle=-1.90*wind+2.62*strike;
   const q=new T.Quaternion().setFromEuler(new T.Euler(-.24+.2*wind,this.yaw+angle,.1*wind,'YXZ'));
   this.axeProp.quaternion.copy(this.axeStartQ).slerp(q,pull);
  }
  if(a>=.85&&!this.axeSwingSound){this.axeSwingSound=true;weaponSfx.play('swordHeavy',.77)}
  if(a>=1.12&&!this.axeStrike){
   this.axeStrike=true;this.defeatTarget();shatter(this.origin,Math.max(1.0,this.size));contact.spray(this.origin,0x8de3ff,24,1.65*this.size);
   const puff=put(scene,new T.Sprite(landingDust),this.origin.x,1.15,this.origin.z);puff.scale.set(1.85,1.35,1);effect(puff,.54,new V(0,1.25,0));ripple(this.origin,0xa9eaff,2.1,.4);weaponSfx.play('swordHit',.9);
  }
  if(a>=1.36&&this.axeProp){this.axeProp.position.addScaledVector(this.side,.1+rest*.4);this.axeProp.rotation.z+=rest}
  if(a>=1.64){this.axeSwingSound=false;this.stop();return}
 },
 defeatTarget(){
  const e=this.target;if(this.didFinish||!enemies.includes(e))return;this.didFinish=true;e.hp=0;removeEnemy(e);enemies.splice(enemies.indexOf(e),1);kills++;score+=e.heavy?300:150;styleMove('GRAB FINISH','grab',36);
 },
 makeStone(){
  this.defeatTarget();
  shatter(this.origin,Math.max(1.0,this.size*1.18));
  const point=this.origin.clone().setY(this.size*1.38);
  contact.spray(this.origin,0x83ddff,34,this.size*1.35);
  for(let i=0;i<7;i++){
   const mat=landingDust.clone();mat.color.set(0x9a9593);mat.opacity=.68;const puff=put(scene,new T.Sprite(mat),point.x+.23*sin(i*2.4),point.y+.1*cos(i),point.z+.23*cos(i*2.4));puff.scale.set(.75,.75,1);
   const p0=puff.position.clone();effect(puff,.92+(.08*(i%3)));effects.at(-1).travel=u=>{puff.position.copy(p0).add(new V(1.65*u*sin(i*2.4),.65*u,1.65*u*cos(i*2.4)));puff.scale.setScalar(.75+1.8*u);mat.opacity=.68*(1-u);if(u===1)mat.dispose()};
  }
  this.streak=box(scene,0xb4eaff,this.origin.x,this.size*1.25,this.origin.z,.055,this.size*2.85,.09);
  this.streak.material=new T.MeshBasicMaterial({color:0xc3f6ff,transparent:true,opacity:1});
  weaponSfx.play('swordHit',1);weaponSfx.play('chainStone',1);ripple(this.origin,0x8bdfff,3.2,.65)
 },
 updateStone(u){if(this.streak)this.streak.material.opacity=Math.max(0,1-4*u)},
  swordGlow(u){
  if(!this.swordArc){
   const geo=new T.TorusGeometry(1.65,.105,6,56,PI*1.63),mat=new T.MeshBasicMaterial({color:0x249dff,transparent:true,opacity:.93,depthWrite:false,blending:T.AdditiveBlending});
   this.swordArc=new T.Mesh(geo,mat);scene.add(this.swordArc)
  }
  const arc=this.swordArc;arc.visible=u>0&&u<1;arc.position.copy(hero.body.localToWorld(new V(0,1.3,0)));
  arc.rotation.set(0,this.yaw,TAU*u,'YXZ');arc.material.opacity=.86*sin(PI*u);arc.scale.setScalar(1+.16*sin(PI*u))
 },
 swordVertical(tipY,weight=1){
  const h=hero;
  h.body.rotation.set(0,this.yaw,0,'YXZ');h.chest.rotation.set(.08,0,0);
  h.chest.updateMatrix();const inv=h.chest.matrix.clone().invert();
  reachHand(h.right,new V(.02,1.90,-.64).applyMatrix4(inv),new V(1,.18,-1),1);
  reachHand(h.left,new V(-.12,1.83,-.54).applyMatrix4(inv),new V(-1,.28,-.6),1);
  mountWeapon(h.blade,h.right.hand);h.blade.visible=true;h.root.updateWorldMatrix(true,true);
  h.blade.quaternion.copy(h.right.hand.getWorldQuaternion(new T.Quaternion()).invert()).multiply(new T.Quaternion().setFromUnitVectors(up,new V(0,-1,0)));
  h.root.updateWorldMatrix(true,true);
  const tip=h.tip.getWorldPosition(new V()),delta=this.origin.clone().setY(tipY).sub(tip);
  // Align the actual mesh tip, not an approximate weapon angle.
  h.p.x+=delta.x*weight;h.p.z+=delta.z*weight;h.body.position.y+=delta.y*weight;
 },
 step(dt){
  const e=this.target;if(!e){this.stop();return}
  this.age+=dt;const a=this.age,h=hero;
  if(this.phase==='catch'){
   const u=ease(a/.43);this.basePose();h.p.lerpVectors(this.startP,h.p.clone(),u);this.grip();if(a>=.43){this.phase=this.shield?'shield':this.axe?'axe':'choose';this.age=0}
  }else if(this.phase==='shield'){
   this.snatchShield(a);
  }else if(this.phase==='axe'){this.axeFinish(a);
  }else if(this.phase==='choose'){this.basePose();this.grip();if(a>12){this.stop();say('पकड़ छोड़ी गई।',1.2);return}}
  else if(this.phase==='sword'){
   const launch=.42,flipEnd=1.18,aimEnd=1.52,impactAt=2.08,landAt=2.56,finishAt=3.50;
   this.basePose(1.18);
   if(a<launch){
    const q=clamp(a/launch,0,1),u=ease(q);
    h.p.copy(this.origin).addScaledVector(this.front,1.18-.72*u);h.body.position.y=1.38*this.size*u;
    h.chest.rotation.x=-.35*sin(PI*q);h.left.shoulder.rotation.set(1.1+.3*u,0,-.44);h.left.elbow.rotation.x=.48;
    h.right.shoulder.rotation.set(.42+.82*u,0,.26);h.right.elbow.rotation.x=.5;h.legs[0].thigh.rotation.x=.25+1.05*sin(PI*.72*q);h.legs[0].knee.rotation.x=-.32-.72*sin(PI*q);h.legs[1].thigh.rotation.x=.16+.33*u;h.legs[1].knee.rotation.x=-.3-.58*u;
   }else if(a<flipEnd){
    if(!this.takeoffSound){weaponSfx.play('swordHeavy',.85);this.takeoffSound=true}
    const q=clamp((a-launch)/(flipEnd-launch),0,1),turn=-TAU*ease(q),tuck=sin(PI*q),rise=1-(1-q)**2;
    const feet=1.38*this.size+4.25*rise;
    h.p.copy(this.origin).addScaledVector(this.front,.46-.16*ease(q));
    h.body.rotation.set(turn,this.yaw,0,'YXZ');
    // Somersault around the pelvis, not around the feet: compensate the pivot.
    const pivot=new V(0,1.3,0),offset=pivot.clone().sub(pivot.clone().applyQuaternion(h.body.quaternion));h.body.position.copy(offset).add(new V(0,feet,0));
    h.chest.rotation.x=.36*tuck;h.head.rotation.x=.15*tuck;
    for(const l of h.legs){l.thigh.rotation.x=.18+1.5*tuck;l.knee.rotation.x=-.26-1.45*tuck}
    h.left.shoulder.rotation.set(.5+1.5*tuck,-.16,-.4);h.left.elbow.rotation.x=.66;h.right.shoulder.rotation.set(1.45+.8*tuck,0,.15);h.right.elbow.rotation.x=.72;this.mountSword(.1+1.1*tuck);
   }else if(a<impactAt){
    if(this.swordArc)this.swordArc.visible=false;
    const aim=ease((a-flipEnd)/(aimEnd-flipEnd)),dive=clamp((a-aimEnd)/(impactAt-aimEnd),0,1);
    const head=e.head.getWorldPosition(new V()),top=head.y+.16*this.size;
    h.p.copy(this.origin).addScaledVector(this.front,.32);
    h.body.position.y=1.38*this.size+4.25;h.chest.rotation.x=.04;
    for(const l of h.legs){l.thigh.rotation.x=.18+.34*(1-dive);l.knee.rotation.x=-.31-.45*(1-dive)}
    this.swordVertical(top+3.5*(1-dive*dive),aim);
    // The plunge begins slowly, then accelerates along a fixed vertical line.
    if(a>=aimEnd&&!this.plungeSound){weaponSfx.play('swordSwing',.88);this.plungeSound=true}
   }else{
    const hitProgress=clamp((a-impactAt)/(landAt-impactAt),0,1),recovery=ease((a-landAt)/.64);
    if(!this.didFinish){
     const top=e.head.getWorldPosition(new V()).y+.16*this.size;
     h.p.copy(this.origin).addScaledVector(this.front,.32);h.body.position.y=4.2;this.swordVertical(top);
     this.contactTip=h.tip.getWorldPosition(new V());this.makeStone();
    }
    const q=ease(hitProgress),top=this.contactTip?.y||2.4;
    h.p.copy(this.origin).addScaledVector(this.front,.32);h.body.position.y=4.2;
    if(hitProgress<.65){this.swordVertical(top*(1-q)+.07*q);for(const l of h.legs){l.thigh.rotation.x=.34+.46*q;l.knee.rotation.x=-.55-.5*q}}
    else{
     const settle=ease((hitProgress-.65)/.35),kneel=settle*(1-recovery);
     h.p.copy(this.origin).addScaledVector(this.front,-.40*settle).addScaledVector(this.side,.52*settle);
     h.body.position.y=(1-settle)*1.65-.45*kneel;
     h.chest.rotation.x=.24*kneel;
     h.legs[0].thigh.rotation.x=.25+1.08*kneel;h.legs[0].knee.rotation.x=-.32-1.19*kneel;
     h.legs[1].thigh.rotation.x=.15+.19*kneel;h.legs[1].knee.rotation.x=-.28-1.42*kneel;
     h.right.shoulder.rotation.set(.38+.66*kneel,0,.53);h.right.elbow.rotation.x=.28;h.left.shoulder.rotation.set(.5*kneel,0,-.25);h.left.elbow.rotation.x=.55;fitBoots(h);this.mountSword(2.0-.52*kneel);
    }
    this.updateStone(clamp((a-impactAt)/1.13,0,1));
    if(a>=landAt&&!this.landed){this.landed=true;ripple(this.origin,0x86ddff,4.0,.72);contact.spray(this.origin,0xa9eaff,24,.15);weaponSfx.play('agniImpact',.55)}
    if(a>=finishAt){this.plungeSound=false;this.stop();return}
   }
  }else if(this.phase==='bow'){
   this.basePose(1.4+ease(a/.6)*.9);
   const throwU=ease(a/.58),draw=ease((a-.48)/1.30),fired=a>=1.90,u=Math.max(0,a-1.90);
   if(!this.didFinish){this.skyHeight=3.25*throwU+Math.max(0,u-.22)*13;e.p.y=this.skyHeight;e.body.position.y=0;e.root.scale.copy(this.originalScale).multiplyScalar(fired?Math.max(.018,1-ease((u-.22)/1.02)):1);e.body.rotation.x=-.5*throwU;e.chest.rotation.x=-.15;for(const arm of e.arms){arm.upper.rotation.set(1,0,arm.s*.85);arm.elbow.rotation.x=.53}}
   if(a<.58){h.left.shoulder.rotation.set(1.15+1.5*throwU,0,-.25);h.right.shoulder.rotation.set(1.15+1.5*throwU,0,.25);h.left.elbow.rotation.x=h.right.elbow.rotation.x=.7}
   else{
    // Drop to one knee while nocking, hold through the release, then stand up.
    const kneel=ease((a-.58)/.26)*(1-ease((a-3.14)/.36));
    h.body.position.y=-.54*kneel;
    h.legs[0].thigh.rotation.x=.16+1.20*kneel;h.legs[0].knee.rotation.x=-.28-1.25*kneel;
    h.legs[1].thigh.rotation.x=.14+.18*kneel;h.legs[1].knee.rotation.x=-.28-1.45*kneel;
    fitBoots(h);mountWeapon(h.bow,h.left.hand);archery.drawing=true;archery.age=.38+1.55*draw;archery.spoken=draw>.34&&!fired;archery.pose(h);archery.drawing=false;archery.spoken=false;h.bow.visible=true;h.arrow.visible=!fired;
    h.chest.updateMatrix();const inv=h.chest.matrix.clone().invert();
    reachHand(h.left,new V(-.03,2.35,-.62).applyMatrix4(inv),new V(-1,-1,0),draw);
    reachHand(h.right,new V(.23,2.0,-.11+.22*draw+.31*Number(fired)).applyMatrix4(inv),new V(1,.38,-1.35),draw);
    const aim=this.origin.clone().add(new V(0,this.skyHeight+1.35*e.root.scale.y,0)).sub(h.left.hand.getWorldPosition(new V())).normalize();
    h.bow.quaternion.copy(h.left.hand.getWorldQuaternion(new T.Quaternion()).invert()).multiply(new T.Quaternion().setFromUnitVectors(new V(0,0,-1),aim));
    const nock=fired?new V(0,.085,.23):h.bow.worldToLocal(h.right.hand.getWorldPosition(new V()));
    h.arrow.position.copy(nock);h.arrow.scale.setScalar(1+1.8*draw);h.arrow.quaternion.setFromUnitVectors(new V(0,0,-1),new V(0,.085,0).sub(nock).normalize());
    h.cord.forEach((segment,i)=>{const tip=new V(0,i?1.13:-1.13,.23);segment.position.lerpVectors(tip,nock,.5);segment.scale.z=tip.distanceTo(nock);segment.quaternion.setFromUnitVectors(new V(0,0,1),tip.sub(nock).normalize())});
   }
   if(draw>.70&&!this.bowVoiced){this.bowVoiced=true;speakLocal('divya')}
   if(fired&&!this.projectile){h.magic.visible=false;h.glow.intensity=0;this.projectile=specialShaft.clone();this.projectile.scale.setScalar(3);this.projectile.traverse(o=>{if(o.isMesh)o.material=DIVYA_GRAB_MAT});scene.add(this.projectile);this.fireOrigin=h.bow.getWorldPosition(new V());this.boltTrail=new T.Mesh(new T.CylinderGeometry(.075,.11,1,10),new T.MeshBasicMaterial({color:0xffd478,transparent:true,opacity:.94,depthWrite:false}));scene.add(this.boltTrail);weaponSfx.play('arrowRelease',1);hiss(3700,430,.3,.25);ripple(hero.p,0xffd470,1.9,.45)}
   if(fired&&!this.didFinish){const pt=this.origin.clone().add(new V(0,this.skyHeight+1.45*e.root.scale.y,0));this.projectile.position.lerpVectors(this.fireOrigin,pt,ease(u/.22));this.projectile.quaternion.setFromUnitVectors(new V(0,0,-1),pt.clone().sub(this.fireOrigin).normalize());const line=this.projectile.position.clone().sub(this.fireOrigin);this.boltTrail.position.copy(this.fireOrigin).addScaledVector(line,.5);this.boltTrail.quaternion.setFromUnitVectors(up,line.clone().normalize());this.boltTrail.scale.y=Math.max(.02,line.length());this.boltTrail.material.opacity=Math.max(0,.95-u*1.25);this.projectile.visible=u<.55;this.projectile.scale.setScalar(3*(1-ease((u-.30)/.25))+.001*ease((u-.30)/.25));if(u>=.22&&!this.arrowHit){this.arrowHit=true;weaponSfx.play('arrowHit',1);contact.spray(this.origin,0xffdd7e,12,3.5);hiss(1700,135,.48,.27)}}
   if(u>=1.25&&!this.didFinish){contact.spray(this.origin,0xffe6a2,10,this.skyHeight+.5);this.defeatTarget();if(this.projectile)this.projectile.visible=false}
   if(a>=3.5){this.arrowHit=false;this.stop();return}
  }
  this.hud();
 },
 // Locked low-angle rig: no per-frame collision reposition or camera bob.
 swordCamera(dt){
  const a=this.age,wide=cam.aspect>=1;
  if(!this.fixedSwordCamera){
   const blocks=stage?.userData?.cameraBlocks||[],eyes=[this.origin.clone().setY(1.25),this.origin.clone().setY(3.0),this.origin.clone().setY(7.8)];
   // Find one unobstructed front-facing ground-level position for the entire shot.
   let found=null;
   for(const radius of [5.15,5.8,4.6,6.6,4.05]){for(const angle of [.33,-.33,.55,-.55,.79,-.79,0,1.01,-1.01]){
    const q=this.origin.clone().addScaledVector(this.front.clone().applyAxisAngle(up,PI+angle),radius);q.y=1.08;
    if(!shotSafety.blocked(q,eyes,blocks)){found=q;break}
   }if(found)break}
   this.fixedSwordCamera=found||this.origin.clone().addScaledVector(this.front,-3.25).setY(1.12);this.fixedSwordLast=-1;this.fixedSwordTilt=null;this.fixedSwordLens=null;
  }
  const pos=this.fixedSwordCamera,dist=Math.hypot(pos.x-this.origin.x,pos.z-this.origin.z);
  // Continuous time envelope: aim upward as the hero rises and back down as he lands.
  const take=ease(a/.42),rise=1-(1-clamp((a-.42)/.76,0,1))**2;
  let top=a<.42?2.9+1.45*this.size*take:a<1.18?3.15+1.45*this.size+4.25*rise:
   a<1.52?8.75+.35*ease((a-1.18)/.34):a<2.08?9.1-3.5*clamp((a-1.52)/.56,0,1)**2:
   a<2.56?5.6-2.8*ease((a-2.08)/.48):2.8;
  // Fit actual animated hero height as well; computing the envelope uses no terrain movement.
  hero.root.updateWorldMatrix(true,true);
  const hp=hero.body.localToWorld(new V(0,1.35,0));
  top=Math.max(top,hp.y+1.6);
  const bottomPitch=Math.atan2(-.22-pos.y,dist),topPitch=Math.atan2(top-pos.y,dist);
  const desired=(topPitch+bottomPitch)*.50;
  const lens=clamp((topPitch-bottomPitch)*180/PI+10,wide?52:55,80);
  const delta=Math.max(0,a-this.fixedSwordLast),blend=this.fixedSwordLast<0?1:1-Math.exp(-Math.max(.008,delta)*9);
  this.fixedSwordTilt=this.fixedSwordTilt===null?desired:this.fixedSwordTilt+(desired-this.fixedSwordTilt)*blend;
  this.fixedSwordLens=this.fixedSwordLens===null?lens:Math.max(lens-2,this.fixedSwordLens+(lens-this.fixedSwordLens)*blend);
  this.fixedSwordLast=a;
  cam.clearViewOffset();cam.position.copy(pos);
  cam.fov=this.fixedSwordLens;cam.updateProjectionMatrix();
  cam.lookAt(this.origin.clone().setY(pos.y+Math.tan(this.fixedSwordTilt)*dist));
  cam.updateMatrixWorld(true)
 },
 camera(dt){
  const e=this.target;if(!e)return;const a=this.age,narrow=cam.aspect<1,sword=this.phase==='sword',bow=this.phase==='bow';
  if(sword){this.swordCamera(dt);return}
  const heroHeight=hero.body.position.y+2.65,enemyHeight=bow?Math.min(25,this.skyHeight+e.root.scale.y*2.8):this.size*2.85;
  const upper=Math.max(heroHeight+(sword&&a<1.52?.65:0),enemyHeight);
  const aim=this.origin.clone().lerp(hero.p,bow?.34:.15).setY(Math.max(1.38,upper*(bow&&a>1.9?.55+.38*ease((a-2.12)/.76):.49)));
  if(this.phase==='shield'&&this.shieldLanding)aim.lerp(this.shieldLanding.clone().setY(1.38),.21*ease((a-.71)/.38));
  const back=this.front.clone().applyAxisAngle(up,sword?PI-.30:bow?.28:this.phase==='axe'?PI-.68:-.93);
  const close=sword?ease((a-1.52)/.56):0;
  let distance=Math.max((upper+1.25)/(2*Math.tan(cam.fov*PI/360)*.70),(narrow?3.0:2.3)/(Math.tan(cam.fov*PI/360)*cam.aspect*.83),7.6-2.3*close);
  if(bow&&a>2.12)distance=Math.max(distance,upper*.93+3);if(bow&&this.didFinish)distance=Math.max(distance,12);
  cam.clearViewOffset();cam.position.copy(aim).addScaledVector(back,distance);cam.position.y=bow?Math.min(4.1,2.0+upper*.16):Math.min(4.75,aim.y+.62);if(bow&&a>2.12){const track=ease((a-2.12)/.43),rear=hero.p.clone().addScaledVector(this.front,3.2).addScaledVector(this.side,.55);rear.y=3.0;cam.position.lerp(rear,track);aim.lerp(this.origin.clone().setY(this.skyHeight+.18),track)}cam.lookAt(aim);
  shotSafety.apply(dt,'grab');cam.updateMatrixWorld(true)
 }
};

gates.install();gates.onCross=w=>chapterTen.cross(w)
menu('title');frame()
