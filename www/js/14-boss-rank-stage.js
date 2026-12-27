// ============================================================================
// BOSS RANK FIGHT — STEP 1: ROCKY MOUNTAINTOP SUMMIT ARENA (REAL 3D VALLEY)
// ============================================================================
const bossRankStage=(()=>{
 const obstacles=[
  {x:-10.9,z:-3.1,r:1.35}, // Left tall carved ruin pillar
  {x:-8.8,z:-4.2,r:1.05},  // Left fire brazier & banner base
  {x:10.5,z:-3.5,r:1.2},   // Right tall brazier monument
  {x:8.1,z:-4.6,r:.95}     // Right low fire brazier
 ]
 const halfWidth=11.6,backZ=10.6
 function frontEdge(x){
  const n=clamp(x/halfWidth,-1,1)
  return -5.15+1.55*n*n
 }
 const anim={flags:[],flames:[],falls:[],clouds:[],bolt:null,boltMat:null,boltTimer:2.8,boltFlash:0,t:0}
 const disposables=[]

 function track(res){if(res)disposables.push(res);return res}
 function clear(){
  if(typeof bossRankPlay!=='undefined')bossRankPlay.clear()
  if(typeof bossRankAnim!=='undefined')bossRankAnim.clear()
  if(typeof bossRankAsur!=='undefined')bossRankAsur.clear()
  anim.flags.length=0;anim.flames.length=0;anim.falls.length=0;anim.clouds.length=0
  anim.bolt=null;anim.boltMat=null;anim.boltTimer=2.8;anim.boltFlash=0
  for(const d of disposables){try{d.dispose()}catch(_){}}
  disposables.length=0
 }

 // Procedural weathered mountain summit flagstones + engraved golden mandala ring
 function floor(){
  const rand=seeded(9104)
  const map=track(texture(1024,1024,(c,w,h)=>{
   c.fillStyle='#5c5552';c.fillRect(0,0,w,h)
   // Weathered stone slab grid with natural variation
   const rows=16,cols=16,cw=w/cols,ch=h/rows
   for(let j=0;j<rows;j++){
    const off=(j%2)*cw*.48
    for(let i=-1;i<=cols;i++){
     const x=i*cw+off,y=j*ch,n=rand()
     const v=Math.round(92+n*34),warm=Math.round(6+n*12)
     c.fillStyle=`rgb(${v+warm},${v+Math.round(warm*.45)},${v-4})`
     c.fillRect(x+2,y+2,cw-4,ch-4)
     // Subtle sunlit bevel & dark crack seam
     c.fillStyle='rgba(255,232,196,.12)';c.fillRect(x+2,y+2,cw-4,2)
     c.fillStyle='rgba(18,14,18,.42)';c.fillRect(x,y,cw,2.2);c.fillRect(x,y,2.2,ch)
     // Cracks & stone pitting
     for(let k=0;k<7;k++){
      c.fillStyle=rand()<.55?'rgba(24,18,22,.28)':'rgba(235,215,188,.14)'
      c.fillRect(x+rand()*cw,y+rand()*ch,3+rand()*18,1+rand()*2.2)
     }
    }
   }
   // Dust & alpine moss patches near outer perimeter
   for(let i=0;i<90;i++){
    const a=rand()*TAU,rad=(.34+rand()*.17)*w
    const gx=w/2+cos(a)*rad,gy=h/2+sin(a)*rad,sr=16+rand()*38
    const g=c.createRadialGradient(gx,gy,2,gx,gy,sr)
    g.addColorStop(0,rand()<.55?'rgba(78,84,54,.30)':'rgba(138,116,90,.24)')
    g.addColorStop(1,'rgba(78,84,54,0)')
    c.fillStyle=g;c.fillRect(gx-sr,gy-sr,sr*2,sr*2)
   }
   // Engraved concentric ancient mandala ring (matching concept art under Veer)
   const mx=w*.5,my=h*.54
   c.save();c.translate(mx,my)
   c.strokeStyle='rgba(34,24,18,.72)';c.lineWidth=10
   for(const rad of [146,112,84]){c.beginPath();c.arc(0,0,rad,0,TAU);c.stroke()}
   c.strokeStyle='rgba(216,174,104,.62)';c.lineWidth=4.5
   for(const rad of [146,138,112,84]){c.beginPath();c.arc(0,0,rad,0,TAU);c.stroke()}
   for(let i=0;i<24;i++){
    c.rotate(TAU/24)
    c.fillStyle=i%2?'rgba(218,176,102,.48)':'rgba(44,30,22,.56)'
    c.fillRect(-3,115,6,20)
    if(i%3===0){
     c.strokeStyle='rgba(218,176,102,.45)';c.lineWidth=2.5
     c.beginPath();c.moveTo(0,86);c.lineTo(10,98);c.lineTo(0,110);c.lineTo(-10,98);c.closePath();c.stroke()
    }
   }
   c.restore()
   // Warm twilight bounce light in center, darker weathered cliff rim
   const vig=c.createRadialGradient(mx,my,w*.08,mx,my,w*.56)
   vig.addColorStop(0,'rgba(255,196,132,.14)')
   vig.addColorStop(.68,'rgba(36,28,36,.08)')
   vig.addColorStop(1,'rgba(16,14,22,.58)')
   c.fillStyle=vig;c.fillRect(0,0,w,h)
  }))
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy())
  return new T.MeshStandardMaterial({map,bumpMap:grain,bumpScale:.065,roughnessMap:grain,roughness:.82,metalness:.14})
 }

 // Dramatic stormy violet sky + fiery sunset break on right-center horizon
 function makeSky(){
  const tex=track(texture(1024,512,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h)
   g.addColorStop(0,'#13101e')
   g.addColorStop(.26,'#241c33')
   g.addColorStop(.46,'#3c2c42')
   g.addColorStop(.60,'#6e4744')
   g.addColorStop(.74,'#332d3b')
   g.addColorStop(1,'#181822')
   c.fillStyle=g;c.fillRect(0,0,w,h)

   // Fiery amber-orange sunset glow breaking through storm clouds (right-center ahead)
   const sx=w*.71,sy=h*.41
   const sun=c.createRadialGradient(sx,sy,8,sx,sy,w*.24)
   sun.addColorStop(0,'rgba(255,232,168,.95)')
   sun.addColorStop(.22,'rgba(255,152,72,.78)')
   sun.addColorStop(.52,'rgba(176,82,58,.38)')
   sun.addColorStop(1,'rgba(44,28,46,0)')
   c.fillStyle=sun;c.fillRect(0,0,w,h)

   // Brooding layered storm clouds
   const rand=seeded(4109)
   for(let i=0;i<115;i++){
    const cx=rand()*w,cy=h*(.06+rand()*.48),rx=42+rand()*125,ry=14+rand()*36
    const nearSun=Math.hypot((cx-sx)/w,(cy-sy)/h)<.24
    const cg=c.createRadialGradient(cx,cy,4,cx,cy,rx)
    if(nearSun){
     cg.addColorStop(0,'rgba(255,186,112,.34)')
     cg.addColorStop(.55,'rgba(128,68,66,.26)')
    }else{
     cg.addColorStop(0,'rgba(24,20,38,.58)')
     cg.addColorStop(.55,'rgba(46,36,62,.32)')
    }
    cg.addColorStop(1,'rgba(24,20,38,0)')
    c.save();c.translate(cx,cy);c.scale(1,ry/rx)
    c.fillStyle=cg;c.beginPath();c.arc(0,0,rx,0,TAU);c.fill();c.restore()
   }

   // Subtle upper-left violet storm glow
   const lv=c.createRadialGradient(w*.81,h*.28,6,w*.81,h*.28,w*.13)
   lv.addColorStop(0,'rgba(182,132,255,.32)');lv.addColorStop(1,'rgba(182,132,255,0)')
   c.fillStyle=lv;c.fillRect(0,0,w,h)
  }))
  tex.colorSpace=T.SRGBColorSpace
  const sky=new T.Mesh(track(new T.SphereGeometry(145,32,18)),new T.MeshBasicMaterial({map:tex,side:T.BackSide,fog:false,depthWrite:false}))
  sky.renderOrder=-10
  return sky
 }

 // Crimson tattered war banner texture with golden sun emblem
 function makeBannerTex(){
  const tex=track(texture(256,128,(c,w,h)=>{
   c.clearRect(0,0,w,h)
   // Tattered crimson pennant shape
   c.beginPath()
   c.moveTo(0,6);c.lineTo(w*.92,14);c.lineTo(w*.78,h*.36);c.lineTo(w*.98,h*.52)
   c.lineTo(w*.74,h*.72);c.lineTo(w*.88,h*.92);c.lineTo(0,h-8);c.closePath()
   const g=c.createLinearGradient(0,0,w,h)
   g.addColorStop(0,'#8f1b18');g.addColorStop(.55,'#b8261e');g.addColorStop(1,'#5e1112')
   c.fillStyle=g;c.fill()
   c.strokeStyle='#d69d46';c.lineWidth=3.5;c.stroke()
   // Golden circular emblem
   c.save();c.translate(w*.34,h*.5)
   c.strokeStyle='#f2c66d';c.lineWidth=3
   c.beginPath();c.arc(0,0,22,0,TAU);c.stroke()
   c.beginPath();c.arc(0,0,12,0,TAU);c.stroke()
   for(let i=0;i<8;i++){c.rotate(PI/4);c.fillStyle='#f2c66d';c.fillRect(-1.5,14,3,7)}
   c.restore()
  }))
  tex.colorSpace=T.SRGBColorSpace
  return tex
 }

 // Procedural foaming waterfall texture with feathered top/bottom fade
 function makeWaterTex(){
  const tex=track(texture(128,256,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,w,0)
   g.addColorStop(0,'rgba(175,205,228,0)')
   g.addColorStop(.24,'rgba(195,222,242,.62)')
   g.addColorStop(.5,'rgba(240,248,255,.88)')
   g.addColorStop(.76,'rgba(195,222,242,.62)')
   g.addColorStop(1,'rgba(175,205,228,0)')
   c.fillStyle=g;c.fillRect(0,0,w,h)
   const rand=seeded(771)
   for(let i=0;i<64;i++){
    c.fillStyle=rand()<.55?'rgba(255,255,255,.52)':'rgba(130,170,205,.35)'
    const x=18+rand()*(w-36),y=rand()*h,width=2+rand()*5,len=18+rand()*54
    for(const off of [0,-h]){
     c.lineWidth=width*.52;c.lineCap='round';c.strokeStyle=c.fillStyle
     c.beginPath();c.moveTo(x,y+off);c.quadraticCurveTo(x+3,y+off+len*.55,x-1,y+off+len);c.stroke()
    }
   }
  }))
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  return tex
 }

 // Two continuous, closed 360-degree terrain rings. Each radial profile
 // joins the valley floor inwards and outwards; no straight cut-off edges.
 function ridgeHeight(radius,ang,inner,outer,seed,far){
  const u=clamp((radius-inner)/(outer-inner),0,1)
  const profile=Math.pow(Math.sin(PI*u),1.55)
  const front=Math.pow(Math.max(0,-sin(ang)),8)
  const crests=8*sin(ang*5+seed)+6*sin(ang*9-seed*.4)+4*cos(ang*17+seed)
  const erosion=(sin(ang*29+u*13+seed)*2.7+cos(ang*43-u*19)*1.5+sin(u*32+ang*14)*2.1+1.25*sin(ang*67+u*34)*cos(u*41-ang*19))
  const rolling=far?47:39
  // Clear the center sightline behind the boss, with higher cliffs to either side.
  return -24+profile*(rolling+crests-(far?11:24)*front+erosion)
 }
 function buildMountainRing(inner,outer,seed,far=false){
  const cols=192,rows=26,vertices=[],colors=[],uv=[],indices=[],col=new T.Color()
  const forest=new T.Color(far?0x444752:0x35433e),slate=new T.Color(far?0x777384:0x676165),snow=new T.Color(far?0xddd4d8:0xe7d8c9)
  for(let j=0;j<=rows;j++){
   const u=j/rows
   for(let i=0;i<=cols;i++){
    const ang=(i%cols)/cols*TAU
    const radial=T.MathUtils.lerp(inner,outer,u)+Math.sin(PI*u)*(1.65*sin(ang*11+seed)+.9*cos(ang*21))
    const h=ridgeHeight(T.MathUtils.lerp(inner,outer,u),ang,inner,outer,seed,far)
    const x=radial*cos(ang),z=radial*sin(ang)
    vertices.push(x,h,z+2.4)
    uv.push(x/34,(z+2.4)/34)
    const bands=.92+.08*sin(h*1.4+ang*31)+.048*cos(ang*19-u*26)
    const snowline=(far?20:23)+4*sin(ang*7+seed)+2.5*cos(ang*14)
    if(h>snowline-4)col.copy(slate).lerp(snow,clamp((h-snowline+4)/7,0,1))
    else col.copy(forest).lerp(slate,clamp((h+15)/33,0,1))
    col.multiplyScalar(bands)
    colors.push(col.r,col.g,col.b)
   }
  }
  // Upward-facing triangles on the full annulus. The duplicate seam has
  // identical position and color and averaged normals after construction.
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const a=j*(cols+1)+i,b=a+1,c=a+cols+1,d=c+1
   indices.push(a,b,c,b,d,c)
  }
  const geo=track(new T.BufferGeometry())
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices);geo.computeVertexNormals()
  const n=geo.attributes.normal
  for(let j=0;j<=rows;j++){
   const a=j*(cols+1),b=a+cols
   const v=new V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize()
   n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)
  }
  n.needsUpdate=true
  const mat=track(new T.MeshStandardMaterial({vertexColors:true,map:grain,bumpMap:grain,bumpScale:far?.12:.24,roughness:.98,metalness:0,side:T.FrontSide}))
  const mesh=new T.Mesh(geo,mat);mesh.name=far?'Himalayan distant continuous range':'Himalayan near continuous range'
  stage.add(mesh)
  return mesh
 }

 // Reusable chamfered sandstone block instead of flat sharp-edged cubes.
 function carvedBlockGeometry(){
  const sh=new T.Shape()
  sh.moveTo(-.41,-.46);sh.lineTo(.41,-.46);sh.lineTo(.46,-.41);sh.lineTo(.46,.41)
  sh.lineTo(.41,.46);sh.lineTo(-.41,.46);sh.lineTo(-.46,.41);sh.lineTo(-.46,-.41);sh.closePath()
  const g=track(new T.ExtrudeGeometry(sh,{depth:.88,bevelEnabled:true,bevelThickness:.06,bevelSize:.04,bevelSegments:1,steps:1}))
  g.translate(0,0,-.44);g.computeVertexNormals()
  return g
 }

 // An old stone approach climbs the rear face of the same cliff, from the
 // valley floor to the summit. The original arena boundary remains unchanged.
 const stairSteps=60,stairAngle0=2.40,stairAngle1=.02
 function stairAngle(u){return stairAngle0+(stairAngle1-stairAngle0)*u}
 function stairRadius(u){return 13.35+5.5*u}
 function stairPoint(u,offset,y){
  const a=stairAngle(u),radius=stairRadius(u)+offset
  return [radius*cos(a)*1.02,y,2.4+radius*sin(a)*.76]
 }
 function nearStairEntrance(x,z){
  const a=stairPoint(0,0,0)
  return hypot(x-a[0],z-a[2])<2.75
 }
 function buildSummitStairs(){
  const positions=[],colors=[],uv=[],indices=[],rand=seeded(40812)
  const tint=new T.Color(),stone=new T.Color(0x938071),riser=new T.Color(0x655957),wall=new T.Color(0x514744)
  function face(a,b,c,d,base,light=1){
   const k=positions.length/3
   tint.copy(base).multiplyScalar(light)
   for(const v of [a,b,c,d]){positions.push(...v);colors.push(tint.r,tint.g,tint.b);uv.push((v[0]+v[2])*.18,(v[1]+v[2])*.18)}
   indices.push(k,k+1,k+2,k,k+2,k+3)
  }
  const wide=1.75,curb=.22,topY=-.025,drop=24.08/stairSteps
  for(let i=0;i<stairSteps;i++){
   const u=i/stairSteps,v=(i+1)/stairSteps,y=topY-i*drop,below=y-drop
   const a=stairPoint(u,-wide,y),b=stairPoint(u,wide,y),c=stairPoint(v,wide,y),d=stairPoint(v,-wide,y)
   // Two offset stone slabs form each tread, with shallow worn seams.
   const split=(rand()-.5)*.46
   const seamL=split-.026,seamR=split+.026
   const edgeLight=.88+rand()*.16
   face(a,stairPoint(u,seamL,y),stairPoint(v,seamL,y),d,stone,edgeLight)
   face(stairPoint(u,seamL,y-.016),stairPoint(u,seamR,y-.016),stairPoint(v,seamR,y-.016),stairPoint(v,seamL,y-.016),riser)
   face(stairPoint(u,seamR,y),b,c,stairPoint(v,seamR,y),stone,.92+rand()*.11)
   // Every riser meets the next step; the outer retaining stones are
   // continuous beneath the tread, recessed into the tapering mountain.
   face(d,c,stairPoint(v,wide,below),stairPoint(v,-wide,below),riser,.9+rand()*.13)
   face(b,stairPoint(u,wide,below-1.2),stairPoint(v,wide,below-1.2),c,wall,.88+rand()*.18)
   face(a,d,stairPoint(v,-wide,below-1.2),stairPoint(u,-wide,below-1.2),wall)
   // A small raised stone curb on the exposed side follows each step.
   const h=y+.12
   face(stairPoint(u,wide-curb,h),stairPoint(u,wide,h),stairPoint(v,wide,h),stairPoint(v,wide-curb,h),stone,.76)
   face(stairPoint(u,wide-curb,y),stairPoint(u,wide-curb,h),stairPoint(v,wide-curb,h),stairPoint(v,wide-curb,y),riser)
   face(stairPoint(u,wide,h),stairPoint(u,wide,y),stairPoint(v,wide,y),stairPoint(v,wide,h),riser)
  }
  // The upper landing overlaps the original flagstones and the bottom
  // landing rests at valley-floor level, so the staircase never floats.
  face(stairPoint(-.032,-wide,topY),stairPoint(-.032,wide,topY),stairPoint(0,wide,topY),stairPoint(0,-wide,topY),stone)
  const bottom=topY-stairSteps*drop
  face(stairPoint(1,-wide,bottom),stairPoint(1,wide,bottom),stairPoint(1.035,wide,bottom),stairPoint(1.035,-wide,bottom),stone)
  const geo=track(new T.BufferGeometry())
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices);geo.computeVertexNormals()
  const mat=track(new T.MeshStandardMaterial({vertexColors:true,map:grain,bumpMap:grain,bumpScale:.065,roughness:.96,side:T.DoubleSide}))
  const mesh=new T.Mesh(geo,mat);mesh.name='Rank Boss ancient summit staircase'
  mesh.receiveShadow=true;stage.add(mesh)
  return mesh
 }

 // Solid 3D cliff pedestal directly beneath the summit plateau (top strictly at y <= -0.05!)
 function buildCliffBody(land,rand){
  const cliffMat=track(new T.MeshStandardMaterial({color:0x524949,roughness:.92,metalness:.08,flatShading:true,map:grain,bumpMap:grain,bumpScale:.085}))
  const rimMat=track(new T.MeshStandardMaterial({color:0x665b56,roughness:.88,metalness:.1,flatShading:true}))
  const cGeo=track(new T.CylinderGeometry(13.2,18.4,24,32,5,true))
  const pos=cGeo.attributes.position
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
   const ang=Math.atan2(z,x)
   // Oval footprint matching summit plateau (wider X, tighter front Z)
   const sx=1.02,sz=.76
   const jag=1+.065*sin(ang*7+y*.4)+.04*cos(ang*13-y*.25)
   pos.setXYZ(i,x*sx*jag,y,z*sz*jag)
  }
  cGeo.computeVertexNormals()
  const cliff=put(stage,new T.Mesh(cGeo,cliffMat),0,-12.06,2.4)
  cliff.receiveShadow=true
  // Low-cost jagged rock strata along the entire summit base, including rear.
  const ledges=new T.InstancedMesh(rock,cliffMat,72),inst=new T.Object3D()
  let ledgeCount=0
  for(let i=0;i<72;i++){
   const row=Math.floor(i/24),ang=(i%24)/24*TAU+row*.08
   const rad=13.6+row*1.15+rand()*.6,sz=rad*.76
   inst.position.set(rad*cos(ang),-2.5-row*5.1-rand()*1.1,2.4+sz*sin(ang))
   inst.rotation.set((rand()-.5)*.8,-ang,(rand()-.5)*.75)
   inst.scale.set(1.5+rand()*1.1,1.4+rand()*1.15,2.1+rand()*1.1)
   inst.updateMatrix()
   // Leave the carved approach clear of the old block-shaped ledges.
   const a=stairAngle(clamp(-inst.position.y/24.08,0,1))
   if(Math.abs(Math.atan2(sin(ang-a),cos(ang-a)))<.38)continue
   ledges.setMatrixAt(ledgeCount++,inst.matrix)
  }
  ledges.count=ledgeCount;ledges.instanceMatrix.needsUpdate=true;stage.add(ledges)
  buildSummitStairs()
  // Low rugged rim boulders hugging cliff edge (strictly low, never obstructing valley view)
  for(let i=0;i<=20;i++){
   const ang=PI*(1-i/20)
   const rx=12.6*cos(ang),rz=2.4-8.8*sin(ang)
   const b=put(stage,new T.Mesh(rock,i%2?rimMat:cliffMat),rx,-.18,rz)
   b.scale.set(.95+rand()*.65,.36+rand()*.24,.85+rand()*.55)
   b.rotation.set(rand()*.2,rand()*TAU,rand()*.2)
  }
 }

 function buildRuinsAndFlags(land,rand){
  const block=carvedBlockGeometry(),ornament=track(new T.TorusGeometry(.23,.045,5,14))
  const cyl=track(new T.CylinderGeometry(.5,.5,1,10))
  const stone=track(new T.MeshStandardMaterial({color:0x786c63,roughness:.96,metalness:.04,bumpMap:grain,bumpScale:.055}))
  const carve=track(new T.MeshStandardMaterial({color:0x948474,roughness:.9,metalness:.08,bumpMap:grain,bumpScale:.035}))
  const bronze=track(new T.MeshStandardMaterial({color:0x543c2c,roughness:.52,metalness:.65}))
  const emberMat=track(new T.MeshBasicMaterial({color:0xff7b29}))
  const flameOuter=track(new T.MeshBasicMaterial({color:0xff6a1a,transparent:true,opacity:.88}))
  const flameCore=track(new T.MeshBasicMaterial({color:0xfff1a8,transparent:true,opacity:.94}))

  // 1. Left Tall Carved Ancient Ruin Pillar (-10.9, -3.1)
  const lp=group(stage,-10.9,0,-3.1)
  put(lp,new T.Mesh(block,stone),0,.32,0).scale.set(1.9,.64,1.9)
  put(lp,new T.Mesh(block,carve),0,.78,0).scale.set(1.5,.28,1.5)
  for(let k=0;k<4;k++){
   const blk=put(lp,new T.Mesh(block,k%2?carve:stone),0,1.45+k*.92,0)
   blk.scale.set(1.16-.04*k,.86,1.16-.04*k);blk.rotation.y=(k%2)?.04:-.03
   // Recessed carved medallion and weathered gold-brown borders.
   for(const side of [-1,1]){
    const med=put(lp,new T.Mesh(ornament,bronze),0,1.45+k*.92,side*(.575-.02*k));med.rotation.y=side<0?PI:0
    for(const x of [-.37,.37]){
     const groove=put(lp,new T.Mesh(block,carve),x,1.45+k*.92,side*(.57-.02*k));groove.scale.set(.065,.68,.055)
    }
   }
  }
  put(lp,new T.Mesh(block,carve),0,4.78,0).scale.set(1.52,.36,1.48)
  put(lp,new T.Mesh(rock,stone),.22,5.08,-.1).scale.set(.62,.38,.55)

  // Low broken ruin blocks along left cliff edge
  for(const [rx,rz,sx,sy,sz,ry] of [
   [-11.8,-1.2,1.1,.95,.9,.2],[-7.2,-4.7,1.4,.75,.85,-.15],[-5.8,-5.1,.95,.46,.72,.4],
   [6.4,-5.0,1.05,.52,.78,-.25],[11.6,-1.6,1.2,.85,.95,.3]
  ]){
   const b=put(stage,new T.Mesh(block,stone),rx,sy*.5,rz);b.scale.set(sx,sy,sz);b.rotation.y=ry
  }

  // Helper: Stone fire brazier with animated flame + warm light halo
  function addBrazier(x,z,h,scale=1){
   const g=group(stage,x,0,z)
   put(g,new T.Mesh(block,stone),0,h*.45,0).scale.set(1.15*scale,h*.9,1.15*scale)
   put(g,new T.Mesh(block,carve),0,h*.95,0).scale.set(1.42*scale,.24*scale,1.42*scale)
   for(const k of [-1,1]){
    put(g,new T.Mesh(block,carve),0,h*.13,k*.53*scale).scale.set(1.25*scale,.16,.14*scale)
    for(const o of [-.37,.37])put(g,new T.Mesh(block,carve),o*scale,h*.48,k*.56*scale).scale.set(.11*scale,h*.61,.10*scale)
   }
   put(g,new T.Mesh(cyl,bronze),0,h+0.14*scale,0).scale.set(.56*scale,.28*scale,.56*scale)
   put(g,new T.Mesh(disk,emberMat),0,h+.27*scale,0).rotation.x=-PI/2
   const f1=put(g,new T.Mesh(cone,flameOuter),0,h+.58*scale,0);f1.scale.set(.22*scale,.78*scale,.22*scale)
   const f2=put(g,new T.Mesh(cone,flameCore),0,h+.48*scale,0);f2.scale.set(.13*scale,.52*scale,.13*scale)
   for(let k of [-1,1]){const ft=put(g,new T.Mesh(cone,flameOuter),k*.14*scale,h+.46*scale,k*.06*scale);ft.scale.set(.12*scale,.48*scale,.12*scale);ft.rotation.z=-k*.22}
   anim.flames.push({f1,f2,baseY:h+.62*scale,s:scale,ph:x*.7})
   lamps.push(halo(stage,'#ff6b1a',x,h+.75*scale,z,4.2*scale))
  }
  addBrazier(-8.8,-4.2,1.35,1.0)
  addBrazier(10.5,-3.5,2.25,1.18)
  addBrazier(8.1,-4.6,0.92,0.82)

  // Helper: Tall war banner pole + fluttering crimson cloth mesh
  const bannerTex=makeBannerTex()
  const bannerMat=track(new T.MeshStandardMaterial({map:bannerTex,alphaTest:.15,side:T.DoubleSide,roughness:.7,metalness:.08}))
  function addFlag(x,z,h,dir=1){
   const g=group(stage,x,0,z)
   const pole=put(g,new T.Mesh(cyl,bronze),0,h*.5,0);pole.scale.set(.055,h,.055)
   const tip=put(g,new T.Mesh(cone,bronze),0,h+.22,0);tip.scale.set(.12,.38,.12)
   const fGeo=track(new T.PlaneGeometry(2.6,1.12,10,4))
   // Shift pivot to pole attachment edge
   fGeo.translate(1.3*dir,0,0)
   const mesh=put(g,new T.Mesh(fGeo,bannerMat),0,h-.68,0)
   if(dir<0)mesh.rotation.y=PI
   const basePos=Float32Array.from(fGeo.attributes.position.array)
   anim.flags.push({geo:fGeo,base:basePos,dir,ph:x*.5})
  }
  addFlag(-8.5,-4.35,4.15,1)
  addFlag(11.35,-3.75,4.35,1)

  // Wear and broken stone follow the rear rim too, outside the fight boundary.
  const rimRubble=new T.InstancedMesh(rock,stone,22),scatter=new T.Object3D()
  let rimCount=0
  for(let i=0;i<22;i++){
   const ang=.2+rand()*(PI-.4),rad=11.9+rand()*.7
   scatter.position.set(rad*cos(ang),.10+rand()*.095,2.4+rad*.76*sin(ang))
   scatter.scale.set(.28+rand()*.65,.14+rand()*.23,.35+rand()*.48)
   scatter.rotation.set(rand()*.4,rand()*TAU,rand()*.35);scatter.updateMatrix();if(!nearStairEntrance(scatter.position.x,scatter.position.z))rimRubble.setMatrixAt(rimCount++,scatter.matrix)
  }
  rimRubble.count=rimCount;rimRubble.instanceMatrix.needsUpdate=true;stage.add(rimRubble)
  // Scattered perimeter rocks & mountain grass tufts (leaving center arena wide open!)
  const fragments=[]
  for(let i=0;i<34;i++){
   const ang=rand()*TAU,rx=cos(ang)*(9.2+rand()*3.1),rz=2.2+sin(ang)*(6.4+rand()*2.4)
   if(rz<frontEdge(rx)-.6||rz>11.2)continue
   const s=.18+rand()*.42
   const yaw=rand()*TAU,rxTilt=rand()*.3,roll=rand()*.3
   if(!nearStairEntrance(rx,rz))fragments.push([rx,s*.24,rz,s*1.6,s*.68,s*1.2,0x94887e,yaw,rxTilt,roll])
   if(i%2===0){rand();rand()} // retain the original sequence for clouds and waterfall placement
  }
  sceneryBatch(splitStone,track(new T.MeshLambertMaterial({map:grain,vertexColors:true})),fragments,'summit-shards')
 }

 function buildValleyAndWaterfalls(rand){
  // Full 360-degree scene: the same mountain terrain continues behind the
  // arena and through both sides. Two layered rings provide genuine parallax.
  const valleyMat=track(new T.MeshStandardMaterial({color:0x34413d,roughness:1,metalness:0}))
  const valley=put(stage,new T.Mesh(track(new T.CircleGeometry(128,96)),valleyMat),0,-24.15,2.4)
  valley.rotation.x=-PI/2;valley.name='Closed valley floor'
  const nearRange=buildMountainRing(30,86,2.1,false)
  buildMountainRing(72,126,5.3,true)

  // Sparse dark alpine trees on lower slopes, batched in a single draw call.
  const pineGeo=track(new T.ConeGeometry(1,1,6,1))
  const pineMat=track(new T.MeshStandardMaterial({color:0x263b36,roughness:1,flatShading:true}))
  const pines=new T.InstancedMesh(pineGeo,pineMat,144),d=new T.Object3D()
  const ray=new T.Raycaster(),down=new V(0,-1,0)
  nearRange.updateWorldMatrix(true,false)
  let pineCount=0
  for(let i=0;i<48;i++){
   const ang=rand()*TAU,radius=35+rand()*16
   const x=radius*cos(ang),z=2.4+radius*sin(ang),size=.95+rand()*1.45
   ray.set(new V(x,60,z),down)
   const hit=ray.intersectObject(nearRange,false)[0]
   // Place every tree on the real rendered terrain, not an approximate height.
   if(!hit||hit.point.y>13||hit.face.normal.y<.36)continue
   const y=hit.point.y
   for(let tier=0;tier<3;tier++){
    d.position.set(x,y+size*(.45+.31*tier),z)
    d.scale.set(size*(.58-.13*tier),size*(1.35-.15*tier),size*(.58-.13*tier))
    d.rotation.set(0,ang*.7,0);d.updateMatrix();pines.setMatrixAt(pineCount++,d.matrix)
   }
  }
  pines.count=pineCount;pines.instanceMatrix.needsUpdate=true;stage.add(pines)

  // Carved ruined shrine on the slope; tapered octagonal roofs instead of boxes.
  const tmplMat=track(new T.MeshStandardMaterial({color:0x6b5d57,roughness:.93,bumpMap:grain,bumpScale:.06}))
  const roofMat=track(new T.MeshStandardMaterial({color:0x493a37,roughness:.83}))
  const block=carvedBlockGeometry(),oct=track(new T.CylinderGeometry(1,1,1,8)),roof=track(new T.CylinderGeometry(.08,1,1,8))
  const tx=-34,tz=-46,tr=hypot(tx,tz-2.4),ta=Math.atan2(tz-2.4,tx)
  const tmpl=group(stage,tx,ridgeHeight(tr,ta,30,86,2.1,false)-.3,tz)
  put(tmpl,new T.Mesh(block,tmplMat),0,.5,0).scale.set(4,1,4)
  put(tmpl,new T.Mesh(oct,tmplMat),0,2,0).scale.set(1.4,2.6,1.4)
  put(tmpl,new T.Mesh(roof,roofMat),0,3.8,0).scale.set(2.15,1.6,2.15)
  put(tmpl,new T.Mesh(oct,tmplMat),0,4.9,0).scale.set(.85,1.1,.85)
  put(tmpl,new T.Mesh(roof,roofMat),0,5.75,0).scale.set(1.35,1.5,1.35)

  // 5. Four Real Animated 3D Cascading Waterfalls plunging into the valley mist
  const waterTex=makeWaterTex()
  const fallSpecs=[
   {x:-23,y:-9.5,z:-34,w:3.2,h:19,ry:.32},
   {x:-10.5,y:-11.5,z:-45,w:2.6,h:17,ry:.12},
   {x:12.5,y:-11.0,z:-47,w:2.8,h:18,ry:-.14},
   {x:26.5,y:-8.5,z:-33,w:3.4,h:19,ry:-.35}
  ]
  const wfAlpha=track(texture(16,128,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h)
   g.addColorStop(0,'#000');g.addColorStop(.22,'#fff');g.addColorStop(.78,'#fff');g.addColorStop(1,'#000')
   c.fillStyle=g;c.fillRect(0,0,w,h)
  }))
  for(const fs of fallSpecs){
   const tex=track(waterTex.clone());tex.needsUpdate=true;tex.wrapS=tex.wrapT=T.RepeatWrapping
   const mat=track(new T.MeshBasicMaterial({map:tex,alphaMap:wfAlpha,transparent:true,opacity:.82,depthWrite:false,side:T.DoubleSide}))
   const fall=track(new T.PlaneGeometry(fs.w,fs.h,8,12)),pos=fall.attributes.position
   for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),v=.5-pos.getY(i)/fs.h
    pos.setXYZ(i,x*(.78+.52*v),pos.getY(i),.25*sin(x*6)+1.8*v*v+.12*sin(v*13+x*4))
   }
   const mesh=put(stage,new T.Mesh(fall,mat),fs.x,fs.y,fs.z)
   mesh.rotation.y=fs.ry
   anim.falls.push({tex,spd:.55+rand()*.35})
   // Waterfall base mist splash
   const splash=put(stage,new T.Sprite(track(new T.SpriteMaterial({map:haze,color:0xdce8f4,transparent:true,opacity:.42,depthWrite:false}))),fs.x,fs.y-fs.h*.44,fs.z+.8)
   splash.scale.set(fs.w*3.4,fs.w*2.1,1)
  }

  // 6. Volumetric Layered Valley Clouds & Mist below the summit rim
  const cloudCols=[0xd4dce8,0xc4c0ce,0xe4ccb8]
  for(let i=0;i<26;i++){
   const ang=rand()*TAU,rad=27+rand()*60
   const cx=i<18?(rand()-.5)*84:rad*cos(ang),cy=-3.8-rand()*10.5,cz=i<18?-13-rand()*54:2.4+rad*sin(ang)
   const spMat=track(new T.SpriteMaterial({map:haze,color:cloudCols[i%3],transparent:true,opacity:.26+rand()*.22,depthWrite:false}))
   const sp=put(stage,new T.Sprite(spMat),cx,cy,cz)
   const sc=18+rand()*26
   sp.scale.set(sc*1.9,sc*.68,1)
   anim.clouds.push({sp,baseX:cx,spd:.45+rand()*.75,span:10+rand()*12,ph:rand()*TAU})
  }

  // 7. Upper-left Forked Violet Lightning Bolt (subtle atmospheric storm flash)
  const bPts=[new V(0,0,0),new V(-2.2,-4.5,0),new V(.8,-8.2,0),new V(-3.1,-14.5,0),new V(-.8,-18.5,0)]
  const bGeo=track(new T.BufferGeometry().setFromPoints(bPts))
  const bMat=track(new T.LineBasicMaterial({color:0xd8b4ff,transparent:true,opacity:0,fog:false}))
  const bolt=new T.Line(bGeo,bMat)
  bolt.position.set(-34,30,-68);stage.add(bolt)
  anim.bolt=bolt;anim.boltMat=bMat
 }

 function build(land,rand){
  clear()
  // Shape ground into an organic rocky summit plateau matching the cliff pedestal
  ground.geometry=track(new T.CircleGeometry(13.1,36))
  ground.scale.set(1.02,.76,1)
  ground.position.set(0,0,2.4)
  ground.receiveShadow=true

  // Stormy twilight lighting matching concept art (warm amber sunset key + cool violet sky fill)
  scene.background=new T.Color(0x261f34)
  scene.fog=new T.FogExp2(0x41384d,.0052)
  hemi.color.setHex(0xc8beda);hemi.groundColor.setHex(0x5a4a42);hemi.intensity=1.52
  light.color.setHex(0xffbc78);light.intensity=3.45
  light.position.set(18,20,-24)
  fill.color.setHex(0xa6b8f2);fill.intensity=1.35
  fill.position.set(-14,12,18)
  veils.forEach(o=>o.material.opacity=0)

  const sky=makeSky()
  sky.rotation.y=0 // u=0.75 faces -Z directly; fiery sunset sits at upper-right (u=0.80), violet storm upper-left (u=0.69)
  stage.add(sky);stage.userData.sky=sky
  buildCliffBody(land,rand)
  buildRuinsAndFlags(land,rand)
  buildValleyAndWaterfalls(rand)
  if(typeof bossRankAsur!=='undefined')bossRankAsur.build()
  if(typeof bossRankAnim!=='undefined')bossRankAnim.buildFX()
 }

 function weather(dt=.016,now=t){
  anim.t+=dt
  if(typeof bossRankAnim!=='undefined')bossRankAnim.tick(dt,now)
  if(typeof bossRankPlay!=='undefined')bossRankPlay.tick(dt)
  else if(typeof bossRankAsur!=='undefined')bossRankAsur.tick(dt,now)
  // Animate fluttering war banners
  for(const fl of anim.flags){
   const pos=fl.geo.attributes.position,base=fl.base
   for(let i=0;i<pos.count;i++){
    const bx=base[i*3],by=base[i*3+1]
    const dist=Math.abs(bx)/2.6
    const wave=sin(now*6.4-dist*5.2+fl.ph)*.24*dist+sin(now*11.2-dist*8.5)*.07*dist
    pos.setZ(i,wave)
    pos.setY(i,by+sin(now*4.2-dist*3.6+fl.ph)*.09*dist)
   }
   pos.needsUpdate=true
  }
  // Animate fire brazier flames
  for(const fm of anim.flames){
   const f=1+.18*sin(now*13+fm.ph)+.09*cos(now*23+fm.ph)
   fm.f1.scale.set(.22*fm.s*(1.05-.06*f),.78*fm.s*f,.22*fm.s)
   fm.f2.scale.set(.22*fm.s,.56*fm.s*(.9+.2*f),.22*fm.s)
   fm.f1.position.y=fm.baseY+.05*(f-1)
  }
  // Scroll waterfalls
  for(const wf of anim.falls)wf.tex.offset.y+=dt*wf.spd
  // Drift valley clouds
  for(const cl of anim.clouds){
   cl.sp.position.x=cl.baseX+sin(now*.08*cl.spd+cl.ph)*cl.span
  }
  // Occasional dramatic violet lightning in upper-left storm clouds
  if(anim.boltMat){
   anim.boltTimer-=dt
   if(anim.boltTimer<=0){
    anim.boltFlash=.36
    anim.boltTimer=4.6+Math.random()*3.8
   }
   if(anim.boltFlash>0){
    anim.boltFlash=Math.max(0,anim.boltFlash-dt)
    const pulse=anim.boltFlash>.22?1:(anim.boltFlash/.22)*.45
    anim.boltMat.opacity=pulse
    fill.intensity=1.18+pulse*.55
   }else{
    anim.boltMat.opacity=0
    fill.intensity=1.18
   }
  }
 }

 function bound(p){
  p.x=clamp(p.x,-halfWidth,halfWidth)
  const fz=frontEdge(p.x)
  p.z=clamp(p.z,fz,backZ)
  for(const o of obstacles){
   const dx=p.x-o.x,dz=p.z-o.z,d=hypot(dx,dz)
   if(d<o.r){
    const nx=d>1e-4?dx/d:0,nz=d>1e-4?dz/d:1
    p.x=clamp(o.x+nx*o.r,-halfWidth,halfWidth)
    p.z=clamp(o.z+nz*o.r,frontEdge(p.x),backZ)
   }
  }
 }

 function start(){
  hero.p.set(0,0,4.2)
  hero.body.rotation.y=0
  focus.copy(hero.p)
  arrival=0;travelView=0
  orbit.yaw=0;orbit.pitch=0;orbit.id=null
  if(typeof bossRankAnim!=='undefined'){bossRankAnim.resetState(true);bossRankAnim.startEntry()}
  if(typeof bossRankPlay!=='undefined')bossRankPlay.start()
 }

 // Entry camera: wide frontal view of all four arms, easing back into play.
 function introCamera(){
  const a=bossRankAnim.state.timer,back=ease((a-2.35)/.9),push=ease(a/.95)*(1-back)
  cam.clearViewOffset();cam.fov=61-5*back;cam.updateProjectionMatrix()
  const recoil=(window.gameSettings?.shake!==false&&a>=.98)?Math.exp(-(a-.98)*4)*.095*sin((a-.98)*38):0
  cam.position.set(.65*(1-back)-.65*push,4.5+recoil-1.95*back,17.5-2.1*push-6.4*back)
  cam.lookAt(0,6.2-1.4*back,-19.5+3*back);cam.updateMatrixWorld()
 }

 // LOCKED FORWARD CAMERA: Always faces forward toward the giant Asur (never rotates behind!)
 function camera(dt){
  const p=hero.p,narrow=cam.aspect<1
  const aiming=typeof archery!=='undefined'&&(archery.drawing||archery.zoom>.05)
  const aimT=typeof archery!=='undefined'?ease(archery.zoom):0
  const stunned=typeof bossRankPlay!=='undefined'&&bossRankPlay.state.phase==='stunned'
  const wantFov=(narrow?62:56)-aimT*8
  if(Math.abs(cam.fov-wantFov)>.05){
   cam.fov+=(wantFov-cam.fov)*(1-Math.exp(-dt*8))
   cam.updateProjectionMatrix()
  }
  const dist=(narrow?8.6:6.9)-aimT*(narrow?1.6:1.4)
  const h=(narrow?3.4:2.55)-aimT*.35+(stunned?.25:0)
  const sideShift=aimT*(narrow?.85:1.15)
  // Camera always stays behind Veer on +Z axis looking straight forward toward -Z (Boss!)
  cam.position.set(clamp(p.x*.82+sideShift,-10.5,10.5),Math.max(1.45,h),p.z+dist)
  let lookX=p.x*.28,lookY=stunned?2.65:4.8,lookZ=-16.5
  const tgt=typeof bossRankPlay!=='undefined'?bossRankPlay.getAimTarget():null
  if(tgt&&tgt.worldPos){
   const bias=aiming?.48:.18
   lookX=T.MathUtils.lerp(lookX,tgt.worldPos.x,bias)
   lookY=T.MathUtils.lerp(lookY,clamp(tgt.worldPos.y,1.9,11.5),bias)
   lookZ=T.MathUtils.lerp(lookZ,tgt.worldPos.z,bias*.5)
  }
  cam.lookAt(lookX,lookY,lookZ)
 }

 return {
  halfWidth,halfDepth:9.4,obstacles,
  floor,build,weather,bound,start,camera,introCamera,clear,
  status:()=>typeof bossRankAnim!=='undefined'?bossRankAnim.status():'चरण 3 प्रीव्यू'
 }
})()
window.bossRankStage=bossRankStage
