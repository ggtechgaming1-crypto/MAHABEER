
const kaal={
 won:false,
 available(){return solar.owned&&(unlocked>=7||!this.newGrant)||this.won},
 trial(){return place===8&&wave===4&&enemies.length>0},
 route(){return this.checkpoint==='boss'?'बॉस  ▶':this.won?'फिर खेलें  ▶':'▶'},
 save(checkpoint){
  this.checkpoint=checkpoint
  try{localStorage.setItem('arkKaalV1',JSON.stringify({checkpoint,won:this.won}))}catch{}
 },
 build(land,rand){this.fort=ruinedFort(land,rand);this.fx=kalaWarnings();if(place===8){light.color.set(0xffc36e);hemi.color.set(0xb3bacb);scene.fog.color.set(0x48404c);if(stage.userData.sky)stage.userData.sky.material.color.set(0xe8cbaa);vajra.entryStage();for(const x of [-1,1])for(let i=0;i<5;i++){const z=-16+i*7;box(land,0x26272f,x*13.2,1.6,z,.91,3.2,.91,rock);box(land,'#e9a74d',x*13.2,3.16,z,.16,.42,.16,rock)}}},
 weather(){
  const hides={north:cam.position.z < -18.7,east:cam.position.x>14,west:cam.position.x< -14}
  for(const o of stage.children)if(o.userData.wall)o.visible=!hides[o.userData.wall]
  const sealed=wave<4&&!(story.active&&story.kind==='gift8')
  if(sealed)this.fort.blocks.visible=!hides.north
  const u=t%6.71
  this.fort.bolts.forEach((o,i)=>{const x=u-i*3.04;o.visible=x>=0&&(x<.19||x>.29&&x<.39)})
  light.intensity=this.fort.bolts.some(o=>o.visible)?4.57:3.28
 },
 clear(){
  if(typeof kaalRescue!=='undefined')kaalRescue.cancel()
  if(typeof mahadevBoon!=='undefined')mahadevBoon.clear()
  if(this.fx)this.fx.root.visible=false
  $('skipStory').hidden=false
  $('hud').classList.remove('kaal')
 },
 start(){
  this.restoreGate()
  if(this.checkpoint==='boss'){this.boss(false);return}
  hero.p.set(0,0,20);focus.copy(hero.p);story.start('mountain')
 },
 restoreGate(){
  const {blocks,crest,pieces}=this.fort
  blocks.visible=crest.visible=true
  for(const {part,p} of pieces){part.position.copy(p);part.rotation.set(0,0,0)}
 },
 bound(p){
  const w=wave===1?3.22:wave===4?2.4:13.33
  p.x=clamp(p.x,-w,w)
  p.z=clamp(p.z,wave===1?8.7:wave===4?-2:-16.8,wave===1?22.38:wave===4?3.6:6.76)
 },
 slots(){
  return wave===5?[[0,-7]]:wave===1?[[0,13.8],[-1.7,10.4],[1.9,9.5]]:wave===2?[[-4,-1],[3,-2],[-7,-7],[6,-9],[0,-11]]:
   wave===3?[[0,-7]]:Array.from({length:10},(_,i)=>[(i%5-2)*2.45+(i<5?.55:-.55),-7-4*Math.floor(i/5)-.34*(i%2)])
 },
 hint(){if(place===8&&wave===5)return 'वज्रकाय  ◆  सूर्य भाले से कवच तोड़ो';return ['','टूटा सेतु  ◆  मार्ग खोलो','दरबार के प्रहरियों को हराओ','कालासुर  ◆  सूर्य भाले से कवच खोलो','त्रिशूल दबाओ  ◆  महाप्रलय'][wave]},
 status(){
  const e=enemies[0]
  if(place===8&&wave===5)return e?'वज्रकाय  ·  '+e.hp+' / '+e.max:'वज्रकाय परास्त';
  if(wave===3)return e?'कालासुर   ०'+e.phase+'   ◆   '+e.hp+' / '+e.max:'कालासुर परास्त'
  return (wave===4?'छाया-सेना':wave===2?'पर्वतीय दरबार':'टूटा सेतु')+'   ◆   '+enemies.length
 },
 foe(type){
  if(type==='vajrakay')return makeVajrakay()
  if(type==='kaalasur')return kalasur()
  if(type!=='shade')return fortressGuard(type)
  const e=forgeMinion('ash')
  e.birth=0;e.root.scale.multiplyScalar(1.21)
  e.root.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial)o.material=surface(0x22203c,'steel')})
  for(const s of [-1,1])box(e.head,'#cf6aff',s*.109,.006,-.235,.063,.023,.024,rock)
  halo(e.head,0xb344ff,0,0,-.26,.75)
  return e
 },
 next(){
  if(wave===1)story.start('cross')
  else if(wave===2)this.boss(true)
  else if(place===8&&wave===4)this.boss9()
  else if(wave===5){this.save('clear');finishChapter()}
 },
 boss(entry){
  this.save('boss');wave=2;arrival=0
  stats.lastScore=score;stats.lastKills=kills
  clearControls();resetAction()
  hp=stats.max;hero.p.set(0,0,2.5);hero.body.rotation.y=0;focus.copy(hero.p)
  spawn()
  if(entry)story.start('arrival8')
 },
 defeated(){
  story.start('gift8')
 },
 army(){
  this.fort.blocks.visible=false
  clearControls();resetAction()
  wave=3;hp=Math.max(1,Math.floor(stats.max*.09));arrival=0;orbit.yaw=orbit.pitch=0
  hero.p.set(0,0,1.8);hero.body.rotation.y=0;focus.copy(hero.p);pose()
  spawn();notice=999
  trident.left=0;this.save('army');say('अध्याय 9  ◆  छाया-सेना  ·  महाकाल त्रिशूल चलाओ',8)
 },
 boss9(){
  this.fort.blocks.visible=false;clearControls();resetAction();for(const f of fallen)scene.remove(f.e.root);fallen.length=0;wave=4;hp=stats.max;arrival=0
  hero.p.set(0,0,4);hero.body.rotation.y=0;focus.copy(hero.p);spawn();this.save('boss9');
  story.start('vajraEntry')
 },
 disarm(e){
  this.fx.root.visible=false
  e.wind=0;e.zone.visible=false;e.body.scale.setScalar(1);e.body.visible=true
  e.action=null
 },
 parry(e){
  this.disarm(e);e.open=e.recovery=2.35;e.cool=2.87
  e.p.copy(hero.p).addScaledVector(e.dir,-2.29);this.bound(e.p)
  sparks(e.p,'#ffe56a',10)
 },
 pose(e,dt,move=false,lift=0,slam=0,roar=0){
  demonPose(e,dt,move,lift,slam)
  const kneel=e.kind==='wheel'?ease(e.open/.43)*ease((2.7-e.open)/.32):0
  const smash=e.kind==='rift'?slam:0
  // Foot phase and impact beats share the same clock on the approach.
  if(story.active&&story.kind==='arrival8'&&move){
   e.step=PI*(story.age-.38)/.63
   for(const {s,thigh,knee} of e.legs){
    const stride=s*sin(e.step)
    thigh.rotation.x=.19+.36*stride;knee.rotation.x=-.32-.35*Math.max(0,-stride)
   }
  }
  e.body.position.y-=.52*kneel+.233*smash
  e.chest.rotation.x-=.22*smash
  e.chest.rotation.x+=.154*roar-.16*kneel
  e.jaw.rotation.x=-.016-.39*roar-.123*lift-.046*Math.abs(sin(t*3))
  e.jaw.position.z=-.045-.092*roar
  e.jaw.position.y=-.061-.028*roar
  e.head.rotation.x+=.047*roar
  const open=ease(e.open/.32)
  for(const {s,plate} of e.plates){
   plate.position.x=s*(.186+.22*open);plate.rotation.y=-s*open
   plate.visible=e.phase===1
  }
  e.bands.visible=e.phase===1&&open<.13
  for(const {s,thigh,knee} of e.legs){
   thigh.rotation.x+=.47*smash+kneel*(s===1?.98:.04)
   knee.rotation.x-=.89*smash+kneel*1.22
  }
  for(const {s,upper,elbow,wrist} of e.arms){
   upper.rotation.z=s*(.32+.232*roar+lift*(e.kind==='wheel'?1.02:-.16)-.24*slam)
   upper.rotation.x+=roar*.116
   elbow.rotation.x+=.18*roar
   wrist.rotation.x=.12+lift*.34-.51*slam
   if(e.kind==='shadow'){upper.rotation.x+=s*lift*.94-.21*lift+s*slam;upper.rotation.z+=s*.38*lift}
   if(e.kind==='wheel')upper.rotation.x-=1.35*lift
  }
 },
 attack(e,kind){
  const p=hero.p,fx=this.fx
  e.action=kind;e.age=0;e.hits=0;e.missed=true
  const duration=kind==='shadow'?1.49:kind==='rift'?1.48:1.23
  prepare(e,kind,kind==='shadow'?2.14:1,duration,p)
  e.zone.visible=kind==='shadow'
  face(e,p)
  e.dir=p.clone().sub(e.p).normalize()
  if(!e.dir.lengthSq())e.dir.z=1
  e.length=Math.max(1,e.p.distanceTo(p))
  fx.root.visible=true;fx.rift.visible=kind==='rift';fx.line.visible=kind==='shadow';fx.vortex.visible=kind==='wheel'
  fx.root.position.copy(kind==='wheel'?p:e.p)
  fx.root.rotation.y=Math.atan2(e.dir.x,e.dir.z)
  fx.line.scale.z=e.length
  for(const a of fx.arcs)a.visible=false
  if(kind==='wheel')fx.root.rotation.y=0
  say(kind==='rift'?'भूमि विदार  ◆  तीन लहरें':kind==='shadow'?'छाया झपट्टा  ◆  बचाव':'कालवृत्त  ◆  हरा रास्ता पकड़ो',duration+.32)
 },
 recover(e,seconds){
  const follow=e.phase===2&&e.action==='rift'
  this.disarm(e);e.recovery=seconds;e.cool=seconds+.4
  // Phase two chains the third fissure into the next full shadow wind-up.
  if(follow){e.recovery=0;this.attack(e,'shadow');if(e.deck?.includes('shadow'))e.deck.splice(e.deck.indexOf('shadow'),1);e.previous='shadow';e.attack++;return}
  if(e.kind==='wheel')e.open=seconds
 },
 ai(e,dt){
  if(!e.boss){
   if(wave!==4)return guardAI(e,dt)
   demonPose(e,dt,false,.14+.08*sin(t*3+e.seed));face(e,hero.p);return
  }
  for(const k of ['cool','flinch','recovery','open'])e[k]=Math.max(0,e[k]-dt)
  const p=hero.p,d=p.distanceTo(e.p),fx=this.fx
  if(!e.action){
   face(e,p)
   const move=!e.recovery&&d>3.14
   if(move){e.p.lerp(p,Math.min(1,dt*3.7/d));this.bound(e.p)}
   this.pose(e,dt,move)
   if(!e.cool){
    const seq=e.phase===1?['rift','shadow']:['wheel','shadow','rift','shadow']
    this.attack(e,arts.pick(e,seq,d>7?'shadow':'rift'))
   }
   return
  }
  const prev=e.age-e.total,a=e.age+=dt,x=a-e.total
  e.wind=Math.max(0,-x)
  const u=clamp(a/e.total,0,1),lift=ease(u/.59)*(1-ease((u-.78)/.22))
  if(e.action==='shadow'){
   const dash=ease((u-.78)/.22)
   e.p.lerpVectors(e.takeoff,e.zone.position,dash).addScaledVector(e.dir,-Math.min(1.38,e.length*.58)*dash)
   e.body.scale.setScalar(1-.996*ease((u-.1)/.18)*(1-ease((u-.63)/.16)))
   if(a-dt<.24&&a>=.24){effect(smoke(scene,e.p.x,1.5,e.p.z,4.2),.51,new V(0,1,0));hiss(1100,90,.49,.22)}
   e.timer.scale.setScalar(u);e.border.material.color.set(e.wind<=.23?0xffde59:0xc673ff)
   this.pose(e,dt,false,lift,dash*(1-ease(x/.39)))
   if(x>=0&&prev<0){
    const offset=p.clone().sub(e.takeoff),along=offset.dot(e.dir)
    const within=p.distanceTo(e.zone.position)<=e.radius||along>=0&&along<e.length&&offset.addScaledVector(e.dir,-along).length()<1.48
    if(within)hurt(24)
    e.zone.visible=false;fx.line.visible=false
    sparks(e.zone.position,'#b98aff',9);ripple(e.zone.position,0x9042ff,2.2,.34);tone(146,32,.42,.31)
   }
   if(x>.36)this.recover(e,e.phase===2?.57:1.06)
  }else if(e.action==='rift'){
   this.pose(e,dt,false,lift,ease((u-.77)/.23)*(1-ease(x/.78)))
   if(x>=0&&prev<0){groundStrike(e.p.clone().addScaledVector(e.dir,1.9));e.hits=0}
   const distance=p.distanceTo(e.takeoff),facing=p.clone().sub(e.takeoff).dot(e.dir)
   for(let i=0;i<3;i++){
    const elapsed=x-i*.73,r=elapsed*10.8+.76,band=fx.arcs[i]
    band.visible=elapsed>=0&&r<18
    if(!band.visible)continue
    if(elapsed<dt)tone(87,28,.33,.32)
    band.scale.set(r,1,r)
    if(!(e.hits&(1<<i))&&distance<=r+.22&&distance>=.85*r-.37&&facing>=distance*.5){
     e.hits|=1<<i;hurt(15)
    }
   }
   if(x>3.1)this.recover(e,e.phase===2?.33:1.19)
  }else{
   // Every ring points its opening at the mint-coloured sector, including during rotation.
   const i=Math.max(0,Math.floor(x/1.48)),step=x-i*1.48
   const r=9.1-8.68*ease(step/1.36)
   const angle=.41+a*.89
   fx.vortex.rotation.y=angle;fx.vortex.scale.set(r,1,r)
   this.pose(e,dt,false,lift+.38*ease(x/.22),.31*ease(x/.5))
   if(step>=0&&step<dt)tone(260,52,1.18,.16)
   const delta=p.clone().sub(fx.root.position),distance=delta.length()
   const safe=delta.x*sin(angle)+delta.z*cos(angle)>distance*cos(fx.gap)
   if(x>=0&&i<3&&!(e.hits&(1<<i))&&!safe&&distance<=r+.22&&distance>=.76*r-.4){
    e.hits|=1<<i;hurt(17)
   }
   if(x>=4.42){ripple(e.p,0x77ffdc,2.26,.58);tone(92,28,.46,.28);this.recover(e,2.7);say('कवच खुला  ◆  पलटवार',2.32)}
  }
 },
 beginMovie(kind){
  if(kind==='kaalRescue')return kaalRescue.start()
  this.from=hero.p.clone();this.beats=0;notice=0
  $('skipStory').hidden=!['mountain','cross','arrival8'].includes(kind)
  if(kind==='arrival8'||kind==='rupture'){
   hero.root.visible=false;solar.hide()
  }
  if(kind==='mountain'||kind==='cross'){
   $('storyText').textContent=kind==='mountain'?'अध्याय ८   ◆   कालद्वार':'पर्वतीय दरबार'
   tone(106,33,1.4,.36);hiss(520,45,1.5,.31)
  }else if(kind==='arrival8'){
   const e=enemies[0]
   e.p.z=-19.2;face(e,hero.p)
   $('storyText').textContent='कालासुर  ◆  कालद्वार का स्वामी'
  }else if(kind==='rupture'){
   const e=enemies[0]
   this.disarm(e);face(e,hero.p);e.open=e.recovery=0
   $('storyText').textContent='कवच भंग  ◆  दूसरा चरण'
   tone(78,219,.97,.26)
  }else mahadevBoon.start()
 },
 endMovie(kind){
  if(kind==='kaalRescue')return kaalRescue.end()
  $('skipStory').hidden=false;run=0
  if(kind==='mountain'||kind==='cross'){
   if(kind==='cross'){hero.p.set(0,0,4);hp=Math.min(stats.max,hp+30)}
   focus.copy(hero.p);spawn();return
  }
  if(kind==='gift8'){
   mahadevBoon.clear();trident.clear()
   this.won=true;remember(8);this.save('army');enter(8);return
  }
  const e=enemies[0]
  if(kind==='arrival8'){notice=0;e.p.z=-7;this.fort.blocks.position.z=-21}
  else{e.phase=2;e.shifting=false;e.attack=0;e.cool=.79}
  this.pose(e,0);face(hero,e.p);focus.copy(hero.p)
 },
 movie(dt){
  const a=story.age,kind=story.kind,e=enemies[0]
  if(kind==='kaalRescue')return kaalRescue.step(dt)
  if(kind==='gift8')return mahadevBoon.step(dt)
  if(kind==='mountain'||kind==='cross'){
   if(kind==='cross'){
    run=1;stride+=dt*12;hero.p.lerpVectors(this.from,new V(0,0,4),ease(a/2.4))
    face(hero,new V(0,0,-19))
   }
   pose()
   if(a>(kind==='mountain'?3.6:2.43))story.finish()
   return
  }
  if(kind==='arrival8'){
   const walk=clamp(a/3.83,0,1),roar=ease((a-3.71)/.49)*(1-ease((a-5.35)/.75))
   e.p.z=-19.2+12.2*walk
   this.pose(e,dt,walk<1,0,0,roar)
   if(a>=.38+this.beats*.63&&this.beats<6){
    const s=++this.beats%2?1:-1
    const at=e.p.clone().add(new V(.62*s,0,.73))
    tone(87,29,.44,.39);hiss(450,36,.23,.21);ripple(at,0xb4a58e,1.3,.38)
    for(let i=-1;i<=1;i++)effect(put(scene,new T.Sprite(landingDust),at.x,.13,at.z),.5,new V(i*2,1.5,.3))
   }
   if(a-dt<3.93&&a>=3.93)this.roar()
   if(a>6.26)story.finish()
  }else{
   this.pose(e,dt,false,.32*sin(PI*a/2.6),0,ease(a/.95)*(1-ease((a-1.38)/.85)))
   const f=ease((a-.8)/.9)
   e.bands.visible=a<.89
   for(const {plate,s} of e.plates){
    plate.position.set(s*(.186+f*1.14),.505+f*.51-2.62*f*f,-.352-f*.69)
    plate.rotation.z=s*5*f
   }
   if(a-dt<.85&&a>=.85){sparks(e.p,'#40fdad',16);this.roar();tone(180,42,.59,.44)}
   if(a>2.61){story.event=1;story.finish()}
  }
 },
 roar(){
  tone(73,36,1.56,.29,'sawtooth');tone(104,55,1.37,.32,'triangle')
  tone(67,38,1.25,.22,'sawtooth',.14);hiss(790,80,1.29,.39)
 },
 duelCamera(q){
  const mid=hero.p.clone().lerp(q,.5)
  const delta=q.clone().sub(hero.p).applyAxisAngle(up,-orbit.yaw)
  const depth=Math.abs(delta.z),a=cam.aspect
  const d=Math.max(14.6,9.14/a,depth*.85+11,Math.abs(delta.x)*1.45/a)
  const behind=delta.z>0?ease(delta.z/4):0
  const h=9.3+.4*depth+3.55*behind
  const v=new V(0,h-2.25,d).applyAxisAngle(new V(1,0,0),-clamp(orbit.pitch,-.18,.36)).applyAxisAngle(up,orbit.yaw)
  mid.y=2.25
  cam.position.copy(mid).add(v)
  cam.position.x+=shake*sin(t*141)
  cam.lookAt(mid)
 },
 closeup(e,y,offset){
  const size=Math.max(8.85,8.37/cam.aspect)
  const dir=hero.p.clone().sub(e.p).normalize()
  if(dir.lengthSq()<.1)dir.z=1
  const look=e.p.clone().setY(y)
  cam.position.copy(e.p).addScaledVector(dir,size)
  cam.position.x+=dir.z*offset;cam.position.z-=dir.x*offset
  cam.position.y=2.69;cam.lookAt(look)
 },
 camera(){
  const a=story.age,kind=story.kind,e=enemies[0]
  if(kind==='kaalRescue')return kaalRescue.camera()
  if(kind==='gift8')return mahadevBoon.camera()
  if(kind==='mountain'){
   const f=ease(a/3.6)
   cam.position.set(-1.66*(1-f),3.2+f*3.45,27+f*2)
   cam.lookAt(0,9.6-8.44*f,-17+33*f)
  }else if(kind==='cross'){
   cam.position.set(-2,4.3,hero.p.z+8);cam.lookAt(0,1.9,hero.p.z-3)
  }else this.closeup(e,2.77,kind==='arrival8'?3.94-1.95*ease(a/5):2.16-a)
 }
}

// All positions are relative to the ground hit. Build once, animate on the story clock.
function calamityEffects(){
 const root=group(scene),heaven=group(root,0,24,0),floor=group(root)
 const rng=seeded(8416),seal=sunPlate(heaven)
 seal.rotation.x=PI/2;seal.scale.setScalar(7.6)
 const flare=halo(heaven,0x30aaff,0,-1,0,21)
 for(let j=0;j<3;j++){
  const arc=group(heaven)
  arc.rotation.y=j*TAU/3
  const pts=Array.from({length:15},(_,i)=>new V(.5*rng()+4.6*(1-i/14),-i*.9,.94*(rng()-.5)))
  fork(arc,'#3eabff',pts,.127)
  fork(arc,'#b9f9ff',pts.map(v=>v.clone().add(new V(.04,0,.067))),.062)
  packDetails(arc)
 }
 const burst=halo(floor,0xff7114,0,1,0,12)
 const base=flat(floor,area,0x150f18,.93,.061)
 const glow=flat(floor,area,0xff5307,.58,.074)
 const cracks=group(floor)
 const flames=[],ash=[]
 // Each fault branches into thinner seams, with a dark lip and two molten layers.
 function fissure(a,start,len,width,branch){
  let p=start
  for(let i=0;i<len;i++){
   const theta=a+(rng()-.5)*1.14
   const q=p.clone().add(new V(sin(theta),0,cos(theta)).multiplyScalar(.76+.69*rng()))
   const thickness=width*(1-i/len)**.68
   for(const [c,w,y] of [[0x160e13,1,.062],['#e23204',.62,.081],['#ffb12b',.24,.098]]){
    const m=box(cracks,c,(p.x+q.x)/2,y,(p.z+q.z)/2,thickness*w,.036,p.distanceTo(q)+thickness*w*.52)
    m.rotation.y=theta
   }
   if(branch&&i===4)fissure(theta+.84,p,5,width*.48,false)
   if(branch&&i%2===0)flames.push([q.x,q.z,.8+1.6*rng(),rng()*33])
   p=q
  }
 }
 for(let j=0;j<11;j++)fissure(j*TAU/11,new V(),10+Math.floor(rng()*3),.46+.26*rng(),true)
 packDetails(cracks)
 for(let j=0;j<15;j++)flames.push([1.8*cos(j*2.4),1.8*sin(j*2.4),2.5+rng()*2.8,j])
 // One draw for every plume. Local UVs curl as the hot cores rise and dissipate.
 const fire=new T.InstancedMesh(disk,new T.ShaderMaterial({
  uniforms:{age:{value:0}},transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
  vertexShader:`
   varying vec2 st;
   varying float seed;
   void main(){
     st=uv;
     vec4 anchor=modelViewMatrix*instanceMatrix[3];
     seed=instanceMatrix[3].x*11.+instanceMatrix[3].z*3.;
     anchor.xy+=vec2(position.x,uv.y)*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
     gl_Position=projectionMatrix*anchor;
   }`,
  fragmentShader:`
   varying vec2 st;
   varying float seed;
   uniform float age;
   float hash(vec2 p){return fract(sin(dot(p,vec2(12.34,78.5)))*4375.1);}
   float noise(vec2 p){
    vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
    return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);
   }
   void main(){
    float y=st.y,x=st.x-.5;
    float drift=age*4.+seed;
    vec2 p=vec2(st.x*5.+seed,y*4.-drift);
    float n=noise(p)*.66+.34*noise(p*2.55);
    x+=y*.13*sin(8.*y-drift)+.13*(n-.5);
    float heat=1.-y-abs(x)*2.35+(n-.5)*1.12;
    float alpha=smoothstep(.01,.28,heat)*(1.-smoothstep(.76,1.,y))*(1.-smoothstep(.29,.49,abs(st.x-.5)));
    vec3 col=mix(vec3(.88,.07,.006),vec3(1.,.48,.025),smoothstep(.19,.66,heat));
    col=mix(col,vec3(1.,.96,.48),smoothstep(.56,.99,heat));
    gl_FragColor=vec4(col,alpha);
   }`
 }),flames.length)
 fire.frustumCulled=false;fire.renderOrder=2;floor.add(fire)
 // A ring of heaved flagstones, chips on ballistic paths and incandescent fragments.
 const stones=new T.InstancedMesh(rock,surface(0x413440,'decay'),42)
 const embers=new T.InstancedMesh(rock,mats['#ffb12b'],64)
 for(const m of [stones,embers]){m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);floor.add(m)}
 for(let i=0;i<64;i++)ash.push([i*2.4,rng(),rng(),rng()])
 const m=new T.Matrix4(),d=new T.Object3D()
 function update(x){
  floor.visible=x>=0
  if(x<0)return
  const fade=1-ease((x-2.14)/.74)
  const grow=ease(x/.68)
  burst.scale.setScalar((.25+ease(x/.11))*(1-ease((x-.12)/.65))*15)
  base.scale.setScalar(3.76*grow*fade)
  glow.scale.setScalar((2.29+sin(19*x)*.14)*grow*fade)
  cracks.scale.set(grow*fade,1,grow*fade)
  fire.material.uniforms.age.value=x
  flames.forEach(([px,pz,h,s],i)=>{
   const u=ease((x-hypot(px,pz)*.046)/.32)*fade
   const height=u*h*(1+.18*sin(s+x*9)+.4*(1-ease((x-.4)/.72)))
   fire.setMatrixAt(i,m.makeScale(u*(1+.48*h),height,1).setPosition(px,.083,pz))
  })
  fire.instanceMatrix.needsUpdate=true
  ash.forEach(([a,b,c,q],i)=>{
   const r=1.4+(3+7*c)*x
   const v=Math.max(0,(5+11*q)*x-7*x*x)
   d.position.set(r*cos(a),v+.12,r*sin(a))
   d.rotation.set(a+4*x,6*x+c,3*x)
   d.scale.set(.038,.046+b*.025,.19).multiplyScalar(v>0?fade:0)
   d.updateMatrix();embers.setMatrixAt(i,d.matrix)
   if(i>=stones.count)return
   if(i<18){
    const k=TAU*i/18,dist=2.58+b
    d.position.set(dist*cos(k),-.24+grow*(.36+q*.53),dist*sin(k))
    d.rotation.set(.18+b*.45,-k,.42+q*.44)
    d.scale.set(.88+q*.53,.31+c*.26,.76+b*.44).multiplyScalar(fade)
   }else{
    d.position.y=Math.max(0,(4+9*q)*x-9*x*x)
    d.scale.set(.24,.33,.29).multiplyScalar((.35+1.11*c)*fade*(d.position.y>0?1:0))
   }
   d.updateMatrix();stones.setMatrixAt(i,d.matrix)
  })
  stones.instanceMatrix.needsUpdate=embers.instanceMatrix.needsUpdate=true
 }
 root.visible=false
 return {root,heaven,flare,update}
}

// The same three meshes form in mid-air, travel to the grip and strike the floor.
function forgeTrident(){
 const staff=group(scene),stem=group(staff),blades=[]
 const gold=surface(0xf3b653,'steel'),steel=surface(0x28466a,'steel')
 const glow=new T.MeshBasicMaterial({color:0x70efff,side:T.DoubleSide})
 const shaft=form('trisulaRod',()=>new T.CylinderGeometry(1,1,1,12))
 const rod=(parent,mat,y,r,height)=>{
  const o=piece(parent,mat,shaft,0,y,0);o.scale.set(r,height,r)
 }
 rod(stem,steel,.05,.047,2.24)
 rod(stem,gold,.53,.053,.72)
 for(let i=-5;i<=5;i++)rod(stem,i%2?gold:glow,i*.187,.062,.041)
 for(const y of [-.99,1.09])organic(stem,gold,0,y,0,.114,.13,.114)
 for(const s of [-1,0,1]){
  const fork=group(staff);blades.push({fork,s})
  const path=s?[[0,1.05,0],[s*.33,1.19,0],[s*.46,1.52,0],[s*.388,1.79,0],[s*.438,2.01,0]]:[[0,1.06,0],[0,1.63,0],[0,1.9,0],[0,2.33,0]]
  curved(fork,gold,'edge'+s,path,v=>(s?.068:.086)*(1-v**7)*(.94+.25*cos(v*14)))
  for(const side of [-1,1]){
   const line=path.map(([x,y],i)=>[x,y,side*(i===path.length-1?0:s?.062:.079)])
   curved(fork,glow,'light'+s+':'+side,line,v=>.026*(1-v**5))
  }
  for(const side of [-1,1])box(fork,'#ffcf60',s*.4+side*.068,s?1.75:1.89,0,.067,.396,.058,cone).rotation.z=-side*.48
  halo(fork,0x2ddbff,s*.41,s?1.72:1.93,0,.58)
  packDetails(fork)
 }
 organic(stem,gold,0,1.06,0,.19,.18,.117)
 organic(stem,glow,0,1.06,-.068,.117,.104,.09)
 halo(stem,0x24dfff,0,1.06,0,.87)
 packDetails(stem)
 const disc=group(scene),blast=group(scene)
 const sigil=sunPlate(disc);sigil.rotation.x=-PI/2;sigil.scale.setScalar(1.96)
 for(const [radius,c] of [[1.96,0x57eaff],[2.1,0xffc750],[1.22,0xf4d379]])flat(disc,circle,c,.84).scale.setScalar(radius)
 const paths=[]
 for(let j=0;j<3;j++){
  const ray=group(blast),a=(j-1)*.77
  const pts=Array.from({length:25},(_,i)=>new V(.34*sin(i*4+j)+.22*cos(i*2.4),.121,-i*.94))
  fork(ray,'#1389ef',pts,.17)
  fork(ray,'#ffd673',pts.map(v=>v.clone().add(new V(.04,.064,0))),.095)
  for(let i=3;i<23;i+=4){
   const q=pts[i],s=sin(i)*2.4
   fork(ray,'#85efff',[q,q.clone().add(new V(s,.073,-1)),q.clone().add(new V(s*1.3,.02,-3))],.084)
  }
  ray.rotation.y=a;paths.push(ray);packDetails(ray)
 }
 const waves=group(blast)
 for(const [r,c,w] of [[1,0xffc145,.024],[.974,0x1161d2,.13],[.89,0x6df5ff,.026],[.73,0x123fb1,.08],[.696,0xffbe44,.013]]){
  flat(waves,new T.RingGeometry(r-w,r,80),c,w>.05?.63:.96,.095+r*.07)
 }
 for(const o of [disc,blast,staff])o.visible=false
 return {staff,stem,blades,disc,blast,waves,paths}
}
// Starting a new campaign relocks its active skills. Chapter select can
// still use every reward already earned on the device.
const powers={
 earned:0,active:0,
 owns(n){return !!(this.active&(1<<(n-1)))},
 lockedAt(id){
  if(place===11)return 0
  if(id==='rain'&&!this.owns(1))return 3
  if(id==='thunder'&&!this.owns(2))return 4
  if(id==='trident'&&!trident.owned)return 8
  return 0
 },
 hint(level){
  if(level===3)return 'अध्याय 3 • छाया सम्राट की HP 10% तक लाएँ'
  if(level===4)return 'अध्याय 4 • द्वारपाल की HP 10% तक लाएँ'
  return 'अध्याय '+level+' जीतें'
 },
 load(){
  let bits=null,old=null
  try{bits=localStorage.getItem('arkBlessingsV2');old=localStorage.getItem('arkPowersV1')}catch{}
  // Imported saves retain every earned power. A new campaign has its own mask.
  const legacy=old===null?(kaal.won?3:Math.max(unlocked,bridgeSave?1:0)):Number(old)
  this.earned=this.active=bits===null?(legacy>=2?3:legacy>=1?1:0):Number(bits)&3
  this.save()
 },
 save(){
  try{localStorage.setItem('arkBlessingsV2',String(this.earned))}catch{}
 },
 start(fresh){
  this.active=fresh?0:this.earned
  if(fresh)rain.left=trident.left=0
 },
 grant(n){
  this.active|=1<<(n-1)
  this.earned|=this.active
  this.save()
  const id=n===1?'rain':'thunder',skill=n===1?rain:thunder
  skill.left=0
  skillDial(id,skill)
  for(const el of [$(id),$(id+'Key')])el.animate([
   {filter:'brightness(1)'},{filter:'brightness(2.8) drop-shadow(0 0 9px '+(n===1?'#ffbf39':'#60efff')+')'},{filter:'brightness(1)'}
  ],{duration:850,iterations:3})
 }
}
const trident={
 get owned(){return place===11||(place>=8&&kaal.won)},
 left:0,period:30000,...forgeTrident(),
 clear(){
  if(this.downed){scene.remove(this.downed.root);this.downed=null}
  if(this.fx)this.fx.root.visible=false
  this.staff.visible=this.blast.visible=this.disc.visible=false
  $('touch').classList.remove('trial')
  $('skipStory').hidden=false
 },
 danger(){return hp>0&&hp<stats.max*.1},
 vulnerable(e){
  return e.boss&&e.hp>0&&!e.shifting&&!e.solarSealed&&this.danger()
 },
 visible(){
  if(place===11)return true
  return this.owned&&!puzzle.active&&!objective
 },
 allowed(){
  return this.visible()&&this.danger()&&!this.left&&state==='play'&&!cinematic()&&!rain.active&&
   !waitWave&&!arrival&&!!enemies.length&&(place===11||enemies.some(e=>e.hp>0&&!e.solarSealed&&!e.shifting))&&(place!==3||abyss.phase!=='bridge')
 },
 hud(){
  const trial=kaal.trial()
  $('hud').classList.toggle('kaal',place>=7)
  $('touch').classList.toggle('trial',trial)
  const show=!this.owned||this.visible()
  const ready=this.allowed()
  $('trident').classList.toggle('finisher',ready&&enemies.some(e=>e.boss))
  for(const id of ['trident','tridentKey']){
   $(id).hidden=!show;$(id).disabled=this.owned&&!ready
  }
  skillDial('trident',this)
 },
 cast(){
  thunder.tick()
  if(!this.allowed())return
  this.left=this.period
  this.oldYaw=hero.body.rotation.y;this.oldOrbit=[orbit.yaw,orbit.pitch]
  this.finale=kaal.trial()
  story.start('pralaya')
 },
 reveal(){
  hero.p.set(0,0,-7);hero.body.rotation.y=0;pose()
  this.staff.visible=true;this.staff.scale.setScalar(1);this.staff.quaternion.identity()
  this.stem.visible=false
  for(const {fork} of this.blades)fork.visible=false
  this.dust=this.chime=this.ring=false
  tone(121,35,1.24,.38)
 },
 gift(a){
  const {blocks,crest,pieces}=kaal.fort
  const split=ease((a-.39)/1.37)
  crest.visible=a<.61
  for(const {part,p,speed} of pieces){
   part.position.copy(p)
   part.position.x+=(p.x<0?-1:1)*split*speed*3.3
   part.position.z+=split*speed*3
   part.position.y+=split*speed*2-18*split*split
   part.rotation.z=split*speed*4
  }
  if(a>.58&&!this.dust){
   this.dust=true;thump()
   for(let j=0;j<14;j++){
    const o=put(scene,new T.Sprite(landingDust),(j%7-3)*1.37,1+j%4,-18)
    o.scale.set(7,6,1);effect(o,1.53,new V(sin(j)*2.6,1,2.6))
   }
  }
  blocks.visible=a<2.01
  const join=ease((a-2.44)/1.72),fly=ease((a-4.9)/1.22)
  const reach=ease((a-4.35)/.71)*(1-ease((a-6.15)/.82))
  pose();hero.right.shoulder.rotation.x=.19+1.18*reach
  hero.right.elbow.rotation.x=.32+.18*reach
  hero.head.rotation.x=.28-.31*fly
  const palm=hero.right.hand.getWorldPosition(new V)
  this.staff.position.lerpVectors(new V(0,2.52+.15*sin(3*a),-13.5),palm,fly)
  this.staff.rotation.y=PI*2*join+.58*fly
  for(const {s,fork} of this.blades){
   fork.visible=a>2.33
   fork.position.set(s*(1-join)*2.57,(1-join)*(s?-.94:1.16),0)
   fork.rotation.z=s*(1-join)*1.25
   fork.scale.setScalar(ease((a-2.33)/.5))
  }
  this.stem.visible=join>.53
  this.stem.scale.y=ease((join-.53)/.47)
  if(join>.97&&!this.chime){
   this.chime=true;tone(330,660,1.18,.21);tone(493,986,1,.13,'sine',.14)
   sparks(this.staff.position,'#54daff',9)
  }
  if(a>=6.12){
   this.disc.visible=true;this.disc.position.copy(hero.p)
   this.disc.scale.setScalar(ease((a-6.12)/.87));this.disc.rotation.y=a*.62
   if(!this.ring){this.ring=true;tone(145,455,.75,.31);ripple(hero.p,0xffca54,3.7,.82)}
  }
  if(a>=7.19)$('storyText').textContent='महाकाल त्रिशूल  ◆  अध्याय 9 में अनलॉक'
  if(a>=9.48){story.event=1;story.finish()}
 },
 giftCamera(a){
  const f=ease((a-1.45)/1.3),u=ease((a-4.64)/2.32)
  const d=Math.max(8.5,6.85/cam.aspect)
  const z=-19+5.6*f+6.45*u,angle=-.081-.074*f-2.27*u
  cam.position.set(d*sin(angle),3.1+.85*u,z+d*cos(angle))
  cam.lookAt(0,4.85-1.81*f-1.32*u,z)
 },
 begin(){
  $('skipStory').hidden=true
  this.impact=false;this.impactTime=0;this.trailAt=0;this.shocks=0;this.cue=0
  this.fx??=calamityEffects()
  const bounds=new T.Box3().setFromPoints(enemies.map(e=>e.p))
  const boss=enemies.find(e=>e.boss)
  this.point=boss?boss.p.clone().setY(0):bounds.getCenter(new V).setY(0)
  this.center=bounds.expandByPoint(hero.p).getCenter(new V).setY(0)
  this.range=Math.max(6,...enemies.map(e=>e.p.distanceTo(this.center)),hero.p.distanceTo(this.center))
  this.heading=this.finale?0:Math.atan2(hero.p.x-this.point.x,hero.p.z-this.point.z)
  hero.body.rotation.y=this.heading
  this.staff.visible=this.stem.visible=true;this.stem.scale.y=1
  for(const {fork} of this.blades){fork.visible=true;fork.rotation.z=0;fork.position.set(0,0,0);fork.scale.setScalar(1)}
  this.disc.position.copy(hero.p);this.disc.visible=true;this.disc.scale.setScalar(.001)
  this.fx.root.position.copy(this.point);this.fx.root.visible=true
  this.blast.position.copy(this.point);this.blast.rotation.y=this.heading
  this.blast.visible=false
  this.voiceTime=this.stall=0
  story.line('pralaya','महाकाल त्रिशूल! महाप्रलय!')
  this.step(0)
 },
 step(dt){
  const a=story.age,h=hero,call=calls.pralaya
  // Keep the sky shot through the last syllable. Pause stops both clocks.
  if(call.currentTime>this.voiceTime){this.voiceTime=call.currentTime;this.stall=0}
  else this.stall+=dt
  if(!this.impactTime&&a>=3.34&&(muted||call.ended||call.error||call.paused||this.stall>1.4)){
   this.impactTime=a+1.08
   hiss(3200,110,.99,.64);tone(460,44,1.06,.24,'sawtooth')
  }
  const x=this.impactTime?a-this.impactTime:-1.08
  const raise=ease((a-.29)/1.27),cast=ease((a-1.53)/.48)
  const slam=ease((x+.42)/.42),load=ease(a/.41),settle=ease((x-.56)/1.38)
  pose()
  h.chest.position.y+=(-.136*load+.17*raise-.21*slam)*(1-settle)
  h.chest.rotation.x=(.17*raise-.59*slam)*(1-settle)
  h.head.rotation.x=(.35*raise-.58*slam)*(1-settle)
  h.head.userData.speak(!call.ended&&call.currentTime<3?.69*Math.abs(sin(call.currentTime*19)):0)
  for(const {s,thigh,knee} of h.legs){
   thigh.rotation.z=s*(.15+.215*load);thigh.rotation.x+=.17*load+.21*slam*(1-settle)
   knee.rotation.x-=.38*load+.33*slam*(1-settle)
  }
  fitBoots(h)
  h.chest.rotation.y=.21*(raise-cast)-.28*slam*(1-settle)
  h.left.shoulder.rotation.x+=.58*cast*(1-slam)+.87*slam*(1-settle)
  h.left.elbow.rotation.x+=.4*raise*(1-settle)
  h.left.shoulder.rotation.z=-.36-.89*load+.31*slam+.5*settle
  h.right.shoulder.rotation.set(.19+(2.32*raise+.28*cast-1.77*slam)*(1-settle),0,.24+.11*load)
  h.right.elbow.rotation.x=.41+.18*raise-.48*slam+.23*settle
  const staff=this.staff,fx=this.fx
  if(a<2.03){
   staff.position.copy(h.right.hand.getWorldPosition(new V))
   staff.position.y+=cast*9
   staff.scale.setScalar(ease(a/.32)*(1-ease((cast-.64)/.36)))
   staff.rotation.set(-.23*(1-raise),this.heading,.16*(1-cast),'YXZ')
  }else{
   const form=ease((a-2.03)/.61)
   const size=4.7*form*(1-ease((x-1.73)/.81))
   const fall=clamp(1+x/1.08,0,1)
   if(x<0&&fall>.46&&a>(this.trailAt||0)){contact.spray(this.point,0xffc36b,5,14*(1-fall**3)+1.3);this.trailAt=a+.04}
   // Anchor the lowest point of the centre blade to its trajectory.
   this.tipHeight=14*(1-fall**3)-1.76*ease(x/.12)
   staff.rotation.set(0,this.heading+.38*(1-fall),PI,'YXZ')
   staff.scale.setScalar(size)
   staff.position.copy(this.point);staff.position.y=this.tipHeight+2.33*size
  }
  if(a>1.58&&this.cue===0){this.cue=1;tone(143,806,.52,.22);hiss(230,2600,.63,.27)}
  if(a>2.09&&this.cue===1){this.cue=2;tone(93,48,1.22,.29);tone(218,440,.81,.094)}
  fx.heaven.visible=a>1.65&&x<.26
  fx.heaven.scale.setScalar(ease((a-1.65)/.86)*(1-ease((x+.41)/.67)))
  fx.heaven.rotation.y=.88*a
  fx.flare.scale.setScalar(15+2*sin(a*11))
  this.disc.rotation.y=a*1.61;this.disc.scale.setScalar((.14+load*(.72+.27*raise))*(1-ease((x-.42)/.89)))
  if(x>=0&&!this.impact){
   this.impact=true;this.blast.visible=true
   this.shocks++;groundStrike(this.point);weaponSfx.play('agniBoom',.68);contact.spray(this.point,0x89deff,28,.55)
   tone(60,21,1.35,.48,'sine');tone(146,29,.71,.22,'sawtooth')
   hiss(3400,83,.91,.56)
   for(const enemy of [...enemies])hit(enemy,enemy.hp+1,'pralaya')
   for(const b of bolts)scene.remove(b.o)
   bolts.length=0
   $('storyText').textContent=''
  }
  fx.update(x)
  if(this.impact){
   if(this.downed){
    const e=this.downed
    e.body.position.y=this.height+.34*sin(PI*clamp(x/.65,0,1))-.25*ease(x/1.3)
    e.chest.rotation.x=this.lean+.49*ease(x/.26)-.92*ease((x-.26)/1.56)
   }
   if(x>.53&&this.cue===2){this.cue=3;hiss(640,120,.98,.31)}
   if(x>1.42&&this.cue===3){this.cue=4;hiss(830,110,.98,.17)}
   const f=clamp(x/1.48,0,1)
   this.waves.scale.set(1+39*f,1,1+39*f);this.waves.visible=f<1
   for(const ray of this.paths){ray.scale.z=ease(x/.53);ray.visible=x<1.13}
   if(x>2.96){story.event=1;story.finish()}
  }
 },
 camera(){
  const a=story.age,p=hero.p,yaw=this.heading
  if(a<2.03){
   const angle=yaw+2.64-.45*ease(a/2),rise=ease((a-1.55)/.56)
   const d=Math.max(8.55,3.98/cam.aspect)
   cam.position.set(p.x+d*sin(angle),.85+.34*rise,p.z+d*cos(angle))
   cam.lookAt(p.x,2.71+4.1*rise,p.z)
   return
  }
  const x=this.impactTime?a-this.impactTime:-1.08
  const track=ease((x+1.08)/.94),wide=ease((x-.05)/1.64)
  const angle=yaw+.26*(1-track)-.18*wide
  // Leave space below Mahaveer's feet for the subtitle and the letterbox.
  const span=Math.max(30.5,this.finale?15.8/cam.aspect:2.85*this.range/Math.min(1,cam.aspect))
  const sky=Math.max(24,10.5/cam.aspect),d=sky+(span-sky)*track
  const look=this.point.clone().lerp(this.center,track)
  look.y=20.7-14.66*track-3.98*wide
  const pulse=this.impact?.18*(1-ease(x/.21)):0
  cam.position.set(look.x+d*sin(angle)+pulse*sin(x*112),5.4+track*6.7+wide*3.25+pulse*cos(x*95),look.z+d*cos(angle))
  cam.lookAt(look)
 },
 end(){
  const boss=this.downed
  this.downed=null
  this.clear();pose();focus.copy(hero.p)
  ;[orbit.yaw,orbit.pitch]=this.oldOrbit
  if(boss){defeat.begin(boss);return}
  if(this.finale){kaal.boss9()}
 }
}
try{
 const save=JSON.parse(localStorage.getItem('arkKaalV1')||'{}')
 kaal.checkpoint=save.checkpoint
 kaal.won=!!save.won
 kaal.newGrant=localStorage.getItem('arkSuryaPath')==='new'
}catch{}
powers.load()

// Campaign difficulty is independent of gifts, chapter unlocks and checkpoints.
const difficulty={
 unlocked:false,hard:false,
 load(){
  let saved
  try{saved=localStorage.getItem('arkHardV1')}catch{}
  this.hard=saved==='hard'
  this.unlocked=this.hard||saved==='normal'
  // Migrate a completed run from the original Kaaldwar build.
  if(!this.unlocked&&kaal.won&&kaal.checkpoint==='clear')this.unlock()
  this.show()
 },
 save(){
  try{localStorage.setItem('arkHardV1',this.hard?'hard':'normal')}catch{}
 },
 unlock(){
  this.unlocked=true;this.save()
 },
 show(){
  $('hardBadge').hidden=!this.hard
  $('start').firstChild.textContent=this.unlocked?'नया खेल ':'खेल शुरू करें '
  $('hardMode').setAttribute('aria-pressed',String(this.hard))
  $('normalMode').setAttribute('aria-pressed',String(!this.hard))
 },
 open(){
  if(!this.unlocked){begin(0,true);return}
  this.show()
  $('difficulty').hidden=false
  $(this.hard?'hardMode':'normalMode').focus({preventScroll:true})
 },
 choose(hard){
  if(!this.unlocked||$('difficulty').hidden)return
  this.hard=hard;this.save();this.show()
  $('difficulty').hidden=true;begin(0,true)
 }
}
$('normalMode').onclick=()=>difficulty.choose(false)
$('hardMode').onclick=()=>difficulty.choose(true)
$('closeMode').onclick=()=>{$('difficulty').hidden=true}
difficulty.load()

// Ability clocks run on the same unscaled play clock as thunder. The labels
// remain available to screen readers when the touch controls show only glyphs.
function skillDial(id,skill){
 const level=powers.lockedAt(id)
 const pct=(1-skill.left/skill.period)*100,sec=!level&&skill.left?Math.ceil(skill.left/1000):''
 for(const el of [$(id),$(id+'Key')]){
  if(el.classList.toggle('locked',!!level)){
   el.setAttribute('aria-label',el.dataset.name+' • '+powers.hint(level))
  }else el.setAttribute('aria-label',el.dataset.name)
  el.classList.toggle('cooling',!!sec)
  el.classList.toggle('ready',!level&&!sec)
  el.style.setProperty('--arc',pct+'%')
  if(el.dataset.seconds!==String(sec))el.dataset.seconds=sec
  el.setAttribute('aria-disabled',String(!!level||!!sec||!!el.disabled))
 }
}
for(const id of ['rain','thunder','trident','sunSpear']){
 for(const el of [$(id),$(id+'Key')]){
  el.dataset.name=el.getAttribute('aria-label')||$(id).getAttribute('aria-label')
  el.insertAdjacentHTML('beforeend','<svg class="padlock" aria-hidden="true" viewBox="0 0 24 24"><path d="M6.8 10V7a5.2 5.2 0 1 1 10.4 0v3" stroke-width="2.7"/><rect x="3" y="9" width="18" height="13" rx="3" stroke="none" fill="currentColor"/><path d="M12 14v4" stroke="#261726" stroke-width="2.8"/></svg>')
 }
}

// Reuse a small batch for the dark, gold-edged fragments of each shattered enemy.
const shards=[]
function shatter(p,scale){
 let batch=shards.find(o=>!o.parent)
 if(!batch){
  batch=new T.InstancedMesh(rock,new T.MeshBasicMaterial(),28)
  batch.frustumCulled=false
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
  for(let i=0;i<28;i++)batch.setColorAt(i,new T.Color([0x261d2b,0xff8314,0x453044,0xffde79][i%4]))
  shards.push(batch)
 }
 scene.add(batch);batch.position.copy(p)
 const rot=random()*TAU
 effect(batch,.92)
 const animate=u=>{
  for(let i=0;i<28;i++){
   const a=i*2.4+rot,h=i*.618%1,k=i*.37%1
   const radius=(.14+u*(1.85+3*k))*scale,size=(i%2?.067:.16)*scale*(1-u*u)
   dummy.position.set(radius*cos(a),Math.max(.04,scale*(.3+h*2.2)+u*(4.3+k*5.6)-11*u*u),radius*sin(a))
   dummy.rotation.set(i+9*u,a-7*u,k+12*u)
   dummy.scale.set(size,size*(1.4+h),size*.81)
   dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix)
  }
  batch.instanceMatrix.needsUpdate=true
 }
 effects.at(-1).travel=animate;animate(0)
}
const agni={
 active:false,
 start(target){
  this.age=this.flight=0;this.active=true;this.fired=this.struck=false
  this.gems=puzzle.active&&puzzle.count<3?puzzle.volley():null
  if(this.gems)target=this.gems[1]
  this.target=target;this.yaw=hero.body.rotation.y
  if(target){face(hero,target.p);this.yaw=hero.body.rotation.y}
  this.side=hero.p.x*cos(this.yaw)-hero.p.z*sin(this.yaw)<-3?1:-1
  this.end=target?target.p.clone():hero.p.clone().addScaledVector(new V(-sin(this.yaw),0,-cos(this.yaw)),22)
  archery.focus=target;archery.drawing=archery.spoken=true;archery.zoom=0
  $('summon').hidden=true;$('fire').classList.remove('drawing');$('hud').classList.remove('aiming')
  $('skipStory').hidden=true;document.body.classList.add('agniCast')
  story.line('divyafire','दिव्य अग्नि प्रहार!')
  warnings.hide();dash=run=0
  if(rain.active)rain.clear()
  tone(57,142,1.36,.23,'sine');tone(96,425,1.32,.1,'triangle',.2);hiss(130,2300,1.23,.25)
  ripple(hero.p,0xff6522,2.16,.57)
 },
 stop(){
  if(!this.active)return
  this.active=false;this.target=this.gems=null
  if(voice===calls.divyafire){voice.pause();voice=null}
  document.body.classList.remove('agniCast');$('skipStory').hidden=false;archery.cancel();hero.glow.intensity=0
  focus.copy(hero.p)
 },
 boom(){
  weaponSfx.play('agniBoom',.88);shake=.18
  ripple(this.end,0xffbd49,6.7,.57)
 },
 step(dt){
  this.age+=dt
  if(!this.fired){
   archery.age+=dt
   pose()
   const h=hero,w=ease(this.age/.92)
   h.chest.position.y-=.14*w
   h.chest.rotation.y-=.09*w
   h.head.userData.speak(.68*Math.abs(sin(voice.currentTime*18)))
   h.rune.scale.multiplyScalar(1+.53*w)
   if(this.age<1.38)return
   this.fired=true
   const origin=h.bow.getWorldPosition(new V)
   archery.drawing=archery.spoken=false;archery.follow=.72
   arsenal.volley(origin,this.gems)
   h.head.userData.speak(0)
   ripple(h.p,0xff3610,3.1,.47)
  }
  this.flight+=dt
  archery.follow=Math.max(0,.72-this.flight)
  pose()
  arsenal.fly(dt)
  if(this.gems)puzzle.unlock(dt)
  if(this.flight>.61)$('storyText').textContent=''
  if(defeat.active||this.flight>(this.gems?2.99:1.94)){
   this.stop()
   if(defeat.active)arsenal.resetProjectiles()
   else if(place===7&&enemies[0]?.shifting)story.start('rupture')
  }
 },
 camera(){
  const p=hero.p,a=this.age,f=this.flight
  // Heroic front-3/4 bow draw framing full Mahaveer -> smooth tracking pull covering Mahaveer, triple arrows & impact.
  const yaw=this.yaw+this.side*(1.96-1.39*ease(a/1.37)-.41*ease(f/.81))
  const pull=ease((a-1.07)/.83),hit=ease((f-.84)/.52)
  const back=new V(sin(yaw),0,cos(yaw))
  const right=new V(cos(yaw),0,-sin(yaw))
  const close=Math.max(5.95,3.53/cam.aspect)
  const center=p.clone().lerp(this.end,.56+.29*hit)
  let far=9.6
  for(const pt of [p,this.end,...arsenal.arrows.map(b=>b.end)]){
   const v=pt.clone().sub(center)
   far=Math.max(far,v.dot(back)+Math.max(7,(Math.abs(v.dot(right))+3.73)/(.36*cam.aspect)))
  }
  const look=p.clone().addScaledVector(new V(-sin(this.yaw),0,-cos(this.yaw)),.76)
  look.lerp(center,pull);look.y=1.59+1.38*pull-.99*hit
  const shakeAge=clamp((f-1.03)/.26,0,1)
  const impactWave=.075*(1-shakeAge)*sin(shakeAge*PI*3)
  const distance=close+(far-close)*pull
  cam.position.copy(look).addScaledVector(back,distance).addScaledVector(right,impactWave)
  cam.position.y=2.35-.98*ease(a/1.17)+pull*(5.72+distance*.123)+impactWave*.5
  cam.lookAt(look)
  if(this.gems)puzzle.frame(ease((a-.86)/.78))
 }
}

// Keep the defeated rig in the scene, outside the damage and targeting lists.
// All beats use play time, so pause and frame subdivision preserve the pose.
const defeat={
 active:false,
 begin(e){
  this.active=true;this.e=e;this.age=0
  if(e.type==='kaalasur')hero.root.visible=false
  this.height=e.body.position.y
  this.yaw=e.body.rotation.y
  this.joints=new Map()
  e.root.visible=true;solar.hide()
  e.body.rotation.order='YXZ'
  document.body.classList.add('finishing')
  warnings.hide()
  const mace=e.type==='warlord'
  this.prop=mace?e.mace:e.type==='eater'?e.diadem:e.head.userData.crown
  if(this.prop){
   const prop=this.prop
   scene.attach(prop)
   this.start=prop.position.clone()
   this.turn=prop.quaternion.clone().normalize()
   this.size=prop.scale.clone()
   this.rest=new V(mace?-.7:2.28,mace?.36:.34,-1.24).applyAxisAngle(up,this.yaw).add(e.p)
   this.rotation=mace?new T.Quaternion().setFromUnitVectors(new V(0,0,1),new V(-.94,.27,-.24).normalize().applyAxisAngle(up,this.yaw)):new T.Quaternion()
  }
 },
 clear(){
  if(!this.active)return
  if(this.e.type==='kaalasur')hero.root.visible=true
  if(this.e.type==='keeper')abyss.chain.visible=false
  scene.remove(this.e.root)
  if(this.prop)scene.remove(this.prop)
  this.active=false;this.joints=this.prop=this.e=null
  document.body.classList.remove('finishing')
 },
 bend(j,x,y,z){
  if(!this.joints.has(j))this.joints.set(j,j.rotation.clone())
  const r=this.joints.get(j),u=ease(this.age/.24),mix=T.MathUtils.lerp
  j.rotation.set(mix(r.x,x,u),mix(r.y,y,u),mix(r.z,z,u))
 },
 drop(mace){
  const prop=this.prop,t=this.age
  const u=clamp(t/(mace?.89:1.23),0,1)
  const bounce=Math.max(0,t-(mace?.89:1.23))
  prop.position.lerpVectors(this.start,this.rest,u)
  prop.position.y+=(mace?1.29:2.1)*4*u*(1-u)+.37*Math.abs(sin(12*bounce))*Math.exp(-5*bounce)
  prop.quaternion.slerpQuaternions(this.turn,this.rotation,ease(u))
  if(mace)prop.scale.lerpVectors(this.size,new V(2,2,1.6),ease(u))
  else{
   prop.rotateZ(PI*2*u+.51*sin(17*bounce)*Math.exp(-3*bounce))
   prop.rotateY(PI*u)
  }
 },
 step(dt){
  const e=this.e,king=e.type==='lord',keeper=e.type==='keeper',mace=e.type==='warlord'
  const prev=this.age
  // Wait for the killing projectile's simulation step to finish before cleanup.
  if(!prev){
   clearControls();arsenal.resetProjectiles();archery.pending=null
   rain.clear();thunder.clear(false);resetMotion()
   swing=shot=dash=run=chain=flash=notice=0;impact=true;pose()
   for(const b of bolts)scene.remove(b.o)
   bolts.length=0
   tone(166,34,1.18,.39);hiss(1720,85,.71,.28)
  }
  const t=this.age+=dt,beat=time=>prev<time&&t>=time
  const recoil=sin(PI*clamp(t/.68,0,1))
  const knee=ease((t-.45)/.66),fall=ease((t-1.12)/.78)
  const down=king?fall:mace?fall:0
  const wobble=sin(14*t)*.07*(1-fall)
  if(e.type==='mahanaga'){
   mahaDeathPose(e,t)
  }else if(e.serpentTube){
   smallNagaDeath(e,ease((t-.30)/1.4))
  }else{
  e.body.position.y=this.height*(1-ease(t/.56))-.56*knee*(1-down)+.29*down
  this.bend(e.body,(king?1.54:-1.55)*down,this.yaw,wobble)
  this.bend(e.chest,(.5*recoil-.23-.25*knee)*(1-down)-(keeper?.7*fall:0),-.26*recoil,.19*recoil)
  this.bend(e.head,.27*recoil-.42*knee*(1-down),.2*knee,-.23*fall)
  for(const {s,thigh,knee:shin} of e.legs){
   const bend=knee*(1-down)
   this.bend(thigh,.16*(1-down)+(.59+.55*s)*bend,0,s*.17)
   this.bend(shin,-.23*(1-down)-1.26*bend,0,0)
  }
  for(const {s,upper,elbow} of e.arms){
   const reach=king?.91:keeper?.31:.56
   this.bend(upper,.39+reach*recoil+.24*knee+(keeper?.45*fall:0),0,s*(.29+.91*recoil+(king?.87:.61)*fall))
   this.bend(elbow,.23+.52*recoil+.35*knee*(1-fall),0,0)
  }
  }
  if(e.type==='eater'){
   for(const {wing,s} of e.wings){
    wing.rotation.z=s*(.72*recoil-1.04*knee+.54*fall)
    wing.rotation.y=-s*(.29+1.16*knee-.88*fall)
   }
   if(beat(1.23)){sparks(this.rest,'#ff4c9c',19);ripple(this.rest,0xffcb49,4,.47)}
  }
  if(keeper){
   abyss.sag=.32+3.3*knee
   abyss.weight.position.y=.16
   e.crack.visible=t<1.9
   e.crack.scale.setScalar((1.32+.22*sin(t*27))*(1-ease((t-1.12)/.78)))
   if(beat(.86)){chainSound();sparks(abyss.weight.position,'#ffba58',12)}
  }else if(this.prop)this.drop(mace)
  if(e.type==='kaalasur'){e.chest.rotation.x-=.72*fall;e.body.position.y-=1.42*ease((t-2.08)/.78)}
  if(mace&&beat(.89)){
   const point=e.club.getWorldPosition(new V).setY(.035)
   groundStrike(point,true);ripple(point,0xff871e,3,.48)
  }
  if(king&&beat(1.23)){
   sparks(this.rest,'#fbd67b',12);tone(561,143,.32,.14)
  }
  if(beat(1.08)){
   ripple(e.p,king?0xb391ff:0xff9d39,3.1,.44)
   tone(91,29,.45,.36);shake=.07
  }
  if(beat(1.89)){
   const point=e.head.getWorldPosition(new V).setY(.03)
   groundStrike(point,mace)
   if(keeper)chainSound()
   sparks(point,king?'#ba88ff':'#ffad4a',18)
   ripple(point,king?0xae83ff:0xff702a,4.1,.64)
  }
  if(t>=2.86){
   this.clear();waitWave=0
   if(enemies.length){say('बाकी पहरेदारों को हराओ',1.7);return}
   if(place===7)kaal.defeated()
   else if(place===8){kaal.save('clear');finishChapter()}
   else if(place===9){chapterTen.complete()}
   else if(place===5)story.start('blessing')
   else if(place===3)story.start('breach')
   else if(place===4)story.start('exit')
   else finishChapter()
  }
 },
 camera(){
  const e=this.e,p=e.p,a=ease(this.age/2.86),fall=ease((this.age-.62)/1.36)
  const mace=e.type==='warlord',king=e.type==='lord'
  if(e.type==='keeper')abyss.drawLinks()
  if(e.type==='kaalasur')return kaal.closeup(e,2.42-fall,1.2+a)
  if(e.type==='raktabeej')return chapterTen.deathCamera(e,fall,a)
  if(e.type==='mahanaga'){
   // Keep the long fallen cobra and its complete tail in the frame.
   const box=e.serpentTube.geo.boundingBox
   const target=box.getCenter(new V()).add(new V(0,.35,1.2)).applyAxisAngle(up,this.yaw).add(p)
   const angle=this.yaw+1.12+.32*a,dist=Math.max(19,25/cam.aspect)+fall*2.6
   cam.position.set(target.x+sin(angle)*dist,10+fall*4.6,target.z+cos(angle)*dist)
   cam.lookAt(target);return
  }
  const angle=this.yaw+PI+(king?.49+.85*a:-.64+.39*a)
  const d=e.type==='eater'?Math.max(11,11.4/cam.aspect):Math.max((mace?9.7:7.6)+a, (mace?9.4:6.8)/cam.aspect)
  const target=new V(mace?-1:0,(mace?2.6:2.04)-fall*(mace?1.68:1.16),king?1.87*fall:mace?-1.72*fall:-.44)
  if(king)target.y+=.56*sin(PI*clamp(this.age/1.23,0,1))
  target.applyAxisAngle(up,this.yaw).add(p)
  cam.position.set(target.x+d*sin(angle),2.96+fall*2.7+shake*cos(this.age*98),target.z+d*cos(angle))
  cam.lookAt(target)
 }
}

// The gallery uses the actual actors and poses from the arena.
const profiles=[
 ['ark','महावीर','अंतिम प्रहरी','तीर के लिए टैप करो। सुनहरे या लाल चार्ज पर छोड़ो।'],
 ['blade','भटका हुआ','ज़ॉम्बी','घिसटती चाल पर भरोसा मत करना। पास आते ही यह झपटता है।'],
 ['guard','ढालधारी','कवच वाला ज़ॉम्बी','इसकी ढाल साधारण तीर रोकती है। पास जाकर तलवार का कॉम्बो चलाओ।'],
 ['mage','हिम प्रेत','बर्फ़ीला ज़ॉम्बी','नीली आग से बचने के लिए बगल में कदम लो।'],
 ['lord','छाया सम्राट','ज़ॉम्बी सम्राट','छलाँग के बाद ज़मीन पर इसका वार पड़ता है। लाल घेरे से बाहर निकलो।'],
 ['wing','झंझापंख','देवलोक का शिकारी','पंख उठते ही बगल में कदम लो। झपट्टे के बाद तलवार से वार करो।'],
 ['oracle','मायावी','किरण साधक','दूर रहकर नीली किरण छोड़ता है। धनुष से इसका निशाना तोड़ो।'],
 ['eater','ग्रहणासुर','अंधकार का स्वामी','आधी सेहत पर बारह दिशाओं में किरणें छोड़ता है। उनके बीच से निकलकर पलटवार करो।']
]
let modelIndex=0,model=null,spinY=0,closeUp=true,dragX=null
function dismissModel(){
 if(model&&model!==hero)scene.remove(model.root)
 hero.root.visible=true;stage.visible=true;veils.forEach(o=>o.visible=true)
 $('gallery').hidden=true;model=null;dragX=null
 scene.background=gallerySky??scene.background
 gallerySky=null;fill.intensity=1.42;hemi.intensity=1.17
 cam.clearViewOffset()
}
let gallerySky=null
const studio=texture(512,512,(c,w,h)=>{
 const g=c.createRadialGradient(280,205,6,256,245,340)
 g.addColorStop(0,'#435868');g.addColorStop(.57,'#16272f');g.addColorStop(1,'#070b12')
 c.fillStyle=g;c.fillRect(0,0,w,h)
})
function inspect(index){
 if(state!='gallery'){
  state='gallery';$('veil').hidden=true;$('gallery').hidden=false
  stage.visible=false;veils.forEach(o=>o.visible=false)
  gallerySky=scene.background;scene.background=studio
  fill.intensity=2.35;hemi.intensity=1.49
 }
 if(model&&model!==hero)scene.remove(model.root)
 modelIndex=(index+profiles.length)%profiles.length
 const [kind,title,caption,info]=profiles[modelIndex]
 hero.root.visible=kind==='ark'
 model=hero.root.visible?hero:index>=5?celestial(kind):warrior(kind)
 model.p.set(0,0,0);spinY=.26
 $('modelName').textContent=title;$('role').textContent=caption
 $('about').textContent=info
 $('counter').textContent='0'+(modelIndex+1)+'   /   0'+profiles.length
 showModel()
}
function showModel(){
 const wide=cam.aspect>1,scale=model.root.scale.y
 if(model===hero){pose();hero.head.rotation.y=-.13+.061*sin(t*1.58)}
 else if(model.wings)skyPose(model,.016)
 else undeadPose(model,.016,t,false,0,0)
 model.body.rotation.y=PI+spinY+.073*sin(t*.67)
 const target=model.head.getWorldPosition(new V)
 if(closeUp&&model.boss)target.y+=.065*scale
 const aim=closeUp?target.clone().add(new V(0,-.139*scale,0)):new V(0,1.35*scale,0)
 const dist=(closeUp?(model.boss?1.63:1.41):model.wings?.99*Math.max(5.4,7.5/cam.aspect):4.32)*scale*(wide?1:1.35)
 cam.position.set(aim.x,aim.y+.095*scale,aim.z+dist)
 cam.lookAt(aim)
 cam.setViewOffset(innerWidth,innerHeight,-innerWidth*(wide?.142:0),wide?0:.126*innerHeight,innerWidth,innerHeight)
}
$('viewModels').onclick=()=>inspect(0)
$('leave').onclick=()=>menu('title')
$('prev').onclick=()=>inspect(modelIndex-1)
$('next').onclick=()=>inspect(modelIndex+1)
$('zoom').onclick=()=>{
 closeUp=!closeUp;$('zoom').textContent=closeUp?'पूरा शरीर':'चेहरा'
}
$('gallery').onpointerdown=e=>{
 if(e.target.closest('button'))return
 dragX=e.clientX;$('gallery').setPointerCapture(e.pointerId)
}
$('gallery').onpointermove=e=>{
 if(dragX===null)return
 spinY+=(e.clientX-dragX)*.013;dragX=e.clientX
}
$('gallery').onlostpointercapture=()=>dragX=null
addEventListener('keydown',e=>{
 if(state!=='gallery')return
 if(e.key==='Escape')menu('title')
 if(e.key==='ArrowRight')inspect(modelIndex+1)
 if(e.key==='ArrowLeft')inspect(modelIndex-1)
})
onresize=()=>{
 if(state==='gallery'){
  scene.background=gallerySky;resize();gallerySky=scene.background;scene.background=studio;showModel()
 }else resize()
}
// Chapter X environment: three connected courtyards, built separately from older levels.
const bloodWorld={
 halfWidth:20.65,halfDepth:41.4,
 perimeter(p){
  p.x=clamp(p.x,-this.halfWidth,this.halfWidth)
  p.z=clamp(p.z,-this.halfDepth,this.halfDepth)
 },
 floor(){
  const map=texture(1024,2048,(c,w,h)=>{
   const rand=seeded(9014)
   const path=(points,col,width=1,fill=false)=>{
    c.beginPath();for(const [x,y] of points)c.lineTo(x,y)
    if(fill){c.fillStyle=col;c.fill()}
    else{c.strokeStyle=col;c.lineWidth=width;c.stroke()}
   }
   c.fillStyle='#161525';c.fillRect(0,0,w,h)
   // Draw in metres, with z=0 at the middle of the two old courts.
   c.translate(w/2,h/2);c.scale(w/48,h/90)
   for(let row=-16;row<=15;row++)for(let i=-6;i<6;i++){
    const x=(i+(row&1)*.5)*4.5,y=row*3
    const v=Math.floor(39+rand()*12)
    const grad=c.createLinearGradient(x,y,x+3,y+3)
    grad.addColorStop(0,'rgb('+[v+10,v+8,v+17]+')')
    grad.addColorStop(1,'rgb('+[v,v-1,v+9]+')')
    c.fillStyle=grad;c.fillRect(x+.027,y+.027,4.446,2.946)
    path([[x+.06,y+2.91],[x+.06,y+.06],[x+4.45,y+.06]],'#ad9a884c',.055)
    for(let k=0;k<30;k++){
     const a=x+rand()*4.35,b=y+rand()*2.9
     path([[a,b],[a+.02+rand()*.14,b+rand()*.07]],rand()<.5?'#10112460':'#e2cab124',.02+rand()*.037)
    }
    if(rand()<.38){
     let a=x+rand()*4,b=y
     for(let j=0;j<6;j++){
      const u=a+.48*(rand()-.5),v=b+.065+rand()*.25
      path([[a,b],[u,v]],'#100f1d9c',.046)
      if(j===2)path([[u,v],[u+.14,v+.07],[u+.26,v+.3]],'#1714238a',.033)
      a=u;b=v
     }
    }
   }
   const copper='#c2875482',edge='#cca06c99'
   for(const s of [-1,1]){
    for(const x of [12.75,13,19.55,19.7,20.4])path([[x*s,-45],[x*s,45]],copper,.062)
    for(const z of [-40,-39.8,39.8,40])path([[-20,z],[20,z]],copper,.056)
    for(let j=-40;j<40;j+=1.25){
     const x=20.05*s
     path([[x,j],[x+.32,j+.625],[x,j+1.25],[x-.32,j+.625],[x,j]],edge,.049)
    }
    for(let j=-8;j<=8;j++){
     const x=s*21.86,z=j*5
     const pool=c.createRadialGradient(x,z,0,x,z,4.8)
     pool.addColorStop(0,'#ff914aba');pool.addColorStop(.33,'#de61384c');pool.addColorStop(1,'#ca421500')
     c.fillStyle=pool;c.fillRect(x-5,z-5,10,10)
    }
   }
   // Inset bronze petals stay flat and subdued below the red danger zones.
   for(const [z,r] of [[-29,1],[-9,.44],[12,.63],[30,.46]]){
    c.save();c.translate(0,z);c.scale(r,r)
    for(const rad of [1.15,1.36,3.04,3.18,6.84,7.12,8.4,8.6,9.35]){
     c.strokeStyle=copper;c.lineWidth=.072;c.beginPath();c.arc(0,0,rad,0,TAU);c.stroke()
    }
    for(let j=0;j<16;j++){
     c.rotate(TAU/16)
     path([[0,1.35],[.53,2.52],[0,3],[-.53,2.52],[0,1.35]],'#e8af702b',1,true)
     path([[0,3.18],[.84,4.83],[.71,5.69],[0,6.83],[-.71,5.69],[-.84,4.83],[0,3.18]],edge,.071)
     path([[0,3.43],[.44,5.27],[0,6.34],[-.44,5.27]],'#c8783c31',1,true)
     path([[-1.41,7.02],[0,8.33],[1.41,7.02]],edge,.07)
     for(let i=0;i<4;i++){
      c.rotate(TAU/64)
      path([[0,8.66],[.22,8.96],[0,9.27],[-.22,8.96],[0,8.66]],copper,.055)
     }
     c.rotate(-TAU/16)
    }
    c.restore()
   }
   const im=c.getImageData(0,0,w,h),d=im.data
   for(let i=0;i<d.length;i+=4){
    const v=rand()*14-7;d[i]+=v;d[i+1]+=v;d[i+2]+=v
   }
   c.putImageData(im,0,0)
  })
  map.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy())
  stage.userData.stoneTextures=[map]
  return new T.MeshStandardMaterial({map,roughness:.74,metalness:.17,bumpMap:map,bumpScale:.086})
 },
 sky(){
  const tex=texture(1536,768,(c,w,h)=>{
   const rnd=seeded(291),g=c.createLinearGradient(0,0,0,h)
   ;['#100e2b','#241b40','#78304c','#dc6942','#2e1f39'].forEach((col,i)=>g.addColorStop([0,.26,.41,.51,1][i],col))
   c.fillStyle=g;c.fillRect(0,0,w,h)
   const x=w*.75,y=h*.366
   const bloom=c.createRadialGradient(x,y,1,x,y,168)
   bloom.addColorStop(0,'#fff0c4');bloom.addColorStop(.29,'#ffb759');bloom.addColorStop(.34,'#ff7540bc');bloom.addColorStop(1,'#a3231800')
   c.fillStyle=bloom;c.fillRect(x-170,y-170,340,340)
   c.beginPath();c.arc(x,y,49,0,TAU);c.fillStyle='#ffe3a2';c.fill()
   c.beginPath();c.arc(x+2,y-2,48,0,TAU);c.fillStyle='#160f23';c.fill()
   const noise=document.createElement('canvas');noise.width=w;noise.height=h
   const n=noise.getContext('2d')
   for(let layer=0;layer<6;layer++){
    const src=document.createElement('canvas'),nx=16<<layer,ny=22<<layer
    src.width=nx+2;src.height=ny
    const b=src.getContext('2d'),bits=b.createImageData(nx+2,ny)
    for(let j=0;j<ny;j++)for(let i=0;i<nx+2;i++){
     const k=(j*(nx+2)+i)*4,v=i<nx?rnd()*255:bits.data[k-nx*4]
     bits.data[k]=bits.data[k+1]=bits.data[k+2]=v;bits.data[k+3]=255
    }
    b.putImageData(bits,0,0);n.globalAlpha=1/(1+layer*1.6);n.drawImage(src,1,0,nx,ny,0,0,w,h)
   }
   const im=c.getImageData(0,0,w,h),d=im.data,m=n.getImageData(0,0,w,h).data,shade=[26,19,43],rim=[44,17,6]
   for(let j=0;j<h*.54;j++)for(let i=0;i<w;i++){
    const k=(j*w+i)*4,mask=.18+.82*ease((Math.abs(i-x)+Math.abs(j-y)-46)/62)
    const f=ease((m[k]-93)/69)*.91*mask
    for(let a=0;a<3;a++)d[k+a]=d[k+a]*(1-f)+shade[a]*f+rim[a]*mask*Math.max(0,1-Math.abs(m[k]-103)/17)
   }
   c.putImageData(im,0,0)
  })
  const sky=piece(stage,new T.MeshBasicMaterial({map:tex,side:T.BackSide,fog:false,depthWrite:false}),domeGeo)
  sky.renderOrder=-10;stage.userData.sky=sky
 },
 build(land,rnd){
  this.sky()
  scene.fog.color.set(0x68435b);scene.fog.density=.009
  hemi.color.set(0xffe1d4);hemi.intensity=2.12
  fill.color.set(0xa8cfff);fill.intensity=2.05
  light.color.set(0xffba7d);light.intensity=3.85
  const basalt=0x353347,slate=0x52495b,iron=0x211d30,bronze=0xbd8051,red=0x922136
  const fire='#ff712c',gold='#ffce79'
  const drum=form('citadelOctagon',()=>new T.CylinderGeometry(.5,.5,1,8))
  const hoop=form('citadelHalo',()=>new T.TorusGeometry(1,.022,6,48))
  const wall=(key,make)=>{
   const start=land.children.length
   make()
   for(let i=start;i<land.children.length;i++)land.children[i].userData.wall=key
  }
  const beacon=(key,x,y,z)=>{
   box(land,iron,x,y-.46,z,.76,.86,.76,drum)
   box(land,bronze,x,y,z,1.02,.17,1.02,drum)
   for(let i=-1;i<=1;i++){
    const f=box(land,i?fire:gold,x+i*.19,y+.43,z,i?.17:.25,i?.78:1.33,.19,cone)
    f.rotation.z=-i*.28
   }
   const glow=halo(stage,0xff672b,x,y+.47,z,3.9)
   glow.userData.wall=key;lamps.push(glow)
  }
  function tower(x,z,h){
   for(let k=0;k<3;k++)box(land,k===2?bronze:iron,x,.16+.31*k,z,2.36-.25*k,.3,2.36-.25*k,drum)
   box(land,slate,x,.86+h*.5,z,1.67,h,1.67,drum)
   for(let j=0;j<8;j++){
    const a=j*PI/4
    box(land,basalt,x+.78*sin(a),.86+h*.5,z+.78*cos(a),.18,h,.18).rotation.y=a
   }
   for(const y of [1.18,2.08,h+.3,h+.72])box(land,bronze,x,y,z,1.88,.14,1.88,drum)
   for(let j=0;j<3;j++)box(land,j===1?slate:iron,x,h+1+j*.35,z,2.02+j*.38,.38,2.02+j*.38)
   box(land,bronze,x,h+1.98,z,2.88,.13,2.88)
   box(land,basalt,x,h+2.59,z,1.64,1.16,1.64,drum)
   box(land,iron,x,h+3.78,z,1.35,1.63,1.35,cone)
   box(land,gold,x,h+4.66,z,.105,.56,.105,rock)
  }
  // Thin curb and brass inlay mark the actual stop around the entire court.
  for(const s of [-1,1]){
   box(land,basalt,s*21.78,.18,0,1.02,.36,85)
   box(land,bronze,s*21.29,.38,0,.085,.055,84)
   box(land,fire,s*21.11,.016,0,.078,.02,84)
   box(land,basalt,0,.18,s*42.55,43,.36,1.1)
   box(land,bronze,0,.38,s*42.02,43,.055,.096)
   box(land,fire,0,.018,s*41.91,42,.018,.075)
   const key=s<0?'west':'east'
   wall(key,()=>{
    for(let j=-4;j<=4;j++){
     const z=j*10
     tower(s*22.92,z,j%2?8.5:10.35)
     beacon(key,s*21.72,1.38,z)
     if(j===4)continue
     box(land,basalt,s*23.5,2.59,z+5,1,5.16,10)
     for(let k=0;k<4;k++){
      box(land,iron,s*22.9,2.64,z+2+k*2,.22,4.83,1.81)
      box(land,slate,s*23.44,5.72,z+2+k*2,1.34,1.05,1.05)
     }
     for(const y of [.72,4.78,5.19])box(land,bronze,s*22.85,y,z+5,.17,.12,8.55)
     for(let k=-3;k<=3;k++){
      const arch=box(land,slate,s*23,7.98-k*k*.24,z+5+1.21*k,1.1,.58,1.77)
      arch.rotation.x=k*.31
     }
     // Tapered crimson standards with gilt tips and a raised diamond.
     box(land,red,s*22.37,5.19,z+5,.12,5.41,2.21)
     box(land,red,s*22.38,2.38,z+5,.092,.93,1.09,rock)
     box(land,bronze,s*22.24,5.26,z+5,.14,1.24,1.24).rotation.x=PI/4
     box(land,iron,s*22.15,5.26,z+5,.12,.86,.86).rotation.x=PI/4
     box(land,fire,s*22.06,5.26,z+5,.13,.53,.21,rock)
     for(const d of [-1,1])box(land,bronze,s*22.28,5.19,z+5+d*.98,.091,5.43,.066)
    }
   })
  }
  for(const s of [-1,1]){
   const key=s<0?'north':'south',z=s*43.68
   wall(key,()=>{
    box(land,basalt,0,3,z,47,6,1.08)
    for(let i=-3;i<=3;i++)if(i){
     tower(i*6.4,z,13-Math.abs(i)*1.4)
     beacon(key,i*6.4,s<0?2.04:1.29,s*42.36)
     box(land,bronze,i*6.4,6.17,z,6.35,.24,1.22)
     box(land,red,i*6.4,6.13,z-s*1.02,1.37,5.25,.14)
     box(land,bronze,i*6.4,6.26,z-s*1.13,.73,.73,.06).rotation.z=.785
    }
    // Stepped sanctuary, relief arches and a suspended eclipse disk.
    for(let j=0;j<6;j++){
     box(land,j%2?slate:iron,0,7.1+j*1.49,z,12-.83*j,1.5,2)
     box(land,bronze,0,7.82+j*1.49,z,12.53-.83*j,.16,2.19)
    }
    for(let i=-1;i<=1;i+=2){
     box(land,iron,i*4.7,6,z-s*.97,.57,12,.68)
     const spire=box(land,iron,i*4.7,14.15,z,.93,6.4,1.1,cone)
     spire.rotation.z=-i*.17
     box(land,bronze,i*4.05,4.35,z-s*.94,.23,8.7,.34)
     beacon(key,i*3.82,1.54,s*42.39)
    }
    for(let k=-6;k<=6;k++){
     const a=k*PI/13
     box(land,slate,4.2*sin(a),6+4.7*cos(a),z-s*1.03,1,1.26,.45).rotation.z=-a
    }
    const y=10.45
    for(const rad of [2.65,3.27,3.53])box(land,rad<3?gold:bronze,0,y,z-s*1.39,rad,rad,rad,hoop)
    for(let j=0;j<24;j++){
     const a=j*TAU/24
     box(land,j%3?bronze:fire,3.03*cos(a),y+3.03*sin(a),z-s*1.42,.31,.097,.12,rock).rotation.z=a
    }
    box(land,iron,0,y,z-s*1.21,2.57,2.57,.23,globe)
    box(land,bronze,0,y,z-s*1.5,1.29,1.29,.14).rotation.z=PI/4
    box(land,red,0,y,z-s*1.6,1.06,1.06,.13).rotation.z=PI/4
    box(land,fire,0,y,z-s*1.8,.43,.96,.24,rock)
    halo(stage,0xff4018,0,y,z-s*2,5.7).userData.wall=key
   })
  }
  // Distant relief is beyond the furthest combat camera.
  for(let j=0;j<76;j++){
   const a=j*2.399,d=77+rnd()*13,h=15+rnd()*28
   box(land,0x291f3e,sin(a)*d,-3,cos(a)*d,7+rnd()*9,h,6+rnd()*8,rock).rotation.y=rnd()*PI
  }
 },
 weather(){
  const pulse=.5+.5*sin(t*1.7)
  light.intensity=3.74+pulse*.28
  const p=cam.position
  const cut={east:p.x>20.9,west:p.x< -20.9,north:p.z< -41.72,south:p.z>41.72}
  for(const o of stage.children)if(o.userData.wall)o.visible=!cut[o.userData.wall]
  for(const o of veils){o.material.color.set(0xd58386);o.material.opacity=.022}
 }
}

// Chapter 10: independent two-gate progression. All legacy puzzle methods are retained.
const gates={
 root:null,sections:[],stageNo:0,inside:false,onCross:null,
 reset(){
  if(place===9)this.clearPuzzle()
  if(this.root){this.root.traverse(o=>{if(o.userData.gateMaterial)o.material.dispose()});this.root.parent?.remove(this.root)}
  this.root=null;this.sections=[];this.stageNo=0;this.inside=false
 },
 build(parent){
  if(this.root?.parent===parent)return
  this.root=group(parent)
  this.sections=[this.make(0,1),this.make(-20,2)]
 },
 make(z,n){
  const node=group(this.root,0,0,z),frame=group(node),doors=group(node)
  const stone=0x30272f,iron=0x20181e,bronze=0xbe7937,accent=0x96301c
  // Continuous barrier and imposing central door. Lower outer walls keep the playable route readable.
  for(const side of [-1,1]){
   box(frame,stone,side*13.5,1.55,0,18,3.1,1.15)
   box(frame,iron,side*13.5,3.18,0,18,.38,1.42)
   for(let i=0;i<6;i++){
    const x=side*(5.65+i*3.05)
    box(frame,iron,x,1.9,.68,.82,3.8,.52)
    box(frame,bronze,x,3.54,.69,.96,.15,.6)
    box(frame,accent,x,2.24,.98,.22,1.65,.08)
   }
   box(frame,stone,side*4.65,3.4,0,1.35,6.8,1.6)
   box(frame,bronze,side*4.65,5.87,.15,1.56,.23,1.82)
   box(frame,iron,side*4.65,6.34,0,1.95,.7,2.1)
   for(let j=0;j<3;j++)box(frame,bronze,side*4.65,.45+.25*j,.84,1.53,.08,.08)
   const wing=group(doors,side*2.05,0,0)
   box(wing,iron,0,2.76,0,4.1,5.54,.72)
   for(let j=0;j<7;j++){
    box(wing,stone,(j-3)*.57,2.76,.41,.51,5.18,.13)
    box(wing,accent,(j-3)*.57,2.76,.491,.038,4.93,.025)
   }
   for(let h of [.31,1.07,4.66,5.18])box(wing,bronze,0,h,.53,4.02,.12,.09)
   for(let h of [1.02,2.78,4.57])for(const dx of [-1.65,1.65])box(wing,bronze,dx,h,.60,.18,.18,.17,rock)
   box(wing,bronze,-side*1.57,2.75,.61,.38,.38,.16,rock)
   packDetails(wing)
  }
  box(frame,iron,0,6.76,0,10.7,.72,1.9)
  box(frame,bronze,0,6.5,.96,10.4,.13,.12)
  box(frame,stone,0,7.31,0,3.5,.55,1.85)
  for(let i=0;i<12;i++)box(frame,accent,(i-5.5)*.72,6.78,.97,.33,.22,.1)
  packDetails(frame)
  const specs=n===1?[
   ['☾ चंद्र',0x8fdfff,-6,.28,4.5],['☀ सूर्य',0xffbc49,0,.28,7],['ϟ वज्र',0xd59aff,6,.28,4.5]
  ]:[
   ['चंद्र',0x69e4ff,-5.35,5.1,.62],['सूर्य',0xffac1c,.65,8.4,.48],['वज्र',0xc494ff,6.85,3.7,1.5]
  ]
  const stones=specs.map(([name,col,x,y,gz],id)=>{
   const root=group(node,x,y,gz)
   if(n===1){
    box(root,iron,0,-.16,0,2.6,.28,2.6,rock)
    box(root,bronze,0,-.045,0,1.96,.08,1.96,rock)
   }else{
    box(root,iron,0,-.65,-.38,1.22,.28,.92,rock)
    box(root,bronze,0,-.56,-.29,1.1,.13,.73,rock)
   }
   const gem=group(root,0,n===1?.26:0,0)
   const gemMat=new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.75,metalness:.28,roughness:.28,flatShading:true})
   for(const side of [-1,1]){
    const facet=box(gem,col,0,side*(n===1?.19:.53),0,n===1?.54:.74,n===1?.4:1.1,n===1?.54:.74,cone)
    facet.material=gemMat;facet.rotation.x=side<0?PI:0
    if(side===1)facet.userData.gateMaterial=true
   }
   const h=halo(gem,col,0,0,0,n===1?1.9:3.15)
   const p=root.getWorldPosition(new V)
   return {name,id,col,root,p,body:root,gem,crystal:true,label:null,hit:false,halo:h,baseY:gem.position.y}
  })
  return {z,node,doors,stones,opened:false,open:0,contact:-1,volley:false}
 },
 start(w){
  if(w!==1&&w!==2)return
  const s=this.sections[w-1];if(!s)return
  this.stageNo=w;this.inside=true
  puzzle.active=true;puzzle.count=0;puzzle.stones=s.stones;puzzle.opening=0;puzzle.preview=true;puzzle.view=0
  for(const st of s.stones){st.label?.remove();st.label=makeLabel('crystalName')}
  orbit.yaw=orbit.pitch=0
  $('sequence').hidden=false;notice=0
  $('hud').classList.add('gemLesson')
  say(w===1?'चंद्र → सूर्य → वज्र  ◆  क्रम से मुहर पर चलें':'धनुष दबाकर तीन अग्नि बाण चलाएँ',4)
 },
 bound(p){
  // Keep actors on the correct side until the entire doorway opens.
  if(wave<1||wave>2)return
  const s=this.sections[wave-1];if(!s)return
  if(!s.opened||Math.abs(p.x)>3.55)p.z=Math.max(p.z,s.z+.8)
  // No backtracking through the previous encounter after crossing the first gate.
  if(wave===2)p.z=Math.min(p.z,-1.15)
 },
 clearPuzzle(){
  for(const s of this.sections)for(const st of s.stones){st.label?.remove();st.label=null}
  if(puzzle.active&&place===9){
   puzzle.active=false;puzzle.count=0;puzzle.stones=[];puzzle.preview=false;puzzle.view=0
   $('hud').classList.remove('gemLesson');$('sequence').hidden=true
   $('fire').classList.remove('teach','releaseNow')
  }
  this.inside=false;this.stageNo=0
 },
 current(){return this.sections[this.stageNo-1]},
 step(dt){
  const s=this.current();if(!s)return
  const p=hero.p,w=this.stageNo
  const move=input().lengthSq()>.001||dash>0||orbit.id!==null||orbit.yaw||orbit.pitch
  if(puzzle.preview&&move)puzzle.preview=false
  puzzle.view=clamp(puzzle.view+dt*(puzzle.preview?2.6:-2.6),0,1)
  for(const st of s.stones){if(st.gem.visible){st.gem.rotation.y+=dt*1.25;st.gem.position.y=st.baseY+.08*sin(t*2.2+st.id)}}
  if(w===1&&!s.opened&&puzzle.count<3){
   const st=s.stones.find(g=>Math.hypot(p.x-g.p.x,p.z-g.p.z)<1.35)
   if(!st)s.contact=-1
   else if(st.id!==s.contact){
    s.contact=st.id
    if(st.id===puzzle.count){
     st.hit=true;st.gem.visible=false;puzzle.count++;ripple(st.p,st.col,2.25,.48);sparks(st.p,'#ffda79',10);tone(300+st.id*180,800+st.id*140,.33)
     say(puzzle.count===3?'मुहरें पूरी  ◆  फाटक खुल रहा है':'अगली मुहर पर जाएँ',2)
    }else if(!st.hit){
     puzzle.count=0;s.stones.forEach(g=>{g.hit=false;g.gem.visible=true})
     say('गलत क्रम! पहले चंद्र, फिर सूर्य और वज्र',2.4);tone(195,100,.26)
    }
   }
  }
  this.unlock(dt)
  if(s.opened&&p.z<s.z-.7){
   // Once safely through the doorway, remove the passed wall from the camera path.
   s.node.visible=false;this.clearPuzzle();waitWave=0;this.onCross?.(w);return
  }
 },
 targets(){return this.stageNo===2&&puzzle.active&&puzzle.count<3?this.current().stones:null},
 volley(){
  const s=this.current()
  if(this.stageNo!==2||!s||puzzle.count===3)return null
  s.volley=true;puzzle.preview=true;puzzle.view=1;orbit.yaw=orbit.pitch=0
  return [...s.stones].sort((a,b)=>a.p.x-b.p.x)
 },
 strike(st,point){
  const s=this.current()
  if(this.stageNo!==2||!s?.volley||!agni.active||!s.stones.includes(st)||st.hit)return
  st.hit=true;st.gem.visible=false;puzzle.count++
  // Each fire arrow destroys its own elevated crystal only once.
  effect(halo(scene,st.col,point.x,point.y,point.z,5),.32)
  for(let i=0;i<12;i++){
   const a=i*2.4,shard=box(scene,st.col,point.x,point.y,point.z,.14,.36,.14,rock)
   shard.rotation.set(a,i,.8);effect(shard,.56,new V(3.5*cos(a),2+(i%4)*.8,3.5*sin(a)))
  }
  tone(610+st.id*180,1300,.24,.16)
  if(puzzle.count===3){s.volley=false;thump();say('तीनों निशाने टूटे  ◆  फाटक खुल रहा है',3)}
 },
 unlock(dt){
  const s=this.current();if(!s||puzzle.count!==3||s.opened)return
  if(!s.open){thump();hiss(520,60,1.3,.35);ripple(new V(0,.05,s.z),0xff8d3c,5,.75)}
  s.open=Math.min(1,s.open+dt/1.5);puzzle.opening=s.open
  const u=ease(s.open)
  for(const [i,wing] of s.doors.children.entries())wing.position.x=(i===0?-1:1)*(2.05+4.2*u)
  if(s.open===1){s.opened=true;say('फाटक पार करें ↑',4)}
 },
 frame(blend){
  const s=this.current();if(!s||blend<=0)return
  const p=hero.p,aim=new V(0,this.stageNo===2?3.6:1.7,s.z+2.4)
  const b=new V(0,.33,.944).normalize()
  let d=12
  for(const v of [p,...s.stones.map(x=>x.gem.getWorldPosition(new V)),new V(0,7.3,s.z)]){
   const o=v.clone().sub(aim)
   d=Math.max(d,o.dot(b)+Math.max((Math.abs(o.x)+1.3)/(.37*cam.aspect),(Math.abs(o.y*b.z-o.z*b.y)+1.4)/.34))
  }
  const look=cam.getWorldDirection(new V).multiplyScalar(7).add(cam.position)
  cam.position.lerp(aim.clone().addScaledVector(b,d),blend);cam.lookAt(look.lerp(aim,blend))
 },
 labels(){
  const s=this.current();if(!s||!puzzle.active)return
  const guide=$('sequence'),done=puzzle.count===3,hold=this.stageNo===2&&!done&&archery.drawing,ready=hold&&archery.redReady
  const hint=done?s.opened?'फाटक पार करें ↑':'फाटक खुल रहा है…':this.stageNo===1?'चंद्र → सूर्य → वज्र':ready?'अब छोड़ें!':hold?'दबाए रखें…':(handheld?'धनुष':'K')+' दबाए रखें'
  const sub=done?'':this.stageNo===1?'क्रम से मुहर पर चलें · '+puzzle.count+'/3':ready?'तीन बाण तैयार हैं':'तीनों लाल बाण दिखें, फिर छोड़ें'
  guide.firstElementChild.textContent=hint;guide.lastElementChild.textContent=sub
  guide.style.setProperty('--progress',100*(this.stageNo===1?puzzle.count/3:clamp(hold?archery.age/CHARGE_TIMING.agni:0,0,1))+'%')
  guide.classList.toggle('readyShot',!!ready)
  $('fire').classList.toggle('teach',this.stageNo===2&&!done)
  $('fire').classList.toggle('releaseNow',!!ready)
  for(const st of s.stones){
   if(!st.label)continue;st.label.hidden=st.hit
   if(st.hit)continue
   let [x,y,behind]=project(st.gem.getWorldPosition(new V),this.stageNo===2?.82:.68)
   st.label.textContent=(this.stageNo===1&&st.id===puzzle.count?'◎ ':'')+st.name
   st.label.style.color=st.id===puzzle.count||this.stageNo===2?'#ffdc79':'#fff'
   locate(st.label,clamp(x,44,innerWidth-44),clamp(behind?innerHeight*.55:y,78,innerHeight*.72))
  }
 },
 install(){
  const wrap=(name,fn)=>{
   const saved=puzzle[name]
   puzzle[name]=function(...a){return place!==9?saved.apply(this,a):fn(...a)}
  }
  wrap('clear',()=>this.clearPuzzle())
  wrap('step',dt=>this.step(dt))
  wrap('labels',()=>this.labels())
  wrap('frame',blend=>this.frame(blend))
  wrap('unlock',dt=>this.unlock(dt))
  wrap('volley',()=>this.volley())
  wrap('strike',(s,p)=>this.strike(s,p))
  // Lesser attacks never break the three high crystals, and the ground runes are only activated on foot.
  wrap('target',()=>null)
  wrap('break',()=>{})
 }
}

