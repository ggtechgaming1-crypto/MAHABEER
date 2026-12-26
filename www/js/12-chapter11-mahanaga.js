// Chapter 11: नागिन वन · खुला जंगल (Open-World Lush Jungle, Rolling Hills, Forest Trees & Sky)
// Vast 56x106 sunlit green forest valley (NO indoor walls/rooms), 2 open-air mystical puzzles,
// sculpted Naga Warrior & Venom Fiend + demons, and Main Boss: महानागिन वासुकि (Colossal Forest Serpent).

const nagaWorld={
 halfWidth:28,
 halfDepth:53,
 gates:[],
 puddles:[],
 lanterns:[],
 floor(){
  // Lush sunlit jungle grass + wildflowers + winding earthy moss forest trail
  const map=texture(512,512,(c,w,h)=>{
   const rnd=seeded(1107)
   const g=c.createLinearGradient(0,0,0,h)
   g.addColorStop(0,'#2f6c2e');g.addColorStop(.5,'#3d8237');g.addColorStop(1,'#2c642b')
   c.fillStyle=g;c.fillRect(0,0,w,h)
   // Dappled sunlit grass & rich moss patches
   for(let i=0;i<2200;i++){
    const x=rnd()*w,y=rnd()*h,rx=4+rnd()*26,ry=2+rnd()*12
    c.fillStyle=i%3===0?'rgba(116,184,74,.24)':i%3===1?'rgba(32,78,34,.28)':'rgba(156,214,96,.16)'
    c.beginPath();c.ellipse(x,y,rx,ry,rnd()*PI,0,TAU);c.fill()
   }
   // Natural winding earthy forest dirt path down center
   c.strokeStyle='rgba(122,94,58,.46)';c.lineWidth=74;c.lineCap='round'
   c.beginPath();c.moveTo(w*.5,0)
   for(let y=0;y<=h;y+=32)c.lineTo(w*.5+sin(y*.022)*26,y)
   c.stroke()
   c.strokeStyle='rgba(148,118,74,.32)';c.lineWidth=42;c.stroke()
   // Tiny forest wildflowers & sunlit grass blades
   for(let i=0;i<420;i++){
    const x=rnd()*w,y=rnd()*h
    c.fillStyle=i%5===0?'rgba(255,236,120,.55)':i%7===0?'rgba(255,158,186,.45)':'rgba(164,232,112,.38)'
    c.fillRect(x,y,2,4)
   }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(4,7)
  map.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy())
  stage.userData.stoneTextures=[map]
  return new T.MeshStandardMaterial({map,bumpMap:grain,bumpScale:.045,roughness:.88,metalness:.03,color:0xdaf5cc})
 },
 build(land,rand){
  this.gates=[];this.puddles=[];this.lanterns=[]
  // Open sunlit jungle daylight atmosphere + 360° azure sky dome with golden sun & soft white clouds
  scene.background=new T.Color(0x54b2ec)
  scene.fog.color.set(0x9bd6cf);scene.fog.density=.0052
  const skyMap=texture(512,256,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h)
   g.addColorStop(0,'#1764b8');g.addColorStop(.32,'#3f9be0');g.addColorStop(.54,'#93dcf7');g.addColorStop(.66,'#e3f8de');g.addColorStop(1,'#4d8c4a')
   c.fillStyle=g;c.fillRect(0,0,w,h)
   // Radiant golden sun high in the open sky
   const sx=w*.62,sy=h*.24
   const sg=c.createRadialGradient(sx,sy,4,sx,sy,68)
   sg.addColorStop(0,'rgba(255,254,230,1)');sg.addColorStop(.28,'rgba(255,244,185,.72)');sg.addColorStop(1,'rgba(255,235,160,0)')
   c.fillStyle=sg;c.beginPath();c.arc(sx,sy,68,0,TAU);c.fill()
   // Soft drifting white clouds across upper sky hemisphere
   const cr=seeded(1199)
   for(let i=0;i<26;i++){
    const cx=cr()*w,cy=h*(.12+cr()*.34),cw=26+cr()*54,ch=8+cr()*14
    c.fillStyle='rgba(255,255,255,.42)'
    c.beginPath();c.ellipse(cx,cy,cw,ch,0,0,TAU);c.fill()
    c.fillStyle='rgba(255,255,255,.32)'
    c.beginPath();c.ellipse(cx+cw*.35,cy-ch*.25,cw*.65,ch*.85,0,0,TAU);c.fill()
   }
  })
  const skyDome=new T.Mesh(new T.SphereGeometry(148,24,14),new T.MeshBasicMaterial({map:skyMap,side:T.BackSide,fog:false,depthWrite:false}))
  stage.add(skyDome);stage.userData.sky=skyDome

  light.color.set(0xfff4d4);light.intensity=3.95
  hemi.color.set(0xcbeeff);hemi.intensity=1.35
  fill.color.set(0xd2ffe0);fill.intensity=1.25
  veils.forEach(o=>{o.material.color.set(0x88f2b8);o.material.opacity=.018})
  ground.scale.set(56,106,1);ground.position.set(0,0,0)

  // --- 1. NATURAL JUNGLE STREAMS (Flanking outer forest valley with river pebbles & lotus pads) ---
  for(const s of [-1,1]){
   const stream=box(land,0x2aa89e,s*25.2,-.14,0,5.2,.12,106)
   this.puddles.push(stream)
   // Smooth mossy river stones & floating emerald lotus pads along the streams
   for(let z=-46;z<=46;z+=7.5){
    const rx=s*(22.4+(rand()-.5)*1.4)
    const st=box(land,0x556b52,rx,.32,z,1.5+rand()*1.4,.75+rand()*.6,1.4+rand()*1.3,rock)
    st.rotation.y=rand()*PI
    // Lotus leaf & occasional pink forest lotus blossom on stream
    const lx=s*(24.6+(rand()-.5)*1.8),lz=z+2.2
    const pad=flat(land,area,0x2ca352,.92,-.04)
    pad.position.set(lx,-.04,lz);pad.scale.setScalar(.75+rand()*.45)
    if(Math.round(z)%2===0)box(land,0xff8fb8,lx,.08,lz,.26,.22,.26,globe)
   }
  }

  // --- 2. ROLLING GRASSY JUNGLE HILLS & MOSSY ROCK OUTCROPS AROUND THE OPEN VALLEY (NO WALLS!) ---
  const hillSpots=[
   [-34,36,16,9.5,18],[34,34,17,10.2,19],[-36,6,18,12.0,22],[36,4,17,11.5,20],
   [-35,-24,19,13.5,22],[35,-22,18,12.8,22],[-26,-62,22,16.0,20],[26,-62,22,15.5,20],
   [0,-72,30,19.5,22],[-24,62,20,11.0,18],[24,62,20,10.5,18]
  ]
  const hillMat=new T.MeshStandardMaterial({color:0x367534,roughness:.92,metalness:.02,bumpMap:grain,bumpScale:.08})
  const hillTopMat=new T.MeshStandardMaterial({color:0x529642,roughness:.9,metalness:.02})
  hillSpots.forEach(([hx,hz,rw,rh,rd],idx)=>{
   const h=piece(stage,idx%2?hillMat:hillTopMat,globe,hx,-rh*.22,hz)
   h.scale.set(rw,rh,rd)
   h.castShadow=false
  })

  // --- 3. BATCHED LUSH JUNGLE FOREST: 52 TALL TREES + 76 BUSHES & FERNS (Low GPU Draw Calls!) ---
  const treeCoords=[]
  // Dense natural tree lines flanking both sides of the open clearing & hills
  for(let z=-48;z<=46;z+=6.2){
   for(const s of [-1,1]){
    const tx=s*(21.8+rand()*9.5),tz=z+(rand()-.5)*3.2
    const sc=.85+rand()*.68
    treeCoords.push([tx,0,tz,sc])
   }
  }
  // Scenic sacred trees framing the open mountain horizon behind Boss Glade (z = -50..-58)
  for(let k=-4;k<=4;k++){
   if(Math.abs(k)<1)continue
   treeCoords.push([k*5.6+(rand()-.5)*1.5,0,-52-rand()*7,.95+rand()*.65])
  }
  // A few sunlit guardian trees inside the outer edges of the clearing (never blocking combat or paths!)
  for(const [tx,tz,sc] of [[-17.5,35,1.05],[17.5,35,1.1],[-17.8,2,1.15],[17.8,2,1.05],[-17.5,-28,1.2],[17.5,-28,1.15]]){
   treeCoords.push([tx,0,tz,sc])
  }

  const trunkGeo=new T.CylinderGeometry(.32,.56,5.2,7)
  const trunkMat=new T.MeshStandardMaterial({color:0x593d28,roughness:.92,metalness:.02})
  const canopyMat1=new T.MeshStandardMaterial({color:0x246b2c,roughness:.84,metalness:.02})
  const canopyMat2=new T.MeshStandardMaterial({color:0x3f9638,roughness:.82,metalness:.02})
  const canopyMat3=new T.MeshStandardMaterial({color:0x66b846,roughness:.8,metalness:.02})
  const tCount=treeCoords.length
  const trunks=new T.InstancedMesh(trunkGeo,trunkMat,tCount)
  const crownLow=new T.InstancedMesh(rock,canopyMat1,tCount)
  const crownMid=new T.InstancedMesh(rock,canopyMat2,tCount)
  const crownTop=new T.InstancedMesh(rock,canopyMat3,tCount)
  trunks.castShadow=!handheld;trunks.receiveShadow=true
  crownLow.castShadow=!handheld;crownMid.receiveShadow=true
  const m=new T.Object3D()
  treeCoords.forEach(([x,y,z,sc],i)=>{
   m.position.set(x,y+2.4*sc,z);m.rotation.set((rand()-.5)*.08,rand()*TAU,(rand()-.5)*.08);m.scale.set(sc,sc,sc);m.updateMatrix()
   trunks.setMatrixAt(i,m.matrix)
   m.position.set(x+(rand()-.5)*.4,y+5.1*sc,z+(rand()-.5)*.4);m.scale.set(2.5*sc,1.65*sc,2.5*sc);m.updateMatrix()
   crownLow.setMatrixAt(i,m.matrix)
   m.position.set(x+(rand()-.5)*.5,y+6.3*sc,z+(rand()-.5)*.5);m.scale.set(1.95*sc,1.45*sc,1.95*sc);m.updateMatrix()
   crownMid.setMatrixAt(i,m.matrix)
   m.position.set(x,y+7.3*sc,z);m.scale.set(1.25*sc,1.05*sc,1.25*sc);m.updateMatrix()
   crownTop.setMatrixAt(i,m.matrix)
  })
  stage.add(trunks,crownLow,crownMid,crownTop)

  // Lush Forest Bushes, Ferns & Wildflower Shrubs (Instanced)
  const bushCount=handheld?48:76
  const bushes=new T.InstancedMesh(rock,canopyMat2,bushCount)
  const bushFlowers=new T.InstancedMesh(globe,new T.MeshStandardMaterial({color:0xf7d859,roughness:.75}),Math.floor(bushCount/2))
  for(let i=0;i<bushCount;i++){
   const side=i%2?1:-1
   const bx=side*(16.2+rand()*9.5),bz=-48+rand()*96
   const bs=.75+rand()*1.1
   m.position.set(bx,bs*.42,bz);m.rotation.set(0,rand()*TAU,0);m.scale.set(bs*1.35,bs*.82,bs*1.25);m.updateMatrix()
   bushes.setMatrixAt(i,m.matrix)
   if(i%2===0){
    m.position.set(bx+(rand()-.5)*.5,bs*.88,bz+(rand()-.5)*.5);m.scale.setScalar(.18+rand()*.12);m.updateMatrix()
    bushFlowers.setMatrixAt(i/2,m.matrix)
   }
  }
  stage.add(bushes,bushFlowers)

  // --- 4. ZONE 3 SACRED NAGIN JUNGLE GLADE (z = -34): Open-air mossy standing stones & flowers ---
  for(let i=0;i<14;i++){
   const a=i*TAU/14,rx=cos(a)*17.2,rz=-34+sin(a)*13.2
   if(sin(a)>.68&&Math.abs(rx)<6.5)continue // Keep southern jungle entry trail completely open!
   const stoneH=1.4+(i%3)*.65
   const st=box(land,0x4c634a,rx,stoneH*.5,rz,1.45,stoneH,1.25,rock)
   st.rotation.y=a
   if(i%2===0){
    box(land,0xd4aa48,rx,stoneH+.12,rz,.68,.18,.68)
    box(land,'#58ffb0',rx,stoneH+.42,rz,.26,.45,.26,cone)
    if(!handheld||i%4===0)halo(stage,0x42ff9e,rx,stoneH+.55,rz,handheld?2.2:3.2)
   }
  }

  // --- 5. OPEN-AIR MYSTICAL FOREST-VINE BARRIERS (z = +14 & z = -18 — NO SOLID INDOOR WALLS!) ---
  for(const [gi,gz] of [[0,14],[1,-18]]){
   const node=group(stage,0,0,gz)
   // Twin moss-covered ancient jungle monoliths flanking the trail (open sky above!)
   for(const s of [-1,1]){
    box(land,0x495e47,s*7.4,2.8,gz,1.8,5.6,1.8,rock)
    box(land,0x347832,s*7.4,5.6,gz,2.4,1.1,2.2,globe) // mossy vine crown atop monolith
    box(land,0xcfa446,s*7.4,4.8,gz,2.05,.28,2.05)
    // Natural jungle boulders flanking further out (keeps forest path visually framed without walls)
    box(land,0x4b6348,s*13.5,1.2,gz,4.8,2.4,2.8,rock)
    box(land,0x347832,s*13.5,2.5,gz,3.6,1.6,2.4,globe)
   }
   // Shimmering open-air mystic emerald forest-vine energy barrier (you see trees & blue sky right through it!)
   const barrier=group(node,0,0,0)
   for(let k=-4;k<=4;k++){
    const vine=box(barrier,'#3dff9c',k*1.38,2.4,0,.14,4.6,.14)
    vine.rotation.z=sin(k*1.3)*.12
   }
   box(barrier,'#7affbe',0,2.5,0,12.2,.16,.12)
   box(barrier,'#d8b454',0,1.2,0,12.2,.12,.10)
   const glow=halo(barrier,0x36ff9e,0,2.4,.2,5.6)
   this.gates.push({index:gi,z:gz,node,barrier,glow,opened:false,openT:0})
  }
 },
 weather(){
  // Floating golden-green sunlit forest fireflies & drifting leaves
  if(arenaEmbers&&arenaEmbers.pts){
   arenaEmbers.pts.material.color.setHex(0xb8ff78)
  }
 }
}

// ============================================================================
// SCULPTED ANATOMICAL GEOMETRY HELPERS (Cached via form() for low GPU/thermal load)
// ============================================================================

// Sculpted reptilian-humanoid Naga head facing +Z with brow ridge, eye sockets, snout, cheekbones, jaw
function nagaWarriorHeadGeo(isVenom){
 return form('nagaSkull_'+(isVenom?'v':'g'),()=>{
  const bell=(x,a,b)=>Math.exp(-(((x-a)/b)**2))
  const sx=handheld?20:28,sy=handheld?16:22
  return grid(sx,sy,(u,v)=>{
   const y=-.23+v*.48,a=(u-.5)*TAU
   const sa=sin(a),ca=cos(a),X=Math.abs(sa)
   // Vertical radius profile (narrow chin -> strong jaw -> wide cheekbones -> cranium -> dome)
   const t=clamp((y+.23)/.48,0,1)
   const rx=(.075+.118*sin(t*PI)**.72)*(1-.14*bell(y,-.12,.06)+.1*bell(y,.02,.07))
   const rz=(.095+.135*sin(t*PI)**.68)
   let x=sa*rx,z=ca*rz
   // Forward face sculpting (+Z hemisphere where ca > 0)
   if(ca>0){
    const snout=(isVenom?.072:.058)*bell(X,0,.38)*bell(y,-.045,.075)
    const bridge=.034*bell(X,0,.22)*bell(y,.02,.065)
    const brow=.046*bell(X,.42,.32)*bell(y,.082,.028)
    const socket=-.036*bell(X,.44,.22)*bell(y,.032,.024)
    const cheek=.034*bell(X,.62,.26)*bell(y,-.025,.04)
    const jaw=.032*bell(X,.32,.36)*bell(y,-.15,.05)
    const mouth=-.022*bell(X,0,.36)*bell(y,-.11,.022)
    z+=(snout+bridge+brow+socket+cheek+jaw+mouth)*ca
    // Slight angular reptilian taper on upper snout
    x*=1-.12*bell(y,-.04,.06)*ca
   }else{
    // Occipital ridge at back of skull
    z-=.032*bell(y,.05,.09)*(-ca)
   }
   return [x,y,z,u*2,v]
  },true)
 })
}

// Smooth curved Cobra Hood flaring behind warrior's head (facing +Z)
function nagaWarriorHoodGeo(isVenom){
 return form('nagaWarHood_'+(isVenom?'v':'g'),()=>{
  const W=isVenom?.42:.46,H=isVenom?.44:.48
  const sx=handheld?16:22,sy=handheld?12:16
  return grid(sx,sy,(u,v)=>{
   const s=(u-.5)*2 // -1..+1 across width
   const flare=sin(v*PI)**.68
   const x=s*W*flare
   const y=-.28+v*H*1.32
   // Hood sweeps back behind head and arches slightly forward at outer edges & crown
   const arch=cos(s*1.35)*.11
   const cup=sin(v*PI)*.09
   const z=-.14-arch+(1-Math.abs(s))*.04+cup*(Math.abs(s)*.7)+v*.06
   return [x,y,z,u,v]
  })
 })
}

// Sculpted 5-fingered clawed Naga hand facing +Z (packed into single draw call)
function nagaHand(parent,skinMat,goldMat,s,grip){
 const hand=group(parent,0,-.34,0)
 // Sculpted palm + wrist cuff
 organic(hand,skinMat,0,-.035,.01,.058,.082,.042)
 organic(hand,goldMat,0,.028,0,.056,.038,.054) // wrist bangle
 // 4 articulated clawed fingers
 for(let i=0;i<4;i++){
  const f=group(hand,(i-1.5)*.024,-.092,.018)
  f.rotation.z=grip?0:(i-1.5)*.14
  f.rotation.x=grip?-1.05:-.28-sin(i*2.1)*.1
  const len=(i===0||i===3)?.042:.056
  organic(f,skinMat,0,-len*.48,0,.014,len*.62,.015)
  organic(f,skinMat,0,-len-.014,.018,.011,.034,.012).rotation.x=grip?-1.35:-.55
  // Dark talon claw tip
  const claw=put(f,new T.Mesh(cone,goldMat),0,-len-.042,.028)
  claw.scale.set(.008,.026,.008);claw.rotation.x=PI+(grip?-.8:-.3)
  f.updateMatrix()
  for(const b of [...f.children]){b.applyMatrix4(f.matrix);hand.add(b)}
  hand.remove(f)
 }
 // Opposing thumb
 const th=group(hand,-s*.048,-.038,.032)
 th.rotation.z=s*.52;th.rotation.x=grip?-.75:-.25
 organic(th,skinMat,0,-.028,0,.017,.044,.017)
 th.updateMatrix()
 for(const b of [...th.children]){b.applyMatrix4(th.matrix);hand.add(b)}
 hand.remove(th)
 packDetails(hand)
 return hand
}

// Sculpted Colossal King Cobra Hood for Boss महानाग (smooth organic sweeping flare, facing +Z)
function mahanagaHoodGeo(){
 return form('mahanagaHoodV2',()=>{
  const sx=handheld?22:30,sy=handheld?16:22
  return grid(sx,sy,(u,v)=>{
   const s=(u-.5)*2 // -1..1 left to right
   // Real King Cobra hood silhouette: narrow muscular base -> wide flared mid-hood -> rounded arched crown
   const widthCurve=Math.pow(sin(clamp(v,0,1)*PI),.58)*(1+.18*Math.exp(-(((v-.56)/.24)**2)))
   const x=s*2.48*widthCurve
   const y=-1.65+v*3.65
   // Concave front cup + forward-arching crown + dorsal spine bulge
   const cup=Math.pow(Math.abs(s),1.6)*.58*sin(v*PI)
   const crownArch=Math.pow(Math.max(0,v-.65)/.35,2)*.82
   const ribRidge=.06*sin(v*28)*sin(v*PI)*(1-Math.abs(s)*.4)
   const z=-.65+cup+crownArch+ribRidge-.16*cos(s*PI*.5)
   return [x,y,z,u,v]
  })
 })
}

// Sculpted Colossal King Cobra Skull/Head facing +Z (organic brow, eye sockets, snout, nostrils)
function mahanagaSkullGeo(){
 return form('mahanagaSkullV2',()=>{
  const bell=(x,a,b)=>Math.exp(-(((x-a)/b)**2))
  const sx=handheld?22:28,sy=handheld?16:22
  return grid(sx,sy,(u,v)=>{
   // v goes from back of cranium (0) to snout tip (1)
   const z=-.35+v*2.35
   const a=u*TAU,sa=sin(a),ca=cos(a)
   // Width tapers from broad jaw muscles (v=0.28) to rounded cobra snout tip (v=0.95)
   const wProfile=(.92*sin(clamp(v,.02,.98)*PI)**.52)+.18*bell(v,.25,.2)
   const hProfile=(.64*sin(clamp(v,.02,.98)*PI)**.56)+.14*bell(v,.32,.22)
   let x=sa*wProfile,y=ca*hProfile+.24
   // Flatten underside of upper jaw cleanly for mouth opening
   if(ca<0)y=y*.42+.02
   // Fierce overhanging supraocular brow ridges above eyes
   const brow=.22*bell(Math.abs(sa),.62,.24)*bell(v,.52,.16)*(ca>0?1:0)
   const socket=-.16*bell(Math.abs(sa),.76,.18)*bell(v,.54,.12)
   const snoutRidge=.09*bell(Math.abs(sa),0,.26)*bell(v,.76,.18)*(ca>0?1:0)
   const nostril=-.045*bell(Math.abs(sa),.36,.12)*bell(v,.88,.06)*(ca>0?1:0)
   y+=brow+snoutRidge+nostril
   x+=Math.sign(x||1)*socket
   return [x,y,z,u*2,v*2]
  },true)
 })
}

// Curved Sculpted Ivory Venom Fang
function curvedFangGeo(){
 return form('nagaFangCurved',()=>{
  return grid(8,10,(u,v)=>{
   const a=u*TAU,rad=.095*(1-v*.86)
   const y=-v*.72
   const z=-v*v*.22 // curves inward toward throat like a real cobra fang
   return [sin(a)*rad,y,z+cos(a)*rad,u,v]
  })
 })
}

// Sculpted Organic Serpent Body Segment (muscular rounded flanks, ridged dorsal crest, flat belly plates)
function mahanagaSegGeo(rad,idx){
 return form('mahanagaSeg_'+idx,()=>{
  const sx=handheld?14:18,sy=6
  return grid(sx,sy,(u,v)=>{
   const a=u*TAU,sa=sin(a),ca=cos(a)
   const z=(v-.5)*1.42
   const bulge=.92+.11*sin(v*PI)
   // Muscular oval serpent cross-section with dorsal ridge at top (ca > 0.7) & flatter ventral belly (ca < -0.5)
   let x=sa*rad*1.12*bulge
   let y=ca*rad*.94*bulge
   if(ca>.65)y+=rad*.18*((ca-.65)/.35)**1.6 // dorsal spine ridge
   if(ca<-.45)y=y*.76-rad*.08 // flatter ventral belly scales
   return [x,y,z,u*2,v]
  })
 })
}

// ============================================================================
// CHAPTER 11 ENEMY BUILDERS (Sculpted Naga Warrior, Venom Fiend, & Boss महानाग)
// ============================================================================
function makeNagaFoe(type){
 if(type==='mahanaga')return makeMahanagaBoss()
 if(type==='nagaDanav')return makeNagaDanav()
 if(type==='pattharNagin')return makePattharNagin()
 if(type==='nagaGuard'||type==='venomFiend'){
  const isVenom=type==='venomFiend'
  const root=group(scene),body=group(root)
  shadow(root,1.25)

  // Cached PBR materials (lightweight MeshStandardMaterial via surface() for cool mobile thermals)
  const skinMat=surface(isVenom?0x1f5e46:0x1b4636,'decay')
  const bellyMat=surface(isVenom?0x2e7d5c:0x2b5d47,'wool')
  const goldMat=surface(isVenom?0xc8a44a:0xd9ad46,'steel')
  const plateMat=surface(isVenom?0x162926:0x182522,'steel')
  const clothMat=surface(isVenom?0x331b4a:0x6d1b24,'wool')
  const fangMat=surface(0xf6edd6,'steel')
  const glowHex=isVenom?'#46ff9e':'#ffbe38'
  const gemHex=isVenom?'#52ffb8':'#34ff9a'

  // --- 1. PELVIS & SCULPTED ARTICULATED LEGS (thigh + knee + calf + greave + clawed foot, facing +Z) ---
  const pelvis=group(body,0,1.02,0)
  sculpt(pelvis,plateMat,[[-.12,.17,.14],[-.04,.22,.16],[.08,.24,.17],[.16,.21,.15]],.03)
  // Ornate golden waist belt (कमरबंद) + hanging royal temple loincloth/tassets
  sculpt(pelvis,goldMat,[[-.02,.245,.185],[.06,.255,.192],[.11,.24,.18]],.02)
  sculpt(pelvis,clothMat,[[-.46,.16,.13,.02],[-.28,.19,.15,.01],[-.08,.22,.16],[.02,.23,.17]],.06,.14)
  packDetails(pelvis)

  // Animated scaly serpent tail extending backward (-Z) from lower pelvis
  const tail=group(pelvis,0,-.04,-.16)
  sculpt(tail,skinMat,[
   [-.36,.022,.022,-.92],[-.30,.048,.044,-.70],[-.21,.075,.068,-.48],
   [-.11,.102,.092,-.26],[0,.128,.115,-.04]
  ],.04)
  for(let k=0;k<4;k++){
   const sp=put(tail,new T.Mesh(cone,goldMat),0,-.04-k*.07,-.18-k*.19)
   sp.scale.set(.024,.065,.032);sp.rotation.x=-.45
  }
  packDetails(tail)

  const legs=[]
  for(const s of [-1,1]){
   const thigh=group(body,s*.165,1.02,0)
   thigh.rotation.z=-s*.05
   // Muscular sculpted thigh (hip -> quad bulge -> knee)
   sculpt(thigh,skinMat,[
    [-.46,.078,.082,0],[-.34,.098,.108,.012],[-.22,.116,.126,.016],
    [-.10,.126,.134,.012],[.03,.118,.122,0],[.09,.088,.092,0]
   ],.03)
   // Upper thigh armor band
   sculpt(thigh,goldMat,[[-.26,.118,.128,.014],[-.18,.124,.132,.014]],.01)
   packDetails(thigh)

   const knee=group(thigh,0,-.47,0)
   // Armored knee cap + golden ridge
   organic(knee,plateMat,0,0,.055,.072,.082,.058)
   organic(knee,goldMat,0,.01,.095,.038,.055,.028)
   // Muscular calf/shin + obsidian-gold shin greave
   sculpt(knee,skinMat,[
    [-.46,.056,.062,0],[-.32,.072,.082,-.012],[-.18,.092,.104,-.018],
    [-.06,.086,.092,-.008],[.04,.072,.076,0]
   ],.03)
   sculpt(knee,plateMat,[[-.44,.068,.072,.01],[-.24,.088,.096,.012],[-.08,.084,.088,.01]],.02)
   // Sculpted armored reptilian foot pointing +Z with 3 front claws
   organic(knee,plateMat,0,-.48,.055,.082,.058,.145)
   organic(knee,skinMat,0,-.505,.12,.074,.034,.075)
   for(let c=-1;c<=1;c++){
    const cl=put(knee,new T.Mesh(cone,fangMat),c*.034,-.515,.205)
    cl.scale.set(.014,.045,.014);cl.rotation.x=PI*.56
   }
   packDetails(knee)
   legs.push({thigh,knee,s})
  }

  // --- 2. SCULPTED MUSCULAR CHEST / TORSO ---
  const chest=group(body,0,1.12,0)
  // V-tapered muscular torso from narrow waist to broad shoulders
  sculpt(chest,skinMat,[
   [-.04,.195,.142,0],[.08,.205,.148,.006],[.22,.238,.168,.014],
   [.36,.292,.192,.018],[.48,.328,.196,.012],[.58,.305,.168,0],[.64,.165,.128,-.01]
  ],.035)
  // Sculpted abdominal & pectoral scale plates (+Z front)
  sculpt(chest,bellyMat,[[.02,.152,.158,.02],[.18,.182,.178,.025],[.35,.225,.202,.028],[.48,.235,.198,.02]],.02)
  for(const s of [-1,1]){
   organic(chest,plateMat,s*.135,.42,.145,.118,.102,.068) // armored pec plate
   organic(chest,goldMat,s*.135,.435,.192,.082,.042,.024) // gold pectoral trim
  }
  // Ornate central Indian chest emblem + glowing Nagamani sternum gem
  organic(chest,goldMat,0,.40,.198,.085,.135,.038)
  box(chest,gemHex,0,.42,.222,.085,.115,.042,rock).rotation.z=.785
  // Dorsal spinal scales down the back (-Z)
  for(let k=0;k<4;k++){
   const ds=put(chest,new T.Mesh(cone,goldMat),0,.14+k*.13,-.195)
   ds.scale.set(.032,.075,.04);ds.rotation.x=-.62
  }
  packDetails(chest)

  // --- 3. MUSCULAR NECK & GOLDEN TORQUE COLLAR (कंठहार) ---
  const neck=group(chest,0,.63,0)
  sculpt(neck,skinMat,[[-.04,.118,.114,0],[.05,.098,.098,.008],[.14,.092,.094,.014],[.20,.086,.088,.014]],.025)
  sculpt(neck,goldMat,[[-.02,.148,.138,.008],[.04,.136,.128,.012]],.015) // royal collar ring
  packDetails(neck)

  // --- 4. SCULPTED REPTILIAN-HUMANOID HEAD, FACE, EYES, FANGS, COBRA HOOD & CROWN ---
  const head=group(neck,0,.29,.02)
  piece(head,skinMat,nagaWarriorHeadGeo(isVenom))
  // Sculpted flared Cobra Hood behind head
  piece(head,skinMat,nagaWarriorHoodGeo(isVenom),0,-.02,0)
  // Golden hood trim ribs & spectacle markings
  for(const s of [-1,1]){
   organic(head,goldMat,s*.24,.02,-.07,.034,.20,.022).rotation.z=-s*.24
   organic(head,surface(0x28b878,'steel'),s*.26,.04,-.045,.065,.075,.022)
   // Fierce glowing serpent eyes set inside sculpted brow sockets (+Z)
   organic(head,surface(0x091410,'steel'),s*.086,.036,.168,.042,.028,.024) // dark socket rim
   box(head,glowHex,s*.086,.036,.188,.044,.024,.024,globe) // luminous slit eye
   // Temple horns / reptilian ear-crests
   const horn=put(head,new T.Mesh(cone,goldMat),s*.165,.12,-.01)
   horn.scale.set(.032,.145,.032);horn.rotation.z=-s*.65;horn.rotation.x=-.35
   // Sculpted ivory upper fangs at mouth opening
   const fg=put(head,new T.Mesh(cone,fangMat),s*.042,-.125,.185)
   fg.scale.set(.014,.048,.014);fg.rotation.x=PI
  }
  // Ornate Naga-Mukut (Crown) + glowing forehead Nagamani gem
  sculpt(head,goldMat,[[.13,.155,.155,.01],[.20,.145,.142,.015],[.27,.085,.085,.02],[.33,.025,.025,.02]],.02)
  box(head,gemHex,0,.175,.175,.075,.095,.045,rock).rotation.z=.785
  packDetails(head)

  // --- 5. SCULPTED ARTICULATED ARMS (Deltoid + Pauldron + Upper Arm + Elbow + Forearm + Bracer + 5-Finger Hand) ---
  const arms=[]
  let left,right,lElbow,rElbow
  for(const s of [-1,1]){
   const upper=group(chest,s*.36,.51,0)
   // Muscular deltoid shoulder + layered golden-obsidian pauldron
   organic(upper,skinMat,0,0,0,.108,.112,.108)
   organic(upper,plateMat,s*.045,.055,0,.135,.095,.138).rotation.z=-s*.28
   organic(upper,goldMat,s*.065,.088,0,.115,.042,.118).rotation.z=-s*.32
   // Sculpted muscular upper arm (bicep/tricep taper)
   sculpt(upper,skinMat,[
    [-.34,.064,.068,0],[-.22,.078,.084,.008],[-.11,.086,.092,.006],[.02,.082,.086,0]
   ],.03)
   // Golden armlet (बाजूबंद)
   sculpt(upper,goldMat,[[-.20,.085,.090,.008],[-.15,.088,.093,.008]],.01)
   packDetails(upper)

   const elbow=group(upper,0,-.34,0)
   organic(elbow,skinMat,0,0,0,.064,.068,.066)
   // Sculpted tapered forearm + ornate golden vambrace/bracer
   sculpt(elbow,skinMat,[
    [-.33,.046,.048,0],[-.22,.062,.066,.006],[-.10,.074,.078,.006],[.01,.064,.066,0]
   ],.025)
   sculpt(elbow,plateMat,[[-.30,.058,.062,0],[-.14,.072,.076,0]],.015)
   sculpt(elbow,goldMat,[[-.28,.062,.066,0],[-.24,.064,.068,0],[-.14,.076,.080,0]],.01)
   packDetails(elbow)

   // Sculpted 5-fingered hand (right hand grips weapon, left hand open fierce claw)
   const hand=nagaHand(elbow,skinMat,goldMat,s,s===1)

   if(s===1){
    // Ornate weapon held cleanly in right hand
    const wep=group(hand,0,-.06,.05)
    wep.rotation.x=PI*.42
    if(isVenom){
     // विष-नाग दंड (Sculpted Venom Serpent Staff with glowing emerald orb)
     sculpt(wep,surface(0x281e1b,'steel'),[[-.85,.034,.034,0],[0,.038,.038,0],[.92,.046,.046,0]],.02)
     sculpt(wep,goldMat,[[.85,.065,.065,0],[.98,.115,.115,0],[1.12,.145,.075,0]],.02)
     box(wep,'#39ff9c',0,1.20,0,.19,.19,.19,rock)
     if(!handheld)halo(wep,0x28ff92,0,1.22,0,1.6)
    }else{
     // नाग-त्रिशूल भाला (Ornate Naga Trident-Spear)
     sculpt(wep,surface(0x3a2a20,'steel'),[[-.95,.032,.032,0],[0,.036,.036,0],[.98,.04,.04,0]],.015)
     sculpt(wep,goldMat,[[.90,.072,.055,0],[1.02,.145,.065,0],[1.08,.055,.045,0]],.015)
     // Central glowing emerald spearhead + twin golden side prongs
     const tip=put(wep,new T.Mesh(cone,surface('#4effa4','steel')),0,1.38,0)
     tip.scale.set(.095,.56,.055)
     for(const ps of [-1,1]){
      const prong=put(wep,new T.Mesh(cone,goldMat),ps*.14,1.20,0)
      prong.scale.set(.042,.26,.032);prong.rotation.z=-ps*.38
     }
    }
    packDetails(wep)
    right=upper;rElbow=elbow
   }else{
    left=upper;lElbow=elbow
   }
   arms.push({upper,elbow,s})
  }

  const hpMax=isVenom?95:135
  return {
   type,root,body,chest,head,neck,tail,left,right,lElbow,rElbow,
   lLeg:legs[0].thigh,rLeg:legs[1].thigh,lKnee:legs[0].knee,rKnee:legs[1].knee,
   arms,legs,
   p:root.position,v:new V,hp:hpMax,max:hpMax,seed:random()*10,
   speed:isVenom?3.2:4.6,range:isVenom?11.5:2.35,
   cool:1.1+random()*.7,wind:0,hit:0,stun:0,flinch:0,air:0,recovery:0,jolt:0,force:0,side:1,
   dead:false,boss:false,nagaCustom:true,ranged:isVenom,stridePhase:random()*TAU
  }
 }
 // Mix in classic deadly demons seamlessly!
 if(type==='saber'||type==='breaker')return fortressGuard(type)
 if(type==='wing'||type==='oracle')return celestial(type)
 return demon(type)
}

// ============================================================================
// MAIN BOSS: महानाग वासुकि (Colossal Sculpted Articulated 3D King Cobra Boss)
// ============================================================================

// ============================================================================
// HALF-DEMON / HALF-NAGIN SPEAR WARRIOR (नाग-दानव)
// Upper Half: Horned Crimson-Bronze Demon with sculpted torso, arms, hands & ornate spear
// Lower Half: 6-Segment Articulated Slithering Emerald-Gold Nagin Serpent Tail
// ============================================================================
function makeNagaDanav(){
 const root=group(scene),body=group(root)
 shadow(root,1.55)

 const demonSkin=surface(0x6e1f1c,'decay')
 const demonDark=surface(0x281316,'steel')
 const nagaScale=surface(0x1b5c3e,'decay')
 const nagaBelly=surface(0x369462,'wool')
 const goldMat=surface(0xdcb048,'steel')
 const fangMat=surface(0xf6edd6,'steel')

 // --- LOWER HALF: 6-Segment Articulated Slithering Nagin Serpent Tail (No human legs!) ---
 const tailSegs=[]
 const segCount=6
 for(let i=0;i<segCount;i++){
  const u=i/(segCount-1)
  const g=group(body)
  const rad=.34*(1-u*.72)+.07
  piece(g,i%2?nagaScale:surface(0x144530,'decay'),mahanagaSegGeo(rad,100+i))
  // Ribbed emerald-gold belly plate & dorsal ridge spine on each serpent coil
  organic(g,nagaBelly,0,-rad*.62,0,rad*.68,rad*.22,.42)
  const sp=put(g,new T.Mesh(cone,goldMat),0,rad*.92,0)
  sp.scale.set(rad*.25,rad*.48,rad*.32);sp.rotation.x=-.32
  packDetails(g)
  tailSegs.push(g)
 }

 // --- WAIST TRANSITION BELT (Ornate golden-emerald Nagin-Demon fusion waist) ---
 const chest=group(body,0,1.08,0)
 sculpt(chest,goldMat,[[-.08,.25,.21,0],[.02,.24,.19,0]],.02)
 // Muscular Demon V-Tapered Upper Torso (broad shoulders, sculpted abs & ribcage)
 sculpt(chest,demonSkin,[
  [-.02,.21,.15,0],[.12,.22,.16,.008],[.28,.28,.19,.018],
  [.44,.36,.22,.022],[.56,.38,.21,.012],[.66,.33,.18,0],[.72,.18,.14,-.01]
 ],.04)
 // Demonic obsidian-gold rib armor & glowing crimson core
 for(const s of [-1,1]){
  organic(chest,demonDark,s*.16,.46,.16,.13,.11,.075)
  organic(chest,goldMat,s*.16,.48,.21,.09,.045,.025)
 }
 box(chest,'#ff5424',0,.44,.23,.095,.12,.045,rock).rotation.z=.785
 // Back demonic bone-gold spine spikes
 for(let k=0;k<4;k++){
  const ds=put(chest,new T.Mesh(cone,goldMat),0,.16+k*.14,-.21)
  ds.scale.set(.04,.095,.045);ds.rotation.x=-.65
 }
 packDetails(chest)

 // --- MUSCULAR DEMON NECK & SPIKED COLLAR ---
 const neck=group(chest,0,.70,0)
 sculpt(neck,demonSkin,[[-.04,.13,.12,0],[.06,.11,.10,.01],[.16,.10,.10,.015],[.22,.092,.094,.015]],.03)
 sculpt(neck,goldMat,[[-.02,.16,.145,.01],[.04,.15,.135,.012]],.015)
 packDetails(neck)

 // --- HORNED DEMON HEAD & FIERCE FACE (+Z forward) ---
 const head=group(neck,0,.31,.02)
 piece(head,demonSkin,nagaWarriorHeadGeo(false))
 for(const s of [-1,1]){
  // Glowing fiery demon eyes inside dark sockets
  organic(head,demonDark,s*.09,.038,.172,.045,.03,.025)
  box(head,'#ff521c',s*.09,.038,.194,.046,.026,.025,globe)
  // Large curved twin demon horns sweeping upward & back
  const h1=put(head,new T.Mesh(cone,demonDark),s*.14,.18,.02)
  h1.scale.set(.055,.26,.055);h1.rotation.z=-s*.52;h1.rotation.x=-.28
  const h2=put(head,new T.Mesh(cone,goldMat),s*.22,.34,-.04)
  h2.scale.set(.034,.18,.034);h2.rotation.z=-s*.22;h2.rotation.x=.22
  // Snarling ivory demon fangs
  const fg=put(head,new T.Mesh(cone,fangMat),s*.048,-.125,.192)
  fg.scale.set(.016,.055,.016);fg.rotation.x=PI
 }
 // Demon brow crest
 organic(head,goldMat,0,.16,.155,.07,.065,.04)
 packDetails(head)

 // --- MUSCULAR DEMON ARMS + 5-FINGERED CLAWED HANDS + HEAVY DEMONIC NAGA-SPEAR ---
 const arms=[]
 let left,right,lElbow,rElbow,spearTip
 for(const s of [-1,1]){
  const upper=group(chest,s*.41,.56,0)
  organic(upper,demonSkin,0,0,0,.122,.125,.122)
  // Spiked demonic shoulder pauldron
  organic(upper,demonDark,s*.05,.065,0,.155,.11,.155).rotation.z=-s*.3
  organic(upper,goldMat,s*.075,.10,0,.12,.045,.12).rotation.z=-s*.34
  const pSpike=put(upper,new T.Mesh(cone,goldMat),s*.15,.14,0)
  pSpike.scale.set(.032,.14,.032);pSpike.rotation.z=-s*.75
  sculpt(upper,demonSkin,[[-.36,.072,.076,0],[-.22,.088,.094,.01],[-.10,.096,.102,.008],[.02,.09,.094,0]],.035)
  sculpt(upper,goldMat,[[-.21,.095,.10,.01],[-.16,.098,.102,.01]],.01)
  packDetails(upper)

  const elbow=group(upper,0,-.36,0)
  organic(elbow,demonSkin,0,0,0,.072,.075,.072)
  sculpt(elbow,demonSkin,[[-.35,.052,.054,0],[-.22,.068,.072,.008],[-.10,.082,.086,.008],[.01,.072,.074,0]],.03)
  sculpt(elbow,demonDark,[[-.31,.064,.068,0],[-.15,.078,.082,0]],.015)
  sculpt(elbow,goldMat,[[-.29,.068,.072,0],[-.16,.082,.086,0]],.01)
  packDetails(elbow)

  const hand=nagaHand(elbow,demonSkin,goldMat,s,s===1)
  if(s===1){
   // Heavy Ornate Demonic Naga-Spear (महा-भाला)
   const wep=group(hand,0,-.06,.06)
   wep.rotation.x=PI*.46
   sculpt(wep,surface(0x2d1b18,'steel'),[[-1.15,.036,.036,0],[0,.042,.042,0],[1.18,.046,.046,0]],.015)
   sculpt(wep,goldMat,[[1.08,.085,.065,0],[1.22,.165,.075,0],[1.30,.065,.05,0]],.015)
   // Twin crimson-gold spearhead barbs + glowing fiery-emerald core
   const blade=put(wep,new T.Mesh(cone,surface('#ff5e2e','steel')),0,1.65,0)
   blade.scale.set(.12,.68,.062)
   spearTip=box(wep,'#ffaa38',0,1.35,0,.14,.18,.12,rock)
   for(const ps of [-1,1]){
    const barb=put(wep,new T.Mesh(cone,goldMat),ps*.18,1.38,0)
    barb.scale.set(.048,.32,.035);barb.rotation.z=-ps*.42
   }
   packDetails(wep)
   right=upper;rElbow=elbow
  }else{
   left=upper;lElbow=elbow
  }
  arms.push({upper,elbow,s})
 }

 const hpMax=165
 return {
  type:'nagaDanav',root,body,chest,head,neck,tailSegs,left,right,lElbow,rElbow,spearTip,
  arms,legs:[],
  p:root.position,v:new V,hp:hpMax,max:hpMax,seed:random()*10,
  speed:4.8,range:3.3,cool:1.4+random()*.5,wind:0,hit:0,stun:0,flinch:0,air:0,recovery:0,jolt:0,force:0,side:1,
  dead:false,boss:false,nagaDanav:true,slitherT:random()*TAU,atkT:0,atkHit:false
 }
}

// ============================================================================
// MINI-BOSS: शिला-नागिन (Stone-Gaze Petrifying Serpent Queen Mini-Boss)
// Unleashes glowing green petrifying light beam that turns Hero into STONE!
// ============================================================================
function makePattharNagin(){
 const root=group(scene),body=group(root)
 body.scale.setScalar(1.26)
 shadow(root,2.2)

 const skinMat=surface(0x1f6b4b,'decay')
 const darkScale=surface(0x123d2b,'decay')
 const goldMat=surface(0xe5ba52,'steel')
 const bellyMat=surface(0x3cb57a,'wool')
 const fangMat=surface(0xf6edd6,'steel')

 // --- 7-SEGMENT REGAL COILING NAGIN TAIL ---
 const tailSegs=[]
 const segCount=7
 for(let i=0;i<segCount;i++){
  const u=i/(segCount-1)
  const g=group(body)
  const rad=.38*(1-u*.72)+.08
  piece(g,i%2?skinMat:darkScale,mahanagaSegGeo(rad,200+i))
  organic(g,bellyMat,0,-rad*.62,0,rad*.70,rad*.22,.44)
  const sp=put(g,new T.Mesh(cone,goldMat),0,rad*.92,0)
  sp.scale.set(rad*.24,rad*.45,rad*.3);sp.rotation.x=-.3
  packDetails(g)
  tailSegs.push(g)
 }

 // --- REGAL SCULPTED NAGIN QUEEN UPPER TORSO ---
 const chest=group(body,0,1.12,0)
 sculpt(chest,goldMat,[[-.08,.24,.20,0],[.02,.22,.18,0]],.02)
 sculpt(chest,skinMat,[
  [-.02,.18,.14,0],[.12,.19,.145,.006],[.26,.24,.17,.014],
  [.40,.28,.185,.018],[.52,.29,.175,.01],[.62,.25,.15,0],[.68,.15,.12,-.01]
 ],.03)
 // Golden Naga-Queen breastplate & radiant green petrifying chest gem
 organic(chest,goldMat,0,.40,.19,.14,.16,.05)
 box(chest,'#3cff72',0,.42,.23,.12,.15,.055,rock).rotation.z=.785
 packDetails(chest)

 // --- ELEGANT SCULPTED NECK & ROYAL JEWELED COLLAR ---
 const neck=group(chest,0,.66,0)
 sculpt(neck,skinMat,[[-.04,.105,.10,0],[.06,.088,.088,.008],[.15,.084,.086,.012],[.21,.08,.082,.012]],.02)
 sculpt(neck,goldMat,[[-.02,.145,.135,.01],[.05,.135,.125,.012]],.015)
 packDetails(neck)

 // --- SCULPTED SERPENT QUEEN FACE, GLOWING GREEN PETRIFYING EYES & FLARED ROYAL HOOD ---
 const head=group(neck,0,.29,.02)
 piece(head,skinMat,nagaWarriorHeadGeo(true))
 piece(head,darkScale,nagaWarriorHoodGeo(true),0,-.02,0)
 // Glowing green petrifying eyes + eye-halos + royal golden crown
 const eyeHalos=[]
 for(const s of [-1,1]){
  organic(head,darkScale,s*.086,.038,.17,.044,.028,.024)
  box(head,'#45ff78',s*.086,.038,.192,.048,.028,.026,globe)
  eyeHalos.push(halo(head,0x38ff6c,s*.09,.04,.22,.95))
  organic(head,goldMat,s*.24,.03,-.07,.04,.24,.025).rotation.z=-s*.24
  const fg=put(head,new T.Mesh(cone,fangMat),s*.042,-.125,.186)
  fg.scale.set(.014,.048,.014);fg.rotation.x=PI
 }
 sculpt(head,goldMat,[[.13,.165,.165,.01],[.22,.15,.148,.015],[.30,.085,.085,.02],[.38,.02,.02,.02]],.02)
 box(head,'#4dff82',0,.19,.18,.09,.12,.05,rock).rotation.z=.785
 const crownHalo=halo(head,0x38ff6c,0,.19,.24,1.9)
 packDetails(head)

 // --- ARTICULATED ARMS + 5-FINGERED HANDS + GREEN PETRIFYING STONE-GAZE STAFF ---
 const arms=[]
 let left,right,lElbow,rElbow,orbHalo
 for(const s of [-1,1]){
  const upper=group(chest,s*.34,.52,0)
  organic(upper,skinMat,0,0,0,.095,.10,.095)
  organic(upper,goldMat,s*.045,.055,0,.12,.065,.12).rotation.z=-s*.28
  sculpt(upper,skinMat,[[-.33,.058,.062,0],[-.20,.072,.076,.008],[-.09,.078,.082,.006],[.02,.075,.078,0]],.025)
  packDetails(upper)

  const elbow=group(upper,0,-.33,0)
  organic(elbow,skinMat,0,0,0,.058,.06,.058)
  sculpt(elbow,skinMat,[[-.32,.044,.046,0],[-.20,.058,.062,.006],[-.09,.068,.072,.006],[.01,.058,.06,0]],.02)
  sculpt(elbow,goldMat,[[-.27,.058,.062,0],[-.15,.070,.074,0]],.01)
  packDetails(elbow)

  const hand=nagaHand(elbow,skinMat,goldMat,s,s===1)
  if(s===1){
   const wep=group(hand,0,-.06,.05)
   wep.rotation.x=PI*.42
   sculpt(wep,darkScale,[[-.95,.034,.034,0],[0,.038,.038,0],[1.02,.046,.046,0]],.015)
   sculpt(wep,goldMat,[[.92,.075,.075,0],[1.06,.135,.135,0],[1.16,.155,.08,0]],.02)
   box(wep,'#3dff72',0,1.28,0,.24,.24,.24,rock)
   orbHalo=halo(wep,0x35ff6c,0,1.28,0,2.2)
   packDetails(wep)
   right=upper;rElbow=elbow
  }else{
   left=upper;lElbow=elbow
  }
  arms.push({upper,elbow,s})
 }

 // --- VISIBLE GREEN PETRIFYING LIGHT CONE BEAM (attached to body, toggles visible during cast!) ---
 const beamMat=new T.MeshBasicMaterial({color:0x42ff78,transparent:true,opacity:.38,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false})
 const beamGeo=new T.ConeGeometry(2.6,10.5,14,1,true)
 beamGeo.translate(0,-5.25,0)
 beamGeo.rotateX(-PI/2)
 const gazeBeam=new T.Mesh(beamGeo,beamMat)
 gazeBeam.position.set(0,1.72,.35)
 gazeBeam.visible=false
 body.add(gazeBeam)

 const hpMax=360
 return {
  type:'pattharNagin',root,body,chest,head,neck,tailSegs,left,right,lElbow,rElbow,
  gazeBeam,eyeHalos,crownHalo,orbHalo,
  arms,legs:[],
  p:root.position,v:new V,hp:hpMax,max:hpMax,seed:random()*10,
  speed:3.3,range:10.5,cool:2.4,wind:0,hit:0,stun:0,flinch:0,air:0,recovery:0,jolt:0,force:0,side:1,
  dead:false,boss:true,pattharNagin:true,slitherT:random()*TAU,atkKind:'',atkT:0,atkHit:false
 }
}

function makeMahanagaBoss(){
 const root=group(scene),body=group(root)
 shadow(root,4.2)

 const scaleDark=surface(0x174432,'decay')
 const scaleMid=surface(0x225c44,'decay')
 const goldMat=surface(0xd8aa42,'steel')
 const bellyMat=surface(0x288c5e,'wool')
 const mouthMat=surface(0x4a121b,'decay')
 const fangMat=surface(0xfff6e0,'steel')
 const tongueMat=surface('#ff2b4a','wool')

 // --- 1. 18 SMOOTH SCULPTED ARTICULATED BODY SEGMENTS (muscular coils + dorsal spines + belly plates) ---
 const segs=[]
 const segCount=18
 for(let i=0;i<segCount;i++){
  const u=i/(segCount-1)
  const g=group(body)
  const rad=1.28*(1-u*.74)+.22
  const mat=i%2?scaleMid:scaleDark
  piece(g,mat,mahanagaSegGeo(rad,i))
  // Ornate golden dorsal spine crest & ribbed emerald belly plate on every segment
  const spine=put(g,new T.Mesh(cone,goldMat),0,rad*.98,0)
  spine.scale.set(rad*.22,rad*.44,rad*.32);spine.rotation.x=-.28
  organic(g,bellyMat,0,-rad*.68,0,rad*.68,rad*.20,.64)
  // Decorative golden scale chevrons along upper flanks on front half of serpent
  if(i<11){
   for(const s of [-1,1]){
    organic(g,goldMat,s*rad*.96,rad*.14,0,.14,rad*.38,.28).rotation.z=-s*.35
   }
  }
  packDetails(g)
  segs.push(g)
 }

 // --- 2. TOWERING MUSCULAR NECK + SCULPTED FLARED ROYAL KING-COBRA HOOD + FIERCE HEAD ---
 const head=group(body,0,4.8,1.8)

 // Sculpted organic curved King Cobra Hood flaring wide behind head
 piece(head,scaleMid,mahanagaHoodGeo(),0,-.15,-.22)
 // Inner hood muscular golden-emerald lining + twin glowing spectacle markings (चश्मा)
 for(const s of [-1,1]){
  // Outer sweeping golden hood-rim ribs
  for(let k=0;k<4;k++){
   const rib=organic(head,goldMat,s*(1.45+k*.22),-.95+k*.68,-.22+k*.08,.12,.36,.12)
   rib.rotation.z=-s*(.28-k*.08)
  }
  // Regal engraved golden-emerald mythological hood spectacle markings (चश्मा)
  organic(head,goldMat,s*1.26,.18,-.08,.36,.44,.10)
  organic(head,bellyMat,s*1.26,.18,-.01,.26,.34,.08)
  organic(head,scaleDark,s*1.26,.18,.04,.14,.19,.07)
 }
 // Central golden throat shield plates running up inner hood
 for(let k=0;k<5;k++){
  organic(head,bellyMat,0,-1.35+k*.46,-.12+k*.06,.68-k*.05,.22,.16)
  organic(head,goldMat,0,-1.25+k*.46,-.02+k*.06,.56-k*.04,.07,.12)
 }

 // Sculpted Colossal King Cobra Skull & Snout (+Z forward)
 piece(head,scaleMid,mahanagaSkullGeo(),0,.08,.05)

 // Sculpted fierce eyes, heavy armored brow horns, & twin curved ivory venom fangs
 const fangGeo=curvedFangGeo()
 for(const s of [-1,1]){
  // Deep dark orbital rim + glowing molten gold-amber slit-pupil eye
  organic(head,scaleDark,s*.68,.46,1.12,.22,.18,.22)
  box(head,'#ffb028',s*.70,.46,1.22,.19,.14,.18,globe)
  organic(head,surface(0x180502,'steel'),s*.72,.46,1.36,.045,.125,.05) // vertical serpent slit pupil
  if(!handheld)halo(head,0xff881a,s*.72,.46,1.38,1.35)
  // Swept golden temple horns flanking the crown
  const horn=put(head,new T.Mesh(cone,goldMat),s*.66,.92,.45)
  horn.scale.set(.16,.78,.16);horn.rotation.z=-s*.52;horn.rotation.x=-.48
  // Curved ivory venom fang
  piece(head,fangMat,fangGeo,s*.44,.04,1.62)
  // Smaller secondary fangs
  const sf=put(head,new T.Mesh(cone,fangMat),s*.24,-.02,1.76)
  sf.scale.set(.055,.22,.055);sf.rotation.x=PI
 }
 // Upper mouth roof (crimson palate)
 organic(head,mouthMat,0,.04,1.02,.56,.16,.78)

 // Ornate Royal Naga-Mukut (Crown) + Radiant Faceted Nagamani Forehead Jewel (Weak Point!)
 sculpt(head,goldMat,[[.82,.52,.42,.92],[1.05,.46,.38,.98],[1.28,.24,.22,1.02]],.02)
 const gem=box(head,'#52ffbd',0,1.08,1.28,.48,.66,.38,rock)
 gem.rotation.z=.785
 const gemHalo=halo(head,0x3effa8,0,1.08,1.52,3.6)

 // --- 3. ARTICULATED SCULPTED LOWER JAW + TEETH + FLICKERING FORKED TONGUE ---
 const jaw=group(head,0,-.06,.42)
 sculpt(jaw,scaleDark,[[0,.62,.42,.25],[-.18,.56,.46,.72],[-.22,.38,.36,1.28],[-.12,.18,.18,1.58]],.02)
 organic(jaw,mouthMat,0,-.06,.78,.46,.14,.74)
 for(const s of [-1,1]){
  const lt=put(jaw,new T.Mesh(cone,fangMat),s*.34,.02,1.18)
  lt.scale.set(.055,.22,.055)
 }
 packDetails(jaw)

 // Flickering crimson forked tongue
 const tongue=group(jaw,0,-.02,1.35)
 organic(tongue,tongueMat,0,0,.44,.065,.028,.48)
 organic(tongue,tongueMat,-.11,0,1.02,.038,.022,.24).rotation.y=-.45
 organic(tongue,tongueMat,.11,0,1.02,.038,.022,.24).rotation.y=.45
 packDetails(tongue)

 // Pack static meshes on head without touching animated children (jaw, gem, gemHalo)
 packDetails(head)

 const hpMax=1150
 return {
  type:'mahanaga',root,body,chest:body,head,neck:head,jaw,tongue,gem,gemHalo,segs,
  arms:[],legs:[],seed:3.14,
  p:root.position,v:new V,hp:hpMax,max:hpMax,
  speed:4.4,range:4.8,cool:1.8,wind:0,hit:0,stun:0,flinch:0,air:0,recovery:0,jolt:0,force:0,side:1,
  dead:false,boss:true,phase:1,stagger:0,staggerHits:0,atkKind:'',atkT:0,atkHit:false,
  summonedP2:false,slitherT:0
 }
}

const chapterEleven={
 active:false,
 stagePhase:'zone1', // zone1 -> puzzle1 -> zone2 -> puzzle2 -> boss -> done
 crystals:[],
 crystalOrder:[0,1,2],
 crystalStep:0,
 seals:[],
 vents:[],
 ventTimer:3.2,
 bossRings:[],
 bossSpawned:false,
 won:false,
 petrifyT:0,
 petrifyImmune:0,
 petrifyPos:new V(),
 stoneShell:null,

 start(){
  this.clear()
  this.active=true
  this.stagePhase='zone1'
  this.crystalStep=0
  this.bossSpawned=false
  this.ventTimer=3.2
  this.petrifyT=0;this.petrifyImmune=0
  wave=0
  hero.p.set(0,0,44)
  hero.body.rotation.y=0
  focus.copy(hero.p)
  arrival=.9
  this.buildPuzzles()
  this.spawnZone1()
  say('नागिन वन  ·  जंगल के रक्षकों को हराओ!',3.2)
 },

 clear(){
  this.active=false
  for(const c of this.crystals)if(c.node)stage?.remove(c.node)
  for(const s of this.seals)if(s.node)stage?.remove(s.node)
  for(const r of this.bossRings)if(r.node)scene.remove(r.node)
  this.crystals=[];this.seals=[];this.bossRings=[]
  this.petrifyT=0;this.petrifyImmune=0
  if(this.stoneShell){scene.remove(this.stoneShell);this.stoneShell=null}
 },

 buildPuzzles(){
  // Puzzle 1 (Zone 1): 3 Nagamani Crystal Pedestals (shoot with Bow or approach/slash in order 1 -> 2 -> 3)
  const cPos=[[-14.5,24],[0,19.5],[14.5,24]]
  const cNames=['प्रथम नागमणि','द्वितीय नागमणि','तृतीय नागमणि']
  cPos.forEach(([x,z],i)=>{
   const node=group(stage,x,0,z)
   box(node,0x1f302b,0,1.05,0,1.7,2.1,1.7)
   box(node,0xc59a45,0,2.15,0,1.95,.25,1.95)
   const crystal=box(node,'#2aff9c',0,3.15,0,.85,1.35,.85,rock)
   crystal.rotation.set(.35,.785,.25)
   const ring=flat(node,circle,0x2aff9c,.75,.07)
   ring.scale.setScalar(2.4)
   const gl=halo(node,0x2aff9c,0,3.15,0,4.2)
   this.crystals.push({index:i,x,z,name:cNames[i],node,crystal,ring,glow:gl,lit:false})
  })

  // Puzzle 2 (Zone 2): 3 Patala Floor Rune Seals (step onto each to break Gate 2 seal)
  const sPos=[[-15,-2],[15,-2],[0,-11.5]]
  sPos.forEach(([x,z],i)=>{
   const node=group(stage,x,0,z)
   const diskMesh=flat(node,area,0x1de888,.35,.06)
   diskMesh.scale.setScalar(2.8)
   const rim=flat(node,circle,0x66ffb8,.95,.075)
   rim.scale.setScalar(2.85)
   const gl=halo(node,0x2aff9c,0,1.1,0,3.6)
   this.seals.push({index:i,x,z,node,disk:diskMesh,rim,glow:gl,lit:false})
  })
 },

 spawnZone1(){
  wave=1
  const roster=['nagaDanav','nagaGuard','nagaDanav','venomFiend','ember']
  const pts=[[-8,31],[8,31],[0,27],[-12,24],[12,24]]
  roster.forEach((t,i)=>{
   const e=addFoe(t,pts[i][0],pts[i][1],i)
   effect(smoke(scene,pts[i][0],1,pts[i][1],3.4),.8,new V(0,3.4,0))
  })
 },

 spawnZone2(){
  wave=2
  const roster=['pattharNagin','nagaDanav','nagaDanav','nagaGuard','venomFiend','breaker']
  const pts=[[0,-5],[-9,3],[9,3],[-13,-4],[13,-4],[0,5]]
  roster.forEach((t,i)=>{
   addFoe(t,pts[i][0],pts[i][1],i)
   effect(smoke(scene,pts[i][0],1,pts[i][1],3.6),.85,new V(0,3.6,0))
  })
  say('मिनी-बॉस शिला-नागिन प्रकट हुई! हरी रोशनी से बचो वरना पत्थर बन जाओगे!',4.0)
 },

 spawnBoss(){
  if(this.bossSpawned)return
  this.bossSpawned=true
  this.stagePhase='boss'
  wave=3
  addFoe('mahanaga',0,-35,0)
  const _b=enemies.at(-1);if(_b)_b.body.rotation.y=Math.atan2(hero.p.x-_b.p.x,hero.p.z-_b.p.z)
  shake=.32
  thump();tone(82,36,1.6,.35);hiss(2200,140,.9,.34)
  ripple(new V(0,.1,-35),0x2aff9c,11,.9)
  say('जंगल की महानागिन वासुकि प्रकट हुई! फन की नागमणि पर वार करो!',3.8)
 },

 openGate(idx){
  const g=nagaWorld.gates[idx]
  if(!g||g.opened)return
  g.opened=true
  shake=.24;thump();tone(160,520,.9,.24)
  ripple(new V(0,.2,g.z),0x48ffb0,8.5,.75)
  sparks(new V(0,3.5,g.z),'#6bffbe',20)
 },

 activateCrystal(c){
  if(c.lit)return
  c.lit=true
  this.crystalStep++
  c.crystal.material=surface('#ffe27a')
  c.ring.material.color.setHex(0xffd45c)
  c.glow.material.color.setHex(0xffd45c)
  tone(320+this.crystalStep*110,640+this.crystalStep*140,.55,.2)
  ripple(new V(c.x,.2,c.z),0xffd966,4.5,.55)
  sparks(new V(c.x,3.1,c.z),'#ffe080',12)
  if(this.crystalStep>=3){
   this.openGate(0)
   this.stagePhase='zone2'
   say('नागमणि पज़ल पूर्ण! वन की लता-बाड़ खुल गई — आगे बढ़ो ↑',3.4)
  }else{
   say('नागमणि '+this.crystalStep+' / 3 सक्रिय  ·  अगले चमकते स्तंभ पर वार करो',2.4)
  }
 },

 spawnPoisonRing(x,z,rad=3.1){
  const node=group(scene,x,0,z)
  const fillM=flat(node,area,0x19ff7a,.32,.07)
  const rimM=flat(node,circle,0x66ffb5,.95,.085)
  node.scale.setScalar(rad)
  this.bossRings.push({node,fill:fillM,rim:rimM,x,z,rad,t:1.45,burst:false})
  tone(110,280,.5,.12)
 },

 bound(p){
  p.x=clamp(p.x,-20.2,20.2)
  let minZ=-48.5
  const g0=nagaWorld.gates[0],g1=nagaWorld.gates[1]
  if(g0&&!g0.opened)minZ=Math.max(minZ,g0.z+1.8)
  else if(g1&&!g1.opened)minZ=Math.max(minZ,g1.z+1.8)
  p.z=clamp(p.z,minZ,48.5)
 },

 petrifyHero(dur=2.1){
  if(this.petrifyT>0||this.petrifyImmune>0)return
  // If hero is mid-dodge, let them evade cleanly!
  if(typeof dodge!=='undefined'&&dodge>0)return
  this.petrifyT=dur
  this.petrifyImmune=dur+4.2
  this.petrifyPos.copy(hero.p)
  if(!this.stoneShell){
   const sh=group(scene)
   const stMat=new T.MeshStandardMaterial({color:0x7c8682,roughness:.95,metalness:.06,transparent:true,opacity:.78})
   // Sculpted jagged grey-stone encasement wrapping around Mahaveer's body & feet
   const baseRock=put(sh,new T.Mesh(rock,stMat),0,.48,0);baseRock.scale.set(.78,.55,.78)
   const torsoRock=put(sh,new T.Mesh(rock,stMat),0,1.22,0);torsoRock.scale.set(.56,.78,.48)
   const cr1=put(sh,new T.Mesh(cone,stMat),-.36,.42,.24);cr1.scale.set(.26,.72,.26);cr1.rotation.z=.28
   const cr2=put(sh,new T.Mesh(cone,stMat),.36,.48,-.2);cr2.scale.set(.24,.8,.24);cr2.rotation.z=-.32
   const ring=flat(sh,circle,0x42ff78,.9,.08);ring.scale.setScalar(1.35)
   sh.userData.ring=ring
   this.stoneShell=sh
  }
  this.stoneShell.visible=true
  this.stoneShell.position.copy(hero.p)
  shake=.24;thump();tone(260,72,.55,.26)
  sparks(hero.p.clone().add(new V(0,1.1,0)),'#58ff8a',16)
  ripple(hero.p,0x42ff78,4.2,.55)
  say('हरी दृष्टि लगी! तुम पत्थर बन कर जम गए!',2.2)
 },

 tick(dt){
  if(!this.active)return
  // Handle Hero Stone Petrification freeze & shatter release
  if(this.petrifyImmune>0)this.petrifyImmune=Math.max(0,this.petrifyImmune-dt)
  if(this.petrifyT>0){
   this.petrifyT-=dt
   hero.p.copy(this.petrifyPos)
   if(hero.v)hero.v.set(0,0,0)
   if(this.stoneShell){
    this.stoneShell.visible=true
    this.stoneShell.position.copy(hero.p)
    if(this.stoneShell.userData.ring)this.stoneShell.userData.ring.rotation.z+=dt*3.2
   }
   if(this.petrifyT<=0){
    this.petrifyT=0
    if(this.stoneShell)this.stoneShell.visible=false
    thump();tone(180,440,.28,.2)
    sparks(hero.p.clone().add(new V(0,1.1,0)),'#c2ccc7',18)
    ripple(hero.p,0xd4ded9,3.4,.4)
    say('पत्थर टूटा — फिर से वार करो!',1.6)
   }
  }
  // Animate opening gates sinking cleanly into the temple floor
  for(const g of nagaWorld.gates){
   if(g.opened&&g.openT<1){
    g.openT=Math.min(1,g.openT+dt*.85)
    g.barrier.position.y=-8.8*ease(g.openT)
    g.barrier.visible=g.openT<.98
   }
  }
  // Animate Nagamani crystals & handle Puzzle 1 interaction (approach, melee, or bow shot!)
  this.crystals.forEach((c,i)=>{
   c.crystal.rotation.y+=dt*(c.lit?2.4:1.3)
   c.crystal.position.y=3.15+sin(t*2.8+i)*.22
   if(this.stagePhase==='puzzle1'&&!c.lit&&i===this.crystalStep){
    const pulse=1+.18*sin(t*6)
    c.ring.scale.setScalar(2.5*pulse)
    c.glow.scale.setScalar(5.2*pulse)
    const dHero=hypot(hero.p.x-c.x,hero.p.z-c.z)
    let hitByArrow=false
    if(typeof arrows!=='undefined'){
     for(const a of arrows){
      if(a&&a.o&&hypot(a.o.position.x-c.x,a.o.position.z-c.z)<1.9){hitByArrow=true;break}
     }
    }
    if(dHero<2.85||hitByArrow)this.activateCrystal(c)
   }
  })

  // Zone transitions & Puzzle 2 logic
  if(this.stagePhase==='zone2'&&hero.p.z<12&&wave<2){
   this.spawnZone2()
  }
  if(this.stagePhase==='puzzle2'){
   let litCount=0
   this.seals.forEach((s,i)=>{
    s.rim.rotation.z+=dt*(s.lit?2.2:.8)
    if(!s.lit&&hypot(hero.p.x-s.x,hero.p.z-s.z)<2.7){
     s.lit=true
     s.disk.material.color.setHex(0xffd45c)
     s.rim.material.color.setHex(0xfff0a0)
     s.glow.material.color.setHex(0xffd45c)
     tone(360+i*120,760,.5,.2)
     ripple(new V(s.x,.2,s.z),0xffdf78,4.6,.55)
    }
    if(s.lit)litCount++
   })
   this.ventTimer-=dt
   if(this.ventTimer<=0){
    this.ventTimer=3.1
    this.spawnPoisonRing(hero.p.x,hero.p.z,2.5)
   }
   if(litCount>=3){
    this.openGate(1)
    this.stagePhase='toBoss'
    say('वन-मुहर टूट गई! नागिन पहाड़ी का रास्ता खुल गया ↑',3.4)
   }
  }
  if(this.stagePhase==='toBoss'&&hero.p.z<-19.5){
   this.spawnBoss()
  }

  // Update active poison floor rings (Puzzle 2 + Boss Phase 2)
  for(let i=this.bossRings.length-1;i>=0;i--){
   const r=this.bossRings[i]
   r.t-=dt
   r.fill.material.opacity=.28+.24*sin(t*16)
   if(r.t<=0&&!r.burst){
    r.burst=true
    if(hypot(hero.p.x-r.x,hero.p.z-r.z)<r.rad)hurt(16)
    ripple(new V(r.x,.15,r.z),0x26ff8e,r.rad*1.2,.45)
    sparks(new V(r.x,.6,r.z),'#48ff9c',14)
    hiss(2400,160,.45,.28)
   }
   if(r.t<-.35){scene.remove(r.node);this.bossRings.splice(i,1)}
  }
 },

 next(){
  if(this.stagePhase==='zone1'){
   this.stagePhase='puzzle1'
   hp=Math.min(stats.max,hp+25)
   say('पज़ल 1: तीनों नागमणि स्तंभों को क्रम से सक्रिय करो (पास जाओ या तीर मारो)!',4.2)
   return
  }
  if(this.stagePhase==='zone2'){
   this.stagePhase='puzzle2'
   hp=Math.min(stats.max,hp+30)
   say('पज़ल 2: विष-फव्वारों से बचते हुए तीनों पाताल मुहरों पर कदम रखो!',4.0)
   return
  }
  if(this.stagePhase==='boss'&&this.bossSpawned){
   this.won=true
   this.stagePhase='done'
   finishChapter()
  }
 },

 ai(e,dt){
  if(e.type==='mahanaga')return this.bossAI(e,dt)
  if(e.pattharNagin)return this.pattharNaginAI(e,dt)
  if(e.nagaDanav)return this.nagaDanavAI(e,dt)
  if(e.nagaCustom)return this.nagaMinionAI(e,dt)
  if(e.type==='saber'||e.type==='breaker')return guardAI(e,dt)
  if(e.type==='wing'||e.type==='oracle')return skyAI(e,dt)
  return abyss.ai(e,dt)
 },


 // Half-Demon / Half-Nagin Spear Warrior AI with crystal-clear 3-phase Spear Thrust animation
 nagaDanavAI(e,dt){
  e.slitherT+=dt*6.2
  const to=hero.p.clone().sub(e.p),d=to.length()
  const yaw=Math.atan2(to.x,to.z)
  if(d>.01){
   const dy=Math.atan2(sin(yaw-e.body.rotation.y),cos(yaw-e.body.rotation.y))
   e.body.rotation.y+=dy*Math.min(1,dt*(e.atkT>0?2.4:6.5))
  }
  // Smooth sinuous S-wave slithering across all 6 Nagin tail segments
  e.tailSegs.forEach((seg,i)=>{
   const u=i/(e.tailSegs.length-1)
   const sway=sin(e.slitherT-i*.65)*(.14+u*.46)
   const yH=u<.35?(1-u/.35)*.78+.22:.24*(1-u*.45)
   seg.position.set(sway,yH,.05-i*.44)
   seg.rotation.y=cos(e.slitherT-i*.65)*.45
  })

  // Active 3-Phase Spear Thrust Animation (Windup -> Explosive Lunge Thrust -> Recovery)
  if(e.atkT>0){
   e.atkT+=dt
   if(e.atkT<.52){
    // PHASE 1: Clear Windup / Telegraph — rears up & pulls spear far back!
    const p=e.atkT/.52
    e.chest.position.y=1.08+p*.18
    e.chest.rotation.y=p*.62
    e.chest.rotation.x=-p*.16
    e.right.rotation.x=-.35+p*1.25 // pulls spear arm back!
    e.rElbow.rotation.x=-.55-p*.45
    e.left.rotation.x=-.45-p*.55
    e.lElbow.rotation.x=-.65
   }else if(e.atkT<.78){
    // PHASE 2: Explosive Forward Lunge + Full Spear Thrust!
    const p=(e.atkT-.52)/.26
    e.chest.position.y=1.26-p*.18
    e.chest.rotation.y=.62-p*1.12
    e.chest.rotation.x=-.16+p*.36
    e.right.rotation.x=.90-p*2.55 // snaps straight forward (-1.65)!
    e.rElbow.rotation.x=-1.0+p*.92
    e.left.rotation.x=-1.0+p*.85
    if(!e.atkHit&&p>.38){
     e.atkHit=true
     const fwd=new V(sin(e.body.rotation.y),0,cos(e.body.rotation.y))
     e.p.addScaledVector(fwd,1.45);this.bound(e.p)
     const tipPos=e.p.clone().addScaledVector(fwd,2.2).add(new V(0,1.35,0))
     sparks(tipPos,'#ff8c38',14)
     ripple(e.p.clone().addScaledVector(fwd,1.9),0xff6a2b,2.6,.35)
     tone(280,95,.22,.18)
     if(hypot(hero.p.x-e.p.x,hero.p.z-e.p.z)<3.45)hurt(16)
    }
   }else if(e.atkT<1.12){
    // PHASE 3: Smooth Recovery back to guard stance
    const p=(e.atkT-.78)/.34
    e.chest.position.y=1.08
    e.chest.rotation.y=-.50*(1-p)
    e.chest.rotation.x=.20*(1-p)
    e.right.rotation.x=-1.65*(1-p)-.42*p
    e.rElbow.rotation.x=-.08*(1-p)-.52*p
    e.left.rotation.x=-.15*(1-p)-.32*p
   }else{
    e.atkT=0;e.atkHit=false;e.cool=1.45+random()*.55
   }
   return
  }

  // Approach hero while slithering naturally
  if(d>e.range*.85){
   e.p.addScaledVector(to.clone().setY(0).normalize(),e.speed*dt)
   this.bound(e.p)
  }
  e.chest.position.y=1.08+sin(e.slitherT)*.05
  e.chest.rotation.y=sin(e.slitherT*.7)*.14
  e.chest.rotation.x=.06
  e.right.rotation.x=-.42+sin(e.slitherT)*.16
  e.rElbow.rotation.x=-.52+cos(e.slitherT)*.12
  e.left.rotation.x=-.32-sin(e.slitherT)*.18
  e.lElbow.rotation.x=-.48

  e.cool-=dt
  if(e.cool<=0&&d<e.range+1.1){
   e.atkT=.01;e.atkHit=false
   // Bright crimson-gold telegraph glint on spear tip
   sparks(e.p.clone().add(new V(0,1.75,0)),'#ffb84a',8)
   tone(440,620,.18,.12)
  }
 },

 // Mini-Boss शिला-नागिन AI: Unleashes glowing Green Light Beam that PETRIFIES Hero into Stone!
 pattharNaginAI(e,dt){
  e.slitherT+=dt*4.6
  const to=hero.p.clone().sub(e.p),d=to.length()
  const yaw=Math.atan2(to.x,to.z)
  if(d>.01){
   const dy=Math.atan2(sin(yaw-e.body.rotation.y),cos(yaw-e.body.rotation.y))
   e.body.rotation.y+=dy*Math.min(1,dt*(e.atkKind==='petrify'?1.8:4.5))
  }
  // Graceful 7-segment Nagin tail coil animation
  e.tailSegs.forEach((seg,i)=>{
   const u=i/(e.tailSegs.length-1)
   const sway=sin(e.slitherT-i*.58)*(.16+u*.52)
   const yH=u<.35?(1-u/.35)*.82+.24:.25*(1-u*.45)
   seg.position.set(sway,yH,.05-i*.48)
   seg.rotation.y=cos(e.slitherT-i*.58)*.42
  })

  if(e.atkKind==='petrify'){
   e.atkT+=dt
   if(e.atkT<.95){
    // CHARGE TELEGRAPH: Raises both arms, eyes & staff blaze neon green!
    const p=e.atkT/.95
    e.chest.position.y=1.12+p*.18
    e.left.rotation.x=-.4-p*1.6;e.right.rotation.x=-.4-p*1.6
    e.lElbow.rotation.x=-.3;e.rElbow.rotation.x=-.3
    e.gazeBeam.visible=true
    e.gazeBeam.scale.set(.35+p*.45,.35+p*.45,.4+p*.55)
    e.gazeBeam.material.opacity=.16+.22*Math.abs(sin(t*18))
    if(e.crownHalo)e.crownHalo.scale.setScalar(2.2+p*2.0)
   }else if(e.atkT<1.55){
    // FULL GREEN PETRIFYING LIGHT BEAM RELEASE!
    e.gazeBeam.visible=true
    e.gazeBeam.scale.set(1.15,1.15,1.08)
    e.gazeBeam.material.opacity=.52+.18*sin(t*24)
    if(!e.atkHit){
     e.atkHit=true
     hiss(2600,220,.55,.3);tone(680,220,.45,.2)
     const fwd=new V(sin(e.body.rotation.y),0,cos(e.body.rotation.y))
     sparks(e.p.clone().addScaledVector(fwd,3.5).add(new V(0,1.8,0)),'#48ff80',18)
     // Check if hero is inside the green petrifying light cone (up to 12.5m ahead, within 34-deg cone)
     const flatTo=hero.p.clone().sub(e.p).setY(0)
     const dist=flatTo.length()
     if(dist<12.5&&dist>.1){
      const dot=flatTo.normalize().dot(fwd)
      if(dot>.80){
       this.petrifyHero(2.1)
       hurt(10)
      }
     }
    }
   }else{
    e.gazeBeam.visible=false
    e.atkKind='';e.atkT=0;e.atkHit=false;e.cool=3.2
    if(e.crownHalo)e.crownHalo.scale.setScalar(1.9)
   }
   return
  }

  e.gazeBeam.visible=false
  // Maintain mid-range distance & slither gracefully
  if(d>9.5){
   e.p.addScaledVector(to.clone().setY(0).normalize(),e.speed*dt)
   this.bound(e.p)
  }else if(d<4.2){
   e.p.addScaledVector(to.clone().setY(0).normalize(),-e.speed*.55*dt)
   this.bound(e.p)
  }
  e.chest.position.y=1.12+sin(e.slitherT)*.06
  e.left.rotation.x=-.35+sin(e.slitherT)*.18
  e.right.rotation.x=-.48+cos(e.slitherT)*.16
  e.lElbow.rotation.x=-.45;e.rElbow.rotation.x=-.45

  e.cool-=dt
  if(e.cool<=0){
   if(d<12.2&&this.petrifyImmune<=0){
    // Unleash signature Green Petrifying Light!
    e.atkKind='petrify';e.atkT=0;e.atkHit=false
    say('शिला-नागिन हरी पत्थर-दृष्टि छोड़ रही है! साइड में Dodge करो!',2.4)
    tone(520,880,.35,.18)
   }else{
    // Emerald venom burst bolts while petrify is on immunity cooldown
    e.cool=2.1
    const base=Math.atan2(hero.p.x-e.p.x,hero.p.z-e.p.z)
    for(let k=-1;k<=1;k++){
     const a=base+k*.24
     const orb=box(scene,'#3dff78',e.p.x,2.0,e.p.z,.44,.44,.44,rock)
     halo(orb,0x32ff70,0,0,0,1.9)
     bolts.push({o:orb,v:new V(sin(a)*12.2,0,cos(a)*12.2),damage:13,life:2.8})
    }
    tone(480,210,.28,.16)
   }
  }
 },

 nagaMinionAI(e,dt){
  const to=hero.p.clone().sub(e.p),d=to.length()
  if(d>.01)e.body.rotation.y=Math.atan2(to.x,to.z)
  const moving=d>e.range*.88
  e.stridePhase+=dt*(moving?7.8:2.8)
  const sp=e.stridePhase
  if(moving){
   e.p.addScaledVector(to.normalize(),e.speed*dt)
   this.bound(e.p)
   // Natural alternating stride with thigh swing + knee bend + chest bob
   const sL=sin(sp),sR=-sL
   e.lLeg.rotation.x=sL*.58
   e.rLeg.rotation.x=sR*.58
   if(e.lKnee)e.lKnee.rotation.x=Math.max(0,-sL)*.72+.08
   if(e.rKnee)e.rKnee.rotation.x=Math.max(0,-sR)*.72+.08
   e.chest.position.y=1.12+Math.abs(sL)*.045
   e.chest.rotation.y=-sL*.12
   e.left.rotation.x=sR*.46-.18
   if(e.lElbow)e.lElbow.rotation.x=-.35-Math.max(0,sR)*.28
  }else{
   e.lLeg.rotation.x*=.85;e.rLeg.rotation.x*=.85
   if(e.lKnee)e.lKnee.rotation.x*=.85
   if(e.rKnee)e.rKnee.rotation.x*=.85
   e.chest.position.y=1.12+sin(sp)*.02
   e.chest.rotation.y=sin(sp*.7)*.07
   e.left.rotation.x=-.24+sin(sp)*.12
   if(e.lElbow)e.lElbow.rotation.x=-.42
  }
  // Subtle organic tail sway & head menace
  if(e.tail)e.tail.rotation.y=sin(sp*.85+e.seed)*.34
  if(e.neck)e.neck.rotation.x=.06+sin(sp*.6)*.05
  // Weapon arm poise & smooth recovery after attack
  if(e.wind>0){
   e.wind=Math.max(0,e.wind-dt*2.8)
   e.right.rotation.x=-1.45*e.wind-.38*(1-e.wind)
   if(e.rElbow)e.rElbow.rotation.x=-.22*e.wind-.52*(1-e.wind)
  }else{
   e.right.rotation.x=-.42+sin(sp)*.2
   if(e.rElbow)e.rElbow.rotation.x=-.52+cos(sp)*.14
  }
  e.cool-=dt
  if(e.cool<=0&&d<e.range+1.2){
   if(e.ranged){
    e.cool=2.3+random()*.7;e.wind=1
    const dir=hero.p.clone().sub(e.p).setY(0).normalize()
    const orb=box(scene,'#34ff95',e.p.x,1.65,e.p.z,.38,.38,.38,rock)
    halo(orb,0x25ff8b,0,0,0,1.6)
    bolts.push({o:orb,v:dir.multiplyScalar(11.5),damage:12,life:2.6})
    tone(420,180,.28,.14)
   }else{
    e.cool=1.6+random()*.5;e.wind=1
    e.right.rotation.x=-1.52
    if(d<2.6)hurt(14)
    sparks(e.p.clone().add(new V(0,1.3,0)),'#5cffad',8)
    tone(220,90,.22,.16)
   }
  }
 },

 bossAI(e,dt){
  e.slitherT+=dt*(e.phase===2?4.2:2.9)
  const to=hero.p.clone().sub(e.p),d=to.length()
  const yaw=Math.atan2(to.x,to.z)
  const dy=Math.atan2(sin(yaw-e.body.rotation.y),cos(yaw-e.body.rotation.y))
  e.body.rotation.y+=dy*Math.min(1,dt*(e.stagger>0?1.2:3.6))

  // Phase 2 transition at 50% HP!
  if(e.phase===1&&e.hp<e.max*.5){
   e.phase=2;e.summonedP2=true
   shake=.35;thump();tone(95,420,1.2,.32)
   ripple(e.p,0x2aff9c,12,.85)
   say('महानाग क्रोधित हुआ! चरण 2 — विष-वलयों और नाग सेना से बचो!',3.6)
   addFoe('nagaGuard',e.p.x-7,e.p.z+6,0)
   addFoe('venomFiend',e.p.x+7,e.p.z+6,1)
  }

  // Articulated 18-segment sine-wave slither + rearing cobra coil animation
  const stunned=e.stagger>0
  if(stunned)e.stagger-=dt
  const lift=stunned?1.6:(e.phase===2?5.4:4.6)+sin(e.slitherT*1.4)*.45
  e.head.position.set(sin(e.slitherT)*.55,lift,1.9+(e.atkKind==='lunge'&&e.atkT>.35&&e.atkT<.65?3.6:0))
  e.head.rotation.x=stunned?.58:(e.atkKind==='lunge'&&e.atkT>.35&&e.atkT<.65?.25:-.12+sin(e.slitherT)*.08)
  e.jaw.rotation.x=stunned?.1:(.16+.42*Math.max(0,sin(e.slitherT*1.8)))
  e.tongue.scale.z=.6+.55*Math.abs(sin(t*14))
  e.gemHalo.scale.setScalar(stunned?6.2:(3.6+sin(t*7)*.65))
  e.segs.forEach((seg,i)=>{
   const u=i/(e.segs.length-1)
   const sway=sin(e.slitherT-i*.52)*(1.1+u*2.4)
   const rise=u<.35?(1-u/.35)*lift*.85:.65*(1-u*.5)
   seg.position.set(sway,rise,1.4-i*1.08)
   seg.rotation.y=cos(e.slitherT-i*.52)*.38
   seg.rotation.x=u<.35?-.32*(1-u/.35):0
  })

  if(stunned)return

  if(d>7.2&&!e.atkKind){
   e.p.addScaledVector(to.clone().setY(0).normalize(),e.speed*dt)
   this.bound(e.p)
  }

  // Boss attack state machine
  if(e.atkKind){
   e.atkT+=dt
   if(e.atkKind==='lunge'){
    if(e.atkT>.42&&!e.atkHit){
     e.atkHit=true;shake=.22;thump()
     const fwd=new V(sin(e.body.rotation.y),0,cos(e.body.rotation.y))
     e.p.addScaledVector(fwd,3.2);this.bound(e.p)
     if(hypot(hero.p.x-e.p.x,hero.p.z-e.p.z)<5.2)hurt(22)
     ripple(e.p.clone().addScaledVector(fwd,2.8),0x36ff9a,5.5,.5)
    }
    if(e.atkT>.95){e.atkKind='';e.cool=e.phase===2?1.35:1.9}
   }else if(e.atkKind==='tailWhip'){
    e.body.rotation.y+=dt*8.5
    if(e.atkT>.35&&!e.atkHit){
     e.atkHit=true;shake=.26;hiss(1800,120,.55,.32)
     ripple(e.p,0x48ffb0,8.5,.6)
     if(d<8.2)hurt(20)
    }
    if(e.atkT>.85){e.atkKind='';e.cool=e.phase===2?1.5:2.1}
   }else if(e.atkKind==='venomVolley'){
    if(e.atkT>.35&&!e.atkHit){
     e.atkHit=true
     const count=e.phase===2?5:3
     const spread=e.phase===2?.24:.28
     const base=Math.atan2(hero.p.x-e.p.x,hero.p.z-e.p.z)
     for(let k=0;k<count;k++){
      const a=base+(k-(count-1)/2)*spread
      const orb=box(scene,'#2bff95',e.p.x,3.4,e.p.z,.52,.52,.52,rock)
      halo(orb,0x25ff8b,0,0,0,2.2)
      bolts.push({o:orb,v:new V(sin(a)*13.5,0,cos(a)*13.5),damage:15,life:3.2})
     }
     if(e.phase===2)this.spawnPoisonRing(hero.p.x,hero.p.z,3.2)
     hiss(3200,180,.55,.3)
    }
    if(e.atkT>.85){e.atkKind='';e.cool=e.phase===2?1.45:2.0}
   }
   return
  }

  e.cool-=dt
  if(e.cool<=0){
   e.atkT=0;e.atkHit=false
   if(d<6.5)e.atkKind=random()<.55?'tailWhip':'lunge'
   else e.atkKind=random()<.6?'venomVolley':'lunge'
   sparks(e.p.clone().add(new V(0,4.8,0)),'#ffd95c',10)
   tone(180,390,.28,.16)
  }
 },

 onBossHit(e,dmg){
  if(e.type!=='mahanaga')return
  if(e.stagger>0)return
  e.staggerHits++
  if(e.staggerHits>=4){
   e.staggerHits=0
   e.stagger=2.4
   e.atkKind=''
   shake=.2;tone(520,180,.6,.22)
   ripple(e.p,0xffde66,6.8,.6)
   say('नागमणि प्रहार! महानाग स्तब्ध हुआ — भारी वार करो!',2.4)
  }
 },

 status(){
  const boss=enemies.find(e=>e.type==='mahanaga')
  if(boss)return 'महानागिन वासुकि  ·  चरण '+boss.phase+'  ·  '+Math.ceil(boss.hp)+' / '+boss.max
  const mini=enemies.find(e=>e.type==='pattharNagin')
  if(mini)return 'मिनी-बॉस शिला-नागिन  ·  '+Math.ceil(mini.hp)+' / '+mini.max+'  ◆  '+enemies.length+' दानव'
  if(this.stagePhase==='puzzle1')return 'नागमणि पज़ल  ·  '+this.crystalStep+' / 3'
  if(this.stagePhase==='puzzle2')return 'पाताल मुहर पज़ल  ·  '+this.seals.filter(s=>s.lit).length+' / 3'
  if(this.stagePhase==='toBoss')return 'नागिन पहाड़ी की ओर बढ़ो ↑'
  return 'नागिन वन  ·  दल '+Math.max(1,wave)+' / 2  ◆  '+enemies.length+' दानव'
 }
}
