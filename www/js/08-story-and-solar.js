// Broken earth is visual only. Leave the playable floor and its collision plane intact.
const entryGround={
 create(){
  const rand=seeded(537),positions=[],colors=[],indices=[]
  const profiles=[[0,.009,0x221614],[.38,.014,0x36201a],[.74,.024,0x472a20],
                  [.92,.135,0x875037],[1.06,.109,0x754732],[1.32,.006,0x472c22]]
  const sides=56,rows=profiles.length,c=new T.Color()
  for(let i=0;i<sides;i++){
   const angle=i*TAU/sides,width=.87+.19*rand()+.07*sin(5*angle)
   for(let j=0;j<rows;j++){
    const [radius,height,tint]=profiles[j],d=width*radius
    positions.push(d*sin(angle),height*(.62+.64*rand()),d*cos(angle))
    c.setHex(tint).multiplyScalar(.53+.64*rand())
    colors.push(c.r,c.g,c.b)
    if(j){
     const a=i*rows+j,b=((i+1)%sides)*rows+j
     indices.push(a-1,a,b,b,b-1,a-1)
    }
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  const soil=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true}))
  soil.receiveShadow=true
  const chips=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({color:0x644332,roughness:1,flatShading:true}),46)
  const piece=new T.Object3D()
  for(let i=0;i<chips.count;i++){
   const angle=i*2.4,d=1+rand()**2*1.34,size=(.045+.16*rand())/d
   piece.position.set(d*sin(angle),.025,d*cos(angle))
   piece.rotation.set(rand()*.46,angle,rand()*.65)
   piece.scale.set(size,.65*size,1.28*size)
   piece.updateMatrix();chips.setMatrixAt(i,piece.matrix)
  }
  soil.add(chips)
  return soil
 },
 strike(p){
  this.soil??=this.create()
  this.soil.position.copy(p)
  scene.add(this.soil)
  groundStrike(p)
 },
 clear(){if(this.soil)scene.remove(this.soil)}
}
// Opening only. Illuminate the existing metal, never the world around the grip.
const entryMagic={
 // Suppress stray additive sprites only while the descent owns the scene.
 scenery:null,
 begin(){
  this.end()
  const hidden=[arenaEmbers.pts,...lamps,stage.userData.glow].filter(o=>o?.visible)
  this.scenery={hidden,dust:landingDust.color.clone(),opacity:landingDust.opacity}
  for(const obj of hidden)obj.visible=false
  landingDust.color.setHex(0x96654a);landingDust.opacity=.19
 },
 end(){
  this.hide()
  if(!this.scenery)return
  entryGround.clear()
  const {hidden,dust,opacity}=this.scenery
  for(const obj of hidden)obj.visible=true
  landingDust.color.copy(dust);landingDust.opacity=opacity
  this.scenery=null
 },
 weapon:null,metal:[],target:new T.Color(),
 hide(){
  for(const {mat,color,power} of this.metal){
   mat.emissive.copy(color);mat.emissiveIntensity=power
  }
  if(this.weapon)this.weapon.scale.setScalar(1)
  this.metal.length=0;this.weapon=null
 },
 reveal(weapon,sword,elapsed){
  if(this.weapon!==weapon){
   this.hide()
   this.weapon=weapon
   this.target.setHex(sword?0x53ccff:0xff981a)
   const seen=new Set()
   weapon.traverseVisible(node=>{
    const mat=node.material
    if(!node.isMesh||!mat?.emissive||mat.metalness<.2||seen.has(mat))return
    seen.add(mat)
    this.metal.push({mat,color:mat.emissive.clone(),power:mat.emissiveIntensity})
   })
  }
  const form=ease((elapsed-.1)/.86)
  weapon.scale.set(.001+.999*ease(form*2.5),.001+.999*form,.001+.999*ease(form*2.5))
  const fire=ease((elapsed-.1)/.22)*(1-ease((elapsed-.88)/.87))
  for(const {mat,color,power} of this.metal){
   mat.emissive.copy(color).lerp(this.target,fire)
   mat.emissiveIntensity=power+fire*(1.65+.15*sin(elapsed*17))
  }
 }
}
// Turn the blade on the outside of the right arm, then follow the real
// carrier all the way to its socket. Never spawn a second sword or trail.
const entryFlourish={
 grip:new V(),pole:new V(),seat:new V(),q:new T.Quaternion(),local:new T.Quaternion(),
 apply(h,age){
  const turn=ease((age-3.44)/1.06),lift=ease((age-3.02)/.55)
  const swing=ease((age-4.52)/.84),seat=ease((age-4.91)/.64)
  const release=ease((age-5.61)/.48)
  const arm=h.right,blade=h.blade
  h.chest.rotation.y+=.26*sin(turn*TAU)-.18*sin(swing*PI)
  h.head.rotation.y-=.23*sin(swing*PI)
  const mount=h.swordMount,rack=h.rack
  this.seat.copy(mount.position).applyQuaternion(rack.quaternion).add(rack.position)
  this.grip.set(1.02-.14*sin(PI*turn),.86+.24*sin(PI*turn),-.22+.58*swing)
  this.grip.lerp(this.seat,seat)
  reachHand(arm,this.grip,this.pole.set(1,-.72,-.36),lift*(1-release))
  if(age>=5.55){
   mountWeapon(blade,mount)
   blade.position.set(0,0,0);blade.quaternion.identity()
   delete blade.userData.seatTime
  }else{
   // The first turn is vertical. Move the guard behind the shoulder
   // before rotating the tip down and across the back.
   h.body.getWorldQuaternion(this.q)
   this.local.setFromEuler(this.angles.set(-.18+TAU*turn+.18*swing,0,-.32,'XZY'))
   this.q.multiply(this.local)
   this.local.setFromEuler(this.angles.set(0,0,-.32+(mount.rotation.z-TAU+.32)*swing))
   this.local.premultiply(rack.quaternion).premultiply(h.chest.getWorldQuaternion(this.chestQ))
   this.q.slerp(this.local,ease((age-4.5)/.28))
   blade.quaternion.copy(arm.hand.getWorldQuaternion(this.handQ).invert()).multiply(this.q)
  }
  if(!release)mahaveerV10.setAnatomicalHand(arm.hand,'sword',age<5.55?blade:null)
  if(age<5.55)blade.position.multiplyScalar(1-seat)
 },
 angles:new T.Euler(),handQ:new T.Quaternion(),chestQ:new T.Quaternion()
}
const story={
 active:false,
 menu(mode){
  if(prayer.active&&mode!=='pause'&&mode!=='play')prayer.clear()
  if(mode==='pause'){voice?.pause();this.overlay(false)}
  else if(mode==='play'){
   if(state==='pause'&&voice&&!voice.ended)voice.play().catch(()=>{})
   this.overlay(this.active)
  }else{hero.root.visible=true;this.active=false;entryMagic.end();voice?.pause();voice=null;this.overlay(false);hero.bow.visible=hero.blade.visible=true}
 },
 overlay(on){
  $('story').hidden=!on;document.body.classList.toggle('movie',on)
 },
 start(kind){
  clearControls();const left=thunder.left;resetAction();if(kind==='pralaya'||kind==='rupture')thunder.left=left;arrival=0;orbit.yaw=orbit.pitch=0
  hero.root.visible=kind!=='mace'
  this.active=true;this.kind=kind;this.age=0;this.event=0;this.overlay(true)
  $('storyText').textContent=''
  hero.body.rotation.y=0
  if(kind==='vajraEntry')return vajra.entry(enemies[0])
  if(kind==='raktaEntry')return rakta.entry(enemies.find(e=>e.type==='raktabeej'))
  if(kind==='raktaShift')return rakta.shift(enemies.find(e=>e.type==='raktabeej'))
  if(kind==='breach')return gateFilm.begin()
  if(kind==='sunSpear')return solar.begin()
  if(kind==='pralaya')return trident.begin()
  if(place>=7)return kaal.beginMovie(kind)
  if(kind==='blessing'){boon.start();return}
  if(place===6){
   fort.from=hero.p.clone()
   $('storyText').textContent=kind==='citadel'?'अध्याय ७   ◆   ग्रहण दुर्ग':'दुर्ग का आँगन'
   skyStory.chime();return
  }
  if(place===5){skyStory.start(kind);return}
  if(kind==='descent'){
   hero.magic.visible=false;hero.glow.intensity=0
   hero.p.set(0,38,5.3);hero.blade.visible=hero.bow.visible=false
   this.bowAt=0;this.last=0;this.bowChime=false;this.swordChime=false;this.swish=false;entryMagic.begin()
   wave=0
  }else if(kind==='mace'){
   clearScene();hp=stats.max;stats.lastScore=score;stats.lastKills=kills
   wave=3;hero.p.set(0,0,5);addFoe('warlord',0,-5,0)
  }else{
   this.from=hero.p.clone()
   valleyScene.door.visible=false
  }
 },
 line(name,text){
  $('storyText').textContent='';speakLocal(name)
 },
 finish(){
  if(this.kind==='breach'&&!gateFilm.done)return
  if(this.kind==='prayer')return
  if(this.kind==='blessing'&&!boon.completed||['rupture','gift8','pralaya','sunSpear'].includes(this.kind)&&!this.event)return
  hero.root.visible=true;this.active=false;entryMagic.end();this.overlay(false);voice?.pause();voice=null
  clearControls();hero.blade.visible=hero.bow.visible=true
  hero.bow.scale.setScalar(1);hero.blade.scale.setScalar(1)
  focus.copy(hero.p);hero.head.userData.speak(0)
  if(this.kind==='vajraEntry')return vajra.endEntry()
  if(this.kind==='raktaEntry')return rakta.endEntry()
  if(this.kind==='raktaShift')return rakta.endShift()
  if(this.kind==='breach'){gateFilm.end();finishChapter();return}
  if(this.kind==='sunSpear')return solar.end()
  if(this.kind==='pralaya')return trident.end()
  if(place>=7)return kaal.endMovie(this.kind)
  if(this.kind==='blessing'){
   score+=Math.ceil(hp)*5
   if(score>best){best=score;try{localStorage.setItem('roninBest',best)}catch{}}
   enter(6);return
  }
  if(place===6){
   run=0
   if(this.kind==='passage')hero.p.set(0,0,4.3)
   focus.copy(hero.p);spawn();return
  }
  if(place===5){skyStory.finish(this.kind);return}
  if(this.kind==='descent'){hero.p.y=0;hero.body.rotation.y=0;spawn()}
  if(this.kind==='exit')finishChapter()
 },
 step(dt){
  this.age+=dt
  if(this.kind==='breach')return gateFilm.step(dt)
  if(this.kind==='prayer')return prayer.step(dt)
  if(this.kind==='vajraEntry')return vajra.entryStep(this.age)
  if(this.kind==='raktaEntry')return rakta.entryStep(this.age)
  if(this.kind==='raktaShift')return rakta.shiftStep(this.age)
  if(this.kind==='sunSpear')return solar.movie(this.age)
  if(this.kind==='pralaya')return trident.step(dt)
  if(place>=7)return kaal.movie(dt)
  if(this.kind==='blessing')return boon.step(dt)
  if(place===6)return fort.movie()
  if(place===5)return skyStory.step(dt)
  const a=this.age,h=hero
  if(this.kind==='exit'){
   const u=ease(a/4.3)
   run=1;stride+=dt*12
   const end=new V(0,0,-reach-8)
   h.p.lerpVectors(this.from,new V(0,0,-reach+.48),ease(a/2.75))
   if(a>2.75)h.p.lerp(end,ease((a-2.75)/1.55))
   face(h,end);pose()
   if(u>=1)this.finish()
   return
  }
  if(this.kind==='mace'){
   const boss=enemies[0]
   demonPose(boss,dt,false,.22+.2*sin(a));macePose(boss,.16+.08*sin(a),0)
   if(a>.65&&!this.event){
    this.event=1;this.line('warlord','इस घाटी में तुम्हारी यात्रा समाप्त होती है, प्रहरी।')
   }
   articulate(boss,voice===calls.warlord?voice.currentTime:0,warlordKeys)
   if(a>5.36&&(voice.ended||voice.paused)){articulate(boss,0);this.finish()}
   return
  }
  const land=2.45,flight=clamp(a/land,0,1)
  h.p.y=38*(1-flight*flight)
  pose()
  // Brace before contact. Absorb the impact, settle, then rise.
  const flightPose=(1-ease((a-land+.39)/.39))*ease(a/.45)
  const brace=ease((a-land+.36)/.36)
  const kneel=brace*(1-ease((a-3.47)/1.02))
  const compression=ease((a-land)/.105)*(1-ease((a-land-.105)/.29))
  const drop=.595*kneel+.062*compression
  const riseLook=ease((a-3.25)/.85)*(1-ease((a-4.45)/.45))
  h.chest.position.y-=drop+.064*kneel
  h.chest.rotation.set(-1.03*kneel-.34*flightPose,.18*kneel+.08*flightPose,-.14*kneel,'YXZ')
  h.head.rotation.set(.46*kneel-.34*riseLook+.14*flightPose,-.18*kneel,0)
  for(const {s,thigh,knee} of h.legs){
   thigh.position.y-=drop
   thigh.rotation.x=(s>0?.14:1.42)*kneel+(s>0?-.36:.98)*flightPose
   thigh.rotation.z=s*(.12*kneel+.08*flightPose)
   knee.rotation.x=-1.52*kneel-(s>0?.58:1.25)*flightPose
  }
  fitBoots(h)
  // Right fist slams solidly into the stone on landing; left arm sweeps back heroically for balance.
  h.right.shoulder.rotation.set(1.03*kneel-.82*flightPose,-.15*kneel,.18+.22*flightPose,'YXZ')
  h.right.elbow.rotation.set(.18+.62*flightPose,0,0)
  h.left.shoulder.rotation.set(-.64*kneel+.32*flightPose,.18*kneel,-.22-.68*flightPose-.56*kneel,'YXZ')
  h.left.elbow.rotation.set(.48*kneel+.52*flightPose,0,0)
  if(kneel>0){
   // Lock the bracing wrist to a body-space contact throughout the compression.
   h.chest.updateMatrix()
   const anchor=new V(.42,.195,-.69).applyMatrix4(h.chest.matrix.clone().invert())
   reachHand(h.right,anchor,new V(.72,0,1),kneel)
   mahaveerV10.setAnatomicalHand(h.right.hand,'sword',null,kneel)
  }
  if(a>=land&&!this.event){
   this.event=1
   entryGround.strike(h.p)
   shake=Math.max(shake,.105)
  }
  // Event 2: Full Dialogue 1 ("मेरी साधना पूरी हुई।") + Magical Golden Bow Summon
  if(a>=4.50&&this.event===1){
   this.event=2;this.bowAt=a
   this.line('sadhana','मेरी साधना पूरी हुई।')
  }
  // Wait for BOTH minimum display duration (2.85s) AND voice completion so Dialogue 1 never cuts off!
  const bowDone=this.event===2&&(a-this.bowAt)>=2.85&&(!voice||voice.ended||voice.paused||voice.currentTime>=1.85)
  if(bowDone){
   this.event=3;this.last=a
   this.line('warning','दानव, अब वक्त आ गया है तुम्हें तुम्हारे कर्मों की सज़ा देने का।')
  }
  if(this.event>=2){
   const sword=this.event===3
   const elapsed=a-(sword?this.last:this.bowAt)
   const holdDur=sword?4.85:2.10
   const weapon=sword?h.blade:h.bow,hand=sword?h.right:h.left,offHand=sword?h.left:h.right
   weapon.visible=elapsed>.10
   if(sword)h.bow.visible=true
   const raise=ease(elapsed/.46)
   const lower=1-ease((elapsed-holdDur)/.56)
   const out=raise*lower
   // Expressive heroic summoning pose: torso turns slightly toward summoning hand, off-hand braced.
   h.chest.rotation.y+=(sword?-.24:.24)*out
   h.chest.rotation.x+=.06*out
   h.head.rotation.y+=(sword?.22:-.22)*out
   h.head.rotation.x-=.08*out
   hand.shoulder.rotation.set((sword?1.12:.96)*out,(sword?-.22:.22)*out,(sword?1:-1)*(.18+.38*out),'YXZ')
   hand.elbow.rotation.set((sword?.44:.54)*out,0,0)
   offHand.shoulder.rotation.set(-.18*out,0,(sword?-1:1)*(.22+.18*out),'YXZ')
   offHand.elbow.rotation.set(.42*out,0,0)
   if(sword?elapsed<5.55:elapsed<=holdDur+.56){
    mountWeapon(weapon,hand.hand)
    weapon.quaternion.copy(hand.hand.getWorldQuaternion(new T.Quaternion()).invert()).multiply(h.body.getWorldQuaternion(new T.Quaternion()))
    weapon.rotateZ((sword?-1:1)*.32)
    weapon.rotateX(sword?-.18:.08)
    mahaveerV10.setAnatomicalHand(hand.hand,sword?'sword':'bow',sword?weapon:null,ease(elapsed/.28))
    if(weapon.visible)entryMagic.reveal(weapon,sword,elapsed)
    if(!sword&&!this.bowChime&&elapsed>.18){
     this.bowChime=true;tone(520,1040,.42,.12,'triangle')
    }
    if(sword&&!this.swordChime&&elapsed>.18){
     this.swordChime=true;tone(340,920,.48,.13,'sawtooth')
    }
   }else{
    entryMagic.hide()
   }
   if(sword&&elapsed>=3.02){
    entryFlourish.apply(h,elapsed)
    if(elapsed>=3.52&&!this.swish){this.swish=true;hiss(470,1300,.42,.085)}
   }
   const sec=voice?voice.currentTime:elapsed
   const keys=sword?introJaw.warning:introJaw.sadhana, frame=sec*30, i=Math.floor(frame)
   const talking=voice&&!voice.paused&&!voice.ended
   h.head.userData.speak(talking?(keys[i]||0)*(1-(frame-i))+(keys[i+1]||0)*(frame-i):0)
   // Finish only after BOTH full Dialogue 2 duration (6.15s) AND voice completion!
   if(sword&&elapsed>=6.15&&(!voice||voice.ended||voice.paused||voice.currentTime>=5.35))this.finish()
  }
 },
 camera(){
  if(this.kind==='breach')return gateFilm.camera()
  if(this.kind==='prayer')return prayer.camera()
  if(this.kind==='vajraEntry')return vajra.entryCamera(this.age)
  if(this.kind==='raktaEntry')return rakta.entryCamera(this.age)
  if(this.kind==='raktaShift')return rakta.shiftCamera(this.age)
  if(this.kind==='sunSpear')return solar.camera(this.age)
  if(this.kind==='pralaya')return trident.camera()
  if(place>=7)return kaal.camera()
  if(this.kind==='blessing')return boon.camera()
  if(place===6)return fort.frame()
  if(place===5)return skyStory.camera()
  const a=this.age,p=hero.p,tall=cam.aspect<1
  if(this.kind==='exit'){
   cam.position.set(p.x*.74,3.3,Math.max(-reach+3,p.z+6))
   cam.lookAt(p.x,1.23,p.z);return
  }
  if(this.kind==='mace'){
   const q=enemies[0].p
   const dist=Math.max(13.65,13.6/cam.aspect)
   cam.position.set(1.27+1.4*cos(a*.58),3.52,q.z+dist)
   cam.lookAt(1.28,4.07,q.z);return
  }
  const u=ease(a/2.45)
  const bowBlend=this.event>=2?ease((a-this.bowAt)/.75):0
  const swordBlend=this.event===3?ease((a-this.last)/.85):0
  const spin=this.event===3?ease((a-this.last-4.65)/1.45):0
  // Beat-by-beat cinematic camera: Sky Drop -> Low Hero Landing -> Left 3/4 Bow Summon -> Right 3/4 Sword Summon -> Gameplay Follow
  const baseDist=tall?6.1:4.65
  const flourish=this.event===3?ease((a-this.last-2.85)/.63)*(1-ease((a-this.last-4.5)/.65)):0
  const summonDist=(tall?5.5:4.15)+1.42*swordBlend+1.53*flourish
  const endDist=tall?7.35:6.25
  const dist=(28*(1-u)+baseDist)*(1-bowBlend)+(summonDist*bowBlend)*(1-spin)+endDist*spin
  const targetAngle=PI+.32*(1-u)-.42*bowBlend*(1-swordBlend)+.44*swordBlend*(1-spin)-PI*spin+.08*sin(a*.85)*(1-spin)
  const endRise=tall?3.65:3.10
  const rise=(-16*(1-u)+1.38+.24*bowBlend)*(1-spin)+endRise*spin
  const shX=shake*sin(t*58)*.55,shY=shake*cos(t*46)*.45
  cam.position.set(dist*sin(targetAngle)+shX,Math.max(.55,p.y+rise+shY),p.z+dist*cos(targetAngle))
  const lookY=p.y+1.34+.52*swordBlend*(1-spin)+.16*flourish-.44*ease((a-2.25)/.28)+.46*ease((a-3.55)/.92)-.42*spin
  cam.lookAt(0,lookY,p.z-2*spin)
 }
}
$('skipStory').onclick=()=>{if(story.active)story.finish()}
const puzzle={
 active:false,stones:[],count:0,z:-11,
 clear(){
  if(this.node)scene.remove(this.node)
  for(const s of this.stones)s.label.remove()
  this.node=null;this.stones=[];this.active=false;this.count=0;this.drop=null
  this.auto=false
  $('hud').classList.remove('gemLesson')
  $('fire').classList.remove('teach','releaseNow')
  $('sequence').hidden=true
 },
 bound(p){
  if(!this.active){p.z=Math.max(p.z,-9);return}
  if(this.count<3||Math.abs(p.x)>2.53||this.opening<1)p.z=Math.max(p.z,this.z+1)
 },
 start(){
  this.active=true;this.count=0;this.opening=0;this.node=group(scene)
  this.gate=group(this.node,0,0,this.z)
  for(const s of [-1,1]){
   box(this.node,0x392435,s*10,1.5,this.z,14,3,.55)
   for(const y of [.3,2.87])box(this.node,gold,s*10,y,this.z+.3,14,.074,.05)
   box(this.node,red,3*s,2.5,this.z,.55,5.3,.81)
   for(let i=0;i<4;i++)box(this.node,gold,s*3,i*1.41+.32,this.z,.67,.165,.92)
   halo(this.node,0xffab38,3*s,4.4,this.z+.5,2)
  }
  box(this.node,0x291728,0,5,this.z,9,.46,1.2)
  for(let i=-4;i<=4;i++)box(this.gate,0x742220,i*.64,2.5,0,.626,5,.54)
  for(let y of [.35,2.53,4.4])box(this.gate,0xc3853e,0,y,.29,6.1,.138,.08)
  box(this.gate,gold,0,2.56,.42,1.34,1.34,.12).rotation.z=.785
  const specs=[['☾ चंद्र',0x69e4ff,5],['☀ सूर्य',0xffac1c,-5],['ϟ वज्र',0xc494ff,0]]
  this.stones=specs.map(([name,col,x],id)=>{
   const root=group(this.node,x,0,-6)
   box(root,0x453348,0,.2,0,.79,.39,.79,rock)
   const gem=group(root,0,1.56,0)
   for(let s of [-1,1])box(gem,col,0,s*.46,0,.55,.94,.55,cone).rotation.x=s<0?PI:0
   halo(gem,col,0,0,0,2.35)
   return {name,id,col,root,p:root.position,body:root,gem,crystal:true,label:makeLabel('crystalName')}
  })
  this.key=group(this.node);this.key.visible=false
  box(this.key,lit,0,.85,0,.24,.37,.17,rock);halo(this.key,0xffb921,0,.88,0,2.7)
  $('sequence').hidden=false;notice=0;orbit.yaw=orbit.pitch=0
  this.preview=true;this.view=0
  $('hud').classList.add('gemLesson')
 },
 // Keep the manual puzzle intact. A full fire draw at any point sends
 // three arrows down the three lanes and recalls any uncollected key.
 volley(){
  this.auto=true
  this.preview=true;this.view=1;orbit.yaw=orbit.pitch=0
  for(const s of this.stones)s.collected=s.id<this.count
  return [...this.stones].sort((a,b)=>a.p.x-b.p.x)
 },
 strike(s,point){
  if(!this.active||!this.auto||s.collected||s.flight)return
  const from=this.drop===s?this.key.position.clone().add(new V(0,.85,0)):point.clone()
  if(this.drop===s){this.key.visible=false;this.drop=null}
  s.gem.visible=false
  ripple(s.p,s.col,2.15,.45);sparks(s.p,'#ffcf55',12)
  effect(halo(scene,s.col,point.x,point.y,point.z,5),.27)
  for(let i=0;i<9;i++){
   const a=i*2.4
   const shard=box(scene,s.col,point.x,point.y,point.z,.095,.24,.09,cone)
   shard.rotation.set(i,a,1.1)
   effect(shard,.58,new V(cos(a)*3,1.2+(i%4)*1.5,sin(a)*3))
  }
  tone(510+s.id*130,1220,.27,.15,'sine')
  const piece=this.key.clone()
  this.node.add(piece);piece.visible=true
  piece.position.copy(from);piece.position.y-=.85
  s.flight={from,piece,age:0}
 },
 unlock(dt){
  if(this.auto)for(const s of this.stones){
   const f=s.flight
   if(!f)continue
   const u=ease(Math.min(1,(f.age+=dt)/.58))
   f.piece.position.lerpVectors(f.from,new V(0,2.56,this.z+.63),u)
   f.piece.position.y+=2.2*sin(PI*u)-.85
   f.piece.rotation.y+=dt*9
   if(u>=1){
    this.node.remove(f.piece);s.flight=null;s.collected=true
    this.count++
    if(this.count===3){
     thump();effect(halo(scene,0xffc241,0,2.56,this.z+.65,7),.35)
    }
   }
  }
  if(this.count===3){
   this.opening=Math.min(1,this.opening+dt)
   this.gate.position.y=-5.4*ease(this.opening)
  }
 },
 frame(blend){
  if(blend<=0)return
  // Frame both outer diamonds even on a narrow display or an off-axis shot.
  const p=hero.p,aim=new V(0,1.65,-5.8)
  const back=new V(0,.38,.925).normalize()
  let distance=12
  for(const v of [p,...this.stones.map(s=>s.p),new V(0,5,this.z)]){
   const d=v.clone().sub(aim)
   distance=Math.max(distance,d.dot(back)+Math.max(
    (Math.abs(d.x)+1.04)/(.37*cam.aspect),
    (Math.abs(d.y*back.z-d.z*back.y)+1.06)/.33))
  }
  const look=cam.getWorldDirection(new V).multiplyScalar(7).add(cam.position)
  cam.position.lerp(aim.clone().addScaledVector(back,distance),blend)
  cam.lookAt(look.lerp(aim,blend))
 },
 target(){
  if(!this.active||this.drop)return null
  return this.stones.filter(s=>s.gem.visible).sort((a,b)=>hero.p.distanceTo(a.p)-hero.p.distanceTo(b.p))[0]
 },
 break(kind){
  const s=this.target()
  if(!s||kind==='blade'&&s.p.distanceTo(hero.p)>3.65)return
  sparks(s.p,lit);hiss(4300,460,.28,.48)
  if(s.id!==this.count){
   this.count=0;this.stones.forEach(x=>x.gem.visible=true)
   say('गलत क्रम · पहले चंद्र',1.7);return
  }
  s.gem.visible=false;this.drop=s;this.key.visible=true
  this.key.position.copy(s.p);this.key.position.z+=1.18
  this.delay=.29
 },
 step(dt){
  if(this.preview&&(input().lengthSq()>.0001||dash>0||orbit.id!==null||orbit.yaw||orbit.pitch))this.preview=false
  this.view=clamp(this.view+dt*(this.preview?2.4:-2.4),0,1)
  const target=this.target()
  for(const s of this.stones){s.gem.rotation.y+=dt*1.4;s.gem.position.y=1.56+.12*sin(t*3+s.id)}
  if(archery.drawing&&this.count<3)face(hero,this.stones[2].p)
  else if(target&&swing<=0&&!dash)face(hero,target.p)
  if(this.drop){
   this.key.rotation.y+=dt*4
   if((this.delay-=dt)<=0&&this.key.position.distanceTo(hero.p)<1.3){
    this.drop=null;this.key.visible=false;this.count++;tone(355,830,.24)
    if(this.count===3)thump()
   }
  }
  this.unlock(dt)
  if(this.count===3&&hero.p.z<this.z-.27){this.clear();spawn()}
 },
 labels(){
  if(!this.active)return
  const target=this.target()
  const guide=$('sequence'),done=this.count===3,hold=!done&&archery.drawing,ready=hold&&archery.redReady
  const key=handheld?'धनुष':'K'
  const hint=done?'फाटक पार करो ↑':ready?'अब छोड़ो!':hold?'दबाए रखो…':this.drop?'चाबी उठाओ या '+key+' दबाए रखो':key+' दबाए रखो'
  const sub=done?'':ready?'तीन तीर तैयार हैं':hold?'लाल होने तक रुको':'तीन लाल तीर दिखें तो छोड़ो'
  if(guide.firstElementChild.textContent!==hint)guide.firstElementChild.textContent=hint
  if(guide.lastElementChild.textContent!==sub)guide.lastElementChild.textContent=sub
  guide.style.setProperty('--progress',100*clamp(hold?archery.age/CHARGE_TIMING.agni:0,0,1)+'%')
  guide.classList.toggle('readyShot',ready)
  $('fire').classList.toggle('teach',!done)
  $('fire').classList.toggle('releaseNow',!!ready)
  for(const s of this.stones){
   const key=this.drop===s
   s.label.hidden=!key&&!s.gem.visible
   if(s.label.hidden)continue
   const p=key?this.key.position:s.p
   const wide=innerWidth>innerHeight
   const [x,y,behind]=project(p,key?1.64:wide?3.85:2.78)
   s.label.textContent=(key?'◆':s===target?'◎ ':'')+(key?'चाबी':s.name)
   s.label.style.color=key||s===target?'#ffdc79':'#fff'
   locate(s.label,clamp(x,45,innerWidth-45),clamp(behind?innerHeight*.55:y,wide?78:Math.max(84,innerHeight*.22+48),innerHeight*.58))
  }
 }
}
const warnings={
 icons:[],
 hide(){
  if(this.bossCue)this.bossCue.hidden=true
  for(const el of this.icons)el.hidden=true
  $('counterHit').hidden=true
 },
 show(){
  this.hide()
  if(state!=='play'||cinematic())return
  let count=0
  const mark=(p,projectile)=>{
   const [x,y,behind]=project(p,1.4)
   if(!behind&&x>14&&x<innerWidth-14&&y>10&&y<innerHeight-10)return
   const v=p.clone().sub(hero.p).applyAxisAngle(up,-orbit.yaw)
   const angle=Math.atan2(v.z,v.x)
   const el=this.icons[count]??=makeLabel('danger')
   if(!el.isConnected)$('numbers').append(el)
   el.hidden=false;el.textContent=projectile?'➤':'❯'
   el.style.color=projectile?'#72ebff':'#ff653f'
   const narrow=innerWidth<500
   const px=innerWidth/2+(innerWidth/2-24)*cos(angle)
   const py=clamp(innerHeight*(.48+.39*sin(angle)),76,innerHeight-25)
   const low=px<178||px>innerWidth-260
   locate(el,px,low?Math.min(py,innerHeight*(narrow?.56:.49)):py)
   el.style.transform+=' rotate('+angle+'rad)';count++
  }
  const boss=enemies.find(e=>e.boss&&e.wind>0&&!e.stun&&!e.shifting&&!e.finishReady)
  if(boss)this.showBoss(boss)
  for(const e of enemies){
   if(e.wind>0)mark(e.p,e.ranged||['bolt','fan','wave'].includes(e.kind))
   if(e.recovery>0&&(e.type==='keeper'?e.open:e.boss||e.missed)&&hero.p.distanceTo(e.p)<6)$('counterHit').hidden=false
  }
  for(const b of bolts)if(b.v.dot(hero.p.clone().sub(b.o.position))>0)mark(b.o.position,true)
 },
 showBoss(e){
  const groups=[
   [['leap','dive','vajraDash','raktaRush','shadow','pounce'],'⟶','धावा • बगल हटो','#ffb34d'],
   [['slam','mace','maceFall','crusher','raktaStomp','raktaEruption'],'↓','भूमि प्रहार • घेरा छोड़ो','#ff665c'],
   [['fan','bolt','wave','vajraWave','rift','wheel'],'≋','ऊर्जा लहर • रास्ता देखो','#73dfff'],
   [['chain'],'⛓','ज़ंजीर • निशाने से हटो','#ffc783'],
   [['maceSpin'],'⟳','गदा चक्र • तैयार रहो','#ffe398'],
   [['maceSweep','raktaClaw','slice','cut'],'↻','घूमता वार • पीछे हटो','#ff9870']
  ]
  const cue=groups.find(g=>g[0].includes(e.kind))||[[],'!','भारी वार • बचाव करो','#ff946e']
  const el=this.bossCue??=makeLabel('bossCue')
  if(!el.isConnected)$('numbers').append(el)
  if(el.dataset.kind!==e.kind){el.replaceChildren();const icon=document.createElement('b'),bar=document.createElement('i');icon.textContent=cue[1];el.append(icon,document.createTextNode(cue[2]),bar);el.dataset.kind=e.kind;el.style.setProperty('--cue',cue[3])}
  const progress=clamp(1-e.wind/Math.max(.001,e.total),0,1)
  el.style.setProperty('--progress',progress.toFixed(2))
  const head=e.head?.getWorldPosition(new V)||e.p.clone().setY(3)
  const [x,y,behind]=project(head,.65)
  locate(el,clamp(behind?innerWidth*.5:x,110,innerWidth-110),clamp(behind?innerHeight*.29:y,innerHeight>innerWidth?125:69,innerHeight*.54))
  el.hidden=false
 }
}

// Mouth beats for the valley line, including the silence before "प्रहरी".
const warlordKeys=[
 [0,0,1,0],[.049,.48,1.16,0],[.23,.06,1,0],[.44,.84,1.04,0],[.57,.32,1.13,0],
 [.62,0,.96,.18],[.71,.54,1.12,0],[.86,.36,.65,.73],[.97,0,.85,.25],
 [1.13,.79,1.04,0],[1.27,.33,1.19,0],[1.43,.83,1.02,0],[1.52,.26,.9,.12],
 [1.64,.77,1.05,0],[1.78,.18,1,0],[1.86,0,.96,.18],[1.97,.58,1.03,0],
 [2.08,0,.94,.22],[2.2,.87,1,0],[2.38,.72,.99,0],[2.49,0,1,0],
 [2.68,.45,.67,.92],[2.79,.16,1.18,0],[3,.64,1.11,0],[3.21,0,1,0],
 [3.54,0,.94,.16],[3.62,.52,1,0],[3.73,.28,1,0],[3.84,.59,1.04,0],[3.95,.36,1.18,0],[4.06,0,1,0]
]
const valleyScene={
 build(land,rand){
  scene.fog.color.set(0x522332);scene.fog.density=.019
  light.color.set(0xffa570);fill.color.set(0xacbfff)
  ground.material.emissiveMap=fissures(false);ground.material.emissive.setHex(0xff8e36)
  stage.userData.stoneTextures.push(ground.material.emissiveMap)
  const z=-reach-1
  box(land,0x17141b,0,-1,0,32,1.95,40)
  this.lava??=new T.MeshBasicMaterial({map:fissures(true)})
  this.lava.map.wrapS=this.lava.map.wrapT=T.RepeatWrapping;this.lava.map.repeat.set(6,6)
  const lake=put(stage,new T.Mesh(disk,this.lava),0,-1.28,0)
  lake.rotation.x=-PI/2;lake.scale.set(96,96,1)
  this.plumes=[]
  for(let s of [-1,1]){
   for(let i=0;i<45;i++){
    const offset=rand()*10,x=s*(19.8+offset),h=3+offset+rand()*8
    box(land,0x161422,x,-1,rand()*48-22,3,h,3+rand()*4,rock).rotation.z=.21*s
    box(land,0x221524,rand()*42-21,-1,s*(26+offset),4,h*.79,3,rock)
   }
   for(let j=0;j<12;j++){
    const x=16.8*s
    box(land,0x26202c,x,.13,j*3.5-18,.93,1+rand()*2,1.22,rock)
    box(land,'#ff560e',x,.3,j*3.5-18,.71,.085,1.29,rock)
    if(j%2===0){
     halo(stage,0xff4207,x,1,j*3.5-18,4.8)
     this.plumes.push(smoke(stage,x,2,j*3.5-18,6))
    }
   }
   for(let j=0;j<6;j++)for(let k=0;k<4;k++){
    box(land,0x29232e,s*(4.46+2.5*j),1.2+2.38*k,z,2.48,2.34,3.2)
    if(k===3)box(land,0x211b27,s*(4.46+2.5*j),10,z,2.42,rand()*4+1,2.49,rock)
   }
   for(let j=0;j<5;j++)box(land,0x463c42,s*3.62,1+j*1.93,z-6,1,2,15)
   for(const depth of [0,3,6,9]){
    halo(stage,0xff690e,2.81*s,1.7,z-depth,2.6)
    box(land,'#ff9830',2.8*s,1.7,z-depth,.17,.72,.18,cone)
   }
  }
  for(let j=0;j<17;j++){
   const a=(j+.5)*PI/17
   box(land,0x675045,3.81*cos(a),3.85+3.81*sin(a),z-.72,1.56,.686,5, cube).rotation.z=a
  }
  box(land,0x281f2a,0,9.85,z,8,4.45,3.1)
  box(land,0x231e27,0,7.62,z-7,7,.56,12)
  box(land,0x332b37,0,-.23,z-6,7,.48,14)
  box(land,'#0b0811',0,3,z-13,7,9,.5)
  this.door=group(stage,0,0,z)
  for(let i=0;i<7;i++)box(this.door,0x352936,0,i*1.12+.57,0,6.46,1.08,.68)
  for(let s of [-1,1])box(this.door,0x8f6238,s*1.72,3.4,.42,.21,6.8,.12)
  box(this.door,0xe69836,0,3.43,.52,1.17,1.17,.16).rotation.z=.785
  box(land,'#ff4f0b',16,0,1,.01,.01,.01)
 },
 animate(){
  this.lava.map.offset.x=t*.017
  this.plumes.forEach((p,i)=>p.position.y=.8+(t*.75+i*2.6)%5.8)
 }
}
function makeWarlord(){
 const e=demon('keeper',true)
 e.type='warlord';e.max=e.hp=3360;e.attack=0
 e.root.scale.set(2.7,2.08,2.25)
 e.chest.children.forEach(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial)o.material=surface(0x1b1e2b,'steel')})
 const black=surface(0x141724,'steel'),edge=surface(0x8c6748,'steel')
 for(const s of [-1,1]){
  const upper=e.arms[(s+1)/2].upper
  for(let i=0;i<3;i++){
   const plate=piece(upper,i===1?edge:black,rock,0,.11-i*.114,0)
   plate.scale.set(.36-i*.017,.19,.34)
   const guard=piece(e.chest,black,rock,s*.214,.56-i*.132,-.252)
   guard.scale.set(.265,.142,.121);guard.rotation.z=.42*s
   box(e.chest,'#ff5508',s*.212,.495-i*.132,-.35,.224,.021,.019).rotation.z=.42*s
  }
  for(let i=0;i<4;i++)box(upper,0x151821,s*i*.085,.23,0,.078,.45-i*.062,.081,cone).rotation.z=-s*(.32+i*.27)
  halo(e.head,0xff3800,s*.094,.029,-.252,.36)
  const leg=e.legs[(s+1)/2]
  for(let i=0;i<4;i++)box(leg.knee,0x191a26,0,-.122*i,-.072,.161,.134,.124,rock)
 }
 e.horns=[]
 for(let i=-3;i<=3;i++){
  const horn=group(e.head,.061*i,.209-.009*i*i,.005)
  horn.rotation.z=-i*.34
  sculpt(horn,edge,[[0,.055,.055],[.08,.067,.067],[.14,.059,.058],[.27,.038,.038,.04],[.46-.042*Math.abs(i),.002,.002,-.037]],.08)
  e.horns.push(horn)
 }
 e.mace=group(e.root)
 box(e.mace,0x51414b,0,0,1,.091,.091,2.54)
 for(let i=0;i<8;i++)box(e.mace,0xc69245,0,0,.12+i*.23,.116,.116,.047)
 const club=group(e.mace,0,0,2.13)
 box(club,0x212332,0,0,0,.537,.537,.537,rock)
 for(let i=0;i<16;i++){
  const v=new V().setFromSphericalCoords(1,Math.acos(1-2*(i+.5)/16),i*2.4)
  const spike=box(club,i%3?0xb37d4b:0xe9ba66,v.x*.588,v.y*.588,v.z*.588,.13,.53,.13,cone)
  spike.quaternion.setFromUnitVectors(up,v)
 }
 for(let y of [-.19,.19])box(club,'#ff5810',0,y,0,.51,.052,.51,rock)
 e.club=club
 return e
}
function macePose(e,lift,slam){
 const arm=e.arms[0]
 arm.upper.rotation.set(.62+lift*1.94+slam*.33,0,-.58+.34*slam)
 arm.elbow.rotation.x=.27+.47*lift
 const grip=e.root.worldToLocal(arm.wrist.getWorldPosition(new V))
 e.mace.position.copy(grip)
 const dir=story.active?new V(.108,1,-.04).normalize():new V(.71+.85*lift,1.1+lift,-.32*lift).normalize()
 e.mace.scale.z=story.active?.87:.83
 if(slam&&e.zone){
  const impact=e.root.worldToLocal(e.zone.position.clone().setY(.64)).sub(grip)
  e.mace.scale.z=T.MathUtils.lerp(.83,impact.length()/2.13,slam)
  dir.lerp(impact.normalize(),slam)
 }
 e.mace.quaternion.setFromUnitVectors(new V(0,0,1),dir.normalize())
}
function maceAI(e,dt){
 if(e.fury){
  if(e.wind<=0||e.stun>0){cyclone.stop(e);e.cool=1.25}
  else return cyclone.step(e,dt)
 }
 const dir=hero.p.clone().sub(e.p),distance=dir.length()
 dir.normalize()
 e.cool-=dt;e.flinch=Math.max(0,e.flinch-dt);e.recovery=Math.max(0,e.recovery-dt)
 let raise=0,slam=0,moving=false
 if(e.wind>0){
  e.wind=Math.max(0,e.wind-dt)
  const u=1-e.wind/e.total
  raise=ease(u/.52)*(1-ease((u-.72)/.28))
  slam=ease((u-.7)/.3)
  e.p.lerpVectors(e.takeoff,e.destination,ease((u-.53)/.45))
  e.timer.scale.setScalar(u);e.fill.material.opacity=.13+.36*u
  if(!e.wind){
   e.zone.visible=false;e.recovery=1.52;e.cool=2.33
   const point=e.zone.position
   e.missed=hero.p.distanceTo(point)>e.radius||immune>0
   if(!e.missed)hurt(32)
   groundStrike(point,true);ripple(point,0xff610c,e.radius,.42)
  }
 }else if(e.recovery>0)slam=ease(e.recovery/.82)
 else{
  face(e,hero.p)
  if(e.cool<=0){
   const rage=e.hp<=e.max*.5
   e.attack++
   if(!e.lastSpin||e.attack-(e.lastSpin||0)>=(rage?2:3)){
    if(distance>8.4){e.attack--;moving=true;e.p.addScaledVector(dir,dt*2.48)}
    else{e.lastSpin=e.attack;return cyclone.start(e)}
   }
   if(!moving){const wide=e.attack%3===0
   prepare(e,'mace',wide?3.24:2.64,wide?1.62:1.32,hero.p)
   e.destination=hero.p.clone().addScaledVector(dir,-Math.min(distance,3.56))}
  }else if(distance>3.9){moving=true;e.p.addScaledVector(dir,dt*2.48)}
 }
 demonPose(e,dt,moving,raise,slam)
 arts.mace(e,raise,slam);macePose(e,raise,slam)
}

// The sixth court sits above the cloud layer. Tiles and sky are generated
// once on entry. The palaces share the stage's static instance batches.
const heaven={
 floor(){
  const map=texture(1024,1024,(c,w,h)=>{
   const rand=seeded(808)
   for(let y=0;y<h;y+=64)for(let x=0;x<w;x+=64){
    const k=rand()*16
    c.fillStyle='rgb('+(68+k)+','+(95+k)+','+(117+k)+')'
    c.fillRect(x,y,64,64)
    c.strokeStyle='#12263c';c.lineWidth=2;c.strokeRect(x,y,64,64)
    c.strokeStyle='#ced8d366';c.lineWidth=1;c.strokeRect(x+2,y+2,60,60)
   }
   for(let i=0;i<5400;i++){
    c.fillStyle=i%2?'#1d304718':'#ffedcc10'
    c.beginPath();c.ellipse(rand()*w,rand()*h,rand()*20,rand()*3,-.46,0,TAU);c.fill()
   }
   c.translate(512,512)
   for(const l of [457,467,496]){
    c.strokeStyle='#f9c566';c.lineWidth=l===467?6:2;c.strokeRect(-l,-l,2*l,2*l)
   }
   for(const r of [43,54,172,183,210,219,289,294,379,385]){
    c.strokeStyle='#eac071';c.lineWidth=r===183?7:2
    c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()
   }
   for(let i=0;i<32;i++){
    c.rotate(PI/16)
    c.fillStyle=i%2?'#eabe6c':'#f9dc93'
    c.beginPath();c.moveTo(-12,192);c.lineTo(0,186);c.lineTo(12,192);c.lineTo(0,207);c.fill()
    c.beginPath();c.moveTo(-11,222);c.lineTo(0,i%2?261:284);c.lineTo(11,222);c.lineTo(0,233);c.fill()
    if(i%2)continue
    c.beginPath();c.moveTo(0,53);c.bezierCurveTo(-11,84,-43,106,0,168)
    c.bezierCurveTo(43,106,11,84,0,53);c.fillStyle='#1e5266';c.fill();c.stroke()
    c.beginPath();c.ellipse(0,118,5,23,0,0,TAU);c.fillStyle='#ace4d5';c.fill()
   }
  })
  map.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy())
  stage.userData.stoneTextures=[map]
  return new T.MeshStandardMaterial({map,roughness:.74,metalness:.19,bumpMap:grain,bumpScale:.018})
 },
 build(land,rand){
  scene.fog.color.set(0xdcaea9);scene.fog.density=.013
  light.color.set(0xffce83);light.intensity=3.85
  hemi.color.set(0xabcfff);hemi.intensity=1.55
  fill.color.set(0xffeee0);fill.intensity=1.75
  veils.forEach(o=>o.material.opacity=.014)
  const sky=texture(2048,1024,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h)
   for(const [f,col] of [[0,'#100e30'],[.29,'#2a3268'],[.4,'#775d9c'],[.48,'#f29882'],[.51,'#ffe8aa'],[.6,'#a687b3'],[1,'#212049']])g.addColorStop(f,col)
   c.fillStyle=g;c.fillRect(0,0,w,h)
   for(let i=0;i<1150;i++){
    c.fillStyle=i%4?'#ffeed9aa':'#fff0b5';c.fillRect(rand()*w,rand()*440,rand()*2,1.1)
   }
   for(let i=0;i<160;i++){
    const x=rand()*w,y=353+rand()*259
    for(let j=0;j<16;j++){
     const a=x+rand()*132,b=y+rand()*21,s=rand()*23+3
     const mist=c.createRadialGradient(a,b,0,a,b,s)
     mist.addColorStop(0,j<9?'#38285039':'#ffdcc639');mist.addColorStop(1,'#fff1df00')
     c.fillStyle=mist;c.fillRect(a-s,b-s,s*2,s*2)
    }
   }
  })
  const dome=stage.userData.sky=new T.Mesh(form('heavenSky',()=>new T.SphereGeometry(114,56,32)),new T.MeshBasicMaterial({map:sky,side:T.BackSide,depthWrite:false,fog:false}))
  dome.renderOrder=-5;stage.add(dome)
  const brass=0xe2a454,pearl=0xe8d9c8,sea=0x1c516c,slate=0x364463
  const column=form('spireColumn',()=>new T.CylinderGeometry(.82,1,1,10))
  const spire=(x,y,z,s)=>{
   const block=(col,h,w,b,shape=column)=>box(land,col,x,y+h*s,z,w*s,b*s,w*s,shape)
   block(slate,-2.6,2.9,5.2);block(brass,.1,3,.3);block(pearl,.52,2.85,.55)
   for(let k=0;k<8;k++){
    const a=k*PI/4,px=x+2.15*s*cos(a),pz=z+2.15*s*sin(a)
    box(land,pearl,px,y+2.3*s,pz,.32*s,3.35*s,.32*s,column)
    box(land,brass,px,y+3.67*s,pz,.52*s,.53*s,.52*s,column)
   }
   block(sea,2.2,1.54,3.3);block('#ffe591',2.15,1.57,2.32)
   for(let i=0;i<5;i++){
    block(i%2?pearl:sea,4.1+.67*i,3.45-i*.49,.63)
    block(brass,4.36+.67*i,3.49-i*.49,.13)
   }
   block(brass,8.16,1.06,2.26,cone);block('#fff6be',9.63,.18,1.99,cone)
  }
  for(let i=0;i<19;i++){
   const a=(i+.5)*TAU/19,d=36+rand()*20,x=d*sin(a),z=-d*cos(a),y=rand()*6-4
   const s=.61+rand()*1.31
   box(land,slate,x,y-5,z,s*4.2,6.9,s*4.1,rock)
   spire(x,y,z,s)
   if(i%2)spire(x+5,y-1,z+2,s*.51)
  }
  // The cameras for rain and portrait framing can travel beyond the rail.
  // Divide the architecture into three banks so only the near side retracts.
  this.banks={east:[],west:[],north:[]}
  const bank=(from,name)=>{
   for(let i=from;i<land.children.length;i++)land.children[i].userData.bank=name
  }
  for(const s of [-1,1]){
   const side=land.children.length
   for(let i=-2;i<=2;i++){
    const x=s*18.4,z=i*8.6
    box(land,sea,x,2.33,z,.61,5.2,.61,column)
    for(const y of [.27,1.08,4.4,4.89])box(land,brass,x,y,z,.81,.28,.81,column)
    box(land,pearl,x,5.55,z,.82,1.27,.82,cone)
    box(land,'#fff4ba',x,6.39,z,.15,1.53,.15,cone)
   }
   bank(side,s===1?'east':'west')
   const north=land.children.length
   for(let i=0;i<2;i++){
    const x=s*(7.9+5.7*i)
    spire(x,0,-23,1.25-i*.38)
    for(let j=0;j<3;j++)box(land,brass,x,2+j*1.24,-22,.26,.6,.26,rock)
   }
   bank(north,'north')
   box(land,brass,s*16.93,-.16,0,.18,.46,34)
   box(land,brass,0,-.16,s*16.93,34,.46,.18)
  }
  for(let i=0;i<58;i++){
   const a=TAU*i/58,d=26+rand()*19
   const o=put(stage,new T.Sprite(this.mist??=new T.SpriteMaterial({map:mistMap,color:0xffede1,opacity:.7,depthWrite:false})),d*sin(a),-2-rand()*5,d*cos(a))
   o.scale.set(24,10,1)
  }
  this.sun=group(stage,0,12,-47)
  const sunShape=form('solarDisc',()=>new T.CircleGeometry(1,64))
  this.corona=halo(this.sun,0xffab4f,0,0,-9,37)
  box(this.sun,'#fff7b3',0,0,0,5.35,5.35,1,sunShape)
  this.moon=box(this.sun,'#100820',0,0,.09,5.18,5.18,1,sunShape)
  this.wheel=group(this.sun,0,0,.25)
  for(const rad of [5.64,6.82,7.08])box(this.wheel,'#ffd985',0,0,0,rad,rad,1,circle)
  for(let i=0;i<32;i++){
   const a=i*PI/16
   box(this.wheel,'#ffdb78',7.58*sin(a),7.58*cos(a),0,.21,i%2?1.35:2.72,.21,cone).rotation.z=-a
  }
  packDetails(this.wheel)
  this.dawn=this.rage=0
 },
 animate(){
  for(const o of this.banks.east)o.visible=cam.position.x<17.4
  for(const o of this.banks.west)o.visible=cam.position.x>-17.4
  for(const o of this.banks.north)o.visible=cam.position.z>-18.3
  const rage=this.rage*(1-this.dawn)
  stage.userData.sky.material.color.setRGB(1-.21*rage,1-.58*rage,1-.13*rage)
  this.wheel.rotation.z=t*.079-.86*rage
  this.moon.scale.setScalar(Math.max(.001,5.18*(1-this.dawn)))
  this.corona.scale.setScalar(37+1.4*sin(t*2)+this.dawn*42)
  light.intensity=3.85+this.dawn*2.68-1.25*rage
  this.wheel.scale.setScalar(1+this.dawn*.43)
 }
}

// Three airborne silhouettes share a pose skeleton, not a mesh.
function celestial(type){
 const boss=type==='eater',mage=type==='oracle'
 const root=group(scene),body=group(root),chest=group(body,0,1.29),head=group(chest,0,.88,-.11)
 const wings=[],arms=[],legs=[]
 const obs=boss?0x261631:mage?0x342169:0x14364b
 const tint=boss?'#ff6096':mage?'#64fff3':'#ffb732',edge=boss?0xeab261:mage?0x68d7cb:0xbee1ec
 const mail=surface(obs,'steel'),metal=surface(edge,'steel')
 const size=boss?1.92:mage?1.09:.94
 root.scale.set(size*(boss?1.24:1),size,size);shadow(root,boss?2:1.28)
 const scale=(p,c,x,y,z,w,h,d,a=0)=>{const o=box(p,c,x,y,z,w,h,d,rock);o.rotation.z=a;return o}
 sculpt(chest,mail,[[-.13,.21,.16],[.21,.18,.15],[.57,.414,.263],[.69,.357,.228],[.82,.13,.146]],.13)
 scale(head,obs,0,0,0,.235,.253,.235)
 scale(head,edge,0,.132,.02,.248,.192,.244)
 scale(head,obs,0,-.117,-.06,.16,.145,.18)
 scale(chest,tint,0,.516,-.299,.073,.106,.061)
 halo(chest,mage?0x15ffde:0xff4059,0,.5,-.36,.66)
 const mouth=group(head,0,-.11,-.145)
 scale(mouth,edge,0,-.066,-.025,.122,.052,.079)
 if(mage){
  sculpt(body,mail,[[.12,.476,.337],[.31,.39,.306],[1.13,.187,.15],[1.36,.214,.181]],.14)
  for(let j=0;j<5;j++)scale(body,j%2?edge:obs,0,.2+j*.17,0,.46-j*.047,.087,.37-j*.041)
  box(head,obs,0,.37,.062,.21,.71,.231,cone).rotation.x=.33
 }else if(!boss){
  box(head,edge,0,-.039,-.274,.107,.42,.082,cone).rotation.x=-1.9
 }
 for(let s of [-1,1]){
  const upper=group(chest,s*.394,.575),elbow=group(upper,0,-.43),wrist=group(elbow,0,-.43)
  arms.push({upper,elbow,wrist,s})
  legs.push(boots(body,mail,metal,s))
  scale(upper,obs,0,-.19,0,.131,.314,.141)
  scale(upper,edge,.04*s,.048,0,.214,.14,.203,s*.43)
  scale(elbow,edge,0,-.242,0,.123,.222,.128)
  scale(elbow,obs,0,-.19,0,.135,.167,.148)
  scale(wrist,obs,0,-.059,0,.118,.165,.135)
  for(let i=0;i<3;i++){
   scale(chest,i===2?edge:obs,s*(.166+i*.039),.28+i*.144,-.206,.207,.107,.111,s*.43)
   scale(chest,tint,s*(.136+i*.039),.26+i*.14,-.296,.121,.012,.018,s*.43)
   box(wrist,edge,(i-1)*.064,-.209,-.074,.039,.29,.049,cone).rotation.x=PI+.6
  }
  scale(head,tint,s*.098,.008,-.214,.073,.024,.043,s*.34)
  scale(head,edge,s*.113,.074,-.196,.127,.039,.053,s*.38)
  box(head,obs,s*.2,.244,0,.092,boss?.73:.37,.105,cone).rotation.z=-s*.54
  if(!mage){
   const wing=group(chest,s*.33,.63,.159)
   wings.push({wing,s})
   for(let i=0;i<9;i++){
    const a=(1.05+.154*i)*s
    const len=(boss?1.79:1.36)-.063*i
    const x=s*(.17+.5*len*cos(.56-.159*i)),y=.27-.083*i+.51*len*sin(.56-.159*i)
    const feather=scale(wing,i%2?obs:boss?0x5b264e:0x26768a,x,y,.018*i,.116,.63*len,.053,-a)
    feather.rotation.x=.11
    scale(wing,i%3?edge:tint,x,y,.018*i-.052,.021,.54*len,.016,-a)
    scale(wing,obs,x*.66,y*.75,.018*i-.076,.104,.33*len,.051,-a)
   }
   packDetails(wing)
  }else{
   box(wrist,'#80fffd',0,-.268,0,.136,.136,.136,rock)
   halo(wrist,0x1affec,0,-.27,0,.91)
  }
  if(boss){
   for(let i=0;i<3;i++){
    scale(upper,obs,s*.089*i,.11-.072*i,0,.27,.097,.24,s*.34)
    box(upper,edge,s*(.21+i*.094),.203-.061*i,0,.082,.51,.078,cone).rotation.z=-s*(.76+i*.17)
   }
   scale(head,edge,.173*s,-.071,-.127,.065,.131,.077,-s*.37)
   box(head,edge,s*.083,-.132,-.235,.029,.131,.03,cone).rotation.x=PI
   box(head,edge,s*.226,.371,0,.048,.43,.05,cone).rotation.z=-s*.54
  }
 }
 const diadem=group(chest,0,.91,.41)
 if(boss||mage){
  const rad=boss?.87:.49
  for(const f of [.85,1])box(diadem,tint,0,0,0,f*rad,f*rad,1,circle).rotation.y=PI
  for(let j=0;j<16;j++){
   const a=TAU*j/16
   box(diadem,edge,sin(a)*rad,cos(a)*rad,0,.05,j%2?.22:.43,.057,cone).rotation.z=-a
  }
 }
 for(const part of [head,chest,diadem,...arms.flatMap(a=>[a.upper,a.elbow,a.wrist])])packDetails(part)
 const max=boss?3900:mage?208:166
 return {type,root,body,chest,head,mouth,wings,diadem,arms,legs,boss,ranged:mage,heavy:false,p:root.position,
  max,hp:max,phase:1,attack:0,cool:boss?1.45:.93,seed:random()*6,step:0,stun:0,flinch:0,air:0,wind:0,recovery:0}
}
function skyPose(e,dt,draw=0,slam=0){
 e.step+=dt*(e.boss?3.5:6.1)
 const flutter=sin(e.step+e.seed)
 e.body.position.y=(.23+.099*flutter+.9*draw)*(1-slam)+e.air
 e.chest.rotation.x=-.14+.42*draw-.66*slam+e.flinch
 e.head.rotation.x=-.77*e.chest.rotation.x
 e.diadem.rotation.z=e.step*.14
 for(const {s,wing} of e.wings){
  wing.rotation.y=-s*(.13+.36*flutter+.71*slam)
  wing.rotation.z=s*(.16*flutter+.53*draw-.43*slam)
 }
 for(const {thigh,knee,s} of e.legs){
  thigh.rotation.x=.13+.32*draw+.22*s+.38*slam;knee.rotation.x=-.56-.17*s-.5*slam
 }
 for(const {upper,elbow,s} of e.arms){
  upper.rotation.z=s*(.57+.13*flutter+.84*draw-.43*slam)
  upper.rotation.x=.18+draw*1.78+slam*1.41
  elbow.rotation.x=.46+.32*draw
 }
}
function skyAI(e,dt){
 const p=hero.p,d=e.p.distanceTo(p),boss=e.boss
 e.cool=Math.max(0,e.cool-dt);e.stun=Math.max(0,e.stun-dt)
 e.recovery=Math.max(0,e.recovery-dt);e.flinch=Math.max(0,e.flinch-dt);e.air=Math.max(0,e.air-dt)
 if(boss&&e.phase===2)heaven.rage=Math.min(1,heaven.rage+dt*.98)
 if(boss&&e.phase===1&&e.hp<=e.max/2){
  e.phase=2;e.cool=1.12;e.wind=0;e.zone.visible=false;e.attack=1
  say('दूसरा चरण  ◆  किरणों के बीच से बचो',2.3)
  ripple(e.p,0xff549d,12,.79);tone(181,45,.83,.42)
 }
 let draw=0,slam=ease(e.recovery/(boss?.96:.5))
 if(e.wind>0){
  e.wind=Math.max(0,e.wind-dt)
  const u=1-e.wind/e.total,ranged=e.kind==='bolt'||e.kind==='fan'
  draw=ease(u/.64)*(1-ease((u-.7)/.3));slam=ease((u-.73)/.27)
  e.timer.scale.setScalar(u);e.fill.material.opacity=.23+.13*sin(PI*u)
  const center=e.zone.position
  if(!ranged){
   const to=e.takeoff.clone().sub(center)
   const offset=to.normalize().multiplyScalar(Math.min(boss?1.88:1.21,e.takeoff.distanceTo(center)))
   e.p.lerpVectors(e.takeoff,offset.add(center),ease((u-.63)/.37))
  }
  if(!e.wind){
   e.zone.visible=false
   e.recovery=boss?.96:.5
   e.cool=boss?(e.phase===2?1.26:1.67):e.ranged?2.23:1.69
   e.missed=!ranged&&(immune>0||hero.p.distanceTo(center)>e.radius)
   if(ranged){
    const angle=Math.atan2(center.x-e.p.x,center.z-e.p.z),n=boss?(e.phase===2?12:5):1
    for(let j=0;j<n;j++)projectile(e,angle+(n===12?j*TAU/12:(j-(n-1)/2)*.29),boss?8.3:7)
    tone(710,183,.36);ripple(e.p,0x65eeff,2.6,.33)
   }else{
    if(hero.p.distanceTo(center)<=e.radius)hurt(boss?26:12)
    if(boss)groundStrike(center)
    sparks(center,'#ffbe36',boss?16:6);ripple(center,0xff5d55,e.radius,.35)
    hiss(1390,90,.27,.31)
   }
  }
 }else if(!e.stun&&!e.recovery){
  face(e,p)
  const direction=p.clone().sub(e.p).normalize()
  if(!e.cool&&d<(boss?16:e.ranged?17:8)){
   const bolt=e.ranged||boss&&arts.pick(e,e.phase===2?[1,0,1,0,0]:[0,1,0,1,1],d>7?1:0)===1
   prepare(e,bolt?(boss?'fan':'bolt'):'dive',bolt?.99:boss?2.96:1.76,boss?(e.phase===1?1.39:1.05):bolt?1.07:.89,p)
  }else{
   const goal=boss?5:e.ranged?8:2.4
   const speed=boss?3.88:e.ranged?2.54:4.25
   e.p.addScaledVector(direction,dt*speed*clamp(d-goal,-1,1))
   for(const other of enemies)if(other!==e&&other.p.distanceTo(e.p)<2.4)e.p.addScaledVector(e.p.clone().sub(other.p).normalize(),dt*2)
   clampPosition(e.p)
  }
 }
 skyPose(e,dt,draw,slam)
}

// Story beats share the campaign pause, skip and offline audio controls.
const skyStory={
 lines:{
  heaven:['ये तो देवलोक है! लेकिन सूरज को किसने बाँध रखा है?',5.1],
  eclipse:['देवता भाग चुके हैं, प्रहरी। अब सूरज मेरी मुट्ठी में है।',5.7],
  oath:['तो आज तेरी मुट्ठी भी टूटेगी, और ये ग्रहण भी।',3.87],
  daybreak:['सूर्यदेव मुक्त हुए। धरती पर फिर से सवेरा होगा।',4.45]
 },
 start(kind){
  this.speaker=null;this.last=0
  hero.p.set(0,0,kind==='heaven'?12:5.5)
  hero.body.rotation.y=0;pose()
  if(kind==='heaven'){
   wave=0
   $('storyText').textContent='अध्याय ६   ◆   देवलोक'
   this.chime()
  }else if(kind==='eclipse'){
   clearScene();wave=3;hp=stats.max;stats.lastScore=score;stats.lastKills=kills
   addFoe('eater',0,-5,0)
   skyPose(enemies[0],0);enemies[0].body.position.y=10
   tone(193,37,1.35,.49);hiss(2500,231,1.1,.38)
  }else{
   this.chime();ripple(hero.p,0xffdd59,14,1.6)
  }
 },
 chime(){
  for(let i=0;i<5;i++){
   const f=[294,440,587,740,880][i]
   tone(f,f,1.58,.139,'sine',i*.2)
  }
 },
 line(key){
  this.last=story.age;this.speaker=key;this.cursor=-1;this.progress=0
  story.line(key,this.lines[key][0])
 },
 done(){
  if(!this.speaker)return false
  const elapsed=story.age-this.last
  if(elapsed<this.lines[this.speaker][1]+.24)return false
  if(!voice||voice.ended||voice.paused||voice.error)return true
  // Allow an interrupted decoder to fall back to the full subtitle duration.
  if(voice.currentTime!==this.cursor){this.cursor=voice.currentTime;this.progress=elapsed}
  return elapsed-this.progress>2
 },
 step(dt){
  const a=story.age,kind=story.kind
  const speaking=voice&&!voice.ended&&!voice.paused?.69*Math.abs(sin(voice.currentTime*15)):0
  if(kind==='heaven'){
   hero.p.z=12-6.5*ease(a/3.8);stride+=dt*10;run=1-ease((a-2.82)/.98)
   pose();hero.head.rotation.x=.32*ease(a/2)
   if(a>1.85&&!this.speaker)this.line('heaven')
  }else if(kind==='eclipse'){
   const boss=enemies[0],impact=ease((a-1.11)/.29)*(1-ease((a-1.41)/.73))
   skyPose(boss,dt,.29,impact)
   boss.body.position.y+=10*(1-ease(a/1.38))
   if(a>=1.38&&!story.event){
    story.event=1;groundStrike(boss.p);ripple(boss.p,0xff5793,7,.63)
    $('storyText').textContent='ग्रहणासुर   ◆   अंधकार का स्वामी'
   }
   if(a>2.52&&!this.speaker)this.line('eclipse')
   boss.mouth.position.y=-.11-(this.speaker==='eclipse'?speaking*.066:0)
   if(this.speaker==='eclipse'&&this.done()){this.line('oath');return}
   pose();hero.head.rotation.x=.27
  }else{
   heaven.dawn=ease((a-.24)/2.46)
   pose();hero.head.rotation.x=.36
   if(a>1.27&&!this.speaker)this.line('daybreak')
  }
  hero.head.userData.speak(this.speaker&&this.speaker!=='eclipse'?speaking:0)
  if(this.done())story.finish()
 },
 finish(kind){
  run=0;hero.p.set(0,0,5.5);focus.copy(hero.p)
  if(kind==='heaven')spawn()
  else if(kind==='eclipse'){
   const boss=enemies[0]
   skyPose(boss,0);boss.mouth.position.y=-.11;boss.cool=1.52
   say('लाल घेरे से बचो, फिर पलटवार करो',2.2)
  }else finishChapter()
 },
 camera(){
  const a=story.age,p=hero.p,tall=cam.aspect<1
  if(story.kind==='eclipse'&&this.speaker!=='oath'){
   const zoom=ease((a-2.29)/1.59)
   const d=Math.max(10.1,13.1/cam.aspect)*(1-zoom)+(tall?6.2:4.26)*zoom
   cam.position.set((1.1-1.94*ease(a/7))*d*(tall?.08:.19),2.14+2.62*zoom+shake,-5+d)
   cam.lookAt(0,3.54+1.35*zoom+10*(1-ease(a/1.42)),-5.21)
  }else if(this.speaker==='oath'||story.kind==='heaven'&&a>4.47){
   const dt=a-(this.speaker==='oath'?this.last:4.47)
   cam.position.set(-1.41+.32*dt,1.83,p.z-(tall?4.93:3.69));cam.lookAt(0,1.87,p.z)
  }else{
   const dawn=story.kind==='daybreak',f=ease(a/(dawn?6:4.4))
   cam.position.set((1-f)*(dawn?-3.6:4.57),dawn?1.3+2*f:5.1-3.88*f,p.z+(tall?11:7.33)+3*(1-f))
   cam.lookAt(0,dawn?6.5:5.85,-12)
  }
 }
}

// Offline subtitle and jaw cues, sampled at 30 Hz.
const suryaLine={"phrases":["वीर, तुमने मुझे बंधन से मुक्त किया।","मेरा यह वरदान स्वीकार करो।","यह सूर्य भाला है। इसका वार शत्रु का कवच तोड़ देगा।"],"cues":[0.0,3.38,5.798],"duration":10.579,"jaw":"006879999999999800000000006999999999999994999986599999999997999999999100299029999633200000000000000000059999999999999999999979999899999994599990999993199745310000000000000000000000299999999675999999997579999999967993320000000000000009999912999979999999666799901899939993004997899143102999999599972995330000000000000"}

// The engraved disc is shared by the divine costume and fortress.
const solarEtching=texture(512,512,c=>{
 c.translate(256,256)
 const glow=c.createRadialGradient(0,0,3,0,0,250)
 for(const [f,col] of [[0,'#fffdeb'],[.14,'#ffdf69'],[.32,'#ffb01a65'],[.76,'#ffab1121'],[.96,'#ffbe39ac'],[1,'#ffd78000']])glow.addColorStop(f,col)
 c.fillStyle=glow;c.fillRect(-256,-256,512,512)
 for(let radius of [37,46,72,158,169,201,211,232,239]){
  c.beginPath();c.arc(0,0,radius,0,TAU);c.lineWidth=radius===232?7:2.7
  c.strokeStyle=radius%2?'#ffae22':'#fff4a8';c.stroke()
 }
 for(let j=0;j<32;j++){
  c.rotate(PI/16)
  c.beginPath();c.moveTo(-6,49);c.lineTo(0,j%2?147:98);c.lineTo(6,49)
  c.fillStyle=j%2?'#fff5ae':'#ffc534';c.fill()
  c.beginPath();c.moveTo(-17,184);c.lineTo(0,171);c.lineTo(17,184);c.lineTo(0,199);c.closePath()
  c.strokeStyle='#fff5be';c.lineWidth=2;c.stroke()
  c.fillRect(-2.5,216,5,11)
 }
})
function sunPlate(parent){
 const g=group(parent)
 const mat=new T.MeshBasicMaterial({map:solarEtching,side:T.DoubleSide,transparent:true,depthWrite:false})
 const mesh=put(g,new T.Mesh(disk,mat),0,0,0)
 mesh.scale.setScalar(2);mesh.renderOrder=3
 return g
}
function makeSurya(gift=0){
 const root=group(scene),body=group(root),chest=group(body,0,1.27),head=group(chest,0,.978,-.015)
 const wind=gift===2
 const skin=surface(wind?0xbd865e:0xc78146),silk=surface(wind?0x3c97ac:0xe38324),trim=surface(wind?0xcfeafa:0xffc240,'steel'),ruby=surface(wind?0x134382:0xa52718),hair=surface(gift===1?0xd8ccbc:0x331925)
 const warm='#ffdc64',arms=[]
 root.scale.setScalar(1.48)
 // Layered saffron dhoti, red stole, embossed chest and lotus pedestal.
 sculpt(body,silk,[[.06,.348,.24],[.18,.365,.217],[.8,.298,.207],[1.19,.274,.161],[1.36,.23,.159]],.16)
 sculpt(chest,skin,[[-.08,.226,.15],[.24,.236,.164],[.53,.34,.212],[.64,.355,.218],[.75,.15,.126],[.888,.104,.111]])
 for(let i=-3;i<=3;i++){
  organic(body,i%2?trim:silk,i*.075,.7,-.213,.052,.607,.055).rotation.z=i*.034
 }
 taper(body,0xffb727,1.35,.283,.299,.137,.85,24)
 for(const s of [-1,1]){
  const stole=group(chest,s*.325,.694,0)
  organic(stole,ruby,0,-.481,.224,.146,.805,.113).rotation.x=-.21
  organic(stole,trim,0,-.508,.302,.162,.82,.059).rotation.x=-.21
  organic(stole,ruby,0,0,0,.147,.095,.232)
  for(let j=0;j<8;j++){
   const x=s*.034*j
   organic(chest,trim,x,.375+.0047*j*j,-.235+.0008*j*j,.026,.035,.029)
   organic(chest,j%2?ruby:trim,x*.85,.558+.0026*j*j,-.224,.026,.026,.024)
  }
  const shoulder=group(chest,.379*s,.61),elbow=group(shoulder,0,-.416),hand=group(elbow,0,-.416)
  arms.push({s,shoulder,elbow,hand})
  organic(shoulder,skin,0,-.18,0,.123,.296,.132)
  organic(elbow,skin,0,-.185,0,.096,.253,.107)
  for(const y of [-.104,-.164])taper(shoulder,0xffbc2a,y,.134,.134,.04)
  for(const y of [-.248,-.299,-.34])taper(elbow,0xffbe2a,y,.107,.1,.036)
  fingers(hand,skin,s,true)
 }
 organic(chest,trim,0,.321,-.26,.112,.12,.037)
 organic(chest,ruby,0,.321,-.294,.065,.072,.023)
 organic(head,hair,0,.035,.056,.218,.261,.207)
 sculpt(head,skin,[[-.211,.059,.088,-.069],[-.166,.115,.148,-.027],[-.072,.159,.179], [.021,.173,.192],[.147,.174,.172],[.211,.138,.134]])
 organic(head,skin,0,-.031,-.18,.028,.071,.037)
 const jaw=group(head,0,-.125,-.168)
 organic(head,ruby,0,-.112,-.177,.057,.009,.009)
 organic(jaw,ruby,0,0,0,.05,.012,.013)
 for(let s of [-1,1]){
  organic(head,hair,.18*s,-.18,.108,.073,.318,.149)
  organic(head,skin,.17*s,-.026,.005,.039,.074,.034)
  organic(head,trim,.194*s,-.115,-.026,.041,.089,.035)
  organic(head,ruby,.194*s,-.158,-.062,.024,.028,.022)
  organic(head,surface(0xffecc8),.073*s,.001,-.174,.047,.015,.011)
  organic(head,hair,.072*s,.001,-.186,.014,.016,.006)
  organic(head,hair,.073*s,.044,-.177,.059,.011,.012).rotation.z=-s*.11
 }
 box(head,0xad2c16,0,.09,-.192,.018,.07,.009)
 organic(head,ruby,0,.054,-.196,.014,.014,.011)
 for(let i=0;i<6;i++){
  const width=.234-i*.028
  taper(head,wind?(i%2?0x32768a:0xabcfe3):(i%2?0xf5a12a:0xffd45d),.18+i*.062,width-.02,width,.071,.95,24)
  organic(head,i%2?trim:ruby,0,.191+i*.061,-width*.942,.026,.039,.029)
 }
 // Jeweled sunburst crest and the two folded edges of the sash.
 for(let i=-3;i<=3;i++){
  const angle=i*.41
  const leaf=organic(head,trim,.196*sin(angle),.322-.017*i*i,-.192*cos(angle),.052,.148-.018*Math.abs(i),.037)
  leaf.rotation.z=-angle*.48
  organic(head,i%2?ruby:surface(0xffe8a3,'steel'),.201*sin(angle),.317-.016*i*i,-.224*cos(angle),.023,.039,.019)
 }
 organic(head,trim,0,.58,0,.078,.11,.078)
 for(const s of [-1,1]){
  organic(chest,ruby,s*.302,.528,-.14,.079,.25,.054).rotation.z=-s*.24
  organic(chest,trim,s*.252,.524,-.183,.017,.27,.016).rotation.z=-s*.24
 }
 const aura=group(chest,0,1.026,.435)
 if(!gift){
 const nimbus=sunPlate(aura);nimbus.scale.setScalar(.77)
 for(let i=0;i<36;i++){
  const a=TAU*i/36
  box(aura,warm,.823*sin(a),.823*cos(a),.01,.025,i%2?.171:.387,.033,cone).rotation.z=-a
 }
 halo(chest,0xffa92b,0,.91,.55,3.18)
 }
 const lotus=group(root)
 for(let i=0;i<16;i++){
  const a=TAU*i/16
  const petal=organic(lotus,i%2?trim:ruby,.434*sin(a),.075,.434*cos(a),.166,.069,.328)
  petal.rotation.set(-.28,a,0,'YXZ')
 }
 for(const joint of [head,chest,body,lotus,aura,...arms.flatMap(x=>[x.shoulder,x.elbow])])packDetails(joint)
 return {root,body,head,jaw,aura,arms,chest,lotus}
}

const boon={
 start(){
  this.person??=makeSurya()
  const {root}=this.person
  root.visible=false;root.position.set(.96,.06,-.78);root.rotation.y=2.62
  hero.p.set(-1.23,0,1.85);hero.body.rotation.y=-.83;pose()
  this.beam??=box(scene,'#fff0ae',0,0,0,.04,.04,1)
  this.beam.visible=false
  this.flare??=halo(scene,0xffc633,0,0,0,1)
  this.flare.visible=false
  solar.hide()
  this.completed=false;this.end=null;this.fallback=false;this.lineStarted=false;this.clock=0;this.still=0
  this.shackles=group(heaven.sun,0,0,.6)
  for(const side of [-1,1]){
   const strand=group(this.shackles)
   for(let k=-10;k<=10;k++){
    const link=box(strand,0x442839,k*.68,k*side*.34,0,.49,.246,.083,form('sunLink',()=>new T.TorusGeometry(1,.21,5,12)))
    link.rotation.set(k%2?.91:0,0,side*.46,'ZXY')
   }
   packDetails(strand)
  }
  $('skipStory').hidden=true;heaven.rage=1
  tone(89,33,1,.33)
 },
 clear(){
  if(this.person){
   this.person.root.visible=this.beam.visible=this.flare.visible=false
   this.shackles?.removeFromParent();this.shackles=null;solar.hide()
  }
  $('skipStory').hidden=false
 },
 step(dt){
  const a=story.age,h=hero,{root,body,head,jaw,aura,arms}=this.person
  const broken=ease((a-.32)/1.23)
  this.shackles.children.forEach((o,i)=>{
   o.position.set((i?1:-1)*11*broken,-14*broken,0)
   o.rotation.z=(i?1:-1)*broken
  })
  if(a>.54&&a-dt<=.54){chainSound();skyStory.chime()}
  heaven.dawn=ease((a-.65)/1.95)
  fill.intensity=1.75+heaven.dawn*1.58;hemi.intensity=1.55+heaven.dawn*.57
  const reveal=ease((a-2.14)/1.72)
  root.visible=a>2.14
  body.position.y=2.59*(1-reveal)+.026*sin(a*2)
  root.scale.setScalar(1.48*(.21+.79*reveal))
  aura.rotation.z=a*.21
  if(a>=4.02&&!this.lineStarted){
   this.lineStarted=true
   speakLocal('surya')
  }
  if(this.lineStarted&&this.end===null){
   const rec=calls.surya
   this.still=rec.currentTime===this.clock?this.still+dt:0
   if(rec.paused||rec.error||this.still>1.25)this.fallback=true
   this.clock=this.fallback?this.clock+dt:rec.currentTime
   const n=this.clock<suryaLine.cues[1]?0:this.clock<suryaLine.cues[2]?1:2
   if($('storyText').textContent!==suryaLine.phrases[n])$('storyText').textContent=suryaLine.phrases[n]
   jaw.position.y=-.125-.002*Number(suryaLine.jaw[Math.floor(this.clock*30)]||0)
   if(rec.ended||this.clock>=suryaLine.duration&&this.fallback){
    rec.pause();this.end=a;jaw.position.y=-.125;$('storyText').textContent=''
   }
  }
  const u=this.end===null?-1:a-this.end
  const bow=ease(u/.8)*(1-ease((u-2.84)/1.26)),lift=ease((u-.36)/1.19)*(1-ease((u-4.26)/1.26))
  pose()
  h.chest.rotation.x-=.41*bow;h.head.rotation.x=.26-.73*bow
  h.right.shoulder.rotation.set(.08+.86*lift,0,.24);h.right.elbow.rotation.x=.29+.65*lift
  head.rotation.x=-.12+.036*sin(3*a)
  for(const {s,shoulder,elbow,hand} of arms){
   const give=s===-1?lift:0
   shoulder.rotation.set(.16+give*.95,0,s*(.25+.18*give))
   elbow.rotation.x=.38+give*.36
   hand.rotation.x=.06-1.35*give
  }
  const from=arms[0].hand.getWorldPosition(new V),to=h.right.hand.getWorldPosition(new V)
  const ray=ease((u-1.46)/.71),extinguish=ease((u-2.52)/.64)
  this.beam.visible=ray>0&&extinguish<1
  if(this.beam.visible){
   const tip=from.clone().lerp(to,ray)
   this.beam.position.lerpVectors(from,tip,.5)
   this.beam.scale.set(.038,.038,from.distanceTo(tip)).multiply(new V(1-extinguish,1-extinguish,1))
   this.beam.lookAt(tip)
   this.flare.position.copy(tip)
  }
  const bloom=sin(reveal*PI)
  this.flare.visible=bloom>.01||this.beam.visible
  if(bloom>.01)this.flare.position.copy(root.position).add(new V(0,2.6,0))
  this.flare.scale.setScalar(bloom>.01?bloom*7:1.36*(1-extinguish))
  if(u>.92){
   const handed=ease((u-1.26)/1.28),vanish=ease((u-4.25)/.48)
   const gift=from.clone().lerp(to,handed);gift.y+=.39*sin(handed*PI)
   const angle=.44*(1-handed)-.36*handed
   solar.orient(gift,new V(sin(angle),.42-.29*handed,-cos(angle)),ease((u-.92)/.48)*(1-vanish))
  }
  if(u>=1.31&&u-dt<1.31)tone(348,1300,.85,.18)
  if(u>=2.58&&u-dt<2.58){skyStory.chime();$('storyText').textContent='नई शक्ति प्राप्त: सूर्य भाला'}
  if(u>=5.33){
   this.completed=true;solar.grant()
   story.finish()
  }
 },
 camera(){
  const a=story.age,u=this.end===null?-1:a-this.end
  const pan=ease((a-1.71)/1.96),closer=ease((a-4.4)/3.38)*(1-ease((u-.03)/1.45))
  const tall=cam.aspect<1
  const dist=Math.max(7.9,6.45/cam.aspect)-closer*(tall?.53:1.17)
  const look=new V(0,12,-47).lerp(new V(-.29,2.08+closer*.28,.45),pan)
  cam.position.set(.7+1.9*pan-.8*closer,2.43+.31*pan,8.8+pan*(dist-8.8))
  cam.lookAt(look)
 }
}

function forgeSunSpear(){
 const g=group(scene),wood=surface(0x582612),wrap=surface(0x241721),bronze=surface(0xb66524,'steel')
 const gold=new T.MeshStandardMaterial({color:0xffba49,metalness:.59,roughness:.31,emissive:0x502204})
 const steel=new T.MeshStandardMaterial({color:0xe6ebef,metalness:.52,roughness:.28,side:T.DoubleSide,flatShading:true,emissive:0x181d27})
 const socket=(mat,z,r1,r2,len)=>{
  const m=piece(g,mat,new T.CylinderGeometry(r2,r1,len,14),0,0,z)
  m.rotation.x=PI/2
 }
 // Balanced about the palm. The steel shoe, wrapped grip and socket share
 // the same axis as the actual flight path. Negative Z is the point.
 socket(wood,-.05,.044,.039,3.22)
 socket(wrap,.04,.056,.055,.86)
 for(let j=-6;j<=6;j++){
  const m=piece(g,j%4?bronze:gold,new T.TorusGeometry(.055,.007,5,14),0,0,.038+j*.062)
  m.rotation.y=.32
 }
 for(const z of [-1.47,-1.22,-1.14,-.48,-.4,.472,.53,1.32,1.47]){
  socket(bronze,z,.067,.067,.067);socket(gold,z,.071,.071,.027)
 }
 socket(bronze,1.52,.062,.079,.17);socket(steel,1.73,.076,.002,.27)
 socket(bronze,-1.49,.102,.052,.43);socket(gold,-1.645,.111,.112,.092)
 // A forged leaf with a raised spine and separate ground edges on both faces.
 const profile=[[-1.58,.065,.05],[-1.72,.168,.078],[-1.89,.226,.087],[-2.09,.183,.072],[-2.37,.091,.042],[-2.68,.001,.001]]
 for(const side of [-1,1])for(const edge of [-1,1]){
  for(const [start,end,mat] of [[0,.13,gold],[.13,.73,steel],[.73,1,gold]]){
   const geo=grid(1,profile.length-1,(u,v,i,j)=>{
    const [z,w,h]=profile[j],k= start+(end-start)*u
    return [side*h*(1-k*.96),edge*w*k,z]
   },side*edge<0)
   piece(g,mat,geo)
  }
 }
 for(const s of [-1,1]){
  const crest=piece(g,gold,new T.TorusGeometry(.105,.018,6,24),.094*s,0,-1.848)
  crest.rotation.y=PI/2
  piece(g,bronze,smallGlobe,.079*s,0,-1.848).scale.set(.035,.107,.107)
  piece(g,new T.MeshBasicMaterial({color:0xffc53b}),smallGlobe,.112*s,0,-1.848).scale.set(.022,.064,.064)
  for(let i=0;i<10;i++){
   const a=i*TAU/10
   piece(g,gold,smallGlobe,.09*s,.137*cos(a),-1.848+.137*sin(a)).scale.set(.015,.019,.019)
  }
  piece(g,gold,new T.TubeGeometry(new T.CatmullRomCurve3([
   new V(0,.057*s,-1.42),new V(0,.128*s,-1.57),new V(0,.237*s,-1.62),new V(0,.272*s,-1.78)
  ]),10,.023,6,false))
 }
 gold.side=T.DoubleSide;packDetails(g)
 const energy=group(g),core=box(energy,'#fff4a2',0,0,0,.016,.015,1)
 const flare=halo(energy,0xffa323,0,0,-1.86,.9)
 const wakes=[]
 for(let i=0;i<2;i++){
  const pts=[]
  for(let j=0;j<=30;j++){
   const a=j*.35+i*PI,r=.071+.109*sin(j*PI/30)
   pts.push(new V(r*cos(a),r*sin(a),-j/30))
  }
  wakes.push(box(energy,i?'#ffb325':'#fff9b6',0,0,0,1,1,1,new T.TubeGeometry(new T.CatmullRomCurve3(pts),40,.013,4,false)))
 }
 const flecks=new T.InstancedMesh(smallGlobe,new T.MeshBasicMaterial({color:0xffcd56}),22)
 flecks.frustumCulled=false;energy.add(flecks)
 g.charge=(a,k)=>{
  energy.visible=k>.01
  gold.emissiveIntensity=1+k*1.8
  steel.emissive.setRGB(.01+.47*k,.013+.19*k,.019+.018*k)
  core.scale.z=2.64*k;core.position.z=-1.32*k
  flare.position.z=-1.85*k;flare.scale.setScalar(k*(.93+.17*sin(a*13)))
  if(energy.visible){
   for(let i=0;i<22;i++){
    const f=(i*.618+a*.76)%1,b=i*2.4+a*5,r=.13+.22*sin(PI*f)
    dummy.position.set(r*sin(b),r*cos(b),-f*2.58*k)
    dummy.rotation.set(0,0,b)
    dummy.scale.set(.018,.018,.096).multiplyScalar(k*sin(PI*f))
    dummy.updateMatrix();flecks.setMatrixAt(i,dummy.matrix)
   }
   flecks.instanceMatrix.needsUpdate=true
  }
  for(const w of wakes){w.rotation.z=a*5.1;w.scale.z=2.47*k}
 }
 g.charge(0,0);g.visible=false;return g
}

// A single reusable surface with shared vertices before fracture. Each
// triangular pane travels independently after impact, including its border.
function forgeSunWard(){
 const root=group(scene),pieces=[],colors=[],rand=seeded(824)
 const ring=Array.from({length:14},(_,i)=>{
  const a=i*TAU/14,r=.25+.42*rand()
  return [new V(r*cos(a),r*sin(a),.22*(1-r)),new V(cos(a),sin(a),0)]
 })
 function pane(a,b,c){
  const center=a.clone().add(b).add(c).multiplyScalar(1/3)
  const vel=center.clone().normalize().multiplyScalar(3+rand()*4);vel.z=rand()*6-2
  vel.y+=1.58
  pieces.push({center,local:[a,b,c].map(p=>p.clone().sub(center)),vel,spin:new V(rand()-.5,rand()-.5,rand()-.5).normalize(),speed:5+rand()*11})
  const col=new T.Color([0x1e6899,0x6fbed8,0x6da1ce,0x17456c][pieces.length%4])
  for(let i=0;i<3;i++)colors.push(col.r,col.g,col.b)
 }
 ring.forEach(([p,q],i)=>{
  const [a,b]=ring[(i+1)%ring.length]
  pane(new V(.045,-.05,.22),p,a);pane(p,q,b);pane(p,b,a)
 })
 const surface=new T.BufferGeometry(),wire=new T.BufferGeometry()
 const pts=new T.BufferAttribute(new Float32Array(pieces.length*9),3),edges=new T.BufferAttribute(new Float32Array(pieces.length*18),3)
 surface.setAttribute('position',pts);surface.setAttribute('color',new T.Float32BufferAttribute(colors,3));wire.setAttribute('position',edges)
 const paneMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false})
 const rimMat=new T.LineBasicMaterial({color:0xa2edff,transparent:true,depthWrite:false})
 const shell=new T.Mesh(surface,paneMat),rim=new T.LineSegments(wire,rimMat)
 shell.frustumCulled=rim.frustumCulled=false;root.add(shell,rim)
 const crest=group(root,0,0,.24)
 for(const r of [.92,1,.21])box(crest,'#ffd268',0,0,0,r,r,r,form('wardRim',()=>new T.TorusGeometry(1,.014,5,48)))
 for(let i=0;i<14;i++){
  const a=i*TAU/14
  box(crest,'#fff3a9',.84*cos(a),.84*sin(a),0,.115,.036,.019,rock).rotation.z=a
 }
 packDetails(crest)
 const temp=new V(),translation=new V(),turn=new T.Quaternion()
 root.frame=(u,appear)=>{
  root.visible=appear>.005&&u<.83
  if(!root.visible)return
  const f=Math.max(0,u-.07),fade=1-ease((f-.36)/.39)
  crest.visible=u<.08
  paneMat.opacity=(u>=0?.89:.48)*fade;rimMat.opacity=(u>=0?1:.26)*fade
  rimMat.color.setHex(u>=0?0xfff9e2:0x9feaff)
  for(let i=0;i<pieces.length;i++){
   const {center,local,vel,spin,speed}=pieces[i]
   turn.setFromAxisAngle(spin,f*speed);translation.copy(center).addScaledVector(vel,f)
   translation.y-=6.4*f*f
   for(let j=0;j<3;j++){
    temp.copy(local[j]).multiplyScalar(fade).applyQuaternion(turn).add(translation)
    pts.setXYZ(i*3+j,temp.x,temp.y,temp.z)
    for(const k of [j*2,(j*2+5)%6])edges.setXYZ(i*6+k,temp.x,temp.y,temp.z)
   }
  }
  pts.needsUpdate=edges.needsUpdate=true
 }
 root.visible=false;return root
}
const solarInvocation={"cues":[0.0,3.455],"duration":4.806,"jaw":[0,0,0,0,0,0,0,0,0.06,0.62,0.62,0.62,0.62,0.62,0.62,0.62,0.47,0.45,0.62,0.62,0.62,0.62,0.62,0.62,0.62,0.62,0.62,0.62,0.54,0.38,0.62,0.62,0.62,0.62,0.62,0.26,0.36,0.27,0.03,0,0,0,0,0,0,0,0,0.01,0.62,0.62,0.22,0,0.1,0.62,0.62,0.62,0.62,0.62,0.09,0,0,0.62,0.62,0.62,0.62,0.62,0.62,0.31,0.35,0.05,0.02,0.62,0.62,0.62,0.34,0.62,0.62,0.62,0.62,0.62,0.62,0.16,0.15,0.62,0.62,0.24,0.36,0.13,0.17,0.07,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.14,0.42,0.62,0.53,0.62,0.62,0.62,0.62,0.62,0.62,0.62,0.62,0.62,0.62,0.6,0.53,0.62,0.62,0.62,0.62,0.62,0.62,0.62,0.62,0.49,0.3,0.17,0,0,0,0,0,0,0,0,0,0]}
const solar={
 owned:false,left:0,period:20000,checkpoint:false,breakTime:2.65,target:null,
 usable(){return place===11||(this.owned&&place>=6)},
 init(){
  try{
   this.owned=localStorage.getItem('arkSuryaV1')==='1'||unlocked>=6
   this.checkpoint=this.owned&&localStorage.getItem('arkFortV1')==='boss'
  }catch{}
  if(this.owned)unlocked=Math.max(6,unlocked)
  this.hud()
 },
 grant(){
  this.owned=true;kaal.newGrant=true;try{localStorage.setItem('arkSuryaPath','new')}catch{}
  try{localStorage.setItem('arkSuryaV1','1')}catch{}
  remember(6)
 },
 saveBoss(on){
  this.checkpoint=on
  try{if(on)localStorage.setItem('arkFortV1','boss');else localStorage.removeItem('arkFortV1')}catch{}
 },
 model(){return this.spear??=forgeSunSpear()},
 orient(p,d,k=1){
  const g=this.model();g.visible=k>.005;g.position.copy(p)
  const dir=d.clone().normalize()
  g.rotation.set(Math.asin(clamp(dir.y,-1,1)),Math.atan2(-dir.x,-dir.z),0,'YXZ')
  g.scale.setScalar(k)
 },
 hide(){if(this.spear){this.spear.charge(0,0);this.spear.visible=false}if(this.streak)this.streak.visible=false;if(this.summonGlow)this.summonGlow.visible=false},
 reset(){this.left=0;this.target=this.contact=this.downed=null;this.hide();if(this.ward)this.ward.visible=false},
 hud(){
  for(const id of ['sunSpear','sunSpearKey']){
   const el=$(id),ready=this.usable();el.hidden=false
   el.classList.toggle('locked',!ready)
   el.classList.toggle('ready',ready&&!this.left)
   el.classList.toggle('cooling',ready&&this.left>0)
   el.setAttribute('aria-disabled',String(!ready||this.left>0))
   el.style.setProperty('--arc',((1-this.left/this.period)*100)+'%')
   el.querySelector('small').textContent=ready&&this.left>0?Math.ceil(this.left/1000):''
   el.setAttribute('aria-label',!ready?'सूर्य भाला · अध्याय 6 जीतकर वरदान मिलने पर खुलेगा':this.left>0?'सूर्य भाला · '+Math.ceil(this.left/1000)+' सेकंड':'सूर्य भाला')
  }
 },
 step(dt){this.left=Math.max(0,this.left-dt*1000)},
 cast(){
  if(!this.usable()){say('सूर्य भाला  ◆  अध्याय 6 में सूर्यदेव का वरदान',2);return false}
  if(this.left>0||cinematic()||!enemies.length||puzzle.active&&puzzle.count<3)return false
  this.target=place===11&&typeof bossRankPlay!=='undefined'?bossRankPlay.getAimTarget():enemies.reduce((chosen,e)=>e.hp>0&&!e.shifting&&(!chosen||chosen.p.distanceToSquared(hero.p)>e.p.distanceToSquared(hero.p))?e:chosen,null)
  if(!this.target)return false
  this.left=this.period;this.hud();story.start('sunSpear');return true
 },
 begin(){
  this.flight=null;this.hitDone=this.ready=this.charged=false;this.model();this.throwAt=this.contact=this.downed=null
  this.summonGlow??=group(scene)
  if(!this.summonSeal){
   this.summonSeal=sunPlate(this.summonGlow)
   this.summonFlare=halo(this.summonGlow,0xffc745,0,0,0,2.7)
  }
  this.summonGlow.visible=false
  face(hero,this.target.p);hero.bow.visible=hero.blade.visible=false
  $('skipStory').hidden=true
  story.line('solarSpear','हे सूर्यदेव, अपना तेज प्रदान करें।')
 },
 movie(a){
  const e=this.target,h=hero
  if(!e||!this.hitDone&&(!enemies.includes(e)||e.hp<=0)){story.event=1;story.finish();return}
  const forward=e.p.clone().sub(h.p).setY(0)
  if(forward.lengthSq()<.001)forward.set(0,0,-1)
  forward.normalize()
  const aim=this.contact??=e.chest.getWorldPosition(new V).add(new V(0,.34*e.root.scale.y,0)).addScaledVector(forward,e.boss?-.76:-.17)
  const rec=calls.solarSpear,sec=rec.currentTime
  const cue=solarInvocation.cues[1],voiceAge=rec.paused&&sec<.05?a:sec
  if(voiceAge>=cue)$('storyText').textContent='सूर्य भाला!'
  if(this.throwAt===null&&a>=solarInvocation.duration&&
    (rec.ended||rec.error||rec.paused||a>solarInvocation.duration+2))this.throwAt=a+.32
  const prep=this.throwAt===null?-1:a-this.throwAt
  face(h,e.p);pose()
  const bow=ease(a/.61)*(1-ease((a-1.09)/.68))
  const reach=ease((a-1.21)/.62),summon=ease((a-1.58)/.78)
  const lift=ease((a-1.97)/1.04),pull=ease((a-2.98)/1.43),charge=ease((a-2.15)/2.45)
  const drive=ease((prep+.28)/.46),snap=ease((prep+.12)/.29)
  const release=ease((prep-.13)/.35),settle=ease((prep-.49)/.63)
  const load=pull*(1-drive),follow=drive*(1-settle),brace=reach*(1-settle)
  const twist=-.93*load+.67*follow
  h.chest.rotation.set(-.24*bow+.19*load-.36*follow,twist,.105*load-.12*follow,'YXZ')
  // Brace with the lead foot forward. Both ankle targets stay fixed
  // as the hips move back and then drive through the throw.
  if(brace>0){
   const base=1.257-.079*brace-.064*load-.058*follow
   const shift=.086*load-.113*follow
   h.chest.position.y=1.34+(base+.035-1.34)*brace
   h.chest.position.z=shift-.058*follow
   for(const {s,thigh,knee,foot} of h.legs){
    const x=s*.119,y=base-.152,z=s*.371-shift
    const A=.625,B=.528,D=Math.min(hypot(x,y,z),A+B-.001)
    const q=new T.Quaternion().setFromEuler(new T.Euler(
     Math.atan2(-z,hypot(x,y))+veerGait.ac((A*A+D*D-B*B)/(2*A*D)),0,Math.atan2(x,y),'ZXY'))
    thigh.position.lerp(new V(.153*s,base,.046*s+shift),brace)
    thigh.quaternion.slerp(q,brace)
    knee.rotation.x=T.MathUtils.lerp(knee.rotation.x,-veerGait.ac((D*D-A*A-B*B)/(2*A*B)),brace)
    foot.quaternion.multiplyQuaternions(thigh.quaternion,knee.quaternion).invert()
    foot.rotateY(-s*.14*brace)
   }
  }
  h.head.rotation.set(-.46*bow+.09*lift*(1-drive)+.21*follow,-twist*.83,0)
  if(bow>.001){
   reachHand(h.right,new V(.027,.41,-.43),new V(.82,-.7,.21),bow)
   reachHand(h.left,new V(-.027,.41,-.43),new V(-.82,-.7,.21),bow)
  }
  h.chest.updateMatrix()
  const inv=h.chest.matrix.clone().invert()
  const grip=new V(.62,1.77,-.52).lerp(new V(.59,2.66,-.21),lift)
    .lerp(new V(.52,2.63,.91),pull).lerp(new V(.28,2.35,-1.21),snap).lerp(new V(-.29,1.51,-.88),release)
  const guide=new V(-.55,1.44,-.31).lerp(new V(-.19,1.96,-1.02),pull).lerp(new V(-.75,1.41,.55),drive).lerp(new V(-.54,1.16,.18),follow)
  reachHand(h.right,grip.applyMatrix4(inv),new V(1,-.6,.48),brace)
  reachHand(h.left,guide.applyMatrix4(inv),new V(-1,-.82,.3),brace)
  const frame=sec*30,n=Math.floor(frame),j=solarInvocation.jaw
  h.head.userData.speak(rec.paused?0:(j[n]||0)*(1-(frame-n))+(j[n+1]||0)*(frame-n))
  const hand=h.right.hand.getWorldPosition(new V)
  this.summonGlow.visible=summon>.005&&prep<.13
  this.summonGlow.position.copy(hand)
  this.summonGlow.quaternion.copy(h.body.quaternion)
  this.summonGlow.rotateY(1.21)
  this.summonSeal.rotation.z=a*.98
  this.summonGlow.scale.setScalar(summon*(.54-.24*lift+.13*charge)*(1-snap))
  if(!this.ready&&summon>.02){this.ready=true;tone(255,942,.58,.14,'sine');hiss(790,2310,.47,.12)}
  if(!this.charged&&charge>.93){this.charged=true;tone(498,1310,.33,.08);hiss(900,3980,.29,.14)}
  // Rank Boss already has a physical forehead shield. Do not create the
  // separate blue glass pane during the Sun Spear cinematic.
  if(e.boss&&e.type!=='bossRankPart'){
   const ward=this.ward??=forgeSunWard()
   const appear=ease((a-4.16)/.58)
   ward.position.copy(aim);ward.quaternion.copy(h.body.quaternion);ward.rotateY(.67)
   ward.scale.setScalar(appear*(e.type==='warden'?1.48:1.85))
   ward.frame(this.hitDone?a-this.hitAt:-1,appear)
  }else if(this.ward)this.ward.visible=false
  // Shorten the forward grip at point-blank range. Pull the shaft back
  // through the palm before release so the head does not pass the shield.
  const span=hand.distanceTo(aim)
  const slide=Math.max(0,2.68-span+.13)*snap
  if(prep<.13){
   const angle=1.33-.77*lift-.42*pull
   const d=forward.clone().multiplyScalar(cos(angle));d.y=sin(angle)
   d.lerp(aim.clone().sub(hand).normalize(),snap)
   if(summon>.005){this.orient(hand.clone().addScaledVector(d.clone().normalize(),-slide),d,summon);this.spear.charge(a,charge)}
   return
  }
  if(!this.flight){
   const dir=aim.clone().sub(hand).normalize()
   hand.addScaledVector(dir,-Math.max(0,2.81-span))
   const dist=hand.distanceTo(aim)
   this.flight={from:hand,dir,at:a,duration:clamp((dist-2.68)/24,.095,.66),dist}
   weaponSfx.play('swordHeavy',.64);hiss(3800,230,.32,.41)
   this.streak??=box(scene,'#ffcd58',0,0,0,.042,.042,1)
   this.streak.visible=true
  }
  const f=this.flight,x=clamp((a-f.at)/f.duration,0,1)
  if(x<1){
   // The tip, not the center of the shaft, defines contact.
   const p=f.from.clone().addScaledVector(f.dir,Math.max(0,f.dist-2.68)*x)
   p.y+=sin(PI*x)*Math.min(.36,f.dist*.025)
   this.orient(p,f.dir);this.spear.charge(a,1)
   this.streak.position.lerpVectors(f.from,p,.5);this.streak.lookAt(p)
   this.streak.scale.z=f.from.distanceTo(p);this.streak.scale.x=this.streak.scale.y=.033+.046*sin(x*PI)
  }else if(!this.hitDone){
   this.hitDone=true;this.hitAt=a;this.hide();this.impact(e,aim)
  }
  if(!this.hitDone)return
  if(e.type==='vajrakay')vajra.breakFrame(e,a)
  if(e.type==='warden'&&e.hp>0)guardPose(e,0,false,0,0)
  if(a-this.hitAt>(e.boss?.94:.78)){story.event=1;story.finish()}
 },
 impact(e,aim){
  if(e.type==='kaalasur')kaal.disarm(e)
  if(e.type==='raktabeej')rakta.cancel(e)
  const d=this.breakTime
  e.solarBreak=e.recovery=e.open=d;e.cool=d+.18;e.wind=0
  e.missed=true;e.zone.visible=false;e.flinch=.23
  e.body.visible=true
  if(e.type==='watch')fort.taught=true
  if(e.solarSealed){e.solarSealed=false;e.solarCracked=true;if(e.type==='vajrakay')vajra.startBreak(e,story.age)}
  if(e.type==='vajrakay')vajra.cancel(e)
  const fragments=!e.boss&&e.hp<500
  hit(e,500,'solarSpear',fragments?'solarBurst':null)
  const rankShield=e.type==='bossRankPart'&&e.partKey==='shield'
  if(e.boss)weaponSfx.play('shieldGlass',.97)
  weaponSfx.play('agniBoom',rankShield?.57:e.boss?.35:.72)
  tone(115,31,.39,.35,'sine');hiss(2150,173,.32,.15)
  const flare=halo(scene,0xffa22b,aim.x,aim.y,aim.z,1)
  effect(flare,.38);effects.at(-1).travel=u=>flare.scale.setScalar(.03+6.3*(1-u)**2)
  sparks(aim,'#ffd364',rankShield?26:15)
  ripple(e.p,0xffc448,e.boss?4.8:3.9,.51);ripple(e.p,0xff8d1e,2.95,.35)
  if(e.hp>0&&!e.finishReady&&!e.shifting){
   pop(e.p,'कवच टूटा','#ffe475',e.boss?3.08:2.25)
   say('कवच टूटा  ◆  पलटवार',2.25)
  }
 },
 hold(e,dt){
  if(!(e.solarBreak>0))return false
  e.solarBreak=Math.max(0,e.solarBreak-dt);e.recovery=e.open=e.solarBreak;e.cool=Math.max(e.solarBreak+.18,e.cool-dt)
  e.wind=0;e.zone.visible=false
  if(e.type==='kaalasur')kaal.pose(e,dt,false)
  else if(place===6)guardPose(e,dt,false,0,0)
  else if(place>=3)demonPose(e,dt,false,0,0)
  else undeadPose(e,dt,t,false,0,0)
  const k=ease((this.breakTime-e.solarBreak)/.19)*ease(e.solarBreak/.25)
  e.chest.rotation.x+=.47*k
  if(e.head)e.head.rotation.x+=.23*k
  if(e.body)e.body.position.y*=1-Math.min(.23,.19*k)
  return true
 },
 camera(a){
  const p=hero.p,e=this.target,q=this.contact||e.p
  const axis=e.p.clone().sub(p).setY(0)
  if(axis.lengthSq()<.01)axis.set(0,0,-1)
  axis.normalize()
  const side=new V(-axis.z,0,axis.x),aspect=cam.aspect,span=p.distanceTo(e.p)
  const rise=ease((a-1.23)/1.39),wind=ease((a-2.9)/1.7)
  const prep=this.throwAt===null?-1:a-this.throwAt
  const track=this.flight?ease((a-this.flight.at+.18)/(this.flight.duration+.31)):ease((prep+.05)/.7)
  const takeoff=ease((a-4.39)/.94)
  const mid=p.clone().addScaledVector(axis,.26+rise*.11-.68*wind)
  mid.y=1.72+rise*.82-.48*wind
  mid.lerp(q,.26*takeoff+.74*track)
  const close=Math.max(4.48,2.28/aspect),draw=Math.max(6.92,6.52/aspect)
  const launch=Math.max(draw,Math.min(14,5.7+span*.41)/Math.min(1,aspect*1.35))
  const impact=Math.max(e.boss?8.6:6.45,(e.boss?4.92:3.25)/aspect)
  let dist=T.MathUtils.lerp(close,draw,rise)
  dist=T.MathUtils.lerp(dist,launch,takeoff)
  dist=T.MathUtils.lerp(dist,impact,track)
  const angle=.53-.18*rise-.39*takeoff-.61*track
  const rankShield=e.type==='bossRankPart'&&e.partKey==='shield'
  const pulse=this.hitDone?(rankShield?.24:.096)*sin(PI*clamp((a-this.hitAt)/(rankShield?.22:.16),0,1)):0
  cam.position.copy(mid).addScaledVector(side,dist*cos(angle)).addScaledVector(axis,dist*sin(angle))
  const parapet=place===6&&wave===1?1.6*rise*(1-track):0
  cam.position.y+=.34-.78*rise+.88*takeoff+1.03*track+pulse+parapet
  cam.lookAt(mid)
 },
 end(){
  const defeated=this.downed
  this.hide();this.target=this.downed=this.flight=this.throwAt=this.contact=null
  if(this.ward)this.ward.visible=false
  $('skipStory').hidden=false
  if(defeated)defeat.begin(defeated)
 }
}
solar.init()

// Chapter VII. A narrow causeway opens into a broad sandstone courtyard.
const fort={
 build(land,rand){
  const wall=0x874738,sand=0xe7b77e,roof=0x224156,trim=0xe3a34e
  scene.fog.color.set(0xffd9ba);scene.fog.density=.014
  light.color.set(0xffdb98);light.intensity=3.68
  hemi.color.set(0xc0dbff);hemi.intensity=1.54
  fill.color.set(0xffe1c0);fill.intensity=1.49
  veils.forEach(v=>v.material.opacity=.008)
  const map=texture(1536,768,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h)
   for(const [u,col] of [[0,'#12284c'],[.26,'#4982b3'],[.4,'#afd9e7'],[.49,'#ffe0a2'],[.61,'#eeac84'],[1,'#373760']])g.addColorStop(u,col)
   c.fillStyle=g;c.fillRect(0,0,w,h)
   for(let i=0;i<420;i++){
    const x=rand()*w,y=210+rand()*172,r=12+rand()*90
    c.fillStyle=rand()>.54?'#fff7df39':'#f9b88e19'
    c.beginPath();c.ellipse(x,y,r,r*.072,-.035,0,TAU);c.fill()
   }
  })
  const sky=stage.userData.sky=new T.Mesh(form('fortSky',()=>new T.SphereGeometry(105,44,24)),new T.MeshBasicMaterial({map,side:T.BackSide,depthWrite:false,fog:false}))
  sky.renderOrder=-5;stage.add(sky)
  const sun=group(stage,0,19,-46)
  const disc=form('solarDisc',()=>new T.CircleGeometry(1,64))
  halo(sun,0xffb331,0,0,-8,31)
  box(sun,'#ffed89',0,0,0,5.55,5.55,1,disc)
  const darkSun=box(sun,'#0a0816',0,.13,.12,5.22,5.22,1,disc)
  darkSun.material.fog=false
  const column=form('rampart',()=>new T.CylinderGeometry(.92,1,1,12))
  const dome=form('cupola',()=>new T.SphereGeometry(1,16,10,0,TAU,0,PI/2))
  function tower(x,z,h,r){
   const drum=(mat,y,w,v,geo=column)=>box(land,mat,x,y,z,w*r,v,w*r,geo)
   drum(wall,h*.5,1,h)
   for(const y of [.27,h*.33,h-.53,h])drum(sand,y,1.064,.32)
   drum(roof,h+.24,1.19,.23)
   for(let i=0;i<10;i++){
    const a=TAU*i/10
    box(land,sand,x+.87*r*sin(a),h+1.39,z+.87*r*cos(a),.24,2.3,.24,column)
    box(land,roof,x+.98*r*sin(a),h-1.62,z+.98*r*cos(a),.32,.96,.32)
   }
   drum(trim,h+2.55,1.14,.22);drum(roof,h+2.61,1.07,r*.85,dome)
   drum(trim,h+2.68+r, .116,1.35,cone)
   const tip=h+3.8+r
   box(land,trim,x,tip,z,.061,2.84,.061)
   box(land,0xbb301c,x+.83,tip+.86,z,1.64,.71,.072).rotation.z=-.14
   box(land,0xd14c24,x+1.78,tip+.73,z,.372,1.12,.044,cone).rotation.z=-1.76
  }
  for(const s of [-1,1]){
   box(land,wall,13*s,3,-21,20,6,3)
   box(land,sand,13*s,5.63,-21,20,.51,3.33)
   for(let i=0;i<13;i++){
    box(land,wall,s*(4+i*1.44),6.39,-21,.8,.78,2.82)
    box(land,sand,s*(4+i*1.44),3,-19.42,.23,5.86,.29)
   }
   tower(6.45*s,-20.94,8.6,2.51);tower(14*s,-22,6.8,2.24)
   for(let i=0;i<5;i++)tower(s*(25+rand()*9),-31+i*12,6+rand()*10,2.1+rand()*2.2)
   for(let i=0;i<27;i++){
    const z=-18+1.46*i
    box(land,wall,s*15.67,.45,z,1,.9,1.46)
    box(land,sand,s*15.67,1.05,z,1.13,.32,1.5)
    if(i%3===0)box(land,roof,s*15.67,1.5,z,.61,.76,.72)
   }
   for(let j=0;j<6;j++){
    box(land,roof,s*5,.32,11+j*1.67,.52,.71,1.69)
    box(land,trim,s*5,.71,11+j*1.67,.57,.09,1.69)
   }
   box(land,wall,s*8.66,.31,9.5,12,.64,.74)
   box(land,sand,s*8.66,.72,9.5,12,.18,.85)
   box(land,roof,s*3.09,1.04,9.5,.77,2.08,.77)
   box(land,trim,s*3.09,2.29,9.5,.37,.84,.37,cone)
   for(let i=0;i<6;i++)box(land,trim,s*2.05,.022,10+i*1.94,.07,.026,1.88)
  }
  box(land,wall,0,4.36,-21,8.3,8.72,3)
  box(land,roof,0,9,-21,9,.68,4.3)
  for(let i=-4;i<=4;i++)box(land,wall,i*.94,9.76,-21,.64,.93,3.51)
  for(let i=-6;i<=6;i++){
   const h=5.21+1.65*cos(i*.24)
   box(land,0x301f25,i*.44,h*.5,-19.41,.428,h,.25)
   box(land,sand,i*.44,h+.27,-19.41,.46,.55,.52)
  }
  for(let y of [.81,3.76,5.12])box(land,trim,0,y,-19.22,5.78,.12,.12)
  const emblem=sunPlate(stage)
  emblem.position.set(0,3.2,-19.08);emblem.scale.setScalar(1.41)
  box(land,'#ffdb78',0,-3,0,.1,.1,.1)
 },
 start(retry){
  this.taught=false
  if(retry||solar.checkpoint){this.boss();return}
  hero.p.set(0,0,15.6);focus.copy(hero.p)
  story.start('citadel')
 },
 boss(){
  wave=4;arrival=0;hp=stats.max;solar.saveBoss(true)
  stats.lastScore=score;stats.lastKills=kills
  clearControls();resetAction()
  hero.p.set(0,0,4.6);hero.body.rotation.y=0;focus.copy(hero.p)
  addFoe('warden',0,-6,0);enemies[0].solarSealed=true
  say('ग्रहण रक्षक  ◆  पहले सूर्य भाले से कवच तोड़ो',3.1)
 },
 next(){
  if(wave===1){story.start('passage');return}
  if(wave===3){this.boss();return}
  hp=Math.min(stats.max,hp+20);spawn()
 },
 movie(){
  const a=story.age,entry=story.kind==='citadel'
  if(!entry){
   run=1;hero.p.lerpVectors(this.from,new V(0,0,4.3),ease(a/2.38))
   face(hero,new V(0,0,-18));stride=a*12;pose()
  }
  if(a>=(entry?3.23:2.4))story.finish()
 },
 frame(){
  const entry=story.kind==='citadel',u=ease(story.age/3.23),p=hero.p
  if(entry){
   cam.position.set(2.8*(1-u),2.19+3.4*u,22.6+1.8*u)
   cam.lookAt(0,10.4-9.45*u,-15+28*u)
  }else{
   cam.position.set(1.73,4.24,p.z+7.45);cam.lookAt(0,1.7,p.z-2.18)
  }
 },
 status(){
  if(wave===4)return enemies.length?'ग्रहण रक्षक  ·  '+enemies[0].hp+' / '+enemies[0].max:'रक्षक परास्त'
  return wave<=1?'दुर्ग का प्रवेश':('आँगन  '+(wave-1)+' / 2　◆　'+enemies.length+' प्रहरी')
 }
}

function fortressGuard(type){
 const e=demon('keeper',true),boss=type==='warden',watch=type==='watch'
 e.type=type;e.boss=boss;e.heavy=false;e.attack=0;e.cool=watch?.91:boss?1.27:.58
 e.max=e.hp=boss?3400:watch?175:type==='breaker'?228:142
 const k=boss?1.86:watch?1.13:type==='breaker'?1.14:.91
 e.root.scale.set(k*(boss?1.27:1.04),k,k)
 const blue=boss?0x12283d:watch?0x823421:type==='breaker'?0x42334a:0x215568
 const bronze=0xd9933c,silver=0xa6cddc,trim=surface(bronze,'steel')
 const helm=group(e.head,0,.074,0)
 taper(helm,blue,.092,.207,.285,.229,1.04,16)
 taper(helm,bronze,.036,.287,.284,.041,1.07,16)
 box(helm,bronze,0,-.056,-.283,.049,.26,.043,rock)
 e.plates=[]
 e.core=group(e.chest,0,.46,-.365)
 box(e.core,'#ffffa6',0,0,0,.168,.202,.086,rock)
 halo(e.core,0xffa614,0,0,-.12,1.26)
 e.core.visible=false
 for(const s of [-1,1]){
  const plate=group(e.chest,s*.176,.46,-.354)
  e.plates.push({plate,s})
  box(plate,blue,0,0,-.049,.208,.297,.102,rock)
  for(let j=-1;j<=1;j++)box(plate,bronze,0,j*.122,-.142,.281,.022,.03).rotation.z=s*.39
  box(helm,blue,s*.242,-.114,0,.073,.195,.224,rock)
  box(helm,'#ff5533',s*.106,-.065,-.284,.121,.021,.021).rotation.z=s*.17
  const shoulder=e.arms[(s+1)/2].upper
  for(let i=0;i<3;i++){
   box(shoulder,blue,s*(.125+.066*i),.16-.12*i,0,.299,.138,.281,rock).rotation.z=s*.27
   box(shoulder,bronze,s*(.125+.066*i),.104-.12*i,0,.306,.061,.288,rock).rotation.z=s*.27
  }
  if(boss){
   for(let i=0;i<4;i++){
    box(helm,bronze,s*(.29+i*.097),.12+sin(i*.87)*.163,.079,.07,.4,.1,cone).rotation.z=-s*(.32+i*.32)
   }
   for(let j=0;j<4;j++)organic(e.chest,trim,s*.19,.21-j*.11,.28,.094,.089,.09)
  }
  packDetails(plate);packDetails(shoulder)
 }
 if(boss){
  const crest=e.head.userData.crown=group(e.head,0,.29,.172)
  box(crest,bronze,0,0,0,.54,.54,.074,form('crownLoop',()=>new T.TorusGeometry(1,.098,7,40)))
  for(let j=-5;j<=5;j++)box(crest,j%2?bronze:blue,.56*sin(.3*j),.56*cos(.3*j),0,.087,j%2?.36:.58,.063,cone).rotation.z=-.3*j
  packDetails(crest)
 }else box(helm,0xa12512,0,.256,.04,.082,.231,.337,rock)
 packDetails(helm)
 const axe=group(e.arms[0].wrist)
 box(axe,0x442729,0,0,-.44,.074,.073,1.62)
 for(const s of [-1,1]){
  box(axe,bronze,0,0,-.43+s*.67,.104,.107,.156)
  if(type==='saber')continue
  box(axe,blue,0,s*.213,-1.01,.116,.241,.26,rock)
  box(axe,silver,0,s*.349,-1.036,.077,.118,.363,rock)
  box(axe,bronze,0,s*.207,-1.241,.049,.206,.052,rock)
 }
 if(type==='saber')box(axe,silver,0,0,-.76,.039,.096,.708,rock)
 e.edge=box(axe,'#ffe97d',0,0,-1.1,.091,.493,.142,rock)
 e.edge.visible=false
 if(type==='breaker')e.grabAxe=axe;
 return e
}
function guardPose(e,dt,move,raise,hit){
 demonPose(e,dt,move,raise*.68,hit*.73)
 const opening=Math.max(e.solarCracked?.47:0,e.solarBreak?ease((solar.breakTime-e.solarBreak)/.18):e.open>0?Math.min(ease(e.open/.39),ease((2.26-e.open)/.2)):0)
 e.core.visible=opening>.12
 for(const {plate,s} of e.plates){
  plate.position.x=s*(.176+opening*.282)
  plate.rotation.y=-s*.91*opening
 }
 const arm=e.arms[0]
 arm.upper.rotation.x=.26+raise*2.42+hit*1.18
 arm.upper.rotation.z=-.51-.56*opening+.26*raise
 arm.elbow.rotation.x=.38+.19*raise
 arm.wrist.rotation.x=-.32+.88*raise-1.22*hit
 e.chest.rotation.y=.38*raise-.44*hit
 e.chest.rotation.x+=.21*opening
 e.edge.visible=e.kind==='crusher'&&e.wind>0&&e.wind<=.3
}
function guardAI(e,dt){
 for(const key of ['recovery','open','cool','flinch','stun','air']){
  e[key]=Math.max(0,(e[key]||0)-dt)
 }
 const p=hero.p,dist=p.distanceTo(e.p),dir=p.clone().sub(e.p).normalize()
 const watch=e.type==='watch',boss=e.boss
 let move=false,raise=0,slam=e.missed?0:ease(e.recovery/.53)
 if(e.wind>0){
  e.wind=Math.max(0,e.wind-dt)
  const u=1-e.wind/e.total,heavy=e.kind==='crusher'
  raise=ease(u/.48)*(1-ease((u-.78)/.22));slam=ease((u-.77)/.23)
  e.timer.scale.setScalar(u)
  e.fill.material.opacity=.14+.24*u
  e.border.material.color.set(e.wind<.26&&heavy?0xffec72:0xff5129)
  e.p.lerpVectors(e.takeoff,e.destination,ease((u-.35)/.43))
  if(!e.wind){
   e.zone.visible=false
   const point=e.zone.position
   e.missed=p.distanceTo(point)>e.radius||immune>0
   if(!e.missed)hurt(watch?7:boss?(heavy?31:14):heavy?16:9)
   e.recovery=heavy?.74:.36;e.cool=watch?1.35:boss?1.12:1.51
   ripple(point,heavy?0xff7731:0xffe7b3,e.radius,.31)
   if(heavy){sparks(point,'#ffaa4e',10);tone(99,32,.38,.32);shake=.068}
   else hiss(1420,120,.21,.18)
  }
 }else if(!e.stun&&!e.recovery){
  face(e,p)
  const heavy=watch||e.type==='breaker'||boss&&(e.hp>e.max*.5?e.attack%3!==1:[true,false,false,true,false][e.attack%5]||dist>5.2)
  if(!e.cool&&dist<(heavy?9.5:4.8)){
   const duration=watch?1.86:heavy?1.41:.66
   prepare(e,heavy?'crusher':'slice',heavy?(boss?2.88:2.24):1.74,duration,p)
   e.destination=p.clone().addScaledVector(dir,-Math.min(dist,boss?2.28:1.83))
   e.attack++
   if(watch&&!fort.taught)say('सूर्य भाला दबाकर प्रहरी का कवच तोड़ो।',duration+.43)
   else if(heavy&&boss)say('भारी वार',.91)
  }else{
   const gap=boss?2.83:2.11
   if(dist>gap){move=true;e.p.addScaledVector(dir,dt*(boss?3.23:3.62))}
   for(const other of enemies)if(other!==e&&other.p.distanceTo(e.p)<1.82)e.p.addScaledVector(e.p.clone().sub(other.p).normalize(),dt*2.3)
   if(dist<1.07)e.p.addScaledVector(dir,-dt*2)
   clampPosition(e.p)
  }
 }
 guardPose(e,dt,move,raise,slam)
}

// Chapter VIII. Tapered sections follow a local spine for tusks, horns and blades.
function curved(parent,material,key,points,radius,flute=0){
 const geometry=form('carved:'+key,()=>{
  const path=new T.CatmullRomCurve3(points.map(p=>new V(...p)))
  const steps=20,frame=path.computeFrenetFrames(steps,false)
  return grid(10,steps,(u,v,i,j)=>{
   const a=u*TAU,r=radius(v)*(1+flute*sin(v*57))
   return path.getPointAt(v).addScaledVector(frame.normals[j],r*cos(a)).addScaledVector(frame.binormals[j],r*sin(a)).toArray()
  })
 })
 return piece(parent,material,geometry)
}
// Patinated bronze tracery and chipped steel, baked once for every armour plate.
const nightIron=(()=>{
 const tex=texture(512,256,(c,w,h)=>{
  const rand=seeded(781)
  c.fillStyle='#232834';c.fillRect(0,0,w,h)
  for(let i=0;i<4800;i++){
   c.fillStyle=i%2?'#06080942':'#aaa99a23'
   c.fillRect(rand()*w,rand()*h,rand()*6,rand()*2)
  }
  for(const y of [47,52,186,194,202]){
   c.fillStyle=y%2?'#e2ad71':'#8b6944';c.fillRect(0,y,512,3)
  }
  for(let i=0;i<16;i++){
   const x=i*32+16
   c.beginPath();c.moveTo(x,64);c.quadraticCurveTo(x-22,102,x,116)
   c.quadraticCurveTo(x+22,102,x,64);c.moveTo(x,117);c.lineTo(x,152)
   c.quadraticCurveTo(x+19,121,x+12,169);c.lineTo(x,179);c.lineTo(x-12,169)
   c.quadraticCurveTo(x-19,121,x,152);c.strokeStyle='#916d4c';c.lineWidth=2.2;c.stroke()
   c.fillStyle='#ddae73';c.fillRect(x-3,91,6,8)
  }
  for(let i=0;i<1130;i++){c.fillStyle='#191f238a';c.fillRect(rand()*w,rand()*h,rand()*11,rand()*4)}
 })
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 return new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.003,metalness:.39,roughness:.51,side:T.DoubleSide})
})()
const scaleHide=(()=>{
 const tex=texture(256,256,(c,w,h)=>{
  const rng=seeded(3674)
  c.fillStyle='#2e4838';c.fillRect(0,0,w,h)
  for(let i=0;i<1700;i++){
   const x=rng()*w,y=rng()*h
   c.fillStyle=i%3?'#78a76939':'#0b252955'
   c.beginPath();c.ellipse(x,y,2+rng()*11,1+rng()*6,rng(),0,TAU);c.fill()
  }
  for(let j=-1;j<30;j++)for(let i=-1;i<28;i++){
   const x=i*10+(j%2)*5+rng()*2,y=j*9+rng()
   c.strokeStyle='#101b17a4';c.lineWidth=1
   c.beginPath();c.moveTo(x-4,y);c.quadraticCurveTo(x+1,y+6,x+6,y+.1);c.stroke()
   c.strokeStyle='#a1c98a6e';c.lineWidth=.86;c.beginPath();c.moveTo(x-3,y+4);c.lineTo(x+2,y+5);c.stroke()
  }
  for(let i=0;i<13500;i++){
   c.fillStyle=i%2?'#d4e1a932':'#06141152'
   c.fillRect(rng()*256,rng()*256,1,1)
  }
 })
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 return new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.0017,roughness:.71,side:T.DoubleSide})
})()
function kalasur(){
 const root=group(scene),body=group(root),chest=group(body,0,1.27),head=group(chest,0,.855,-.19)
 root.scale.set(2.36,2.12,2.15);shadow(root,2.22)
 const skin=scaleHide,darkSkin=surface(0x23372e,'decay'),metal=nightIron
 const brass=surface(0x99734f,'steel'),mane=surface(0x15141d),tooth=surface(0xffe6bb,'steel')
 const robe=surface(0x193636),leather=surface(0x392923),legs=[],arms=[],plates=[]
 const vein='#52ffaf',bands=group(chest),core=group(chest,0,.48,-.34)
 sculpt(chest,skin,[[-.2,.28,.216],[.08,.268,.227],[.29,.325,.25],[.57,.55,.29],[.674,.484,.25],[.83,.198,.185]],.073)
 sculpt(chest,robe,[[-.53,.384,.268],[-.33,.352,.264],[.02,.274,.218]],.16,.135)
 sculpt(chest,leather,[[-.079,.348,.288],[.067,.315,.277]],.048)
 // Embroidered tabard with hand-shaped folds, hanging clear of the thighs.
 for(const s of [-1,1]){
  piece(chest,robe,form('darkTabard'+s,()=>grid(24,14,(u,v)=>{
   const h=.88-.21*Math.abs(2*u-1)+.03*sin(u*25)
   return [(u-.5)*(.42-.16*v),-.012-h*v,s*(.301+.056*sin(v*2)+.028*cos(23*u+v*2)-.06*v*v)]
  })))
  for(const side of [-1,1])curved(chest,brass,'chain'+s+':'+side,[[side*.28,.012,.155*s],[side*.182,-.119,.279*s],[side*.052,-.173,.336*s]],v=>.013,.22)
 }
 organic(chest,brass,0,-.003,-.297,.124,.105,.032)
 organic(chest,metal,0,.002,-.327,.092,.077,.029)
 for(let i=0;i<7;i++)box(core,vein,(i%2-.5)*.03,.14-i*.047,0,.018,.066,.03).rotation.z=i%2?.62:-.62
 halo(core,0x22ff94,0,0,-.021,.63)
 organic(head,mane,0,.026,.129,.315,.318,.251)
 head.scale.set(.97,1.01,.99)
 sculpt(head,skin,[[-.156,.116,.108,-.059],[-.073,.201,.159,-.049],[.016,.212,.174,-.032],[.129,.218,.188,-.031],[.203,.176,.141,-.018],[.252,.066,.08]],.073)
 for(let k=-7;k<=7;k++){
  const x=k*.024
  curved(head,mane,'crest'+k,[[x,.18,-.123],[x,.287+.042*sin(4*k),-.042],[x+.057,.332+.053*cos(k*8),.118],[x+.078,.21,.269]],v=>.043*(1-v**2))
 }
 for(let k=0;k<3;k++)organic(head,skin,0,.118+.03*k,-.21+.013*k,.094-.009*k,.02,.017)
 
 const jaw=group(head,0,-.061,-.045)
 organic(jaw,darkSkin,0,-.108,-.125,.167,.104,.143)
 organic(head,surface(0x17090b),0,-.154,-.188,.157,.153,.09)
 organic(jaw,surface(0x633234),0,-.086,-.215,.108,.026,.033)
 organic(head,skin,0,-.01,-.241,.077,.056,.093)
 organic(head,skin,0,.054,-.217,.041,.106,.039)
 organic(jaw,darkSkin,0,-.112,-.224,.149,.042,.047)
 organic(head,darkSkin,0,-.046,-.235,.129,.026,.06)
 for(let i=-3;i<=3;i++){
  const x=i*.032
  const len=.034+.032*sin(1.8*i)**2
  box(head,0xc4a477,x,-.077,-.291+.003*i*i,.016,len,.018,cone).rotation.x=PI-.12
  box(jaw,0xd2b892,x,-.065,-.249+.003*i*i,.016,len+.018,.018,cone).rotation.x=-.25
  box(jaw,0x12141a,x,-.209+.008*i*i,-.143,.057,.245,.071,cone).rotation.x=PI-.22
 }
 for(const s of [-1,1]){
  const mirror=points=>points.map(([x,y,z])=>[s*x,y,z])
  curved(head,surface(0x16191f,'steel'),'horn'+s,mirror([[.13,.14,.04],[.274,.21,.028],[.39,.309,.022],[.388,.458,-.042],[.28,.493,-.117]]),v=>.121*(1-v)**.67,.121)
  curved(head,tooth,'fang'+s,mirror([[.149,-.026,-.184],[.22,-.086,-.27],[.262,-.191,-.308],[.245,-.239,-.318],[.207,-.263,-.336]]),v=>.058*(1-v)**.57)
  curved(jaw,tooth,'tusk'+s,mirror([[.099,-.146,-.146],[.139,-.173,-.225],[.158,-.141,-.301],[.153,-.057,-.331],[.119,.093,-.348]]),v=>.052*(1-v)**.64)
  organic(head,skin,s*.066,-.003,-.26,.043,.024,.048)
  organic(head,darkSkin,s*.133,.006,-.215,.069,.018,.036).rotation.z=s*.34
  organic(head,mane,s*.09,.038,-.27,.008,.011,.004)
  for(let j=0;j<4;j++){
   organic(head,skin,s*(.08+.016*j),.129-.008*j,-.209,.072,.014,.026).rotation.z=s*(.57-.091*j)
  }
  organic(head,skin,s*.157,.012,-.177,.071,.081,.075)
  organic(jaw,mane,s*.108,-.166,-.083,.073,.143,.094)
  organic(head,skin,s*.224,.042,.06,.11,.054,.041).rotation.z=s*.62
  organic(head,skin,s*.102,.091,-.211,.117,.042,.061).rotation.z=s*.37
  organic(head,mane,s*.093,.038,-.231,.068,.035,.028).rotation.z=s*.27
  organic(head,skin,s*.14,-.017,-.172,.063,.056,.072)
  organic(head,mane,s*.045,-.024,-.307,.023,.015,.012)
  box(head,'#9bff84',s*.091,.038,-.259,.031,.013,.011,globe).rotation.z=s*.3
  halo(head,0x42ff65,s*.091,.038,-.268,.062)
  for(let j=0;j<7;j++){
   const d=j%3
   curved(head,mane,'plait'+j+':'+s,mirror([[.153,.183,.061],[.267+j*.011,.086,.035*j-.082],[.295+j*.013,-.131,.07*d-.11],[.384+j*.011,-.36-d*.113,-.21+j*.043]]),v=>.052*(1-v**2),.11)
  }
  for(let i=0;i<3;i++){
   organic(head,mane,s*(.208+.041*i),.022-.065*i,.045,.087,.278,.124).rotation.z=s*.38
   for(let k=0;k<8;k++)organic(head,k===4?brass:mane,s*(.221+i*.057+.029*sin(k*.74)),.07-k*(.082-i*.015),-.122+.086*i,.042,.061,.049)
  }
  organic(chest,skin,s*.218,.539,-.202,.254,.149,.123).rotation.z=.21*s
  for(let j=0;j<3;j++)organic(chest,skin,s*.077,.168+j*.091,-.231,.091,.063,.04)
  const plate=group(chest,s*.186,.505,-.352)
  plates.push({s,plate})
  for(let i=0;i<3;i++){
   organic(plate,metal,0,.105-i*.103,0,.228-i*.024,.095,.064).rotation.z=s*.32
   organic(plate,brass,0,.067-i*.103,-.016,.203-i*.024,.053,.056).rotation.z=s*.32
  }
  for(let k=0;k<9;k++)box(plate,vein,s*(.012*k+.011*sin(k*2)),.149-.029*k,-.069,.009,.042,.012).rotation.z=s*(.45+.48*cos(k*3))
  function baldric(u,v){
   return [s*(-.244+.621*v+.053*(u-.5)),.051+.642*v-.062*(u-.5),-.255-.188*sin(v*PI*.88)+.89*Math.max(0,v-.787)-.011*(s+1)]
  }
  piece(bands,leather,form('cross'+s,()=>grid(4,22,baldric)))
  for(let i=1;i<9;i++)organic(bands,brass,...baldric(.5,i/10),.014,.015,.018)
  for(let i=0;i<6;i++)organic(chest,metal,s*(.08+i*.039),-.013,-.29+i*.015,.042,.094,.037).rotation.z=s*.12
  const leg=boots(body,skin,metal,s);legs.push(leg);leg.thigh.position.x=s*.231;leg.thigh.scale.set(1.29,1,1.21)
  for(let i=0;i<3;i++){
   const flap=organic(chest,metal,s*(.263+.048*i),-.114-.116*i,-.119,.159,.155,.174)
   flap.rotation.z=s*.57
   if(i===0)for(let j=0;j<2;j++)organic(leg.knee,brass,0,-.218-.033*j,0,.123,.015,.142)
   box(leg.knee,0x4b4443,(i-1)*.066,-.606,-.281,.039,.146,.036,cone).rotation.x=-1.38
  }
  organic(leg.knee,metal,0,-.274,-.083,.123,.188,.079)
  organic(leg.knee,darkSkin,0,-.562,-.154,.141,.091,.175)
  for(let k=-1;k<=1;k++){
   organic(leg.knee,skin,k*.082,-.584,-.265,.052,.064,.089)
   box(leg.knee,0x383131,k*.082,-.604,-.343,.032,.12,.034,cone).rotation.x=-1.89
  }
  const upper=group(chest,s*.537,.595),elbow=group(upper,0,-.52),wrist=group(elbow,0,-.498)
  arms.push({s,upper,elbow,wrist})
  organic(upper,skin,0,-.228,0,.19,.349,.193)
  organic(upper,skin,-s*.033,-.294,-.101,.147,.218,.115)
  for(let i=0;i<3;i++){
   // Interlocking lames wrap around the back of each shoulder.
   function pauldron(u,v){
    const a=(u-.5)*4.78,r=(.346-i*.027)*cos((i===0?1.54:.76)*v)
    return [s*(.055*i+r*cos(a)),.032-i*.102+v*(i===0?.221:.137)-.08*cos(a)+.016*cos(a*5),.91*r*sin(a),u*1.6,v]
   }
   piece(upper,metal,form('lame'+s+':'+i,()=>grid(25,8,pauldron)))
   piece(upper,brass,form('lip'+s+':'+i,()=>grid(25,2,(u,v)=>{
    const [x,y,z]=pauldron(u,v*.134)
    return [x*1.018,y-.006,z*1.019]
   })))
   for(let j=2;j<11;j++)organic(upper,brass,...pauldron(j/12,.19).slice(0,3),.013,.014,.012)
   box(upper,0x484852,s*(.047+i*.132),.234-i*.088,.012,.061,.31,.058,cone).rotation.z=-s*(.23+i*.53)
  }
  const points=mirror([[.02,-.145,-.188],[.07,-.206,-.19],[.047,-.251,-.21],[.083,-.283,-.193],[.067,-.325,-.189],[.082,-.386,-.164]])
  fork(upper,'#68d69b',points.map(p=>new V(...p)),.009)
  fork(upper,'#45ba8e',mirror([[.047,-.251,-.21],[-.03,-.288,-.219],[-.052,-.35,-.211]]).map(p=>new V(...p)),.008)

  sculpt(elbow,metal,[[-.518,.117,.119],[-.41,.15,.164],[-.156,.199,.191],[.024,.153,.151]],.069)
  for(const y of [-.423,-.343,-.108])organic(elbow,brass,0,y,0,.214+.138*y,.017,.216+.128*y)
  for(let j=0;j<3;j++)box(elbow,0x434550,s*.186,-.092-j*.102,0,.055,.215,.05,cone).rotation.z=-s*.86
  wrist.scale.set(1.21,1.13,1.17)
  organic(wrist,darkSkin,0,-.091,0,.123,.155,.109)
  for(let i=-1;i<=2;i++){
   const x=(i-.5)*.064
   organic(wrist,skin,x,-.236,-.039,.038,.106,.051).rotation.x=.41
   curved(wrist,surface(0x221e22,'steel'),'talon'+i,[[x,-.303,-.064],[x,-.369,-.095],[x,-.394,-.161]],v=>.031*(1-v)**.56)
  }
  organic(wrist,skin,-s*.108,-.081,-.09,.062,.114,.052).rotation.x=.83
  for(const j of [upper,elbow,wrist,leg.knee,plate])packDetails(j)
 }
 for(let i=0;i<4;i++)organic(chest,metal,0,.15+i*.137,.202,.31+i*.035,.114,.099)
 for(const j of [chest,head,jaw,bands,core])packDetails(j)
 return {type:'kaalasur',root,body,chest,head,jaw,p:root.position,legs,arms,plates,bands,core,boss:true,max:2450,phase:1,step:0,attack:0,cool:1.25,birth:0,seed:3,stun:0,flinch:0,open:0,recovery:0,wind:0}
}

// Local-space paths let the wind-up and damage use the same locked heading.
function fork(parent,col,points,width){
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],mid=a.clone().lerp(b,.5)
  const m=box(parent,col,...mid.toArray(),width,width,a.distanceTo(b)+.01)
  m.quaternion.setFromUnitVectors(new V(0,0,1),b.clone().sub(a).normalize())
 }
}
function ruinedFort(land,rand){
 const slate=0x354553,stone=0x596371,trim=0xb59368
 light.color.set(0xb6d9ff);hemi.color.set(0xa4cce7);fill.color.set(0xffe7c1)
 light.intensity=3.28;fill.intensity=1.78;hemi.intensity=1.87
 scene.fog.color.set(0x8498ac);scene.fog.density=.016
 for(const v of veils){v.material.color.set(0xb6d9ea);v.material.opacity=.036}
 const sky=texture(1536,768,(c,w,h)=>{
  c.filter='grayscale(1) contrast(135%)';c.drawImage(skyTexture(1).image,0,0)
  c.filter='none'
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#092244cc');g.addColorStop(.4,'#37556fb5');g.addColorStop(.55,'#9aafc2ef');g.addColorStop(1,'#375069')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 const dome=stage.userData.sky=piece(stage,new T.MeshBasicMaterial({map:sky,side:T.BackSide,depthWrite:false,fog:false,color:0x93b4c9}),domeGeo)
 dome.renderOrder=-10;dome.castShadow=dome.receiveShadow=false
 const moon=box(stage,'#d1eaff',16,22,-52,4,4,1,area)
 halo(stage,0xafdcff,16,22,-52,28)
 ground.scale.set(32,30,1);ground.position.z=-7
 const path=piece(stage,ground.material,disk,0,0,16);path.scale.set(7.8,16,1);path.rotation.x=-PI/2
 box(land,slate,0,-1.1,16,7.82,2.15,16)
 box(land,slate,0,-1,-7,32,1.95,30)
 const drum=form('ruinPillar',()=>new T.CylinderGeometry(.9,1,1,10))
 const cliff=form('stormSpire',()=>grid(28,18,(u,v)=>{
  const a=TAU*u,r=(1-v**2.8)*(.66+.061*sin(a*3+v*4)+.097*sin(a*11+v)+.033*cos(v*61+a*13)+.11*sin(a*6))
  return [r*sin(a)+.1*v,1.41*v-.5,r*cos(a)]
 }))
 const bolts=[]
 for(const s of [-1,1]){
  const bolt=group(stage,s*10,0,-29)
  const pts=Array.from({length:15},(_,i)=>new V((rand()-.5)*3,28-1.65*i,i*.1))
  fork(bolt,'#acdcff',pts,.103)
  for(let k=4;k<=9;k+=3)fork(bolt,'#7fbaff',[pts[k],pts[k].clone().add(new V(3*s,-1,0)),pts[k].clone().add(new V(4*s,-4,0))],.065)
  packDetails(bolt);bolts.push(bolt)
  for(let i=0;i<24;i++){
   const a=i*2.4,r=33+rand()*29
   box(land,i%2?slate:stone,s*(13+Math.abs(sin(a))*r),-4,r*cos(a),7+rand()*11,15+rand()*20,12,cliff).rotation.y=a
  }
  for(let i=0;i<9;i++){
   const z=8.62+1.82*i
   box(land,slate,3.73*s,.23,z,.43,.46,1.77)
   if(i%3!==1)box(land,stone,3.73*s,.68,z,.55,1.15,.6)
   box(land,trim,3.12*s,.014,z,.09,.019,1.76)
   box(land,slate,3.66*s,-6.14,z,.52,12,.66)
  }
  for(let i=0;i<13;i++){
   const z=7-i*2.25,h=.8+rand()**3*6
   box(land,slate,15.54*s,h/2,z,1,h,2.2)
   box(land,stone,15.54*s,h,z,1.28,.3,2.34)
   if(i%3===0){
    box(land,stone,14.91*s,h/2+.62,z,.62,h+1.3,.62,drum)
    box(land,trim,14.91*s,h+1,z,.68,.28,.68,drum)
   }
  }
  for(let i=0;i<9;i++){
   const x=s*(7.5+rand()*23),z=-25-rand()*13,h=8+rand()*11
   box(land,slate,x,h/2,z,2.7,h,2.7,drum)
   for(let j=0;j<12;j++)box(land,stone,x+2.41*cos(j*PI/6),h,z+2.41*sin(j*PI/6),.74,1.68,.74)
  }
  for(let i=0;i<11;i++){
   const h=9+rand()*1.9
   box(land,slate,s*(5.9+i*1.65),h/2,-22,1.63,h,3)
   box(land,stone,s*(5.9+i*1.65),h,-22,1.8,.54,3.2)
  }
  for(let i=0;i<3;i++){
   const x=s*(5.4+i*.64)
   box(land,i%2?trim:slate,x,5,-20.1,.62,10,2.41)
   for(let y of [.45,1.14,8.2,9.3])box(land,trim,x,y,-20,.69,.26,2.65)
   box(land,stone,x,11.5,-20,.51,3.6,1,cone)
  }
  for(let j=0;j<10;j++){
   const a=(j+.5)*PI/20
   for(const [r,w,c] of [[5.6,1.26,slate],[6.45,.4,trim],[6.97,.58,stone]]){
    box(land,c,s*r*cos(a),8.1+r*sin(a),-20,r*.156,w,2.43).rotation.z=s*(a+PI/2)
   }
   box(land,'#77dbff',s*5.67*cos(a),8.1+5.67*sin(a),-18.74,.098,.48,.11).rotation.z=s*a
  }
  for(let i=0;i<4;i++){
   const z=4-i*6.7
   box(land,slate,s*13.85,1.5,z,1.06,3,1.1)
   box(land,trim,s*13.85,3,z,1.2,.3,1.28)
   halo(stage,0x68cbff,s*13.85,3.45,z,3)
   box(land,'#72e3ff',s*13.85,3.45,z,.21,.83,.24,rock)
  }
 }
 box(land,'#ffdb78',0,-9,0,.1,.1,.1)
 // Walkway and ruined stair beyond the broken seal.
 for(let i=0;i<18;i++){
  box(land,stone,0,.18*i,-22-i*.85,11,.36,1.01)
  if(i%3===0)for(const s of [-1,1])box(land,slate,5.1*s,1.24,-22-i*.85,.63,3.82+i*.29,.69)
 }
 const blocks=group(stage,0,0,-21),pieces=[]
 for(let j=0;j<10;j++)for(let i=-3;i<=3;i++){
  if(j>5&&hypot(i*1.48,j*1.4-7.4)>5.55)continue
  const part=box(blocks,(i+j)%2?0x283140:0x303f53,1.49*i,.69+j*1.39,0,1.465,1.36,1.73)
  part.material=surface((i+j)%2?0x353f48:0x3e4755,'decay')
  pieces.push({part,p:part.position.clone(),speed:rand()+.65})
 }
 const crest=group(blocks,0,5.5,1.01)
 for(let i=0;i<3;i++)box(crest,i===1?'#67edff':trim,0,0,0,2+i*.46,2+i*.46,.51,form('portalBand',()=>new T.TorusGeometry(1,.026,6,56)))
 for(let j=0;j<24;j++){
  const a=j*PI/12
  box(crest,j%3?trim:'#a1f5ff',2.48*sin(a),2.48*cos(a),.1,.13,j%3?.43:1.04,.16,rock).rotation.z=-a
 }
 box(crest,trim,0,0,.09,2.2,2.2,.1).rotation.z=PI/4
 box(crest,'#75eaff',0,0,.2,1.64,1.64,.11).rotation.z=PI/4
 packDetails(crest)
 // Group walls by side so a reverse camera never sees the courtyard through a wall.
 for(const o of land.children){
  if(o.position.z < -18.5)o.userData.wall='north'
  else if(Math.abs(o.position.x)>13.5)o.userData.wall=o.position.x>0?'east':'west'
 }
 return {blocks,crest,pieces,bolts}
}

// Positive local Z points from the caster to the locked target.
function kalaWarnings(){
 const root=group(stage),rift=group(root),line=group(root),vortex=group(root)
 const arcs=[]
 const sector=(parent,r1,r2,start,arc,color,alpha,y)=>{
  const geo=form([r1,r2,start,arc].join('arc'),()=>new T.RingGeometry(r1,r2,64,1,start,arc))
  const m=flat(parent,geo,color,alpha,y)
  ;(stage.userData.ventMaterials??=[]).push(m.material)
  return m
 }
 for(let i=-3;i<=3;i++){
  const a=i*.297,pts=[]
  for(let k=0;k<25;k++)pts.push(new V(k*.72*sin(a)+sin(k*4+i)*.165,.065,k*.72*cos(a)))
  fork(rift,'#ff3528',pts,.086)
 }
 packDetails(rift)
 for(let i=0;i<3;i++){
  const band=group(rift)
  sector(band,.85,1,-2.61,2.08,0xff240b,.68,.113)
  sector(band,.976,1,-2.61,2.08,0xffd45e,1,.152)
  for(let j=-8;j<=8;j++)box(band,'#ff6d2b',sin(.119*j)*.95,.27,.95*cos(.119*j),.026,.68+.26*sin(4*j),.016,cone)
  packDetails(band);arcs.push(band)
 }
 for(const s of [-1,1]){
  box(line,'#bb7aff',s*1.48,.081,.5,.086,.05,1)
  for(let i=1;i<7;i++)box(line,'#ffd576',s*.36,.087,i/7,.079,.046,.089).rotation.y=-s*.96
 }
 packDetails(line)
 const gap=.77
 sector(vortex,.76,1,-PI/2+gap,TAU-2*gap,0x070314,.97,.134)
 for(const r of [.765,.966])sector(vortex,r,r+.034,-PI/2+gap,TAU-2*gap,0xc670ff,1,.156)
 sector(vortex,.96,1,-PI/2-gap,2*gap,0x56ffd0,.86,.159)
 for(const s of [-1,1])box(vortex,'#82fbe6',s*.54*sin(gap),.077,.54*cos(gap),.018,.02,.956).rotation.y=s*gap
 for(let i=0;i<17;i++){
  const a=gap+.12+i*(TAU-2*gap-.24)/16
  box(vortex,'#843bd2',sin(a)*.87,.25,cos(a)*.87,.021,.59,.027,cone)
 }
 packDetails(vortex)
 root.visible=false
 return {root,line,vortex,rift,arcs,gap}
}
function makeVajrakay(){
 const e=fortressGuard('warden')
 e.type='vajrakay';e.boss=true;e.max=4000;e.phase=1;e.solarSealed=true;e.solarCracked=false
 e.root.scale.set(2.55,2.28,2.46)
 const stone=surface(0x4a4b56,'decay'),iron=surface(0x262831,'steel'),gold=surface(0xc99743,'steel')
 // Rock-black face and angular chest plates distinguish this boss from Kaalasur.
 e.head.traverse(o=>{if(o.isMesh)o.material=o.geometry===rock?iron:stone})
 if(e.head.userData.crown)e.head.userData.crown.visible=false
 function mb(parent,mat,x,y,z,w,h,d,geo=rock){const o=piece(parent,mat,geo,x,y,z);o.scale.set(w,h,d);return o}
 const shell=e.shell=group(e.chest,0,.52,-.42),fiss=group(shell)
 fiss.visible=false
 const veins=group(shell)
 for(let x of [-1,1]){
  mb(shell,stone,x*.225,.044,-.04,.36,.53,.17,rock).rotation.z=-x*.15
  mb(shell,iron,x*.27,-.18,-.02,.24,.24,.16,rock)
  mb(shell,gold,x*.21,.22,-.142,.31,.038,.035).rotation.z=x*.25
  mb(shell,iron,x*.24,.145,-.13,.26,.13,.063).rotation.z=x*.28
  mb(shell,gold,x*.27,-.187,-.116,.22,.028,.028).rotation.z=-x*.40
  fork(veins,'#ba7841',[[x*.07,.218,-.197],[x*.15,.095,-.20],[x*.106,-.042,-.20],[x*.24,-.199,-.18]].map(v=>new V(...v)),.01)
  fork(fiss,'#e6a943',[[x*.04,.26,-.15],[x*.12,.11,-.165],[x*.075,-.09,-.16],[x*.21,-.22,-.15]].map(q=>new V(...q)),.014)
  const gauntlet=group(e.arms[x===-1?0:1].wrist)
  for(let i=0;i<3;i++){
   mb(gauntlet,stone,x*.07,-.1-i*.10,-.025,.23,.16,.22,rock).rotation.z=x*.18
   mb(gauntlet,iron,-x*.03,-.11-i*.10,-.145,.13,.11,.075)
  }
  mb(e.head,stone,x*.172,.145,.015,.14,.42,.25,rock).rotation.z=-x*.22
 }
 for(let j=0;j<5;j++)mb(e.head,iron,(j-2)*.085,.29+Math.abs(j-2)*.04,-.083,.065,.26,.075,rock).rotation.z=(j-2)*.1
 organic(e.head,stone,0,.05,-.218,.198,.197,.087)
 mb(e.head,iron,0,.102,-.297,.29,.068,.053,rock)
 e.vajraJaw=mb(e.head,stone,0,-.028,-.304,.196,.122,.047,rock)
 for(const side of [-1,1]){
  mb(e.head,iron,side*.151,-.055,-.232,.13,.19,.12,rock).rotation.z=side*.28
  const horn=mb(e.head,stone,side*.208,.253,.009,.155,.385,.19,cone);horn.rotation.z=-side*.45
 }
 for(const x of [-1,1]){box(e.head,'#ffe095',x*.085,.105,-.394,.112,.035,.015).rotation.z=-x*.24;halo(e.head,0xffac35,x*.086,.105,-.409,.22)}
 mb(e.head,gold,0,-.094,-.265,.14,.034,.027)
 e.vajraCore=box(e.chest,'#f6ac48',0,.53,-.36,.24,.34,.09,rock);e.vajraCore.visible=false
 e.shellCracks=fiss
 return e
}
const vajraDialogue={"seconds":5.145,"jaw":[0,0.19,0.43,0.41,0.82,1,1,1,1,1,1,1,1,0.82,0.52,1,1,1,0.45,0.24,0.43,0.86,1,0.28,0.11,0.16,1,1,0.7,0.99,1,1,0.94,0.24,0.37,0.1,0.11,0.86,1,0.88,0.4,0.43,0.26,0.91,1,0.8,0.73,0.91,0.81,0.68,1,1,1,0.42,0.14,0.07,0.27,1,1,1,1,0.9,0.7,0.48,0.75,1,1,1,0.59,1,1,0.77,0.56,0.25,0.09,0.07,0.13,1,1,0.85,0.92,0.58,0.59,1,1,1,1,0.85,0.63,0.44,0.26,0.23,1,1,1,1,0.37,0.16,0.11,0.16,0.36,0.89,1,0.73,0.4,0.09,0.04,0,0,0,0,0,0,0,0,0.41,0.97,1,1,1,1,1,1,0.94,1,1,1,1,0.7,0.37,0.23,0.24,0.08,0.08,0.03,0.08,0.06,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}
const vajra={
 cancel(e){if(e.meteor){scene.remove(e.meteor);e.meteor=null}e.wind=0;e.zone.visible=false},
 startBreak(e,a){
  this.cancel(e);e.breakAt=a;e.shellCracks.visible=true
 },
 breakFrame(e,a){
  if(e.breakAt===undefined||!e.shell.visible)return
  const x=a-e.breakAt
  e.shellCracks.scale.setScalar(1+.1*sin(x*48))
  if(x<.23)return
  this.shatterArmor(e)
 },
 shatterArmor(e){
  e.shell.visible=false;e.vajraCore.visible=true
  const p=e.shell.getWorldPosition(new V)
  for(let i=0;i<14;i++){
   const angle=i*2.399,r=.18+(i%4)*.19
   const frag=box(scene,i%3?0x38343e:0xd49a3b,p.x+.55*cos(angle),p.y+.16*sin(i*3),p.z+.25*sin(angle),r,.22+r*.48,.12+r*.25,rock)
   frag.rotation.set(i*.61,i*1.13,angle)
   effect(frag,1.02+(i%3)*.17,new V(3.2*cos(angle),1.9+(i%4)*.53,3.1*sin(angle)))
  }
  ripple(e.p,0xffbd38,4.2,.74);sparks(p,'#ffe59c',25)
 },
 entryStage(){
  const ritual=group(stage,0,.08,-4)
  for(const [size,color] of [[5.7,0xf6ac52],[4.8,0x7b552c],[2.8,0xffc774]])flat(ritual,circle,color,.76).scale.setScalar(size)
 },
 entry(e){
  this.boss=e;this.entryImpact=false;this.startedLine=false;e.p.set(0,0,-15);face(e,hero.p)
  $('storyText').textContent='वज्रकाय  ◆  अभेद्य कवच';$('skipStory').hidden=false
  tone(72,36,1.2,.25,'sine')
 },
 entryStep(a){
  const e=this.boss;if(!e||!enemies.includes(e)){story.finish();return}
  const u=ease(a/2.1);e.p.z=-15+8*u;face(e,hero.p)
  guardPose(e,.012,a<2.1,.46*ease((a-1.4)/.56),0)
  if(a>=2.1&&!this.entryImpact){this.entryImpact=true;groundStrike(e.p);ripple(e.p,0xffbd55,3.4,.65);tone(86,24,.51,.29)}
  if(a>=2.15&&!this.startedLine){
   this.startedLine=true;this.speakAt=a
   story.line('vajrakay','मेरे वज्र कवच के सामने तुम्हारा हर वार व्यर्थ है, महावीर!')
  }
  if(this.startedLine){
   const rec=calls.vajrakay,k=vajraDialogue.jaw[Math.floor(rec.currentTime*30)]||0
   e.vajraJaw.position.y=-.028-.036*k
   if((a-this.speakAt>=vajraDialogue.seconds&&(!rec||rec.ended||rec.paused||rec.error))||a-this.speakAt>=vajraDialogue.seconds+2)story.finish()
  }
 },
 entryCamera(a){
  const e=this.boss,p=e?.p||hero.p,f=ease((a-.75)/2.11),talk=ease((a-2.15)/1.6),d=Math.max(8.8,8.55/cam.aspect)+1.7*f-1.45*talk
  cam.position.set(p.x+1.44*(1-f),2.4+2.1*f+.5*talk,p.z+d);cam.lookAt(p.x,2.95+.57*talk,p.z)
 },
 endEntry(){
  const e=this.boss;if(e){e.p.z=-7;e.vajraJaw.position.y=-.028;guardPose(e,0,false,0,0)}
  this.boss=null;say('पहले सूर्य भाले से कवच तोड़ो',4)
 },
 begin(e,kind){
  const rage=e.phase===2
  const aim=hero.p.clone()
  const radius=kind==='vajraWave'?5.15:kind==='vajraDash'?2.75:3.18
  if(kind==='vajraWave')aim.copy(e.p)
  prepare(e,kind,radius,kind==='vajraWave'?(rage?1.42:1.65):kind==='vajraDash'?(rage?1.03:1.26):(rage?1.27:1.56),aim)
  e.destination=aim.clone().lerp(e.p,kind==='vajraDash'?.15:0)
  e.missed=false
  if(kind==='vajraMeteor'){
   e.meteor=box(scene,0x36323c,aim.x,10,aim.z,1.25,1.38,1.14,rock)
   halo(e.meteor,0xffa946,0,0,0,2.6)
  }
  say(kind==='vajraWave'?'वज्र कम्पन  ◆  लाल घेरे से दूर हटो':kind==='vajraDash'?'लौह धावा  ◆  रास्ते से बचो':'शिला वर्षा  ◆  निशान से बाहर निकलो',1.9)
 },
 hit(e){
  const center=e.zone.position.clone(),kind=e.kind
  e.missed=hero.p.distanceTo(center)>e.radius||immune>0
  if(!e.missed)hurt(kind==='vajraWave'?29:kind==='vajraDash'?24:33)
  this.cancel(e);e.recovery=kind==='vajraMeteor'?1.25:1.08;e.cool=e.recovery+.62
  groundStrike(center);ripple(center,kind==='vajraDash'?0xff9b44:0xffd058,e.radius,.45)
  sparks(center,'#ecaa49',kind==='vajraMeteor'?25:16)
  hiss(1150,130,.4,.4);tone(102,25,.62,.35)
 },
 ai(e,dt){
  if(e.finishReady){
   this.cancel(e);guardPose(e,dt,false,0,0);e.chest.rotation.x+=.62;e.head.rotation.x+=.28;return
  }
  for(const k of ['cool','flinch','recovery','open','air','stun'])e[k]=Math.max(0,(e[k]||0)-dt)
  const p=hero.p,d=e.p.distanceTo(p)
  let moving=false,draw=0,slam=0
  if(e.wind>0){
   e.wind=Math.max(0,e.wind-dt);const u=1-e.wind/e.total
   draw=ease(u/.62)*(1-ease((u-.82)/.18));slam=ease((u-.85)/.15)
   e.timer.scale.setScalar(u)
   if(e.kind==='vajraDash'){e.p.lerpVectors(e.takeoff,e.destination,ease((u-.61)/.39));kaal.bound(e.p)}
   if(e.meteor){e.meteor.position.y=10-9.3*ease((u-.66)/.34);e.meteor.rotation.z=u*1.46}
   if(!e.wind)this.hit(e)
  }else if(!e.recovery&&!e.stun){
   face(e,p)
   if(!e.cool&&d<18){
    const sequence=e.phase===2?['vajraMeteor','vajraDash','vajraWave','vajraDash']:['vajraWave','vajraDash','vajraMeteor']
    this.begin(e,arts.pick(e,sequence,d>6?'vajraDash':'vajraWave'))
   }else if(d>3.4){moving=true;e.p.lerp(p,Math.min(1,dt*(e.phase===2?3.8:2.8)/d));kaal.bound(e.p)}
  }else slam=.45*ease(e.recovery/.34)
  guardPose(e,dt,moving,draw,slam)
  if(e.kind==='vajraWave'&&e.wind>0){const arm=e.arms[1];arm.upper.rotation.x=.55+draw*2.1;arm.elbow.rotation.x=.35+draw*.45}
 }
}
