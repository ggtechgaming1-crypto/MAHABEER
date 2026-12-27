
function flowCoat(h,motion,twist,travel=0){
 for(let {mesh,s} of h.coat){
  const pos=mesh.geometry.attributes.position
  for(let i=0;i<=19;i++){
   let u=i/19,billow=sin(u*4.2-4*t+s)*.053+sin(u*7.6-6.3*t)*u*u*(.013+.047*motion),flutter=travel*u*u*(.32+.08*s*sin(veerGait.phase*TAU-u*2.1))
   for(let k=0;k<=12;k++){
    let band=k/12
    let flare=(.304+.276*u+.16*motion*u)*band
    let x=s*(.045*u+flare+flutter)+u*billow-(.26-.18*travel)*u*u+.39*twist*u
    let y=.087-u*(1.06-.201*band+.11*s)+u*u*(billow+.34*motion)+.35*flutter
    let z=.274-.115*band*band+u*(.4+motion*.78-.27*travel+.065*Math.sin(t*5+s))+billow*u
    pos.setXYZ(i*13+k,x,y,z+.049*sin(band*15+.72*u)*(.35+.65*u))
   }
  }
  pos.needsUpdate=true;if(!intermediatePose)mesh.geometry.computeVertexNormals()
 }
}
const ease=x=>{x=T.MathUtils.clamp(x,0,1);return x*x*(3-2*x)}
let combo=0,chain=0,duration=1,impact=true,shake=0,run=0,stride=0
// Motion keys: time, hip turn, torso twist, forward lean, shoulder lift,
// elbow flexion, arm sweep, blade azimuth/elevation, crouch, jump, side lean.
const rest=[0,0,0,0,.12,.59,0,.96,.58,0,0,0]
const motionKeys=[
 [],
 [ // Right shoulder to left hip.
  [.19,-.28,-.52,.065,1.32,.78,-.68,1.83,.85,.11,0,.12],
  [.43,.08,.05,.18,1.38,.18,.15,0,.06,.078,0,-.06],
  [.69,.54,.67,.22,.78,.39,.55,-1.62,-.38,.18,0,-.19],
  [1,.43,.43,.12,.64,.54,.51,-1.23,-.32,.115,0,-.12]],
 [ // Reverse low-to-high launcher.
  [.17,.37,.57,.29,.37,.38,.81,-1.58,-.39,.27,0,-.23],
  [.43,.03,-.02,.07,1.14,.23,.12,-.02,.08,.13,0,.01],
  [.72,-.45,-.51,-.15,2.05,.31,-.55,1.21,1.05,.01,.235,.19],
  [1,-.36,-.33,-.068,1.46,.62,-.38,1.38,.82,.046,.056,.11]],
 [ // Full-body pivot with the blade extended at hip level.
  [.16,-.55,-.32,.17,.94,.35,-.78,2.03,.15,.19,0,.05],
  [.43,.01,.14,.15,1.18,.14,.26,0,.09,.12,.06,-.09],
  [.78,3.96,.53,.11,1.21,.17,-.46,-4.48,.12,.04,.19,-.15],
  [1,5.93,.22,.05,1.52,.54,-.34,-5.94,.95,.065,.14,.07]],
 [ // Tucked leap into a plunging cut.
  [.27,-.22,-.46,-.26,2.36,.89,-.28,.46,1.93,.034,.94,.095],
  [.44,-.06,-.18,.01,2.21,.41,.06,.22,1.07,.038,.68,.09],
  [.61,.19,.34,.43,1.43,.16,.36,-.09,-.32,.27,0,-.11],
  [.74,.28,.46,.51,1.35,.31,.24,-.27,-.32,.31,0,-.13],
  [1,.34,.49,.24,.99,.61,.51,-1.29,-.19,.215,0,-.08]],
 [ // Reverse spiral, a low sweep followed by a rising second edge.
  [.15,.74,.5,.17,.94,.5,.65,-1.92,-.28,.195,0,-.18],
  [.33,.06,-.09,.12,1.27,.18,.21,0,-.12,.125,.02,.03],
  [.52,-2.94,-.25,.16,1.25,.22,-.48,3.42,.18,.055,.37,.16],
  [.71,-6.22,-.15,.1,1.55,.18,.11,6.28,.18,.088,.13,.05],
  [.85,-6.77,-.46,.24,1.21,.35,-.56,7.94,.04,.215,0,.12],
  [1,-6.48,-.19,.06,.78,.56,-.35,7.59,.48,.064,0,.06]],
 [ // Thunder: raise the blade to receive the bolt, then drive it into the earth.
  [.19,-.29,-.33,-.15,2.61,.59,-.28,.36,1.47,.03,.12,.11],
  [.30,-.19,-.21,-.19,2.79,.18,-.36,.22,1.54,.02,.2,.14],
  [.44,.05,.15,.11,1.66,.2,.1,.02,.54,.11,.12,.03],
  [.54,.25,.39,.49,1.32,.21,.29,-.24,-.43,.28,0,-.18],
  [.75,.28,.4,.47,1.25,.41,.31,-.47,-.34,.28,0,-.14],
  [1,0,0,0,.12,.59,0,.96,.58,0,0,0]],
 [ // Vayu: planted left wind-up, fast rightward hip/shoulder pivot.
  [.12,.36,.50,.19,1.46,.80,.86,-1.34,.12,.29,0,-.15],
  [.24,.27,.36,.24,1.53,.66,.71,-1.18,.10,.29,0,-.09],
  [.43,.09,.13,.32,1.58,.39,.23,-.32,.15,.27,0,.03],
  [.59,-.30,-.36,.24,1.48,.18,-.57,1.05,.16,.22,0,.13],
  [.72,-.49,-.56,.19,1.26,.24,-.84,1.45,.20,.20,0,.16],
  [.84,-.41,-.42,.17,1.13,.44,-.7,1.23,.24,.16,0,.12],
  [1,0,0,0,.12,.59,0,.96,.58,0,0,0]],
 [ // Fire: bring the charged edge up before a two-footed downward strike.
  [.18,-.34,-.54,-.16,2.53,.68,-.58,1.18,1.53,.19,0,.15],
  [.31,-.21,-.32,-.08,2.61,.42,-.24,.36,1.33,.09,0,.08],
  [.43,.18,.21,.36,1.35,.16,.19,-.05,-.21,.28,0,-.1],
  [.57,.36,.44,.48,1.09,.25,.46,-.59,-.54,.39,0,-.2],
  [1,.29,.36,.14,.78,.48,.36,-1.12,-.22,.14,0,-.09]]
]
let move=0,sourcePose=rest,currentPose=rest
const trailPath=[]
function startMotion(index){
 move=index
 sourcePose=currentPose.slice()
 // A spin can end at any full turn. Start the next wind-up along the shortest arc.
 for(const i of [1,7]){
  const diff=motionKeys[index][0][i]-sourcePose[i]
  sourcePose[i]+=Math.round(diff/TAU)*TAU
 }
 sourcePose[0]=0
}
function motionAt(phase){
 if(!move)return rest
 const keys=motionKeys[move]
 let a=sourcePose
 for(let i=0;i<keys.length;i++){
  const b=keys[i]
  if(phase>b[0]){a=b;continue}
  const prev=i?keys[i-2]||sourcePose:a,next=keys[i+1]||b
  const span=b[0]-a[0],f=clamp((phase-a[0])/span,0,1)
  // Hermite interpolation keeps speed through the impact instead of stopping there.
  return b.map((v,j)=>{
   const m0=i?(v-prev[j])*span/(b[0]-prev[0]):0
   const m1=next===b?0:(next[j]-a[j])*span/(next[0]-a[0])
   return a[j]+(v-a[j])*ease(f)+f*(1-f)*((1-f)*m0-f*m1)
  })
 }
 const end=keys[keys.length-1],blend=ease((phase-1)*1.7)
 return rest.map((v,i)=>{
  if(i===1||i===7)v+=TAU*Math.round((end[i]-v)/TAU)
  return end[i]+(v-end[i])*blend
 })
}
function resetMotion(){
 windArt?.reset()
 move=0;sourcePose=currentPose=rest;trailPath.length=0
 for(const mesh of hero.trail)mesh.visible=false
}
function mountWeapon(weapon,socket){
 if(weapon.parent===socket)return
 socket.add(weapon)
 weapon.position.set(0,0,0)
 weapon.quaternion.identity()
}
// The scarf has a fixed closed cross section. Differentiate the strip
// directly using its two neighbours in each direction. No per-frame
// triangle traversal, scratch vectors or normal-buffer clearing.
function stoleNormals(geometry,cols){
 const p=geometry.attributes.position.array,normal=geometry.attributes.normal
 const n=normal.array,width=3*cols,end=p.length-width
 for(let row=0;row<=end;row+=width){
  const back=row===0?0:width,forward=row===end?0:width
  for(let k=0;k<width;k+=3){
   const i=row+k,left=k===0?i+width-3:i-3,right=k===width-3?row:i+3
   const ax=p[right]-p[left],ay=p[right+1]-p[left+1],az=p[right+2]-p[left+2]
   const bx=p[i+forward]-p[i-back],by=p[i+forward+1]-p[i-back+1],bz=p[i+forward+2]-p[i-back+2]
   const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx
   const scale=1/Math.sqrt(x*x+y*y+z*z+1e-20)
   n[i]=x*scale;n[i+1]=y*scale;n[i+2]=z*scale
  }
 }
 normal.needsUpdate=true
}
// Small final slide into the keeper is visual only. Detach immediately on input.
function equip(weapon,hand,socket,held){
 if(held){mountWeapon(weapon,hand);return}
 if(weapon.parent!==socket){
  mountWeapon(weapon,socket)
  weapon.userData.seatTime=t
 }
 const start=weapon.userData.seatTime
 if(start!==undefined){
  const q=1-ease((t-start)/.135)
  weapon.position.y=-.055*q
  if(q===0)delete weapon.userData.seatTime
 }
}
function pose(gait=false){
 if(hero.rollPivot)tumble.clear(hero)
 const h=hero
 h.left.shoulder.position.set(-.39,.571,0);h.right.shoulder.position.set(.39,.571,0);
 const phase=move===6?thunder.age/.84:1-swing/duration
 windArt?.rig(h,phase)
 currentPose=motionAt(phase)
 const [,hip,twist,lean,raise,bend,sweep,angle,pitch,crouch,lift,roll]=currentPose
 const leap=Math.max(0,lift)
 const weight=move?ease(phase/.15)*(1-ease((phase-1)*1.7)):0
 const breath=sin(t*3),bob=run*Math.abs(sin(stride))
 const turn=hip+twist
 h.body.position.y=leap
 h.chest.rotation.set(-.5*sprint-.2*run-lean,turn,.045*run*sin(stride)+roll,'YXZ')
 const travel=gait?ease(veerGait.weight)*(.29+.71*veerGait.drive):0
 flowCoat(h,gait?travel:Math.max(run,sprint,leap),weight*sin(turn)-(gait?veerGait.bank*travel*.65:0),travel)
 h.chest.position.set(.16*roll,1.34-.18*sprint+.018*breath+.052*bob-crouch,-.11*weight-.14*lean)
 h.head.rotation.set(.51*lean-.14*leap,place<0?-.77+.11*sin(t*1.6):-.52*sin(turn)+.07*sin(t*1.6),0)
 h.head.userData.speak(0)
 film.pose(h)
 if(!gait)h.legs.forEach(({thigh,knee,s},i)=>{
  let step=stride+i*PI
  const side=weight*s
  const flex=Math.max(0,crouch)*1.52
  thigh.position.set(s*(.153+.057*weight),1.305-crouch-.18*sprint,s*(.046+.135*weight)).applyAxisAngle(up,hip)
  thigh.rotation.set(.145+run*.68*sin(step)+flex+.32*sprint+leap*(i?1.01:.29)+.135*side,hip+s*.16*weight,s*(.114+.18*weight),'YXZ')
  knee.rotation.x=-.27-run*.78*Math.max(0,cos(step))-flex*2-leap*(i?1.35:.98)-.47*sprint
 })
 // Both root sections lie inside the collar. Ease into free motion only
 // after clearing the left shoulder and the high limb of the bow.
 if(!intermediatePose)for(let j=0;j<h.tails.length;j++){
  const panel=h.tails[j],attr=panel.geometry.attributes.position,section=panel.userData.section
  for(let i=0;i<=24;i++){
   const u=i/24,seat=ease(u/.195),loose=ease((u-.105)/.37)
   const width=(.044+.049*seat)*(1-.72*u)*(1-.36*j)
   const phase=8*u-t*4+j,lag=weight*sin(turn-u)+travel*(.2*sin(veerGait.phase*TAU-u*3)-.5*veerGait.bank)
   const trail=u*(1.68-j*.49)*(1-.48*travel)
   const x=-.116-.135*seat-trail+loose*u*.22*lag
   const y=.742+.092*seat+.083*ease(u/.049)*(1-ease((u-.05)/.126))-j*.04-u*(.315+j*.46)+loose*u*(sin(phase)*.107+.03*sin(9*t-13*u+j)+.24*run+.3*leap)
   const z=.131+.314*ease(u/.116)+.018*j+u*(.28+.78*travel)+loose*(.081*sin(6*u-3*t)-.21*lag*u)
   const twist=.22*seat+loose*(.36*sin(phase*.79)+lag*.17),c=cos(twist),s=sin(twist)
   for(let k=0;k<section.length;k++){
    const across=section[k].edge*width,fold=section[k].depth*(1-.43*u)
    attr.setXYZ(i*section.length+k,x+across*.19,y+c*across-s*fold,z+s*across+c*fold)
   }
  }
  attr.needsUpdate=true
  stoleNormals(panel.geometry,section.length)
 }
 const swordOut=swing>0||thunder.posing||arsenal.wait>0||arsenal.held
 const bowOut=rain.casting||archery.drawing||archery.follow>0||shot>0
 const strideArm=run*.53*sin(stride)
 // Bow IK twists all three elbow axes. Rebuild the neutral rotation before each pose.
 h.left.shoulder.rotation.set(.07+strideArm-weight*(.44+sin(turn)*.48),0,-.22-weight*.51)
 h.left.elbow.rotation.set(.28+.43*run,0,0)
 if(swordOut){
  h.right.shoulder.rotation.set(raise-strideArm*(1-weight),sweep,.275*(1-weight)+weight*.1,'YXZ')
  h.right.elbow.rotation.set(bend,0,0)
 }else{
  h.right.shoulder.rotation.set(.07-strideArm,0,.22)
  h.right.elbow.rotation.set(.28+.43*run,0,0)
 }
 equip(h.blade,h.right.hand,h.swordMount,swordOut)
 equip(h.bow,h.left.hand,h.bowMount,bowOut)
 if(!bowOut)h.arrow.visible=false
 if(swordOut){
  const inv=h.right.hand.getWorldQuaternion(new T.Quaternion()).invert().multiply(h.body.getWorldQuaternion(new T.Quaternion()))
  h.blade.quaternion.setFromEuler(new T.Euler(pitch+.04*breath*(1-weight)-PI/2,-angle,.38*roll,'YXZ')).premultiply(inv)
 }
 contact.pose(h,phase,swordOut,bowOut);archery.pose(h);chargedPose(h)
 // Rest alignment: bring the middle elbow toward the torso and keep
 // the forearm nearly vertical, matching the edited standing reference.
 // Fade this change out fully before ordinary walking, and never affect weapons.
 if(!gait&&!swordOut&&!bowOut&&(!move||phase>=1.59)&&dash<=0&&!film.active&&!story.active&&!grabMove.active&&!agni.active&&!defeat.active){
  const relaxed=1-ease(clamp(run/.32,0,1));
  for(let i=0;i<2;i++){
   const side=i?1:-1,arm=i?h.right:h.left;
   arm.shoulder.rotation.z=T.MathUtils.lerp(arm.shoulder.rotation.z,side*.076,relaxed);
   arm.elbow.rotation.z-=side*.105*relaxed;
   arm.shoulder.rotation.x-=relaxed*(.115+.008*breath);
   arm.elbow.rotation.x-=relaxed*(.048-.013*side);
  }
  if(state==='play'){
   // Small contrapposto with a quiet sternum. Never translate the root.
   const shift=(.011+.004*sin(t*1.45))*relaxed;
   h.chest.position.x+=shift;h.chest.position.y-=.011*breath*relaxed;
   h.chest.rotation.z-=shift*.74;
   for(const leg of h.legs){
    leg.thigh.position.x+=shift;
    leg.thigh.rotation.z-=shift*.87;
    leg.thigh.rotation.x-=.018*leg.s*relaxed;
    leg.knee.rotation.x+=.036*leg.s*relaxed;
   }
  }
 }
 if(gait)veerGait.pose(h,bowOut)
 else{
  if(swordOut&&dash<=0&&state==='play'&&!story.active&&!film.active)veerGait.settleLegs(h)
  fitBoots(h)
 }
 windArt?.foot(h,phase)
 h.rack.rotation.x=-.055-.105*Math.max(run,sprint,leap)
 if(dash>0)tumble.pose(h)
 // Hand shapes are independent of the original sword/bow sockets.
 const handMode= dash>0?'open':run>.45?'run':'idle';
 const leftMode=bowOut?'bow':handMode;
 const rightMode=archery.drawing?'draw':archery.follow>0?'release':swordOut?'sword':handMode;
 // Keep weapon grips on their original path. Free hands follow the
 // forearm a fraction of a beat later, with relaxed fingers at low speed.
 if(gait&&!swordOut&&!bowOut&&!archery.drawing){
  const weight=ease(veerGait.weight),drive=veerGait.drive
  const lag=veerGait.handLag*weight
  for(let sign=-1;sign<=1;sign+=2){
   const hand=(sign<0?h.left:h.right).hand
   const tension=weight*(.24+.63*drive+.075*sign*lag+.05*veerGait.brake)
   mahaveerV10.setAnatomicalHand(hand,'stride',null,1,true,tension,sign*lag)
  }
  return
 }
 const runningWrist=0;
 if(!bowOut)mahaveerV10.setAnatomicalHand(h.left.hand,leftMode,null,1,true,runningWrist);
 if(!archery.drawing)mahaveerV10.setAnatomicalHand(h.right.hand,rightMode,swordOut?h.blade:null,1,true,runningWrist);
}
const edgePath=new T.CatmullRomCurve3([],false,'catmullrom')
const gripPath=new T.CatmullRomCurve3([],false,'catmullrom')
const trailTip=new V,trailGrip=new V,trailVertex=new V,trailInverse=new T.Matrix4()
// Sample the actual hand and tip in world space so a moving character leaves a curved wake.
function traceBlade(){
 const phase=move===6?thunder.age/.84:1-swing/duration
 const window=move===5?[.17,.865]:move===4?[.29,.66]:move===6?[.29,.59]:[.18,.76]
 const live=hero.blade.parent===hero.right.hand&&move&&phase>window[0]&&phase<window[1]
 if(live){
  const tip=hero.tip.getWorldPosition(new V),hand=hero.right.hand.getWorldPosition(new V)
  const last=trailPath[trailPath.length-1]
  // Don't bridge an abrupt retarget or a gap between two cuts.
  if(last&&(last.move!==move||last.tip.distanceToSquared(tip)>4))trailPath.length=0
  if(!trailPath.length||last.tip.distanceTo(tip)>.008)trailPath.push({tip,hand,time:gameTime,move})
 }
 const lifespan=move===8?.19:move===5||move===7?.168:move===6?.16:.137
 while(trailPath.length&&(gameTime-trailPath[0].time>lifespan||trailPath.length>33))trailPath.shift()
 const count=trailPath.length
 if(count<2){
  for(const mesh of hero.trail)mesh.visible=false
  return
 }
 // Fit smooth arcs to the samples, sharing the curve across all three glowing layers.
 edgePath.points.length=gripPath.points.length=count
 for(let i=0;i<count;i++){
  edgePath.points[i]=trailPath[i].tip
  gripPath.points[i]=trailPath[i].hand
 }
 const inv=trailInverse.copy(hero.body.matrixWorld).invert()
 const segments=Math.min(32,(count-1)*3)
 hero.trail.forEach((mesh,j)=>{
  mesh.visible=true
  mesh.geometry.setDrawRange(0,segments*6)
  mesh.material.color.set((move===8?[0xff2405,0xfff0a4,0xff8416]:move===7?[0xff9c27,0xfff0b5,0xffd34d]:move===5?[0x8c44ff,0xffffff,0x52faff]:[0x008aff,0xcfffff,0x4cfaff])[j])
  mesh.material.opacity=[.48,.97,.71][j]*(1-ease((gameTime-trailPath[count-1].time)/lifespan))
 })
 for(let i=0;i<=segments;i++){
  const u=i/segments,f=u*(count-1),a=Math.min(count-2,Math.floor(f))
  const time=T.MathUtils.lerp(trailPath[a].time,trailPath[a+1].time,f-a)
  const end=edgePath.getPoint(u,trailTip).applyMatrix4(inv)
  const dir=gripPath.getPoint(u,trailGrip).applyMatrix4(inv).sub(end).normalize()
  const width=ease(u)*(1-(gameTime-time)/lifespan)
  for(let j=0;j<hero.trail.length;j++){
   const attr=hero.trail[j].geometry.attributes.position
   const edge=trailVertex.copy(end).addScaledVector(dir,-[0,.012,.125][j])
   attr.setXYZ(i*2,edge.x,edge.y,edge.z)
   edge.addScaledVector(dir,width*[.95,.085,.024][j])
   attr.setXYZ(i*2+1,edge.x,edge.y,edge.z)
  }
 }
 for(const mesh of hero.trail)mesh.geometry.attributes.position.needsUpdate=true
}

// The arrow points down local -Z. Its origin is the nock on the string.
function legacyArrowModel(){

 const a=new T.Group
 box(a,'#ffe5ab',0,0,-.64,.024,.024,1.28)
 box(a,'#ffbc38',0,0,-1.31,.083,.21,.083,cone).rotation.x=-PI/2
 for(let i=0;i<3;i++){
  const fin=group(a);fin.rotation.z=i*TAU/3
  box(fin,0xc42c15,0,.029,-.124,.012,.058,.23).rotation.x=.15
 }
 return a
}

// Lightweight visual-only golden projectile shared by the normal and divine attacks.
function arrowModel(){
 const a=new T.Group
 const material=(color,metalness=.56,roughness=.28)=>new T.MeshStandardMaterial({color,metalness,roughness,emissive:0x000000,emissiveIntensity:0,side:T.DoubleSide})
 const gold=material(0xeabb47),point=material(0xffdd91,.51,.23),feather=material(0xe1ca89,.20,.64)
 for(const m of [gold,point,feather])m.userData.arrowBase=m.color.getHex()
 const o=(g,m,x,y,z)=>{const q=new T.Mesh(g,m);a.add(q);q.position.set(x,y,z);return q}
 const shaft=o(new T.CylinderGeometry(.009,.009,1.24,8),gold,0,0,-.62);shaft.rotation.x=Math.PI/2
 const head=o(new T.ConeGeometry(.037,.18,4),point,0,0,-1.30);head.rotation.x=-Math.PI/2
 for(const z of [-1.21,-.23,-.025]){
  const ring=o(new T.CylinderGeometry(.016,.016,.035,8),gold,0,0,z);ring.rotation.x=Math.PI/2
 }
 for(let i=0;i<3;i++){
  const f=new T.Shape([new T.Vector2(0,-.232),new T.Vector2(.041,-.178),new T.Vector2(.052,-.056),new T.Vector2(.016,-.014),new T.Vector2(0,-.025)])
  const vane=o(new T.ShapeGeometry(f),feather,0,0,0)
  vane.rotation.set(Math.PI/2,0,i*Math.PI*2/3,'ZYX')
 }
 a.name='MahaveerGoldenArrow';return a
}
function setGoldenArrowGlow(node,power,red=false){
 const seen=new Set();
 node.traverse(o=>{
  const m=o.material;if(!m||m.userData.arrowBase===undefined||seen.has(m))return;seen.add(m);
  m.color.setHex(m.userData.arrowBase);
  if(red)m.color.lerp(new T.Color(0xff4a16),power*.78);
  m.emissive.set(red?0xff3208:0xffb830);
  m.emissiveIntensity=power*(red?1.1:.78);
 })
}
// A narrow golden airflow effect follows only the divine arrow, not ordinary taps.
const divineSideWaveArt=(()=>{
 const material=new T.MeshBasicMaterial({color:0xffbe38,transparent:true,opacity:.60,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})
 const core=new T.MeshBasicMaterial({color:0xffffbb,transparent:true,opacity:.93,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})
 function shape(side,inner){
  const pts=[],ids=[],n=25
  for(let i=0;i<=n;i++){
   const u=i/n,k=Math.pow(Math.sin(Math.PI*u),.8),x=side*(.055+.24*k+.095*u),z=-1.36+2.2*u,w=(inner?.010:.045)*k
   pts.push(x-w,0,z,x+w,0,z)
   if(i<n){const j=i*2;ids.push(j,j+1,j+2,j+1,j+3,j+2)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(ids);return g
 }
 const meshes=[-1,1].flatMap(side=>[[shape(side,false),material],[shape(side,true),core]])
 const dustGeo=new T.BufferGeometry(),dustPositions=[];
 for(let i=0;i<40;i++){
  const u=(i*.61803398875)%1,theta=i*2.39996323,r=.13+.18*u;
  dustPositions.push(Math.cos(theta)*r,Math.sin(theta)*r,-1.16+2.04*u);
 }
 dustGeo.setAttribute('position',new T.Float32BufferAttribute(dustPositions,3));
 const dustMaterial=new T.PointsMaterial({color:0xffd47a,size:.035,transparent:true,opacity:.74,blending:T.AdditiveBlending,depthWrite:false,sizeAttenuation:true});
 return {add(flight){
  const wings=new T.Group();wings.name='DivyaBaanGoldenSideWaves';
  for(const [g,m] of meshes)wings.add(new T.Mesh(g,m))
  // Crossed ribbons remain readable from the high behind-the-back game camera.
  const cross=new T.Group();cross.rotation.z=Math.PI*.34;
  for(const [g,m] of meshes)cross.add(new T.Mesh(g,m))
  wings.add(cross);const dust=new T.Points(dustGeo,dustMaterial);dust.name='GoldenAirDust';wings.add(dust);flight.add(wings);return wings;
 }}
})()
const shaft=arrowModel(),specialShaft=legacyArrowModel(),chant=new Audio(media['brahma.wav'])
const divineFlightTemplate=arrowModel();setGoldenArrowGlow(divineFlightTemplate,1);
chant.preload='auto'
const sunDisk=texture(512,512,c=>{
 c.translate(256,256);c.strokeStyle='#ffcd49';c.lineWidth=3
 for(let r of [95,107,183,195,233]){
  c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()
 }
 for(let i=0;i<32;i++){
  c.rotate(PI/16);c.beginPath();c.moveTo(-15,113);c.lineTo(0,i%2?172:218);c.lineTo(15,113);c.stroke()
  c.fillStyle='#fffccc';c.fillRect(-2,224,4,22)
 }
})
function makeBow(mount){
 const bow=group(mount),cord=[],arrow=arrowModel()
 bow.add(arrow)
 arrow.userData.partners=[-1,1].map(side=>{
  const copy=shaft.clone();copy.visible=false;bow.add(copy)
  const mat=new T.MeshBasicMaterial({color:0xff4811})
  copy.traverse(o=>{if(o.isMesh)o.material=mat})
  halo(copy,0xff4209,0,0,-1.29,.92)
  return {copy,side}
 })
 // Approved slim gold bow with a dark wrapped grip. String endpoints are
 // kept at the original coordinates so the existing nock/hand animations align.
 const gripMat=new T.MeshStandardMaterial({color:0x2d2824,metalness:.04,roughness:.86})
 const bowGold=new T.MeshStandardMaterial({color:0xd8a548,metalness:.60,roughness:.28,emissive:0xf7bd47,emissiveIntensity:.065})
 const edgeGold=new T.MeshStandardMaterial({color:0xffdd88,metalness:.52,roughness:.23,emissive:0xffbb32,emissiveIntensity:.11})
 piece(bow,gripMat,new T.CylinderGeometry(.047,.046,.37,12))
 for(let i=0;i<8;i++){
  const wrap=piece(bow,gripMat,new T.TorusGeometry(.0475,.005,5,14),0,-.148+i*.041,0)
  wrap.rotation.x=Math.PI/2
 }
 for(let side of [-1,1]){
  const band=piece(bow,bowGold,new T.CylinderGeometry(.055,.055,.048,12),0,side*.19,0)
  const points=[[0,.17,0],[0,.32,-.03],[0,.46,-.12],[0,.67,-.045],[0,.88,.158],[0,1.04,.265],[0,1.13,.23]]
  const arc=new T.CatmullRomCurve3(points.map(([x,y,z])=>new V(x,y*side,z)))
  // Tapered, slightly flattened limb, two reflective golden edge strips.
  const n=32,radial=8,frames=arc.computeFrenetFrames(n,false),pos=[],uv=[],indices=[]
  for(let i=0;i<=n;i++){
   const u=i/n,p=arc.getPointAt(u)
   const w=.034+.019*Math.exp(-Math.pow((u-.24)/.19,2))-.024*u
   const depth=.025+.008*Math.exp(-Math.pow((u-.23)/.2,2))-.013*u
   for(let j=0;j<radial;j++){
    const theta=j/radial*Math.PI*2
    const v=p.clone().addScaledVector(frames.normals[i],Math.cos(theta)*w).addScaledVector(frames.binormals[i],Math.sin(theta)*depth)
    pos.push(v.x,v.y,v.z);uv.push(j/radial,u)
    if(i<n){const a=i*radial+j,b=i*radial+(j+1)%radial;indices.push(a,b,a+radial,b,b+radial,a+radial)}
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();piece(bow,bowGold,geo)
  for(const dir of [-1,1]){
   let pts=[]
   for(let i=0;i<=n;i++){
    const u=i/n,c=arc.getPointAt(u);const w=.034+.019*Math.exp(-Math.pow((u-.24)/.19,2))-.024*u
    pts.push(c.addScaledVector(frames.normals[i],dir*w*.98))
   }
   piece(bow,edgeGold,new T.TubeGeometry(new T.CatmullRomCurve3(pts),n,.0035,5,false))
  }
  // Decorative collar; delicate golden outline rather than bulky studs.
  const c=arc.getPointAt(.13);organic(bow,bowGold,c.x,c.y,c.z,.041,.065,.030)
  const bead=arc.getPointAt(.94);organic(bow,edgeGold,bead.x,bead.y,bead.z,.014,.023,.012)
  cord.push(box(bow,'#ffefbd',0,0,0,.0065,.0065,1))
 }
 const magic=group(bow,0,.07,-.38)
 const rune=piece(magic,new T.MeshBasicMaterial({map:sunDisk,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}),disk)
 rune.castShadow=rune.receiveShadow=false
 const fire=halo(magic,0xff9b14,0,0,0,1.65)
 fire.material=fire.material.clone()
 const sparks=new T.InstancedMesh(rock,new T.MeshBasicMaterial({color:0xffdd64}),60)
 magic.add(sparks);sparks.frustumCulled=false
 const glow=new T.PointLight(0xffac32,0,5,1.7);scene.add(glow)
 return {bow,arrow,cord,magic,rune,fire,sparks,glow}
}
// Two bone solve in chest coordinates. The elbow pole keeps the draw arm raised.
function reachHand(arm,point,pole,mix){
 const {shoulder,elbow}=arm,delta=point.clone().sub(shoulder.position)
 const d=clamp(delta.length(),.055,.805),axis=delta.normalize()
 const along=(d*d+.399**2-.407**2)/(2*d)
 const joint=pole.addScaledVector(axis,-axis.dot(pole)).normalize().multiplyScalar(Math.sqrt(Math.max(0,.399**2-along**2))).addScaledVector(axis,along)
 const down=new V(0,-1,0)
 const q=new T.Quaternion().setFromUnitVectors(down,joint.clone().normalize())
 const end=new T.Quaternion().setFromUnitVectors(down,axis.multiplyScalar(d).sub(joint).normalize())
 shoulder.quaternion.slerp(q,mix)
 elbow.quaternion.slerp(q.invert().multiply(end),mix)
}
const CHARGE_TIMING=Object.freeze({normal:.70,agni:1.40})
// Bow hold uses an independent half-speed animation clock; sword charges stay unchanged.
const BOW_HOLD_RATE=.5
const archery={
 pending:null,drawing:false,queued:false,age:0,spoken:false,follow:0,rehold:0,zoom:0,hold:.38,full:CHARGE_TIMING.normal,
 start(){
  // Queue continuous rapid-fire / re-hold if pressed during the brief release recoil!
  if(this.drawing&&!this.released)return
  if(this.drawing||shot>.06){this.queued=true;return}
  const keepZoom=this.zoom
  this.cancel()
  this.zoom=keepZoom;this.rehold=0;this.queued=false
  if(!impact)connectCut()
  swing=0;thunder.posing=false;resetMotion()
  this.drawing=true;this.released=this.redReady=false;this.started=performance.now()
  const target=nearest();if(target)face(hero,target.p)
 },
 cancel(){
  shot=0
  if(this.spoken)chant.pause()
  $('hud').classList.remove('aiming')
  this.focus=null;this.tripleView=false
  this.drawing=this.spoken=this.released=this.queued=false;this.age=this.follow=this.rehold=0
  $('summon').hidden=true
  $('fire').classList.remove('drawing')
  if(!film.active)hero.head.userData.speak(0)
 },
 release(){
  if(!this.drawing||state!=='play')return
  const realAge=(performance.now()-this.started)/1000
  this.age=Math.max(this.age,realAge*BOW_HOLD_RATE)
  this.released=true
  // Preserve the original quick-tap arrow timing, without granting a charged shot early.
  if(this.age>=.26||realAge>=.26)this.launch(this.age>=this.full)
 },
 step(dt){
  if(this.pending&&(this.pending.remaining-=dt)<=0){
   const {target,end}=this.pending
   this.pending=null;this.explode(target,end)
  }
  this.follow=Math.max(0,this.follow-dt);this.rehold=Math.max(0,this.rehold-dt)
  // Continuous arrow chaining: if Bow is held down or tapped during recoil, immediately start the next arrow!
  if(!this.drawing&&(keys.KeyK||this.queued)&&shot<=.06&&state==='play'&&!story.active&&!agni.active&&!film.active&&!defeat.active&&!rain.casting&&!arsenal.held&&arsenal.wait<=0){
   const tapQueued=this.queued&&!keys.KeyK
   this.queued=false
   this.start()
   if(tapQueued&&this.drawing)this.released=true
  }
  if(!this.drawing)return
  const realAge=(performance.now()-this.started)/1000
  if(this.released){if(realAge>=.26||this.age>=.26)this.launch(false);else this.age+=dt;return}
  this.age=Math.max(this.age+dt*BOW_HOLD_RATE,realAge*BOW_HOLD_RATE)
  if(this.age>=this.hold&&!this.spoken){
   this.spoken=true
   this.focus=nearest()
   tone(270,1120,.8,.068,'sine')
   $('summon').hidden=false;$('fire').classList.add('drawing')
  }
  if(this.spoken){
   // Keep the bow on the same live target as melee and the manual switch.
   this.focus=nearest()
   if(this.focus)face(hero,this.focus.p)
   if(!this.redReady&&this.age>=CHARGE_TIMING.agni){
    this.redReady=true;tone(164,504,.28,.1);hiss(720,2560,.24,.17)
   }
   chargeText($('summon'),this.age,this.full,CHARGE_TIMING.agni,'दिव्य बाण','दिव्य अग्नि प्रहार')
  }
 },
 launch(power){
  // A charged shot into empty space still flies, but has no target rig.
  const target=nearest()??(power?null:puzzle.target())
  const triple=power&&this.age>=CHARGE_TIMING.agni
  chargeLesson.action('bow',triple?3:power?2:1)
  if(triple){agni.start(target);return}
  if(power){say('दिव्य बाण!',1.34)}
  if(target)face(hero,target.p)
  const wasHeld=power||this.zoom>.08;this.drawing=false;this.spoken=false;this.follow=power?.39:.32;this.rehold=wasHeld?.48:0
  $('summon').hidden=true;$('fire').classList.remove('drawing')
  hero.head.userData.speak(0)
  shot=.21;pose()
  const start=hero.bow.getWorldPosition(new V)
  const end=target&&target.worldPos?target.worldPos.clone():target?target.p.clone():hero.p.clone().addScaledVector(new V(-sin(hero.body.rotation.y),0,-cos(hero.body.rotation.y)),25)
  if(!target?.worldPos)end.y=target?(target.boss?2:1.38)+target.body.position.y:1.6
  const flight=(power?divineFlightTemplate:shaft).clone(),path=end.clone().sub(start),distance=path.length()
  scene.add(flight);flight.position.copy(start)
  flight.quaternion.setFromUnitVectors(new V(0,0,-1),path.normalize())
  const trail=box(flight,power?'#ffef95':'#fff0a2',0,0,0,power?.018:.012,power?.018:.012,1)
  let sideWaves=null
  if(power){
   sideWaves=divineSideWaveArt.add(flight)
   halo(flight,0xffc54d,0,0,-1.29,.19)
   halo(flight,0xffd86b,0,0,-.59,.13)
  }
  const time=clamp(distance/(power?38:57),power?.19:.095,.45)
  const shielded=!!(target&&(target.solarSealed||target.type==='keeper'&&!target.open))
  let contactSound=false
  effect(flight,time)
  effects.at(-1).travel=u=>{
   if(target&&enemies.includes(target)){if(target.worldPos)end.copy(target.worldPos);else{end.x=target.p.x;end.z=target.p.z}}
   flight.position.lerpVectors(start,end,u).addScaledVector(path,-1.32);flight.position.y+=sin(PI*u)*distance*.019
   const len=Math.min(power?8.4:3.38,Math.max(0,distance*u-1.32))
   trail.scale.z=len;trail.position.z=len*.5
   if(sideWaves){sideWaves.rotation.z=u*.95;sideWaves.scale.setScalar(.86+.14*Math.sin(Math.PI*u));}
   if(u>=1&&!contactSound&&target&&!power){contactSound=true;weaponSfx.play(shielded?'armorHit':'arrowHit',.78)}
  }
  weaponSfx.play('arrowRelease',power?.76:.80)
  if(power){hiss(6400,2100,.13,.14);hiss(2700,420,.24,.105)}
  if(power)shake=.035
  if(!target){if(power)this.pending={target,end,remaining:time};return}
  if(target.crystal){puzzle.break('shot');return}
  const aerial=target.air>0
  styleMove(power?'BRAHMASTRA':aerial?'AIR ARROW':dash>0?'SLIDE ARROW':swing>0?'CROSS SHOT':'QUICK ARROW','bow',power?36:aerial?22:11)
  if(!power){hit(target,(aerial?48:23)*stats.shot,'shot');return}
  this.pending={target,end,remaining:time}
 },
 explode(target,end){
  const center=end.clone();center.y=0
  weaponSfx.play('arrowHit',.65)
  shake=.052
  if(target&&target.type==='bossRankPart'){
   hit(target,360*stats.shot,'astra')
  }else for(const e of [...enemies])if(e.p.distanceTo(center)<5.5){
   if(e.type!=='keeper'&&e.type!=='kaalasur'){e.stun=1;e.wind=0;e.zone.visible=false}
   hit(e,(e===target?360:185)*stats.shot,'astra')
  }
  ripple(center,0xffb111,5.5,.55);ripple(center,0xffffba,3.7,.32)
  effect(halo(scene,0xffb417,end.x,end.y,end.z,8),.42)
  sparks(center,'#ffdd47',36);tone(142,26,.65,.44);hiss(2200,90,.51,.47)
 },
 pose(h){
  const {bow,arrow,cord,magic,glow,rune,fire,sparks}=h
  const sky=rain.casting,age=sky?rain.age:this.age
  const lift=sky?ease((age-.28)/1.28):0
  const drawing=sky?!rain.fired:this.drawing
  const scripted=grabMove.active||story.active||film.active
  const visualAgni=scripted?2.22:CHARGE_TIMING.agni
  const visualFull=scripted?1.22:this.full
  const fan=!sky&&drawing?ease((age-(visualAgni-.20))/.27):0
  const recoil=agni.active&&agni.fired?sin(PI*clamp(agni.flight/.56,0,1)):0
  const q=sky?ease(age/.32)*(1-ease((age-1.89)/.43)):this.drawing?ease(this.age/.24):this.follow?ease(this.follow/.16):0
  const power=sky?ease((age-.23)/1.4):this.spoken?ease((this.age-this.hold)/(visualFull-this.hold)):0
  if(q>0){
   h.chest.rotation.set(.09*fan+.19*recoil,-1.01*q-.12*fan+.31*recoil,.1*recoil,'YXZ')
   const kick=sky&&rain.fired?sin(PI*clamp((age-rain.launchAt)/.31,0,1)):!sky&&this.follow&&!agni.active?sin(PI*clamp(1-shot/.21,0,1)):0
   h.chest.rotation.x+=.093*kick;h.chest.rotation.y+=.157*kick
   h.chest.position.y-=.09*fan+.043*kick+.032*power
   h.head.rotation.set(.03+.72*lift*q,.98*q,0,"YXZ")
   if(sky)h.head.userData.speak(skyVoice[Math.floor(age*50)]||0)

   // Subtle high-tension draw tremor at full charge for AAA bow realism.
   const tension=drawing&&power>.72?Math.sin(t*32)*.008*(power-.72)/.28:0
   h.chest.rotation.x+=tension*1.4
   // Grounded athletic archer split-stance when planted (doesn't interfere with walking).
   const grounded=typeof veerGait!=='undefined'?1-ease(veerGait.weight/.35):1
   const stance=q*grounded
   if(stance>.01&&dash<=0){
    const lLeg=h.legs[0],rLeg=h.legs[1]
    lLeg.thigh.position.set(-.17,1.305-.095*stance,-.065*stance)
    lLeg.thigh.rotation.set(.14+.36*stance,-.18*stance,-.14-.06*stance,'ZXY')
    lLeg.knee.rotation.set(-.26-.52*stance,0,0)
    lLeg.foot.rotation.set(.12+.16*stance,0,0)
    rLeg.thigh.position.set(.18,1.305-.095*stance,.095*stance)
    rLeg.thigh.rotation.set(.14-.26*stance,.34*stance,.14+.09*stance,'ZXY')
    rLeg.knee.rotation.set(-.26-.28*stance,0,0)
    rLeg.foot.rotation.set(.12+.12*stance,0,0)
    h.chest.position.y-=.075*stance
   }
   h.chest.updateMatrix()
   const inv=h.chest.matrix.clone().invert()
   // Scapular glide during the draw: shoulder moves outward/back, then smoothly resets.
   h.right.shoulder.position.set(.39+.043*q,.571+.022*q,.025*q)
   h.left.shoulder.position.set(-.39-.018*q,.571+.009*q,-.012*q)
   reachHand(h.left,new V(.042+tension,1.99+.58*lift+.077*kick+tension*.5,-1.073+.43*lift+.052*kick).applyMatrix4(inv),new V(-1,-1,0),q)
   const gradualDraw=drawing?ease(age/visualFull):0
   // Keep the draw elbow in a single outward/rearward plane, rather than flipping forward.
   const drawTarget=new V(.28-tension+.06*gradualDraw,2.08+.06*gradualDraw-.46*lift,-.78+.98*gradualDraw+.14*power+.58*(this.follow>0)-.46*lift+.16*fan+.26*recoil+.145*kick).applyMatrix4(inv)
   const pullPole=new V(.94,.14,.75).applyQuaternion(h.chest.quaternion.clone().invert())
   const pullAxis=drawTarget.clone().sub(h.right.shoulder.position).normalize()
   pullPole.addScaledVector(pullAxis,-pullPole.dot(pullAxis))
   if(pullPole.lengthSq()<.035)pullPole.set(1,.12,.65).addScaledVector(pullAxis,-pullAxis.dot(new V(1,.12,.65)))
   reachHand(h.right,drawTarget,pullPole.normalize(),q)
  }
  const held=bow.parent===h.left.hand
  if(held){
   // Lock the grip to the hand while keeping aim independent of wrist roll.
   const inv=h.left.hand.getWorldQuaternion(new T.Quaternion()).invert()
   bow.quaternion.setFromEuler(new T.Euler(1.22*lift*q+.43*(1-q),.73*(1-q),.94*(1-q)+.12,'YXZ'))
   bow.quaternion.premultiply(inv.multiply(h.body.getWorldQuaternion(new T.Quaternion())))
   mahaveerV10.setAnatomicalHand(h.left.hand,'bow',bow,1,true);
   bow.updateWorldMatrix(true,false);
  }
  if(drawing)mahaveerV10.setAnatomicalHand(h.right.hand,'draw',null,1,true);
  const rig=h.right.hand.userData.handRig
  const pull=new V(0,.085,.23)
  if(drawing&&rig){
   // Nest the rendered nock between the index and middle finger pads.
   const index=rig.bones[3].localToWorld(rig.center.set(0,-.009,-.008))
   const middle=rig.bones[6].localToWorld(rig.side.set(0,-.005,-.008))
   pull.lerp(bow.worldToLocal(index.lerp(middle,.46)),ease((age-.04)/.14))
  }
  arrow.visible=drawing&&q>.22
  if(scripted||sky){arrow.scale.set(1+power+1.65*fan,1+power+1.65*fan,1+.23*power+.62*fan)}
  else arrow.scale.set(1,1,1+.15*fan)
  setGoldenArrowGlow(arrow,drawing?ease(age/visualFull):0,!sky&&age>=visualAgni)
  arrow.position.copy(pull)
  arrow.quaternion.setFromUnitVectors(new V(0,0,-1),new V(0,.085,0).sub(pull).normalize())
  for(const {copy,side} of arrow.userData.partners){
   copy.visible=fan>0
   if(!copy.visible)continue
   copy.position.copy(pull)
   copy.quaternion.copy(arrow.quaternion)
   copy.rotateX(side*fan*(.32+.035*sin(age*9)))
   copy.rotateY(side*fan*.12)
   copy.scale.set((scripted?2.87:1)*fan,(scripted?2.87:1)*fan,scripted?1.72:1.15)
  }
  cord.forEach((segment,i)=>{
   const tip=new V(0,i?1.13:-1.13,.23)
   segment.position.lerpVectors(tip,pull,.5);segment.scale.z=tip.distanceTo(pull)
   segment.quaternion.setFromUnitVectors(new V(0,0,1),tip.sub(pull).normalize())
  })
  magic.visible=sky?drawing&&age>.26:this.spoken
  glow.intensity=0
  if(!magic.visible)return
  const red=!sky&&age>=visualAgni
  rune.material.color.set(red?0xff2518:0xffffff)
  sparks.material.color.set(red?0xff2008:0xffdd64)
  glow.color.set(red?0xff1707:0xffac32)
  fire.material.color.set(red?0xff1707:0xff9b14)
  magic.getWorldPosition(glow.position)
  // Leave the target visible through the golden ring at close range.
  const room=this.focus?clamp((h.p.distanceTo(this.focus.p)-1.4)/3,0,1):1
  rune.rotation.set(0,sky?.08:.42,age*3+fan*1.5,"YXZ")
  rune.scale.setScalar(.32+(1.04+room)*power)
  glow.intensity=power*12;fire.scale.setScalar(.38+power*(.43+room))
  for(let i=0;i<60;i++){
   const f=(i*.618+age*1.35)%1,a=i*2.4+age
   dummy.position.set(f*cos(a)*1.64,f*sin(a)*1.64,f*sin(i)*1.44)
   dummy.scale.set(.015,.015,.02+power*.07);dummy.rotation.set(i,a,i)
   dummy.updateMatrix();sparks.setMatrixAt(i,dummy.matrix)
  }
  sparks.instanceMatrix.needsUpdate=true
 },
 // Probe the short rail from the gameplay view to the proposed framing.
 // The generic cinematic obstruction solver can jump all the way around
 // a pillar. For this shot, shorten the move on the same side instead.
 rail(start,end,foe){
  const blocks=stage?.userData?.cameraBlocks
  if(!blocks?.length)return 1
  const eyes=[hero.p.clone().add(new V(0,1.66,0)),foe.p.clone().add(new V(0,foe.boss?2.8:1.62,0))]
  const pos=new V()
  const blocked=u=>shotSafety.blocked(pos.lerpVectors(start,end,u),eyes,blocks)
  if(blocked(0)){
   // The player can start looking through scenery. Prefer a clear end
   // point on this side and keep the same eased transition into it.
   for(let i=0;i<=5&&blocked(1);i++)end.y+=1.15
   return 1
  }
  for(let i=1;i<=8;i++)if(blocked(i/8))return (i-1)/8
  return 1
 },
 // AAA Over-the-Shoulder Enemy-Locked Bow Aim Camera:
 // Smoothly glides behind Mahaveer's drawing shoulder, keeps both the glowing
 // bow and the targeted enemy locked cleanly in frame, with zero snap or jitter.
 camera(dt){
  const enemy=this.pending&&enemies.includes(this.pending.target)?this.pending.target
   :enemies.includes(this.focus)?this.focus:nearest()
  const active=!!((this.drawing&&!this.released&&(this.age>=.22||this.zoom>.2))||this.spoken||this.pending||this.rehold>0)
  $('hud').classList.toggle('aiming',!!(this.spoken||this.pending))
  if(place===11){
   this.zoom=active?Math.min(1,this.zoom+dt/.32):Math.max(0,this.zoom-dt/.42)
   return
  }
  if(!active&&!this.zoom)return
  const p=hero.p,narrow=cam.aspect<1
  if(active){
   // Sync open-world orbit.yaw smoothly to hero facing so releasing bow ALWAYS falls back behind Mahaveer (never snaps to old direction!).
   const yawDiff=Math.atan2(sin(hero.body.rotation.y-orbit.yaw),cos(hero.body.rotation.y-orbit.yaw))
   orbit.yaw+=yawDiff*(1-Math.exp(-dt*9.5))
   // Compute clean aim direction directly toward targeted enemy (or hero facing).
   const fwd=new V(-sin(hero.body.rotation.y),0,-cos(hero.body.rotation.y))
   let targetPt=p.clone().addScaledVector(fwd,12).setY(1.65)
   if(enemy){
    const toE=enemy.p.clone().sub(p).setY(0)
    if(toE.lengthSq()>.04)fwd.copy(toE.normalize())
    const eh=enemy.boss?2.65:enemy.heavy?1.85:1.48
    targetPt=enemy.p.clone().setY(eh+(enemy.body?.position?.y||0)*(enemy.root?.scale?.y||1))
   }
   const right=new V().crossVectors(fwd,up).normalize()
   // 3/4 right-side archer angle (~35 deg right) so drawn golden bow, arrow & drawing arm are clearly visible!
   const dist=narrow?3.85:3.20
   const sideShift=narrow?2.28:2.80
   const height=narrow?2.02:1.82
   const desiredPos=p.clone()
    .addScaledVector(fwd,-dist)
    .addScaledVector(right,sideShift)
    .add(new V(0,height,0))
   // Smoothly pull camera in if scenery blocks the sightline (no frame-abort flicker!).
   const blocks=stage?.userData?.cameraBlocks
   if(blocks?.length){
    const heroEye=p.clone().add(new V(0,1.68,0))
    if(shotSafety.blocked(desiredPos,[heroEye],blocks)){
     let safeU=1
     for(let i=6;i>=2;i--){
      const probe=heroEye.clone().lerp(desiredPos,i/7)
      if(!shotSafety.blocked(probe,[heroEye],blocks)){safeU=i/7;break}
     }
     desiredPos.lerpVectors(heroEye,desiredPos,safeU)
     desiredPos.y=Math.max(desiredPos.y,1.45)
    }
   }
   // Aim past Mahaveer's bow shoulder straight onto the enemy.
   const desiredLook=p.clone().add(new V(0,1.58,0)).addScaledVector(right,.18).lerp(targetPt,.54)
   const damp=1-Math.exp(-dt*10.5)
   if(!this.smoothPos||this.zoom<.01){
    this.smoothPos=desiredPos.clone()
    this.smoothLook=desiredLook.clone()
   }else{
    this.smoothPos.lerp(desiredPos,damp)
    this.smoothLook.lerp(desiredLook,damp)
   }
   this.zoom=Math.min(1,this.zoom+dt/.36)
  }else{
   this.zoom=Math.max(0,this.zoom-dt/.48)
  }
  if(!this.zoom||!this.smoothPos)return
  const mix=ease(this.zoom)
  const baseAim=shotSafety.aim.clone()
  cam.position.lerp(this.smoothPos,mix)
  cam.lookAt(baseAim.lerp(this.smoothLook,mix))
 }
}

// Speech amplitude sampled at 50 Hz from sky.wav.
const skyVoice=[0,0,0,0,0.11,0.36,0.51,0.74,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0.71,0.51,0.4,0.43,1,1,1,1,1,1,1,0.65,0.68,0.36,0.0,0.07,0.7,1,1,1,0.68,0.31,0.07,0,0.77,1,1,1,1,1,1,0.81,0.94,0.97,1,1,0.85,1,1,1,1,1,1,1,1,0.76,0.37,0.26,0.08,0,0,0.12,0.41,0.7,0.25,0.38,0.41,0.19,0.04,0,0,0,0,0]
const skyCall=new Audio(media['sky.wav'])
skyCall.preload='auto'
const skyFX=group(scene),rising=specialShaft.clone()
skyFX.add(rising);skyFX.visible=false
rising.scale.set(3.8,3.8,2.55)
for(let i=0;i<7;i++)halo(rising,0xffb018,0,0,-1.72+i*.34,1.12-i*.11)
box(rising,'#fff6a1',0,0,1,.04,.04,3)
const seal=new T.Mesh(disk,new T.MeshBasicMaterial({map:sunDisk,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}))
skyFX.add(seal)
const showerCount=120
// One batch per arrow component, reused for all five flights.
function rainBatch(geometry,color,opacity=1){
 const mat=new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1,blending:opacity<1?T.AdditiveBlending:T.NormalBlending})
 const batch=new T.InstancedMesh(geometry,mat,showerCount)
 batch.frustumCulled=false;batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
 batch.count=0;skyFX.add(batch);return batch
}
const rainParts=[rainBatch(cube,0xfff4b3),rainBatch(cone,0xffa213),rainBatch(cone,0xff6923),rainBatch(cube,0xffac1c,.38),rainBatch(cube,0xffa625,.1),rainBatch(cone,0xfff2a3)]
const rain={
 left:0,period:20000,active:false,casting:false,age:0,launchAt:1.72,firstHit:2.59,interval:.31,
 origin:new V,axis:new V,focus:new V,arrows:[],
 cast(){
  thunder.tick()
  if(!powers.owns(1)||this.left||this.active||film.active||archery.pending||state!=='play'||!enemies.length||puzzle.active||kaal.trial()||story.active||agni.active)return
  this.left=this.period;notice=0
  archery.cancel();archery.zoom=0
  if(!impact)connectCut()
  resetMotion();swing=0;impact=true;thunder.posing=false
  const target=nearest()
  if(target)face(hero,target.p)
  this.yaw=hero.body.rotation.y
  this.side=hero.p.x*cos(this.yaw)-hero.p.z*sin(this.yaw)>0?-1:1
  this.view=true
  this.focus.copy(target?target.p:hero.p.clone().add(new V(0,0,-5).applyAxisAngle(up,this.yaw)))
  this.active=this.casting=true;this.fired=false;this.age=0;this.wave=0
  this.started=performance.now()
  this.arrows.length=0
  this.targets=[...enemies];this.anchors=this.targets.map(e=>e.p.clone())
  const rand=seeded(132)
  for(let i=0;i<showerCount;i++){
   const n=i%24,target=this.targets.length?this.targets[n%this.targets.length]:null
   const a=i*2.4,d=n<this.targets.length?0:.4+rand()*2.6
   this.arrows.push({target,point:(target?.p||this.focus).clone(),x:d*cos(a),z:d*sin(a),
    large:n<this.targets.length||n%4===0,time:this.firstHit+Math.floor(i/24)*this.interval+(d?rand()*.26:0),tilt:.045+rand()*.14})
  }

  skyFX.visible=true;rising.visible=seal.visible=false
  for(const part of rainParts)part.count=0
  skyCall.currentTime=0;skyCall.muted=muted
  if(!muted)skyCall.play().catch(()=>{})
  tone(158,940,1.64,.12,'sine');hiss(400,2800,1.6,.09)
  this.overlay()
 },
 overlay(){
  $('hud').classList.toggle('skyCast',this.casting)
  $('rain').classList.toggle('showering',this.active)
  $('rainKey').classList.toggle('showering',this.active)
 },
 pause(paused){
  if(!this.active)return
  if(paused){skyCall.pause();this.pausedAt=performance.now()}
  else{
   this.started+=performance.now()-this.pausedAt
   if(this.age<1.75&&!muted){skyCall.currentTime=this.age;skyCall.play().catch(()=>{})}
  }
 },
 clear(){
  if(!this.active)return
  skyCall.pause()
  this.active=this.casting=skyFX.visible=false
  this.arrows.length=0;this.targets=null;this.overlay()
 },
 interrupt(){
  if(!this.casting)return
  if(!this.fired){this.left=0;this.clear();return}
  this.casting=this.view=false;this.overlay()
 },
 step(dt){
  if(!this.active)return
  this.age=Math.max(this.age+dt,(performance.now()-this.started)/1000)
  const t=this.age
  if(this.casting)hero.body.rotation.y=this.yaw
  if(!this.casting&&(archery.drawing||film.active||arsenal.held||swing>0||dash>0||orbit.id!==null))this.view=false
  if(!this.fired&&t>=this.launchAt){
   this.fired=true
   immune=Math.max(immune,.98)
   this.origin.copy(hero.p).add(new V(.026,2.57,-.65).applyAxisAngle(up,this.yaw))
   this.axis.set(-.12,.93,-.35).normalize().applyAxisAngle(up,this.yaw)
   rising.quaternion.setFromUnitVectors(new V(0,0,-1),this.axis)
   tone(360,1510,.42,.18,'sine');hiss(4200,560,.34,.38)
   shake=.09
  }
  if(this.casting&&t>=2.32){this.casting=false;this.overlay()}
  while(this.wave<5&&t>=this.firstHit+this.wave*this.interval){
   let first=true
   this.anchors=this.targets.map(e=>e.p.clone())
   for(const e of this.targets){
    if(!enemies.includes(e))continue
    if(first){styleMove('BRAHMA VARSHA','bow',22);first=false}
    if(e.type!=='keeper'&&e.type!=='kaalasur'){e.stun=.42;e.wind=0;e.zone.visible=false}
    ripple(e.p,0xffc144,2.84,.42)
    effect(halo(scene,0xff9d23,e.p.x,.84,e.p.z,4.85),.26)
    hit(e,135*stats.shot,'rain')
   }
   const last=this.wave===4
   hiss(4800,105,.39,.42);tone(148,36,.43,.34);tone(76,24,.67,.29,'sine',.058)
   if(last){tone(110,21,.96,.46,'sine');hiss(660,55,.78,.54)}
   shake=last?.112:.063
   this.wave++
  }
  if(t>4.55)this.clear()
 },
 render(){
  if(!this.active)return
  const t=this.age,rise=t-this.launchAt
  rising.visible=this.fired&&rise<.65
  if(rising.visible)rising.position.copy(this.origin).addScaledVector(this.axis,rise*22)
  seal.visible=rise>.22&&t<4.26
  if(seal.visible){
   seal.position.copy(this.targets.find(e=>enemies.includes(e))?.p||this.focus);seal.position.y=9.4
   seal.rotation.set(-PI/2,0,t*.98);seal.scale.setScalar(13*ease((rise-.22)/.45))
   seal.material.opacity=.87*(1-ease((t-3.77)/.49))
  }
  let count=0
  for(const drop of this.arrows){
   const remaining=drop.time-t
   if(remaining>.52||remaining<-.42)continue
   if(remaining>0&&drop.target)drop.point.copy(drop.target.p)
   const y=Math.max(.06,remaining*24),s=ease((remaining+.42)/.33)
   const k=drop.large?3.35:1.91
   const x=drop.point.x+drop.x+drop.tilt*y,z=drop.point.z+drop.z-.06*y
   function part(index,offset,width,length,flip=false){
    offset*=k;length*=k;width*=k
    dummy.position.set(x+offset*drop.tilt,y+offset,z-offset*.06)
    dummy.scale.set(width*s,length*s,width*s)
    dummy.rotation.set(-.06,0,(flip?PI:0)-drop.tilt)
    dummy.updateMatrix();rainParts[index].setMatrixAt(count,dummy.matrix)
   }
   part(0,.83,.041,1.41);part(1,.17,.109,.37,true);part(2,1.43,.082,.31);part(5,.24,.064,.44,true)
   const tail=clamp(remaining*9,0,1)
   part(3,1.89,.064*tail,2.63*tail);part(4,1.72,.13*tail,2.66*tail)
   count++
  }
  for(const part of rainParts){part.count=count;part.instanceMatrix.needsUpdate=true}
 },
 // Frame the hero, the rising arrow and the targets together. Keep the
 // camera on one side of the action, even if the nearest foe changes.
 camera(){
  if(!this.active||!this.view||this.age>=4.47||film.active||archery.zoom>0){this.camPos=null;return}
  const a=this.age,enter=ease(a/.48),launch=ease((a-1.45)/.88),lift=ease((a-1.69)/.65)
  const exit=1-ease((a-3.79)/.68),blend=enter*exit
  // Gentle heroic crane sweep instead of a disorienting 60-degree whip.
  const yaw=this.yaw+this.side*(.56-.16*ease(a/1.7)-.20*launch)
  const pitch=.24-.08*ease(a/1.35)+.44*launch
  const back=new V(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch))
  const right=new V().crossVectors(up,back).normalize(),vertical=new V().crossVectors(back,right)
  const points=[],base=hero.p
  function include(p,y,radius){
   points.push([p.clone().setY(y),radius])
  }
  include(base,.23,.48);include(base,3.15+lift*1.5,.4)
  const live=this.targets.filter(e=>enemies.includes(e))
  for(const e of live){
   include(e.p,.35,e.boss?1:.6)
   if(e.type==='eater')include(e.p,3.88,Math.min(5.44,2.06/cam.aspect+.83))
   include(e.p,e.type==='warlord'||e.type==='eater'?6.5:e.boss?4.65:e.heavy?3.25:2.6,e.boss?1.25:.57)
  }
  if(live.length!==this.targets.length)for(const p of this.anchors){include(p,.29,.68);include(p,3,.73)}
  if(lift>0)include(live[0]?.p||this.focus,2+6.8*lift,.6)
  const mid=new V(),slope=Math.tan(cam.fov*PI/360)
  for(const axis of [right,vertical,back]){
   let lo=Infinity,hi=-Infinity
   for(const [v,r] of points){
    const d=v.dot(axis)
    lo=Math.min(lo,d-r);hi=Math.max(hi,d+r)
   }
   mid.addScaledVector(axis,(lo+hi)*.5)
  }
  let distance=5.4
  for(const [v,radius] of points){
   const rel=v.sub(mid)
   distance=Math.max(distance,rel.dot(back)+Math.max(
    (Math.abs(rel.dot(right))+radius)/(slope*cam.aspect*.84),
    (Math.abs(rel.dot(vertical))+radius)/(slope*.82)))
  }
  const idealPos=mid.clone().addScaledVector(back,distance)
  if(!this.camPos){this.camPos=idealPos.clone();this.camLook=mid.clone()}
  else{this.camPos.lerp(idealPos,.14);this.camLook.lerp(mid,.16)}
  const baseAim=shotSafety.aim.clone()
  cam.position.lerp(this.camPos,blend)
  cam.lookAt(baseAim.lerp(this.camLook,blend))
 }
}

// Mouth envelope sampled from vajra.wav at 50 Hz.
const syllables=[0,0,0,0,0.24,0.47,0.46,0.58,0.53,0.75,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0.45,0.2,0,0,0,0,0,0,0,0.18,1,1,1,1,1,1,1,1,1,1,1,1,0.71,0.52,0.97,1,1,1,1,1,1,0.85,0.25,0.02,0,0.56,1,1,1,1,0.43,0.9,1,1,0.68,0.37,0.1,0.15,0.75,0.92,0.17,0.41,0.4,0.29,0.12,0.13,0.01,0,0,0]
const line=new Audio(media['vajra.wav'])
line.preload='auto'
const keyLight=new T.PointLight(0xffe3c5,0,4,2)
scene.add(keyLight)
const film={
 active:false,seconds:0,
 start(){
  this.active=true;this.seconds=0
  this.overlay(true)
  line.currentTime=0;line.muted=muted
  if(!muted)line.play().catch(()=>{})
 },
 overlay(on){
  document.body.classList.toggle('casting',on)
 },
 pause(paused){
  if(!this.active)return
  this.overlay(!paused)
  if(paused)line.pause()
  else if(!muted&&this.seconds<1.7){line.currentTime=this.seconds;line.play().catch(()=>{})}
 },
 finish(){
  if(!this.active)return
  this.active=false;line.pause();this.overlay(false)
  keyLight.intensity=0;hero.head.userData.speak(0)
 },
 advance(dt){
  if(!this.active)return dt
  this.seconds=Math.max(this.seconds+dt,(thunder.period-thunder.left)/1000)
  if(this.seconds>=2.29){this.finish();return dt}
  if(thunder.hit)return dt
  // Stretch the draw, hang at the apex, then accelerate into the strike.
  const x=this.seconds
  const age=x<.66?.059*x/.66:x<1.42?.059+.172*(x-.66)/.76:.231+.09*ease((x-1.42)/.24)
  return Math.max(.00001,age-thunder.age)
 },
 pose(h){
  if(!this.active)return
  const x=this.seconds,f=x*50,i=Math.floor(f)
  let jaw=T.MathUtils.lerp(syllables[i]||0,syllables[i+1]||0,f-i)
  h.head.userData.speak(jaw*.83)
  if(x<1.66){
   h.head.rotation.x+=.09-.18*ease((x-1.41)/.25)+jaw*.025
   h.head.rotation.y+=.16*(1-ease(x/.75))
  }
 },
 camera(){
  if(!this.active)return
  const x=this.seconds,narrow=cam.aspect<1
  const foe=nearest()
  const yaw=hero.body.rotation.y
  const head=hero.head.getWorldPosition(new V)
  keyLight.position.copy(head).add(new V(-.57,.44,-.89).applyAxisAngle(up,yaw))
  keyLight.intensity=2.6*(1-ease((x-1.24)/.6))
  // Continuous AAA crane-orbit shot (zero jarring jump-cuts, zero disorienting Dutch roll):
  // Smooth push-in on invocation -> sweeping crane-out framing Mahaveer & enemy strikes -> silky return.
  const enter=ease(x/.34),exit=1-ease((x-1.78)/.51),blend=enter*exit
  const pull=ease((x-.52)/1.05)
  const orbitYaw=yaw+T.MathUtils.lerp(-.58,.32,ease(x/1.85))
  const dist=T.MathUtils.lerp(narrow?3.65:3.1,narrow?8.4:7.1,pull)
  const height=T.MathUtils.lerp(1.62,4.45,pull)
  const targetCenter=foe?hero.p.clone().lerp(foe.p,.42*pull):hero.p.clone().addScaledVector(new V(-sin(yaw),0,-cos(yaw)),2.2*pull)
  const cineLook=new V(targetCenter.x,T.MathUtils.lerp(1.62,1.95,pull),targetCenter.z)
  const cinePos=new V(
   targetCenter.x+sin(orbitYaw)*dist,
   hero.p.y+height,
   targetCenter.z+cos(orbitYaw)*dist
  )
  const baseAim=shotSafety.aim.clone()
  cam.position.lerp(cinePos,blend)
  cam.lookAt(baseAim.lerp(cineLook,blend))
 }
}

// The power clock uses real playing time, independent of the simulation's frame cap.
const thunder={
 period:10000, left:0, last:0, age:Infinity, hit:false, posing:false, strikes:[], struck:new Set(), shock:new Map(),
 tick(now=performance.now()){
  if(state==='play'&&!prayer.active)for(const skill of [this,rain,trident])skill.left=Math.max(0,skill.left-Math.max(0,now-this.last))
  this.last=now
 },
 clear(fresh){
  film.finish()
  if(fresh)this.left=0
  this.age=Infinity;this.hit=this.posing=false;this.strikes.length=0;this.struck.clear();this.shock.clear();shockStorm.visible=false
  storm.visible=false;stormLight.intensity=0
 },
 cast(){
  this.tick()
  if(!powers.owns(2)||this.left>0||state!=='play')return false
  archery.cancel();archery.zoom=0
  if(!impact)connectCut()
  const target=nearest()
  if(target)face(hero,target.p)
  this.left=this.period;this.age=0;this.hit=false;this.posing=true
  this.strikes.length=0;this.struck.clear()
  startMotion(6);film.start()
  swing=0;impact=true;immune=Math.max(.62,immune)
  tone(170,1390,.34,.19,'sine');hiss(650,5300,.32,.26)
  this.hud()
  return true
 },
 step(dt){
  this.age+=dt
  if(this.age>=.32&&!this.hit&&Number.isFinite(this.age)){
   this.hit=true
   if(enemies.length)styleMove('THUNDER BLADE','thunder',32)
   for(const b of bolts)scene.remove(b.o)
   bolts.length=0
   ripple(hero.p,0x688aff,7,.44);ripple(hero.p,0x9cffff,4.3,.32)
   sparks(hero.p,'#6acbff',18)
   shake=.157
   hiss(6700,140,.43,.67);hiss(560,54,.89,.52)
   tone(118,26,1.1,.53);tone(74,29,.87,.43,'triangle',.093)
  }
  // Enemies summoned into a live arc are struck once, just like the original targets.
  if(this.hit&&this.age<.65){
   for(const e of [...enemies]){
    if(this.struck.has(e))continue
    this.struck.add(e)
    const p=e.p.clone();p.y=.12
    this.strikes.push(p)
    if(e.type!=='keeper'&&e.type!=='kaalasur'){e.stun=1.38;e.wind=0;e.zone.visible=false}
    const before=this.shockValue(e)
    hit(e,Math.round(320*stats.voltage),'thunder')
    if(this.shockable(e)&&this.shockValue(e)<before)this.shock.set(e,{age:0,next:1})
    ripple(p,0x7bdcff,2.05,.37)
    effect(halo(scene,0x487bff,p.x,.83,p.z,4.7),.29)
   }
  }
  if(this.age>=.84)this.posing=false
 },
 // Each struck, surviving target gets its own non-stacking three-second
 // status. Real playing seconds, independent of held-bow or hit-stop slow-mo.
 shockValue(e){
  if(e.type!=='bossRankPart')return e.hp
  const rank=bossRankPlay.state
  return e.partKey==='head'?-rank.score:rank.handHp[e.partKey]??0
 },
 shockable(e){
  if(!enemies.includes(e)||e.hp<=0||e.shifting||e.finishReady||e.solarSealed||e.type==='keeper'&&!e.open)return false
  if(e.type!=='bossRankPart')return true
  const rank=bossRankPlay.state
  return rank.active&&!rank.finished&&!rank.intro&&(e.partKey==='head'?rank.phase==='stunned':rank.phase==='hands'&&rank.handHp[e.partKey]>0)
 },
 shockStep(dt){
  if(state!=='play'||story.active||defeat.active||prayer.active)return
  for(const [e,status] of this.shock){
   if(!this.shockable(e)){this.shock.delete(e);continue}
   status.age=Math.min(3,status.age+dt)
   while(status.next<=3&&status.age+1e-7>=status.next&&this.shockable(e)){
    status.next++
    hit(e,200,'thunder','vajraShock')
   }
   if(status.next>3||!this.shockable(e))this.shock.delete(e)
  }
 },
 hud(){
  skillDial('thunder',this)
  skillDial('rain',rain)
 }
}
// Three translucent bands around the same irregular path give each bolt a luminous core.
const storm=group(scene),stormLight=new T.PointLight(0x598aff,0,15,1.6)
storm.visible=false;scene.add(stormLight)
const flashPoint=halo(storm,0x61caff,0,0,0,2.55)
const rayBands=[[0x4d40ff,7,.135],[0x32adff,3.3,.46],[0xe0ffff,1,.97]].map(([color,size,opacity])=>{
 const geo=new T.BufferGeometry()
 const attr=new T.BufferAttribute(new Float32Array(1024*18),3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',attr)
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,opacity,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,fog:false}))
 mesh.frustumCulled=false;mesh.renderOrder=4;storm.add(mesh)
 return {attr,size,geo}
})
// Separate mobile-friendly batch of blue-white arcs clinging to live victims.
// It stays visible after the sword flash ends and follows their current pose.
const shockStorm=group(scene)
shockStorm.name='Vajra body lightning'
shockStorm.visible=false
const shockMax=12288
const shockBands=[[0x2498ff,3.4,.40],[0xd9ffff,1,.96]].map(([color,size,opacity])=>{
 const geo=new T.BufferGeometry()
 const attr=new T.BufferAttribute(new Float32Array(shockMax*3),3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',attr);geo.setDrawRange(0,0)
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,opacity,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}))
 mesh.frustumCulled=false;mesh.renderOrder=5;shockStorm.add(mesh)
 return {geo,attr,size}
})
function showShockLightning(){
 let count=0
 const view=cam.getWorldDirection(new V)
 if(state==='play'&&!story.active&&!defeat.active&&!prayer.active){
  const side=new V(),delta=new V()
  function segment(a,b,width){
   if(count+6>shockMax)return
   side.subVectors(b,a).cross(view)
   if(side.lengthSq()<1e-8)side.set(1,0,0)
   side.normalize()
   for(const {attr,size} of shockBands){
    let j=count
    for(const [v,k] of [[a,-1],[b,-1],[a,1],[a,1],[b,-1],[b,1]]){
     const w=k*width*size
     attr.setXYZ(j++,v.x+side.x*w,v.y+side.y*w,v.z+side.z*w)
    }
   }
   count+=6
  }
  for(const [e,status] of thunder.shock){
   if(!thunder.shockable(e)||e.root?.visible===false)continue
   const part=e.type==='bossRankPart',scale=part?1:Math.max(.55,e.root.scale.y)
   const top=part?e.worldPos.clone().add(new V(0,e.partKey==='head'?2.1:1.55,0)):
    e.head?.getWorldPosition?e.head.getWorldPosition(new V).add(new V(0,.22*scale,0)):
    e.p.clone().add(new V(0,2.5*scale,0))
   const bottom=part?e.worldPos.clone().add(new V(0,e.partKey==='head'?-2.0:-1.55,0)):
    e.p.clone().add(new V(0,.24+(e.body?.position.y||0)*scale,0))
   const h=Math.max(.7,top.y-bottom.y)
   const radius=part?(e.partKey==='head'?1.95:1.38):clamp(h*.24,.46,1.85)
   const rand=seeded(51+e.root.id*17+Math.floor(status.age*16))
   const phase=status.age*5.3
   const width=clamp(h*.012,.021,.048)
   const pulse=.75+.25*sin(status.age*32)**2
   for(let i=0;i<3;i++){
    let prev=null
    for(let j=0;j<=8;j++){
     const u=j/8,a=i*TAU/3+phase+u*(i%2?-4.7:4.4)+(rand()-.5)*.65
     const radiusAt=radius*(.64+.36*sin(u*PI))*(.85+rand()*.35)
     const q=bottom.clone().lerp(top,u)
     q.x+=sin(a)*radiusAt;q.z+=cos(a)*radiusAt
     q.y+=(rand()-.5)*h*.075
     if(prev)segment(prev,q,width*pulse)
     if(j===3||j===6){
      delta.set(sin(a)*radius*.45,(rand()-.5)*h*.32,cos(a)*radius*.45)
      const end=q.clone().add(delta);const mid=q.clone().lerp(end,.56);mid.y+=h*.09
      segment(q,mid,width*.65);segment(mid,end,width*.40)
     }
     prev=q
    }
   }
  }
 }
 shockStorm.visible=count>0
 for(const {geo,attr} of shockBands){geo.setDrawRange(0,count);if(count)attr.needsUpdate=true}
}
function showLightning(){
 const age=thunder.age
 storm.visible=hero.blade.parent===hero.right.hand&&age<1.16&&(!film.active||film.seconds>=.66)
 if(!storm.visible){stormLight.intensity=0;return}
 const tip=hero.tip.getWorldPosition(new V),hilt=hero.right.hand.getWorldPosition(new V)
 const rand=seeded(17+Math.floor(age*19)),fade=1-ease((age-.61)/.55)
 const pulse=fade*(.83+rand()*.27)
 flashPoint.position.copy(tip);flashPoint.scale.setScalar(pulse*(age<.32?2.14:1.39))
 stormLight.position.copy(hero.p);stormLight.position.y=3.5
 stormLight.intensity=pulse*(age<.32?19:48)
 let offset=0
 const view=cam.getWorldDirection(new V)
 function segment(a,b,width){
  if(offset>=6144)return
  const side=new V().subVectors(b,a).cross(view).normalize().multiplyScalar(width*pulse)
  for(const {attr,size} of rayBands){
   let j=offset
   for(const [v,k] of [[a,-1],[b,-1],[a,1],[a,1],[b,-1],[b,1]]){
    attr.setXYZ(j++,v.x+k*side.x*size,v.y+k*side.y*size,v.z+k*side.z*size)
   }
  }
  offset+=6
 }
 function arc(a,b,w,jitter,fork=true){
  const n=clamp(Math.ceil(a.distanceTo(b)*4),7,35)
  let prev=a
  for(let j=1;j<=n;j++){
   const u=j/n,point=a.clone().lerp(b,u)
   if(j!==n)point.addScaledVector(new V(rand()-.5,rand()-.5,rand()-.5),jitter*(.55+sin(PI*u)))
   segment(prev,point,w*(1.18-rand()*.52))
   if(fork&&j%7===3){
    const end=point.clone().add(new V((rand()-.5)*2.9,-.55-rand(),(rand()-.5)*2.9))
    end.y=Math.max(.084,end.y);arc(point,end,w*.36,.26,false)
   }
   prev=point
  }
 }
 const sky=tip.clone().add(new V(-1.58,13,-1.4))
 if(age<.64&&(!film.active||film.seconds>1.17))arc(sky,tip,.056,.87)
 arc(hilt,tip,.028,.21,false);arc(hilt,tip,.014,.47,false)
 if(thunder.hit){
  let from=tip
  for(let [i,p] of thunder.strikes.entries()){
   const core=p.clone();core.y=1.53
   arc(i%2?from:tip,core,.031,.56)
   arc(p.clone().add(new V(i%2?1:-1,10,-1.2)),p,.042,.67)
   from=core
  }
  for(let i=0;i<7;i++){
   let a=TAU*i/7,len=2.8+rand()*2.6
   arc(hero.p.clone().add(new V(0,.3,0)),hero.p.clone().add(new V(len*cos(a),.09,len*sin(a))),.019,.41,false)
  }
 }
 for(const {geo,attr} of rayBands){geo.setDrawRange(0,offset);attr.needsUpdate=true}
}

// Hand-placed keys in the original keeper.wav. Columns: seconds, jaw opening,
// mouth width, lip projection. Repeated keys hold the bilabials and pauses.
const keeperKeys=[
 [0,0,1,0],[.32,0,1,0],[.425,0,.94,.24], // म्
 [.51,.65,1.08,0],[.602,.47,1.09,0],[.678,.13,.98,0],
 [.775,.64,1,0],[.885,.29,.98,0],[.973,.58,1,0],[1.079,.14,.93,0], // नरक
 [1.169,.76,1.04,0],[1.263,.16,.98,0],
 [1.32,.19,.79,.51],[1.409,.85,1,0],[1.49,.47,.99,.06], // द्वार
 [1.546,0,.99,.29],[1.634,0,.96,.29],[1.735,1,1.06,0],[1.82,.77,1,0],[1.91,.24,.98,0], // पाल
 [1.99,.41,.58,.98],[2.083,.25,.56,1],[2.197,0,1,0],[3.416,0,1,0], // हूँ
 [3.498,.36,.62,.89],[3.578,0,.89,.29],[3.644,0,.96,.14],[3.736,.54,1.09,0],[3.83,.24,1.14,0],
 [3.969,.74,1,0],[4.1,.16,1,0],[4.225,.6,1,0],[4.344,.18,.96,0], // अंदर
 [4.43,.23,.82,.19],[4.514,.9,1.04,0],[4.61,.21,1,0],[4.7,.48,1.08,0],
 [4.79,.12,.94,0],[4.878,.27,1.2,0],[4.99,.17,1.12,0], // की
 [5.051,.34,1.13,0],[5.14,.17,.89,.1],[5.27,.89,1.04,0],[5.389,.16,.96,0],
 [5.46,.57,1.04,0],[5.568,.12,1,0],[5.712,.58,1.02,0],[5.81,.28,1.14,0],
 [5.921,.21,1.19,0],[6.021,.64,1.09,0],[6.128,.42,1.07,0],[6.27,0,1,0]
]
function articulate(e,time,k=keeperKeys){
 let i=1
 while(i<k.length-1&&time>k[i][0])i++
 const a=k[i-1],b=k[i],u=ease((time-a[0])/(b[0]-a[0]))
 const value=j=>a[j]+(b[j]-a[j])*u
 const gap=value(1),width=value(2),round=value(3)
 const {lips,lower,cavity,eyes,brows}=e.head.userData
 e.jaw.position.y=-.116-.074*gap
 e.jaw.rotation.x=.094*gap
 lips.scale.x=lower.scale.x=width
 lips.position.z=lower.position.z=-.26-.025*round
 lips.position.y=-.109+.009*gap
 lower.position.y=-.139-.074*gap
 cavity.position.set(0,-.124-.0325*gap,-.254-.019*round)
 cavity.scale.set(width,Math.max(.001,gap),1)
 cavity.visible=gap>.045
 const blink=Math.max(0,1-Math.abs(time-2.77)/.092,1-Math.abs(time-4.79)/.082)
 for(const o of eyes)o.scale.y=1-blink*.97
 for(const o of brows)o.position.y=.086+.012*gap-.009*blink
}
// Reuse the same curved, tapered forms across replays.
function arcPiece(parent,material,path,radii,key){
 const geo=form('guardian-'+key,()=>{
  const curve=new T.CatmullRomCurve3(path.map(p=>new V(...p)))
  const g=new T.TubeGeometry(curve,24,1,9,false)
  const pos=g.attributes.position,normal=g.attributes.normal
  for(let i=0;i<=24;i++){
   const v=i*(radii.length-1)/24,j=Math.min(radii.length-2,Math.floor(v))
   const r=T.MathUtils.lerp(radii[j],radii[j+1],v-j),p=curve.getPointAt(i/24)
   for(let a=10*i;a<10*i+10;a++)pos.setXYZ(a,p.x+normal.getX(a)*r,p.y+normal.getY(a)*r,p.z+normal.getZ(a)*r)
  }
  g.computeVertexNormals();return g
 })
 return piece(parent,material,geo)
}
function guardianMask(head,jaw,bare=false){
 const skin=surface(0x905044,'decay'),brow=surface(0x241521),rim=surface(0x54282b,'decay')
 const bronze=surface(0xd18b3b,'steel'),horn=surface(0x473039,'steel'),cream=surface(0xffe4ad)
 const lips=group(head),lower=group(head),cavity=group(head),eyes=[],brows=[]
 head.userData={lips,lower,cavity,eyes,brows}
 sculpt(head,skin,[[-.19,.128,.141],[-.107,.188,.211],[-.03,.226,.22],[.092,.216,.221],[.18,.192,.169],[.24,.121,.096],[.26,.01,.01]],.023)
 sculpt(jaw,skin,[[-.167,.069,.079,-.116],[-.14,.132,.124,-.105],[-.078,.177,.146,-.091],[-.006,.168,.118,-.073],[.05,.128,.086,-.059]],.055)
 organic(jaw,skin,0,-.073,-.192,.114,.069,.055)
 // Upper lip, lower lip, dark buccal cavity and upper teeth have different travel.
 arcPiece(lips,rim,[[-.119,-.016,.036],[-.062,-.002,.007],[-.027,.002,0],[0,-.002,0],[.027,.002,0],[.062,-.002,.007],[.119,-.016,.036]],[.002,.013,.018,.015,.018,.013,.002],'lip')
 arcPiece(lower,surface(0xa95a4e),[[-.121,.014,.036],[-.067,.002,.009],[0,-.001,0],[.067,.002,.009],[.121,.014,.036]],[.001,.014,.019,.014,.001],'lower')
 organic(cavity,surface(0x13090f),0,0,.022,.121,.053,.026)
 organic(cavity,surface(0xa43240),0,-.028,.004,.07,.014,.009)
 for(let j=-3;j<=3;j++)organic(cavity,cream,j*.024,.036,.004+.0013*j*j,.012,.011,.009)
 sculpt(head,skin,[[-.076,.036,.024,-.248],[-.054,.048,.045,-.246],[-.029,.03,.046,-.239],[.087,.025,.022,-.211]],.036)
 for(let s of [-1,1]){
  const side=group(head);side.scale.x=s
  organic(side,skin,.046,-.057,-.232,.035,.027,.032)
  organic(side,brow,.042,-.069,-.259,.017,.008,.009).rotation.z=.22
  organic(side,skin,.144,-.04,-.162,.083,.052,.047).rotation.z=.46
  organic(side,rim,.102,.024,-.186,.105,.061,.052).rotation.z=.23
  const eye=group(side,.099,.02,-.221);eyes.push(eye);eye.rotation.z=.22
  organic(eye,brow,0,0,.002,.082,.039,.021)
  box(eye,'#fa6c19',0,0,-.011,.069,.028,.017,globe)
  box(eye,'#ffdb76',-.009,0,-.022,.027,.027,.012,globe)
  organic(eye,brow,-.01,0,-.034,.008,.024,.003)
  box(eye,'#fff7e2',-.019,.012,-.038,.005,.005,.003,globe)
  const ridge=group(side,0,.086,0);brows.push(ridge)
  arcPiece(ridge,skin,[[.008,-.029,-.201],[.06,-.025,-.222],[.12,.005,-.199],[.195,.016,-.131]],[.019,.038,.042,.006],'ridge')
  arcPiece(ridge,brow,[[.012,-.034,-.235],[.057,-.026,-.253],[.12,.003,-.231],[.173,.011,-.192],[.217,.034,-.129]],[.004,.021,.023,.015,.001],'brow')
  arcPiece(side,rim,[[.053,-.014,-.224],[.119,-.019,-.228],[.189,.012,-.172]],[.003,.009,.002],'lid')
  arcPiece(side,cream,[[.122,-.074,-.193],[.146,-.109,-.221],[.147,-.167,-.249]],[.024,.017,.001],'fang')
  if(!bare){
  arcPiece(side,horn,[[.166,.135,-.002],[.271,.166,.009],[.335,.239,.032],[.345,.338,.089],[.304,.446,.126]],[.09,.079,.057,.03,.001],'ram')
  for(let j=0;j<3;j++)box(side,0xb27839,.204+j*.035,.144+j*.018,.008,.78-j*.06,.78-j*.06,.43,linkShape).rotation.y=1.48-j*.12
  arcPiece(side,bronze,[[0,.103,-.217],[.077,.145,-.193],[.172,.166,-.124],[.225,.272,-.059]],[.007,.02,.036,.001],'diadem')
  arcPiece(side,horn,[[.079,.136,-.17],[.116,.239,-.137],[.13,.344,-.06]],[.044,.039,.001],'crown')
  }
  arcPiece(side,bronze,[[.146,-.098,-.139],[.194,-.045,-.137],[.224,.067,-.059]],[.002,.023,.006],'cheek')
  box(side,0xd89549,.223,-.084,-.042,.31,.46,.26,linkShape)
 }
 if(!bare)box(head,0xb5823d,0,.188,-.185,.053,.105,.036,rock)
 if(!bare)box(head,'#ffb444',0,.177,-.221,.021,.042,.013,rock)
 articulate({head,jaw},0)
}

// Chapter IV. The dais ends where the high bridge starts.
function abyssSky(){
 return texture(1536,768,(c,w,h)=>{
  const rng=seeded(435),sky=c.createLinearGradient(0,0,0,h)
  for(const [x,col] of [[0,'#130e1c'],[.23,'#691825'],[.48,'#ff5921'],[.69,'#541526'],[1,'#170d1b']])sky.addColorStop(x,col)
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  for(let i=0;i<240;i++){
   let x=rng()*w,y=rng()*340,g=c.createRadialGradient(x,y,0,x,y,130)
   g.addColorStop(0,'#11081448');g.addColorStop(1,'#170d1800')
   c.fillStyle=g;c.fillRect(x-130,y-130,260,260)
  }
  for(let j=0;j<3;j++){
   c.fillStyle=['#671527','#381122','#190e1b'][j];c.beginPath();c.moveTo(0,h)
   for(let x=0;x<=w;x+=8)c.lineTo(x,244+j*93+58*sin(x*.018+j*6)+rng()*45-130*rng()**13)
   c.lineTo(w,h);c.fill()
  }
 })
}
const linkShape=new T.TorusGeometry(.116,.035,6,14)
function chainSound(){
 hiss(3100,540,.44,.34)
 for(let i=0;i<4;i++)for(let f of [430,1120,2460])tone(f+i*43,f*.91,.22,.062,'sine',i*.088)
}
// Split silhouettes: a long-limbed scavenger and a squat, fissured basalt brute.
function forgeMinion(type){
 const heavy=type==='ember',root=group(scene),body=group(root)
 const chest=group(body,0,1.27),head=group(chest,0,heavy?.71:.89,heavy?-.31:-.24)
 const legs=[],arms=[],max=heavy?350:128
 const ash=0x817a83,bone=0xc6bda5,basalt=0x433f46,obsidian=0x211f29
 const fire='#ff5b0c',ice='#a8fff9'
 root.scale.setScalar(heavy?1.21:.85);shadow(root,heavy?2.4:1.35)
 const chunk=(parent,color,x,y,z,w,h,d,angle=0)=>{
  const o=box(parent,color,x,y,z,w,h,d,rock)
  o.rotation.set(.12,angle*.53,angle)
  return o
 }
 if(heavy){
  chunk(chest,obsidian,0,.23,0,.61,.59,.42)
  chunk(chest,fire,0,.47,0,.584,.451,.413)
  chunk(chest,basalt,0,.12,-.098,.56,.35,.37)
  chunk(head,obsidian,0,0,0,.334,.293,.279)
  chunk(head,basalt,0,-.16,-.065,.271,.15,.233)
  chunk(head,fire,0,-.079,-.271,.173,.024,.042)
  halo(chest,0xff5a05,0,.42,-.405,.95)
 }else{
  sculpt(chest,surface(ash,'decay'),[[-.07,.182,.142],[.24,.096,.103],[.54,.281,.199],[.695,.285,.174],[.89,.094,.1,-.19]],.12)
  chunk(head,bone,0,0,0,.179,.212,.249)
  chunk(head,0x211c2c,0,-.033,-.135,.148,.116,.142)
  chunk(head,ash,0,-.124,-.065,.106,.093,.124)
  for(let i=0;i<5;i++)box(chest,bone,0,.36+.101*i,.18,.049,.27+i*.032,.049,cone).rotation.x=1.04
 }
 for(const s of [-1,1]){
  const thigh=group(body,s*(heavy?.305:.129),1.286),knee=group(thigh,0,-.625)
  thigh.rotation.z=s*(heavy?.15:.22);legs.push({thigh,knee,s})
  const upper=group(chest,(heavy?.71:.31)*s,.572)
  const elbow=group(upper,0,heavy?-.49:-.595),wrist=group(elbow,0,-.555)
  arms.push({upper,elbow,wrist,s})
  if(heavy){
   chunk(thigh,obsidian,0,-.271,0,.29,.49,.264)
   chunk(knee,basalt,0,-.25,0,.256,.39,.282,.13*s)
   chunk(knee,obsidian,0,-.525,-.053,.266,.156,.363)
   chunk(chest,basalt,s*.34,.576,-.05,.392,.364,.399,.32*s)
   chunk(chest,obsidian,s*.26,.321,-.276,.242,.166,.169,-.21*s)
   chunk(upper,basalt,0,-.17,0,.28,.412,.306)
   chunk(upper,obsidian,.04*s,.18,0,.471,.421,.466,.46*s)
   chunk(upper,basalt,.02*s,.246,-.038,.453,.338,.48,-.174*s)
   chunk(elbow,fire,0,-.23,0,.34,.424,.331)
   chunk(elbow,obsidian,0,-.115,0,.378,.306,.39,.24*s)
   chunk(elbow,basalt,.025*s,-.422,-.017,.376,.291,.393,-.31*s)
   chunk(wrist,obsidian,0,-.124,0,.328,.283,.342)
   for(let i=-1;i<2;i++)chunk(wrist,basalt,i*.136,-.22,-.215,.089,.169,.122)
   chunk(head,fire,.129*s,.017,-.246,.093,.029,.033,.33*s)
   chunk(head,basalt,.158*s,.115,-.194,.168,.091,.119,.27*s)
   box(upper,obsidian,s*.22,.549,0,.14,.465,.17,cone).rotation.z=-s*.55
  }else{
   chunk(thigh,ash,0,-.301,0,.1,.412,.117)
   chunk(knee,bone,0,-.262,0,.067,.393,.064)
   chunk(knee,obsidian,0,-.58,-.047,.121,.074,.215)
   for(let i=0;i<4;i++)chunk(chest,bone,s*(.105+.018*i),.386+i*.077,-.14,.104+i*.017,.022,.064,.4*s)
   chunk(upper,ash,0,-.246,0,.088,.395,.104)
   chunk(elbow,bone,0,-.245,0,.065,.366,.071)
   chunk(wrist,obsidian,0,-.057,0,.095,.173,.087)
   for(let j=-1;j<=1;j++)box(wrist,bone,j*.062,-.222,-.073,.026,.316,.028,cone).rotation.x=PI+.53
   box(head,obsidian,.123*s,.142,.09,.064,.461,.062,cone).rotation.set(.93,0,-.44*s)
   chunk(head,ice,.072*s,.014,-.246,.057,.025,.019,.34*s)
   halo(head,0x4ee9ff,.072*s,.016,-.271,.33)
  }
 }
 for(const joint of [head,chest,...arms.flatMap(a=>[a.upper,a.elbow,a.wrist])])packDetails(joint)
 return {type,root,p:root.position,body,chest,head,arms,legs,boss:false,heavy,max,hp:max,seed:random()*6,step:0,cool:.65,stun:0,flinch:0,wind:0,recovery:0,open:0,birth:.64}
}
function demon(type,bare=false){
 if(type!=='keeper')return forgeMinion(type)
 const boss=true,heavy=false
 const root=group(scene),body=group(root),chest=group(body,0,1.27),head=group(chest,0,.9,-.14)
 const shell=surface(0x433646,'decay'),iron=surface(0x473844,'steel')
 const trim=surface(0xf6ae54,'steel')
 const fire='#ffba41',arms=[],legs=[]
 const scale=1.72
 root.scale.set(scale*1.33,scale,scale)
 shadow(root,1.95)
 sculpt(chest,shell,[[-.12,.27,.21],[.16,.235,.205],[.49,.48,.29],[.66,.45,.23],[.81,.16,.16]],.15)
 const crack=group(chest,0,.49,-.32);crack.visible=!boss
 for(let i=-2;i<=2;i++)box(crack,fire,i%2*.027,i*.093,0,.059,.146,.034).rotation.z=i%2?.54:-.54
 halo(crack,0xff6f04,0,0,-.055,boss?2:.95)
 const jaw=group(head)
 guardianMask(head,jaw,bare)
 for(let s of [-1,1]){
  legs.push(boots(body,shell,iron,s))
  for(let j=0;j<3;j++){
   const x=s*(.21+j*.033),y=.292+j*.114
   organic(chest,iron,x,y,-.216,.188,.065,.09).rotation.z=s*.41
   box(chest,fire,x,y-.063,-.278,.196,.02,.021).rotation.z=s*.41
  }
  const upper=group(chest,.476*s,.58),elbow=group(upper,0,-.45),wrist=group(elbow,0,-.48)
  arms.push({upper,elbow,wrist,s})
  organic(upper,shell,0,-.19,0,.145,.316,.157)
  organic(upper,trim,0,.037,0,.26,.21,.235)
  for(let j=0;j<3;j++)box(upper,iron.color.getHex(),s*j*.105,.26-j*.042,0,.097,.51,.093,cone).rotation.z=-s*(.24+j*.52)
  const width=.181
  box(elbow,shell.color.getHex(),0,-.229,0,width,.36,width,rock)
  for(let y of [-.12,-.35])box(elbow,fire,0,y,0,width*1.02,.056,width*1.03,rock)
  organic(wrist,iron,0,-.077,0,width,.18,width)
  for(let j=-1;j<2;j++)box(wrist,gold,j*.073,-.233,-.082,.045,.286,.051,cone).rotation.x=PI+.4
 }
 if(boss){
  for(let i=-4;i<=4;i++)box(chest,gold,i*.094,.05+.017*i*i,-.285+.009*i*i,.53,.65,.55,linkShape).rotation.z=.23*i
 }
 const max=1280
 return {type,root,p:root.position,body,chest,head,jaw,arms,legs,crack,boss,heavy,max,hp:max,seed:random()*6,step:0,cool:.65,stun:0,flinch:0,wind:0,recovery:0,open:0,birth:boss?0:.64}
}
function demonPose(e,dt,moving,raise=0,slam=0){
 const ash=e.type==='ash'
 e.step+=dt*(ash?16:e.heavy?4:5)
 const step=moving?sin(e.step):0
 e.body.position.y=(ash?-.28:0)+.04*Math.abs(step)+.035*sin(t*3+e.seed)-e.birth*3
 e.chest.rotation.x=e.open?.26+sin(t*6)*.046:(ash?-.96:e.heavy?-.21:-.12)+.34*raise-.56*slam+e.flinch
 e.head.rotation.x=-.8*e.chest.rotation.x
 for(const {s,thigh,knee} of e.legs){
  thigh.rotation.x=(ash?.66:.18)+s*step*.57;knee.rotation.x=ash?-1.18:-.32
 }
 for(const {s,upper,elbow} of e.arms){
  upper.rotation.x=(ash?.97:.11)-step*s*(ash?.86:e.heavy?.29:.49)+raise*2.33+slam*.61
  upper.rotation.z=s*((ash?.44:.35)+.51*raise)
  elbow.rotation.x=.36+.31*raise
 }
}
const keeperVoice=new Audio(media['keeper.wav'])
keeperVoice.preload='auto'
const ashSmoke=new T.SpriteMaterial({map:mistMap,color:0x090610,transparent:true,opacity:.84,depthWrite:false})
function smoke(parent,x,y,z,size){
 const o=put(parent,new T.Sprite(ashSmoke),x,y,z);o.scale.setScalar(size);return o
}
// A single scrolling tile beneath the causeway. Floor seams are baked once
// into a dark emissive map instead of spawning lights at each crack.
function fissures(lake){
 const rng=seeded(lake?914:903)
 return texture(512,512,(c,w,h)=>{
  c.fillStyle=lake?'#5d1c16':'#000';c.fillRect(0,0,w,h)
  if(lake){
   for(let i=0;i<290;i++){
    const x=rng()*w,y=rng()*h,r=4+42*rng()
    c.fillStyle=['#291c26','#fe6812','#8a190d','#251922','#361719'][i%5]
    c.beginPath();c.ellipse(x,y,r*1.64,r*.47,.16*sin(x),0,TAU);c.fill()
   }
  }
  for(let i=0;i<(lake?92:33);i++){
   let x=i%2?rng()*132:512-rng()*142,y=rng()*512
   if(lake)x=rng()*512
   if(!lake&&i%5===0)x=120+260*rng()
   const a=rng()*TAU
   c.beginPath();c.moveTo(x,y)
   for(let j=0;j<17;j++){
    const turn=a+(rng()-.5)*2.27
    x+=cos(turn)*6;y+=sin(turn)*5;c.lineTo(x,y)
    if(j%5===3){c.lineTo(x+12*cos(turn+1.3),y+12*sin(turn+1.3));c.lineTo(x,y)}
   }
   for(const [size,col] of [[11,'#c52c060e'],[5,'#f6460a2b'],[1.22,'#f75a0b'],[.48,'#ffd278']]){
    c.lineWidth=size*(lake?2.2:.78);c.strokeStyle=col;c.stroke()
   }
  }
  if(lake){
   const data=c.getImageData(0,0,w,h),d=data.data
   const copy=d.slice()
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=(i+Math.round(8*sin(j*.147)+11*cos(j*.049))+w)%w
    const y=(j+Math.round(6*sin(x*.14)+8*sin(x*.037))+h)%h
    for(let k=0;k<3;k++)d[(j*w+i)*4+k]=copy[(y*w+x)*4+k]
   }
   c.putImageData(data,0,0)
  }
 })
}
function ravine(land){
 const rand=seeded(84)
 for(const s of [-1,1]){
  for(let i=0;i<9;i++){
   const z=19-i*4.8,x=s*(z>=11?5+rand()*4:12.8+rand()*2.5)
   const h=1.65+rand()*5.9,base=z>=11?-3:0
   const cut=i%3===0
   for(let j=0;j<5;j++){
    const y=base+j*h/5
    const cap=box(land,0x31303e,x,y,z,.83,h/5-.045,.83,ruinDrum)
    if(j===4)cap.rotation.z=s*.23
    box(land,0x191a29,x,y-h*.1,z,.88,.091,.88,ruinDrum)
   }
   if(cut)box(land,0x343141,x+s*.4,base+h+.14,z,.93,1.74,.99,ruinDrum).rotation.z=-.6*s
   for(let j=0;j<5;j++)box(land,0x161723,x+rand()*2-1,base-.3,z+2*rand()-1,1.06,1+rand()*1.64,1.12,rock).rotation.z=rand()
  }
 }
}
const ruinDrum=new T.CylinderGeometry(1,1,1,9)
const abyss={
 phase:'',checkpoint:false,
 get locked(){return ['fall','drag','speech','pull','landed'].includes(this.phase)},
 build(land,rng){
  scene.fog.color.set(0x302839);scene.fog.density=.021
  light.color.set(0xffb985);hemi.color.set(0xb2c2ea);fill.color.set(0xb0ccff)
  veils.forEach(o=>o.material.opacity=.009)
  ground.scale.set(26,24,1);ground.position.z=-2
  box(land,0x171622,0,-1.54,-2,26,3,24)
  ground.material.emissiveMap=fissures(false);ground.material.emissive.set(0xdb8837)
  stage.userData.stoneTextures.push(ground.material.emissiveMap)
  this.magma??=new T.MeshBasicMaterial({map:fissures(true)})
  this.magma.map.wrapT=this.magma.map.wrapS=T.RepeatWrapping
  this.magma.map.repeat.set(3,4)
  this.river=put(stage,new T.Mesh(disk,this.magma),0,-2.63,14)
  this.river.rotation.x=-PI/2;this.river.scale.set(56,58,1)
  ravine(land)
  this.bridge=group(stage);this.slabs=[]
  for(let i=0;i<8;i++)for(let j=-1;j<=1;j++){
   const slab=group(this.bridge,j*1.89,4,10+i*2)
   box(slab,0x504350,0,-.45,0,1.866,.88,1.976)
   box(slab,0x777483,0,-.036,0,1.819,.076,1.92)
   this.slabs.push(slab)
  }
  for(let i=0;i<120;i++){const slab=this.slabs[i%24];box(slab,i%2?0xbfb1a7:0x453949,rng()*1.79-.89,.012,rng()*1.86-.93,rng()*.14,.012,.051,rock)}
  for(let s of [-1,1]){
   for(let i=0;i<65;i++){
    const x=s*(14.5+7*rng()),z=rng()*54-22,h=1+12*rng()
    box(land,0x171622,x,h/2-3,z,1.6,h,1.52,rock).rotation.z=s*.15
    if(i%3===0)box(land,'#ef390a',x-1.13*s,h/2-4,z,.17,h,.16,rock)
   }
   for(let z=-12;z<10;z+=4){
    box(land,0x372330,s*12.76,.44,z,.69,1.52,1.32,rock)
    halo(stage,0xff4605,s*12.55,.99,z,3.7)
    for(let i=0;i<10;i++)box(land,'#ff3d0b',s*(12.68+rng()),.55,z+rng(),.124,1+rng()*2,.2,cone)
   }
   for(let z=10;z<=24;z+=4){
    const slab=this.slabs[(z-10)/2*3+(s===1?2:0)],x=s*.89
    box(slab,0x312339,x,.13,0,.45,2.5,.45)
    box(slab,0xb76a32,x,1.26,0,.59,.14,.59)
    halo(slab,0xff5a09,x,1.46,0,2)
    if(z<22)for(let i=0;i<13;i++)box(slab,0x593f43,x,1-.64*sin(i*PI/13),i*4/13,1,1.53,1,linkShape).rotation.set(PI/2,i%2*1.4,0)
   }
   for(let i=0;i<8;i++){
    const x=s*(5+i*1.45)
    box(land,0x23182b,x,4,-14.1,1.42,9,2)
    box(land,0x493442,x,4,-13,.24,8,.44)
    box(land,0x382135,x,9,-14,1.05,3+rng()*5,1.05,cone)
    box(land,'#fc430c',x+.45,4,-13.08,.053,7,.07)
   }
   const x=s*4.48
   box(land,0x332131,x,5,-13,1.39,11,2.05)
   for(let y of [1,6.8,8.9,10.43])box(land,0x98613d,x,y,-13,1.83,.29,2.4)
   for(let j=0;j<30;j++)box(land,0x74504a,x+s*j*.33,9-.26*j+.006*j*j,-11.81,1.56,2.22,1.55,linkShape).rotation.set(0,j%2*.67,1.01)

  }
  gateFilm.build()
  box(land,0x201623,0,9.52,-13,12,2.3,2.57)
  for(let y of [8.5,10.49])box(land,0x9e5733,0,y,-13,13,.14,2.84)
  this.door=group(stage,0,8.55,-12.84)
  for(let i=-6;i<=6;i++){
   box(this.door,0x392538,i*.601,4.3,0,.574,8.6,.67)
   box(this.door,0xba693e,i*.601,.45,0,.302,.91,.322,cone).rotation.x=PI
  }
  for(let y of [.85,3.93,7.1])box(this.door,0x824c39,0,y,.4,7.86,.26,.16)
  for(let i=0;i<3;i++)box(this.door,i===1?0x21172a:gold,0,4,.55+.08*i,2.32-i*.87,2.32-i*.87,.13).rotation.z=.785
  this.clouds=Array.from({length:12},(_,i)=>smoke(stage,(i%2?1:-1)*(12+rng()*4),0,rng()*31-14,4+rng()*3))
  this.curtain=group(stage)
  for(let i=0;i<13;i++)smoke(this.curtain,(i%4-1.5)*1.3,2+i%3,-5.2+i%2,5)
  this.chain=group(stage)
  this.dust??=new T.SpriteMaterial({map:mistMap,color:0xe6c6a7,opacity:.42,transparent:true,depthWrite:false})
  this.steel??=new T.MeshStandardMaterial({color:0xc3ccde,metalness:.57,roughness:.34,emissive:0x282936})
  this.links=new T.InstancedMesh(linkShape,this.steel,88)
  this.links.frustumCulled=false;this.links.instanceMatrix.setUsage(T.DynamicDrawUsage)
  this.chain.add(this.links)
  this.path=Array.from({length:34},()=>new V);this.dist=new Float32Array(34);this.tangent=new V
  this.weight=group(this.chain)
  box(this.weight,0x514e60,0,0,0,.51,.51,.51,rock)
  for(let i=0;i<8;i++)box(this.weight,0xe0b578,.44*sin(i*.785),.44*cos(i*.785),0,.135,.62,.135,cone).rotation.z=-i*.785
  this.vent=group(stage)
  for(let i=0;i<18;i++){
   const a=i*2.4,d=.39*(i%5)
   box(this.vent,i%3?'#ff3606':'#ffca4a',d*sin(a),1,d*cos(a),.37,1.8+rng()*2,.38,cone)
  }
  this.warning=group(stage)
  this.red=flat(this.warning,area,0xff0814,.55,.084)
  flat(this.warning,circle,0xff3721,1,.085)
  this.clock=flat(this.warning,circle,0xffdfac,1,.09)
  this.warning.scale.setScalar(2.38)
  stage.userData.ventMaterials=this.warning.children.map(o=>o.material)
 },
 start(retry){
  this.checkpoint=retry;this.retry=retry;this.phase='bridge';this.age=0
  $('touch').classList.toggle('crossing',!retry)
  this.chain.visible=this.curtain.visible=this.warning.visible=this.vent.visible=false
  gateFilm.reset();this.bridge.visible=true;this.door.visible=true;this.door.position.y=8.55
  this.slabs.forEach((s,i)=>{s.position.set((i%3-1)*1.89,4,10+2*Math.floor(i/3));s.rotation.set(0,0,0)})
  arrival=0;this.clink=0;this.boss=null
  hero.p.set(0,4,21);focus.copy(hero.p)
  if(retry)this.intro()
  else say('राख का पुल पार करो  ↑',10)
 },
 clamp(p){
  if(place===10&&typeof chapterEleven!=='undefined')return chapterEleven.bound(p)
  if(this.phase==='bridge'){p.x=clamp(p.x,-2.26,2.26);p.z=clamp(p.z,13,22);return}
  p.x=clamp(p.x,-11.72,11.72);p.z=clamp(p.z,-11.44,8.77)
 },
 status(){
  if(!wave)return 'राख का पुल'
  if(wave<3)return 'दल '+wave+' / 2　◆　'+enemies.length+' दानव'
  return 'नरक का द्वारपाल　·　'+(this.boss.open?'वार करो':this.boss.wind?'बचो':'कवच')
 },
 spawn(){
  const slots=wave?[[5,-6],[-6,-4],[2,-8],[-4,-9]]:[[-4,-1],[4,-2],[0,-7]]
  slots.push([7,-2],[-8,1],[8,1])
  encounters[3][wave++].forEach((type,i)=>{
   let [x,z]=slots[i]
   if(hypot(x-hero.p.x,z-hero.p.z)<5)z=hero.p.z<0?5:-7
   addFoe(type,x,z,i)
   effect(smoke(scene,x,1,z,3.8),.87,new V(0,4,0))
  })
  say(wave===1?'लाल घेरे से बाहर निकलो':'अंगार दानव की लहर से बगल में बचो',3)
  hiss(680,90,.75,.39)
 },
 progress(dt){
  if(enemies.length){waitWave=0;return}
  if(wave===3)this.chain.visible=false
  if((waitWave+=dt)<1.38)return
  waitWave=0
  if(wave===3){story.start('breach');return}
  if(wave===2){this.intro();return}
  hp=Math.min(stats.max,hp+25);this.spawn()
 },
 hazards(dt){
  if(this.phase!=='field')return
  this.heat-=dt
  if(this.heat<=1.55&&!this.warning.visible&&this.heat>0){
   this.warning.position.copy(hero.p);this.warning.visible=true
   tone(92,340,1.48,.14)
  }
  if(this.heat>0){
   this.red.material.opacity=.44+.21*sin(t*15)
   this.clock.scale.setScalar(clamp(1-this.heat/1.55,.001,1))
  }else{
   if(this.warning.visible){
    this.warning.visible=false;this.vent.visible=true;this.vent.position.copy(this.warning.position)
    if(hero.p.distanceTo(this.vent.position)<2.38)hurt(20)
    ripple(this.vent.position,0xff3609,2.7,.38);shake=.12
    hiss(3200,120,.51,.54);tone(95,26,.54,.34)
   }
   this.vent.scale.y=Math.max(.01,sin(-this.heat*PI/.62))
   if(this.heat<-.62){this.vent.visible=false;this.heat=4.3}
  }
 },
 ai(e,dt){
  const boss=e.boss,ash=e.type==='ash',p=hero.p,d=e.p.distanceTo(p)
  for(const k of ['birth','recovery','stun','flinch','cool','open'])e[k]=Math.max(0,(e[k]||0)-dt)
  let moving=false,lift=0,slam=0
  if(e.wind>0){
   e.wind=Math.max(0,e.wind-dt)
   const u=1-e.wind/e.total
   lift=ease(u/.55)*(1-ease((u-.82)/.18));slam=ease((u-.82)/.18)
   e.timer.scale.setScalar(u);e.fill.material.opacity=.18+.35*u
   const target=e.zone.position
   if(ash){
    const stop=target.clone().lerp(e.takeoff,Math.min(1,1.34/Math.max(.01,e.takeoff.distanceTo(target))))
    e.p.lerpVectors(e.takeoff,stop,ease((u-.47)/.53))
   }
   if(!e.wind){
    e.zone.visible=false;e.cool=boss?1.45:ash?1.59:2.42;e.recovery=.63
    if(e.heavy){
     const a=Math.atan2(target.x-e.p.x,target.z-e.p.z)
     for(let j=-4;j<=4;j++){
      const o=group(scene);o.position.copy(e.p)
      box(o,'#ff3808',0,.57,0,.46,1.54,.44,cone)
      box(o,lit,0,.34,0,.28,.99,.29,cone);halo(o,0xff470c,0,.55,0,1.74)
      bolts.push({o,v:new V(sin(a+j*.124)*8,0,cos(a+j*.124)*8),life:1.8,damage:17})
     }
    }
    const miss=p.distanceTo(target)>=e.radius||immune>0||rain.casting
    e.missed=miss
    if(!miss)hurt(boss?32:ash?11:17)
    ripple(target,0xff5b1c,e.radius,.31)
    if(!ash){tone(124,28,.46,.37);shake=boss?.05:.145;if(boss)this.impactFX(target);else sparks(target,'#ff5b11',14)}
    if(boss){
     chainSound()
     if(miss){
      e.open=e.recovery=3.28;e.cool=3.94
      say('ज़ंजीर फँसी! चमकती दरार पर वार करो',2.55)
     }else say('लाल घेरे से बचो और ज़ंजीर फँसाओ',1.41)
    }
   }
  }else if(e.recovery>0){
   slam=clamp(e.recovery/.63,0,1)
  }else if(!e.stun&&!e.birth){
   face(e,p)
   const dir=p.clone().sub(e.p).normalize()
   if(!e.cool&&(boss||d<(ash?6.4:8.5))){
    const center=e.heavy?e.p.clone().addScaledVector(dir,1.41):p
    prepare(e,boss?'chain':ash?'pounce':'wave',boss?2.52:ash?1.48:1.83,boss?1.53:ash?.71:1.17,center)
    if(boss){say('ज़ंजीर से बचो',1.39);chainSound()}
   }else{
    moving=d>(boss?3.6:ash?1.77:2.72)
    if(boss&&e.hp<=e.max*.5&&d>2.4&&e.cool>.24){
     const side=e.chainSide||1
     e.p.x+=dir.z*side*dt*1.95;e.p.z-=dir.x*side*dt*1.95;moving=true
    }
    if(moving)e.p.addScaledVector(dir,dt*(boss?3.15:ash?4.46:1.72))
    if(d<1.2)e.p.addScaledVector(dir,-dt*4)
    for(const other of enemies)if(other!==e&&other.p.distanceTo(e.p)<1.6)e.p.addScaledVector(e.p.clone().sub(other.p).normalize(),dt*2)
    this.clamp(e.p)
   }
  }
  if(boss){
   e.crack.visible=!!e.open
   if(e.open){
    e.crack.scale.setScalar(1.21+.12*sin(t*10))
    e.crack.position.z=-.374
   }
  }
  demonPose(e,dt,moving,lift,slam)
  if(boss)arts.keeper(e)
 },
 // The attack clock and locked target belong to the existing combat simulation.
 // Sample the launch from that clock, after posing the arm.
 swingChain(e){
  const u=e.wind>0?1-e.wind/e.total:0
  const pull=ease(u/.4),lift=ease((u-.37)/.34),send=ease((u-.7)/.3)
  const sideCast=e.hp<=e.max*.5&&e.chainSide<0?pull*(1-send):0
  const {upper,elbow}=e.arms[0]
  const recover=e.recovery>0
  e.chest.rotation.y=recover?-.21:.58*pull-.79*send
  e.head.rotation.y=-.74*e.chest.rotation.y
  upper.rotation.z=-.44-.71*pull+.86*send-.61*sideCast
  upper.rotation.x=recover?1.36:.13-1.14*pull+4.21*lift-1.78*send
  elbow.rotation.x=recover?.21:.34+.97*pull-1.22*send
  if(recover){
   upper.rotation.z=-.42
   this.chainTo(e,this.stuck,.22)
   return
  }
  const travel=ease((u-.38)/.39)
  const tip=new V(1.92+2.23*pull-2.15*travel+2.3*sideCast,.38+4.99*travel-1.42*sideCast*travel,2.83-3.76*pull-.54*travel)
  tip.applyAxisAngle(up,e.body.rotation.y-PI).add(e.p)
  if(e.wind>0){
   this.stuck=e.zone.position.clone().add(new V(0,.14,0))
   tip.lerp(this.stuck,ease((u-.73)/.27))
  }
  this.chainTo(e,tip,2.13*(1-travel)+.25*travel)
 },
 chainTo(e,end,sag){
  this.sag=sag
  this.weight.position.copy(end)
 },
 // One instanced draw for interlocking forged rings. Redistribute them by
 // arc length so links don't bunch up where the hanging chain meets the floor.
 drawLinks(){
  const start=this.boss.arms[0].wrist.getWorldPosition(new V)
  const path=this.path,dist=this.dist
  let len=0
  for(let i=0;i<path.length;i++){
   const f=i/(path.length-1),v=path[i].lerpVectors(start,this.weight.position,f)
   v.y=Math.max(.135,v.y-this.sag*sin(PI*f))
   if(i)len+=v.distanceTo(path[i-1])
   dist[i]=len
  }
  const count=this.links.count=clamp(Math.round(len/.39),2,this.links.instanceMatrix.count)
  let j=1
  for(let i=0;i<count;i++){
   const d=len*(i+.5)/count
   while(j<path.length-1&&dist[j]<d)j++
   const p=path[j-1],q=path[j]
   dummy.position.lerpVectors(p,q,(d-dist[j-1])/Math.max(.00001,dist[j]-dist[j-1]))
   dummy.scale.set(1.54,len/count/.19,1.54)
   dummy.quaternion.setFromUnitVectors(up,this.tangent.subVectors(q,p).normalize())
   dummy.rotateY(.43+(i%2)*PI/2+.14*sin(i))
   dummy.updateMatrix();this.links.setMatrixAt(i,dummy.matrix)
  }
  this.links.instanceMatrix.needsUpdate=true
 },
 impactFX(p){
  for(let i=0;i<8;i++){
   const a=i*2.4,v=new V(cos(a)*3,1.2+i*.44,sin(a)*3)
   const spark=box(scene,i%2?'#ffae46':'#fff4bd',p.x,.15,p.z,.043,.043,.35)
   spark.quaternion.setFromUnitVectors(new V(0,0,1),v.clone().normalize())
   effect(spark,.35,v)
  }
  for(let i=0;i<5;i++){
   const puff=put(scene,new T.Sprite(this.dust),p.x,.16,p.z)
   puff.scale.set(1.63,.98,1)
   effect(puff,.4,new V(cos(i*2.4)*3.77,2.32,sin(i*2.4)*3.77))
  }
 },
 entryStrike(p,strong=false){
  const count=strong?(handheld?9:13):3
  const base=p.clone().setY(.065)
  contact.spray(base,strong?'#ffd38a':'#ffb340',strong?24:8,.085)
  this.entryRock??=surface(0x5e4a4c,'rock')
  for(let i=0;i<count;i++){
   const a=i*2.4+t*.8,sz=(strong?.14:.08)+random()*(strong?.22:.10)
   const o=piece(scene,this.entryRock,rock,p.x+cos(a)*.09,.12,p.z+sin(a)*.09)
   o.scale.set(sz,sz*.72,sz*.9);o.rotation.set(a,.4*a,a*.6)
   const speed=strong?2.2+random()*3:1+random()*1.8
   effect(o,strong?.82:.47,new V(cos(a)*speed,1.25+random()*(strong?2.9:1.25),sin(a)*speed))
  }
  for(let i=0;i<(strong?4:1);i++){
   const a=i*2.4+t,puff=put(scene,new T.Sprite(this.dust),p.x,.13,p.z);puff.scale.set(strong?1.88:.82,strong?1.0:.4,1)
   effect(puff,strong?.65:.32,new V(cos(a)*1.7,1.4,sin(a)*1.7))
  }
  const scratch=box(scene,0x291d23,p.x,.025,p.z,.13,.025,strong?.87:.39);scratch.rotation.y=.26*sin(t*7)
  effect(scratch,strong?2.10:1.15,null)
 },
 // Cinematic time is separate from combat. No AI, attacks or damage until the gate lands.
 intro(){
  this.checkpoint=true;stats.lastScore=score;stats.lastKills=kills
  clearScene();clearControls();resetAction()
  hp=stats.max;wave=3;arrival=0
  hero.p.set(0,0,3.8);focus.copy(hero.p);hero.body.rotation.y=0;pose()
  addFoe('keeper',0,-7,0);this.boss=enemies[0]
  this.bridge.visible=this.warning.visible=this.vent.visible=false
  this.chain.visible=this.curtain.visible=true;this.curtain.position.y=0
  this.pulled=false;this.phase='drag';this.age=0;this.clink=0;this.entryThrown=false;this.dragBurst=0;this.entryWhip=false
  $('keeperText').hidden=true;$('skipGate').hidden=!this.retry
  this.overlay(true)
  this.dragEnd=new V(1.77,.37,1);demonPose(this.boss,0,false,.86)
  this.entryFrom=this.boss.arms[0].wrist.getWorldPosition(new V);this.chainTo(this.boss,this.entryFrom,0)
 },
 overlay(show){
  document.body.classList.toggle('gateScene',show)
  $('passage').hidden=!show
 },
 menu(mode){
  if(mode==='pause'){
   if(this.phase==='speech')keeperVoice.pause()
   this.overlay(false)
  }else if(mode==='play'){
   if(['drag','speech','pull','landed'].includes(this.phase))this.overlay(true)
   if(this.phase==='speech'&&!this.fallback&&!this.ended)this.speak()
  }else{
   $('touch').classList.remove('crossing')
   this.stop();this.overlay(false);this.phase=''
  }
 },
 stop(){
  this.voiceId=(this.voiceId||0)+1
  if(this.phase==='speech'||this.phase==='pull')keyLight.intensity=0
  keeperVoice.onended=keeperVoice.onerror=null;keeperVoice.pause()
 },
 speak(){
  const id=++this.voiceId
  keeperVoice.onended=()=>{if(id===this.voiceId)this.ended=true}
  const failed=()=>{if(id===this.voiceId&&state==='play'){this.fallback=true;this.stop()}}
  keeperVoice.onerror=failed
  try{keeperVoice.play().catch(failed)}catch{failed()}
 },
 mute(){
  keeperVoice.muted=muted
  if(this.phase==='speech'&&muted)this.read=true
 },
 sequence(dt){
  this.river.visible=this.phase==='bridge'||this.phase==='fall'
  if(this.river.visible)this.magma.map.offset.set(.018*t,.037*t)
  for(const [i,o] of this.clouds.entries()){
   o.position.y=(i*1.26+t*.76)%9-1
   o.visible=!rain.active||Math.abs(o.position.x-hero.p.x)>6
  }
  if(this.phase==='field'||this.phase==='fight')return false
  this.age+=dt
  const age=this.age
  if(this.phase==='bridge'){
   if((this.clink-=dt)<=0){chainSound();this.clink=1.37}
  }
  if(this.phase==='bridge'){
   immune-=dt;notice-=dt;control(dt)
   if(hero.p.z<=14.7){
    this.phase='fall';this.age=0;this.launch=hero.p.clone();clearControls()
    shake=.24;tone(100,20,1.45,.47);hiss(1300,55,1.1,.6);notice=0
   }
   return true
  }
  if(this.phase==='fall'){
   this.slabs.forEach((o,i)=>{
    const a=Math.max(0,age-.039*i)
    o.position.y=4-12*a*a;o.rotation.x=a*sin(i)*3;o.rotation.z=cos(i)*a*2
   })
   const u=clamp(age/1.15,0,1)
   hero.p.lerpVectors(this.launch,new V(0,0,5.8),u);hero.p.y=4*(1-u*u)+sin(PI*u)*.71
   stride+=dt*8;pose()
   if(u===1){
    $('touch').classList.remove('crossing')
    hero.p.y=0;this.bridge.visible=false;this.phase='field';this.heat=2.85;dash=immune=0
    shake=.21;ripple(hero.p,0xf58b59,3,.38);tone(110,29,.52,.41);this.spawn()
   }
   return true
  }
  const e=this.boss
  demonPose(e,dt,false,this.phase==='pull'?ease(age/.4):0)
  if(this.phase==='drag'){
   const toss=.52,dragTime=Math.max(0,age-toss)
   if(!this.entryWhip){this.entryWhip=true;weaponSfx.play('chainWhip',.88)}
   if(age<toss){
    const u=age/toss,tip=this.entryFrom.clone().lerp(new V(1.77,.37,1),ease(u))
    tip.y+=1.32*sin(PI*u);this.dragEnd.copy(tip)
    demonPose(e,0,false,.84*(1-ease(u)));this.chainTo(e,tip,.42+.7*u)
   }else{
    this.dragEnd.set(1.77,.37,1-dragTime*2.18)
    this.chainTo(e,this.dragEnd,2.2)
    if(!this.entryThrown){this.entryThrown=true;weaponSfx.play('chainStone',.97);weaponSfx.play('chainScrape',.75);this.entryStrike(this.dragEnd,true);shake=.11}
    if(dragTime>=.18&&this.dragBurst<7&&dragTime>=.18+this.dragBurst*.21){this.dragBurst++;this.entryStrike(this.dragEnd,false)}
   }
   if(age>=toss+1.69){
    this.phase='speech';this.age=0
    this.stop();this.ended=false;this.read=this.fallback=muted
    this.lastVoice=this.stall=0
    $('keeperText').hidden=false
    if(!muted){keeperVoice.currentTime=0;keeperVoice.muted=false;this.speak()}
   }
  }else if(this.phase==='speech'){
   this.curtain.position.y=7*ease(age/.42)
   const pos=keeperVoice.currentTime
   // Watch only lack of progress, never limit the duration of a playing line.
   if(!this.fallback&&!this.ended){
    this.stall=pos>this.lastVoice?0:this.stall+dt;this.lastVoice=pos
    if(this.stall>3){this.stop();this.fallback=true}
   }
   const speech=this.fallback?age:pos
   articulate(e,speech)
   e.head.rotation.y=.095*sin(speech*1.04)
   if((this.ended||this.fallback)&&(!(this.read||this.fallback)||age>=8.5)){
    articulate(e,0);this.phase='pull';this.age=0;this.stop();$('keeperText').hidden=true
   }
  }else if(this.phase==='pull'){
   this.chainTo(e,this.dragEnd.clone().lerp(new V(2.9,3.48,-6.35),ease(age/.53)),0)
   if(!this.pulled){this.pulled=true;weaponSfx.play('chainPull',.88)}
   this.door.position.y=8.55*(1-clamp((age-.46)/.66,0,1)**2)
   if(age>=1.12&&this.pulled){this.slam();this.pulled=false;this.phase='landed';this.age=0}
  }else if(this.phase==='landed'&&age>.47)this.fight()
  return true
 },
 slam(){
  shake=.36;weaponSfx.play('gateStone',.95)
  for(let j=-3;j<=3;j++)effect(smoke(scene,j,1,-11.8,4.6),1,new V(0,5,0))
  this.entryStrike(new V(0,.1,-11.8),true)
 },
 fight(){
  this.stop();this.overlay(false);this.phase='fight';keyLight.intensity=0
  this.curtain.visible=false;this.door.position.y=0;this.pulled=false
  articulate(this.boss,0);this.boss.head.rotation.y=0;this.boss.cool=1.6
  clearControls();say('लाल घेरे से बचकर ज़ंजीर फँसाओ',2.2)
 },
 camera(){
  if(this.chain.visible)this.drawLinks()
  const p=hero.p,a=this.age
  if(this.phase==='bridge'||this.phase==='fall'){
   const fall=this.phase==='fall'?ease(a/1.15):0
   cam.position.set(p.x*.78+shake,7.65-2*fall,p.z+6.9)
   cam.lookAt(p.x*.75,p.y+1,p.z-3.5)
  }else if(this.phase==='drag'){
   const lift=a<.52?1-ease(a/.52):0
   cam.position.set(3.13+1.4*lift,.68+2.2*lift,this.dragEnd.z+1.72+1.2*lift)
   cam.lookAt(this.dragEnd.x,.38+(this.dragEnd.y-.38)*lift,this.dragEnd.z-.26)
  }else if(this.phase==='speech'){
   const head=this.boss.head.getWorldPosition(new V)
   keyLight.position.copy(head).add(new V(-.52,.38,1.66))
   keyLight.intensity=2.85
   cam.position.copy(head).add(new V(.41-.34*ease(a/5),-.21,2.87-.69*ease(a/3)))
   cam.lookAt(head.x,head.y-.039,head.z)
  }else if(this.phase==='pull'||this.phase==='landed'){
   cam.position.set(1.72+shake*sin(t*120),2.91+shake*cos(t*118),8.5);cam.lookAt(0,4.12,-8)
  }else if(this.phase==='fight'&&!film.active&&!rain.casting){
   const q=this.boss.p,dist=p.distanceTo(q)
   cam.position.set((p.x+q.x)/2+Math.min(shake,.05),7+dist*.55,Math.max(q.z,p.z)+8.4)
   cam.lookAt((p.x+q.x)/2,1.42,(p.z+q.z)/2)
  }
 }
}
$('skipGate').onclick=()=>{if(state==='play'&&abyss.retry&&abyss.locked)abyss.fight()}

