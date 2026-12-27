// ============================================================================
// BOSS RANK FIGHT — STEP 2 (AAA REALISTIC SCULPT): COLOSSAL FOUR-ARMED ASUR
// ============================================================================
const bossRankAsur=(()=>{
 let rig=null
 const disposables=[]
 function track(r){if(r)disposables.push(r);return r}

 function clear(){
  if(rig?.root&&rig.root.parent)rig.root.parent.remove(rig.root)
  rig=null
  for(const d of disposables){try{d.dispose()}catch(_){}}
  disposables.length=0
 }

 // Procedural weathered basalt stone + deep recessed molten magma fissures (diffuse + bump + emissive)
 function makeStoneSkinMats(){
  // One fracture network shared by colour, relief and glowing seams.
  const rand=seeded(9201),veins=[]
  for(let i=0;i<13;i++){
   let x=rand()*512,y=rand()*512,a=rand()*TAU
   const line=[[x,y]]
   for(let k=0;k<11;k++){
    a+=(rand()-.5)*1.43
    x+=cos(a)*(6+rand()*11);y+=sin(a)*(6+rand()*11)
    line.push([x,y])
    if(k===4||k===7){
     const b=a+(k===4?1:-1)*1.15
     veins.push({thin:true,line:[[x,y],[x+cos(b)*13,y+sin(b)*13],[x+cos(b+.56)*26,y+sin(b+.56)*26]]})
    }
   }
   veins.push({line})
  }
  function fracture(c,col,size){
   c.strokeStyle=col;c.lineCap=c.lineJoin='round'
   for(const {line,thin} of veins){
    for(const dx of [-512,0,512])for(const dy of [-512,0,512]){
     c.beginPath()
     line.forEach(([x,y],i)=>i?c.lineTo(x+dx,y+dy):c.moveTo(x+dx,y+dy))
     c.lineWidth=size*(thin?.43:1);c.stroke()
    }
   }
  }
  const relief=track(texture(512,512,(c,w,h)=>{
   c.fillStyle='#888';c.fillRect(0,0,w,h)
   for(let i=0;i<2600;i++){
    const x=rand()*w,y=rand()*h,r=.6+rand()**4*14
    c.fillStyle=i%2?'#27272738':'#dedede36'
    c.beginPath();c.ellipse(x,y,r,r*.58,rand()*PI,0,TAU);c.fill()
   }
   const im=c.getImageData(0,0,w,h),p=im.data
   for(let i=0;i<p.length;i+=4)p[i]=p[i+1]=p[i+2]=p[i]+(rand()-.5)*38
   c.putImageData(im,0,0)
   fracture(c,'#37373785',6);fracture(c,'#101010',2.8)
  }))
  relief.colorSpace=T.NoColorSpace
  const diff=track(texture(512,512,(c,w,h)=>{
   c.drawImage(relief.image,0,0)
   const im=c.getImageData(0,0,w,h),p=im.data
   for(let i=0;i<p.length;i+=4){
    const n=p[i]*.46
    p[i]=n+3;p[i+1]=n;p[i+2]=n+6
   }
   c.putImageData(im,0,0)
   fracture(c,'#561f155e',4)
  }))
  const emis=track(texture(512,512,(c,w,h)=>{
   c.fillStyle='#000';c.fillRect(0,0,w,h)
   fracture(c,'#bf260d48',8);fracture(c,'#ed4214ae',3.6);fracture(c,'#ffc678',1.65)
  }))
  for(const map of [relief,diff,emis])map.wrapS=map.wrapT=T.RepeatWrapping
  const bump=relief
  const bodySkin=track(new T.MeshStandardMaterial({
   vertexColors:true,map:diff,bumpMap:bump,bumpScale:.055,emissiveMap:emis,emissive:0xff883e,
   emissiveIntensity:1.32,roughness:.79,metalness:.055
  }))
  diff.colorSpace=emis.colorSpace=T.SRGBColorSpace
  // Dedicated weathered charcoal-granite facial skin (readable sculptural planes + brow wrinkles)
  const fTex=track(texture(512,512,(c,w,h)=>{
   const r4=seeded(9244)
   c.fillStyle='#4b4954';c.fillRect(0,0,w,h)
   for(let i=0;i<520;i++){
    const v=62+Math.floor(r4()*40)
    c.fillStyle=`rgba(${v+4},${v+2},${v+10},.34)`
    c.beginPath();c.ellipse(r4()*w,r4()*h,4+r4()*20,3+r4()*15,r4()*TAU,0,TAU);c.fill()
   }
   // Fine stone pores & weathered ash highlights
   for(let i=0;i<700;i++){
    c.fillStyle=r4()<.5?'rgba(20,18,26,.34)':'rgba(155,148,162,.2)'
    c.fillRect(r4()*w,r4()*h,1.5+r4()*2.5,1.5+r4()*2.5)
   }
  }))
  fTex.colorSpace=T.SRGBColorSpace;fTex.wrapS=fTex.wrapT=T.RepeatWrapping
  const faceSkin=track(new T.MeshStandardMaterial({
   map:fTex,bumpMap:bump,bumpScale:.12,roughness:.74,metalness:.14,color:0xe8e4ee
  }))
  return {bodySkin,faceSkin}
 }

 // Hyper-detailed antique dark bronze & engraved temple filigree armor (diffuse + deep bump)
 function makeBronzeMats(){
  const rand=seeded(9215)
  const diff=track(texture(512,512,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,w,h)
   g.addColorStop(0,'#544128');g.addColorStop(.38,'#7b6038');g.addColorStop(.68,'#4a3721');g.addColorStop(1,'#312316')
   c.fillStyle=g;c.fillRect(0,0,w,h)
   // Hammered patina & dark oxidized recesses
   for(let i=0;i<420;i++){
    c.fillStyle=rand()<.5?'rgba(20,14,8,.28)':'rgba(196,158,88,.14)'
    c.beginPath();c.arc(rand()*w,rand()*h,2+rand()*11,0,TAU);c.fill()
   }
   // Layered temple filigree relief panels & rivets
   for(let y=12;y<h;y+=64){
    c.fillStyle='rgba(26,18,10,.55)';c.fillRect(0,y,w,5)
    c.fillStyle='rgba(222,182,102,.42)';c.fillRect(0,y+5,w,2)
    c.strokeStyle='rgba(218,176,94,.46)';c.lineWidth=2.2
    for(let x=16;x<w;x+=48){
     c.beginPath();c.moveTo(x,y+34);c.quadraticCurveTo(x+12,y+12,x+24,y+34);c.quadraticCurveTo(x+36,y+52,x+48,y+34);c.stroke()
     c.fillStyle='rgba(240,204,124,.55)';c.beginPath();c.arc(x+24,y+14,2.8,0,TAU);c.fill()
    }
   }
  }))
  const bump=track(texture(512,512,(c,w,h)=>{
   c.fillStyle='#787878';c.fillRect(0,0,w,h)
   for(let y=12;y<h;y+=64){
    c.fillStyle='#222';c.fillRect(0,y,w,6)
    c.fillStyle='#ddd';c.fillRect(0,y+6,w,4)
    c.strokeStyle='#e8e8e8';c.lineWidth=3.5
    for(let x=16;x<w;x+=48){
     c.beginPath();c.moveTo(x,y+34);c.quadraticCurveTo(x+12,y+12,x+24,y+34);c.quadraticCurveTo(x+36,y+52,x+48,y+34);c.stroke()
     c.fillStyle='#fff';c.beginPath();c.arc(x+24,y+14,3.5,0,TAU);c.fill()
    }
   }
  }))
  diff.colorSpace=T.SRGBColorSpace
  diff.wrapS=diff.wrapT=bump.wrapS=bump.wrapT=T.RepeatWrapping
  const bronze=track(new T.MeshStandardMaterial({map:diff,bumpMap:bump,bumpScale:.085,color:0xddcabc,roughness:.57,metalness:.64}))
  const gold=track(new T.MeshStandardMaterial({color:0x93704f,bumpMap:bump,bumpScale:.05,roughness:.56,metalness:.67}))
  return {bronze,gold}
 }

 // Embossed bronze Kirtimukha / Rakshasa lion-demon medallion texture (chest & waist buckle)
 function makeDemonMedallionMat(){
  const diff=track(texture(256,256,(c,w,h)=>{
   const cx=w/2,cy=h/2
   const g=c.createRadialGradient(cx,cy,10,cx,cy,120)
   g.addColorStop(0,'#8c6b39');g.addColorStop(.68,'#5b4324');g.addColorStop(1,'#291d11')
   c.fillStyle=g;c.beginPath();c.arc(cx,cy,122,0,TAU);c.fill()
   // Ornate engraved outer border & petals
   c.strokeStyle='#d9ad5c';c.lineWidth=6;c.beginPath();c.arc(cx,cy,112,0,TAU);c.stroke()
   c.strokeStyle='#2b1d10';c.lineWidth=4;c.beginPath();c.arc(cx,cy,96,0,TAU);c.stroke()
   for(let i=0;i<16;i++){
    const a=i*TAU/16
    c.fillStyle='#cfa150';c.beginPath();c.arc(cx+cos(a)*104,cy+sin(a)*104,4.5,0,TAU);c.fill()
   }
   // Sculpted Kirtimukha demon visage (furrowed brows, glowing eyes, broad snout, roaring fangs!)
   c.fillStyle='#3b2a17'
   c.beginPath();c.ellipse(cx,cy+6,66,72,0,0,TAU);c.fill()
   c.strokeStyle='#caa052';c.lineWidth=4
   // Heavy brow scrolls
   c.beginPath();c.moveTo(cx-56,cy-26);c.quadraticCurveTo(cx-24,cy-46,cx-6,cy-18);c.stroke()
   c.beginPath();c.moveTo(cx+56,cy-26);c.quadraticCurveTo(cx+24,cy-46,cx+6,cy-18);c.stroke()
   // Deep fierce eyes
   c.fillStyle='#1b1109'
   c.beginPath();c.ellipse(cx-28,cy-14,16,9,-.2,0,TAU);c.fill()
   c.beginPath();c.ellipse(cx+28,cy-14,16,9,.2,0,TAU);c.fill()
   c.fillStyle='#e5a94c'
   c.beginPath();c.arc(cx-26,cy-14,5,0,TAU);c.fill()
   c.beginPath();c.arc(cx+26,cy-14,5,0,TAU);c.fill()
   // Snout & roaring mouth with fangs
   c.fillStyle='#785a30'
   c.beginPath();c.moveTo(cx,cy-14);c.lineTo(cx+18,cy+14);c.lineTo(cx-18,cy+14);c.closePath();c.fill()
   c.fillStyle='#19100a';c.beginPath();c.ellipse(cx,cy+40,42,20,0,0,TAU);c.fill()
   c.fillStyle='#d8be84'
   for(const s of [-1,1]){
    c.beginPath();c.moveTo(cx+s*30,cy+26);c.lineTo(cx+s*22,cy+52);c.lineTo(cx+s*14,cy+28);c.closePath();c.fill()
    c.beginPath();c.moveTo(cx+s*12,cy+54);c.lineTo(cx+s*7,cy+34);c.lineTo(cx+s*2,cy+54);c.closePath();c.fill()
   }
  }))
  diff.colorSpace=T.SRGBColorSpace
  return track(new T.MeshStandardMaterial({map:diff,bumpMap:diff,bumpScale:.12,color:0xccad98,roughness:.55,metalness:.65}))
 }

 // Heavy woven crimson temple cloth with tarnished gold brocade border & folds
 function makeCrimsonMat(){
  const tex=track(texture(256,256,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,w,0)
   g.addColorStop(0,'#450e10');g.addColorStop(.22,'#74191b');g.addColorStop(.48,'#521013')
   g.addColorStop(.75,'#7e1c1e');g.addColorStop(1,'#3b0b0d')
   c.fillStyle=g;c.fillRect(0,0,w,h)
   // Subtle fabric weave lines
   c.fillStyle='rgba(0,0,0,.16)'
   for(let y=0;y<h;y+=4)c.fillRect(0,y,w,1.2)
   c.fillStyle='#b88a3c';c.fillRect(0,h-26,w,7);c.fillRect(0,h-12,w,3.5)
   c.strokeStyle='rgba(235,190,104,.45)';c.lineWidth=1.8
   for(let x=10;x<w;x+=22){c.strokeRect(x,h-24,13,9)}
  }))
  tex.colorSpace=T.SRGBColorSpace
  return track(new T.MeshStandardMaterial({map:tex,bumpMap:grain,bumpScale:.04,roughness:.82,metalness:.12,side:T.DoubleSide}))
 }

 // Radiant Golden Forehead Sun-Shield (Sun Spear Weak Point in Step 4!)
 function makeForeheadShieldTex(){
  const tex=track(texture(256,256,(c,w,h)=>{
   c.clearRect(0,0,w,h)
   const cx=w/2,cy=h/2
   const g=c.createRadialGradient(cx,cy,4,cx,cy,112)
   g.addColorStop(0,'rgba(255,232,150,.85)')
   g.addColorStop(.32,'rgba(232,162,46,.62)')
   g.addColorStop(.66,'rgba(195,92,16,.22)')
   g.addColorStop(1,'rgba(180,80,10,0)')
   c.fillStyle=g;c.beginPath();c.arc(cx,cy,112,0,TAU);c.fill()
   c.save();c.translate(cx,cy)
   c.strokeStyle='#f5cf74';c.lineWidth=4.2
   c.beginPath();c.arc(0,0,74,0,TAU);c.stroke()
   c.lineWidth=3;c.beginPath();c.arc(0,0,48,0,TAU);c.stroke()
   c.beginPath();c.arc(0,0,20,0,TAU);c.stroke()
   for(let i=0;i<16;i++){
    c.rotate(TAU/16)
    c.fillStyle=i%2?'#ffe68a':'#ffffff'
    c.beginPath();c.moveTo(0,-52);c.lineTo(4.5,-78);c.lineTo(0,-106);c.lineTo(-4.5,-78);c.closePath();c.fill()
   }
   c.restore()
  }))
  tex.colorSpace=T.SRGBColorSpace
  return tex
 }

 // Helper: displace vertices subtly to convert smooth primitives into chiseled volcanic rock/muscle!
 function chiselGeo(geo,amp=.065,freq=3.4,seedVal=17){
  const pos=geo.attributes.position
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
   const n=sin(x*freq+seedVal)*cos(y*freq*1.1-seedVal)+.5*sin(z*freq*1.7+y*freq)
   const f=1+n*amp
   pos.setXYZ(i,x*f,y*(1+n*amp*.45),z*f)
  }
  geo.computeVertexNormals()
  return track(geo)
 }

 // Helper: sculpted curved tapered horn with organic bony ridges (smooth TubeGeometry!)
 function buildHornGeo(side){
  const pts=[
   new V(0,0,0),
   new V(side*1.35,.55,.25),
   new V(side*2.35,1.65,.45),
   new V(side*2.65,3.25,.55),
   new V(side*2.15,4.75,.72),
   new V(side*1.45,5.65,.88)
  ]
  const curve=new T.CatmullRomCurve3(pts)
  const segs=22,radSegs=10
  const geo=new T.TubeGeometry(curve,segs,.52,radSegs,false)
  const pos=geo.attributes.position,cPts=curve.getSpacedPoints(segs)
  for(let i=0;i<=segs;i++){
   const u=i/segs,ctr=cPts[i]
   const taper=Math.pow(1-u*.86,.95)
   const ridge=1+.11*sin(u*PI*18)*(1-u*.5) // realistic bony horn rings!
   for(let j=0;j<=radSegs;j++){
    const idx=i*(radSegs+1)+j
    const vx=pos.getX(idx)-ctr.x,vy=pos.getY(idx)-ctr.y,vz=pos.getZ(idx)-ctr.z
    pos.setXYZ(idx,ctr.x+vx*taper*ridge,ctr.y+vy*taper*ridge,ctr.z+vz*taper*ridge)
   }
  }
  geo.computeVertexNormals()
  return track(geo)
 }

 // Helper: sculpted curved flowing hair ribbon (replaces cartoon cones!)
 function buildHairRibbon(side,len,spread,drop){
  const pts=[
   new V(side*.5,0,0),
   new V(side*(1.8+spread*.4),-.2-drop*.25,-.65),
   new V(side*(3.4+spread*.8),-.55-drop*.55,-1.25),
   new V(side*(4.8+spread),-1.1-drop,-1.65)
  ]
  const curve=new T.CatmullRomCurve3(pts)
  const segs=12,radSegs=6
  const geo=new T.TubeGeometry(curve,segs,.36,radSegs,false)
  const pos=geo.attributes.position,cPts=curve.getSpacedPoints(segs)
  for(let i=0;i<=segs;i++){
   const u=i/segs,ctr=cPts[i],taper=1-u*.88
   for(let j=0;j<=radSegs;j++){
    const idx=i*(radSegs+1)+j
    const vx=pos.getX(idx)-ctr.x,vy=pos.getY(idx)-ctr.y,vz=pos.getZ(idx)-ctr.z
    pos.setXYZ(idx,ctr.x+vx*taper,ctr.y+vy*taper*1.35,ctr.z+vz*taper*.55)
   }
  }
  geo.computeVertexNormals()
  return track(geo)
 }

 // Helper: layered curved bronze shoulder pauldron armor plates (3 overlapping scales, NOT a ball!)
 function buildPauldron(parent,side,upper,bronze,gold){
  // Each overlapping shell and its bound edge follow the same scalloped arc.
  for(let k=0;k<(upper?3:1);k++){
   function shell(u,v){
    const a=(u-.5)*3.65
    const r=(upper?2.16:1.78)-.17*k+.12*sin(v*PI)+.07*cos(6*a)
    const x=(upper?-1.1:-.55)+k*.69+v*(1.22+.2*cos(6*a))+.33*(1-cos(a))
    return [side*x,r*cos(a)+.18-.2*v,r*sin(a),u*2,v]
   }
   const plate=reliefGrid(32,10,shell,side<0)
   put(parent,new T.Mesh(plate,bronze),0,0,0)
   const edge=reliefGrid(32,4,(u,v)=>{
    const [x,y,z]=shell(u,.88+.12*v),s=1.01+.027*sin(v*PI)
    return [x,y*s,z*s,u,v]
   },side<0)
   put(parent,new T.Mesh(edge,gold),0,0,0)
  }
 }

 // Helper: sculpted diamond-section broad greatsword blade
 function buildGreatswordBladeGeo(){
  const pts=[],idx=[]
  // Cross-section profile: left edge, front spine, right edge, back spine
  const rings=[
   {y:0,w:1.05,t:.24},{y:3.5,w:.98,t:.22},{y:7.6,w:.82,t:.18},{y:10.4,w:.42,t:.11},{y:12.4,w:.02,t:.02}
  ]
  for(const rg of rings){
   pts.push(-rg.w,rg.y,0, 0,rg.y,rg.t, rg.w,rg.y,0, 0,rg.y,-rg.t)
  }
  for(let r=0;r<rings.length-1;r++){
   const a=r*4,b=(r+1)*4
   for(let s=0;s<4;s++){
    const s2=(s+1)%4
    idx.push(a+s,a+s2,b+s2, a+s,b+s2,b+s)
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  g.setIndex(idx);g.computeVertexNormals()
  return track(g)
 }

 // Sample static relief once. All surfaces remain on the original animated pivots.
 function reliefGrid(cols,rows,sample,reverse=false){
  const pos=[],uv=[],idx=[],colors=[]
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const [x,y,z,u,v,shade]=sample(i/cols,j/rows)
   pos.push(x,y,z);uv.push(u,v)
   if(shade!==undefined)colors.push(shade,shade,shade)
   if(i&&j){
    const d=j*(cols+1)+i,a=d-cols-2
    idx.push(a,a+1,d-1,a+1,d,d-1)
   }
  }
  const geo=track(new T.BufferGeometry())
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  if(colors.length)geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(reverse?idx.reverse():idx)
  geo.computeVertexNormals()
  return geo
 }
 function bell(x){return Math.exp(-x*x)}
 function buildBoss(){
  clear()
  const {bodySkin,faceSkin}=makeStoneSkinMats()
  const {bronze,gold}=makeBronzeMats()
  const medallionMat=makeDemonMedallionMat()
  const darkIron=track(new T.MeshStandardMaterial({color:0x323038,bumpMap:grain,bumpScale:.05,roughness:.44,metalness:.78}))
  const bladeSteel=track(new T.MeshStandardMaterial({color:0xc2bcb0,bumpMap:grain,bumpScale:.03,roughness:.24,metalness:.88}))
  const crimson=makeCrimsonMat()
  const hairMat=track(new T.MeshStandardMaterial({color:0x17151d,roughness:.82,metalness:.14}))
  const hornMat=track(new T.MeshStandardMaterial({color:0x4a3d34,bumpMap:grain,bumpScale:.07,roughness:.66,metalness:.16}))
  const tuskMat=track(new T.MeshStandardMaterial({color:0xe2d4b5,roughness:.42,metalness:.08}))
  const eyeMat=track(new T.MeshBasicMaterial({color:0xffb830}))

  const rockSph=chiselGeo(new T.SphereGeometry(1,16,12),.065,3.8,11)
  const rockCyl=chiselGeo(new T.CylinderGeometry(1,.92,1,14,4),.055,4.2,23)
  const cyl12=track(new T.CylinderGeometry(1,1,1,12))
  const cone10=track(new T.ConeGeometry(1,1,10))
  const torus=track(new T.TorusGeometry(1,.092,8,24))

  // Root anchored deep in the misty valley below the summit rim!
  const root=group(stage,0,-7.8,-22.2)
  const waist=group(root,0,8.6,0)

  // Dedicated dramatic warm sunset rim light on the boss's stone muscles & bronze armor!
  const bossRim=new T.PointLight(0xff9e52,3.2,42,1.4)
  bossRim.position.set(14,14,-14);stage.add(bossRim)
  const bossKey=new T.PointLight(0xffe4c4,2.55,38,1.35)
  bossKey.position.set(-6,12.5,-7.5);stage.add(bossKey)

  // --- LOWER WAR SKIRT / LAYERED CRIMSON DHOTI & HANGING BRONZE PLATES ---
  const skirtGeo=track(new T.CylinderGeometry(3.85,6.9,10.2,20,4,true))
  const sPos=skirtGeo.attributes.position
  for(let i=0;i<sPos.count;i++){
   const x=sPos.getX(i),y=sPos.getY(i),z=sPos.getZ(i),a=Math.atan2(z,x)
   const fold=1+.09*sin(a*11+y*.35)+.04*cos(a*5-y*.2)
   sPos.setXYZ(i,x*fold,y,z*fold*.82)
  }
  skirtGeo.computeVertexNormals()
  put(waist,new T.Mesh(skirtGeo,crimson),0,-5.1,0)
  // Draped bronze hip tassets hanging over the crimson skirt
  for(const s of [-1,1]){
   const tas=put(waist,new T.Mesh(cube,bronze),s*2.85,-1.55,1.85)
   tas.scale.set(1.65,2.45,.28);tas.rotation.y=-s*.42;tas.rotation.x=-.14
  }

  // Heavy Carved Waist Belt + Embossed Kirtimukha Demon Buckle + Temple Bell
  const belt=put(waist,new T.Mesh(cyl12,bronze),0,.2,0);belt.scale.set(3.9,1.5,2.8)
  {const br=put(waist,new T.Mesh(torus,gold),0,.92,0);br.rotation.x=PI/2;br.scale.set(3.9,2.85,.4)}
  const buckle=group(waist,0,.22,2.82)
  const bkDisc=put(buckle,new T.Mesh(track(new T.CylinderGeometry(1.35,1.42,.38,20)),bronze),0,0,0);bkDisc.rotation.x=PI/2
  put(buckle,new T.Mesh(track(new T.CircleGeometry(1.32,24)),medallionMat),0,0,.22)
  put(buckle,new T.Mesh(torus,gold),0,0,.12).scale.set(1.38,1.38,.55)
  // Hanging carved bronze temple bell below buckle
  put(waist,new T.Mesh(cone10,bronze),0,-1.55,3.08).scale.set(.64,1.2,.64)
  {const br=put(waist,new T.Mesh(torus,gold),0,-2.05,3.08);br.rotation.x=PI/2;br.scale.set(.52,.52,.3)}

  // Continuous rib cage, obliques, chest and sloping trapezius.
  const torso=group(waist,0,.8,0)
  function width(y){return 3.45+1.58*bell((y-6)/3.1)-2.86*Math.max(0,(y-7.15)/1.5)**1.4}
  function chest(x,y){
   const a=Math.abs(x),edge=Math.sqrt(Math.max(0,1-(x/width(y))**2))
   const pec=.75*bell(((a-2.1)/1.93)**2)*bell(((y-5.58-.085*a)/1.34)**2)
   const abs=.35*bell((a-.91)/.81)*(bell((y-3.54)/.51)+bell((y-2.39)/.55)+bell((y-1.17)/.64))
   const flank=.29*bell((a-2.3-.24*y)/.61)*bell((y-3)/2)
   return edge*(2.09+.36*bell((y-5)/2.4)+pec+abs+flank-.16*bell(x/.28)-.6*bell((y-8.7)/.95))
  }
  const trunk=reliefGrid(88,48,(u,v)=>{
   const y=v*8.65,a=(u-.5)*TAU,x=sin(a)*width(y)
   // Bake soft muscle occlusion into the surface, without another lighting pass.
   const ax=Math.abs(x)
   const fold=.54*bell((y-4.33-.08*ax)/.24)+.28*bell(x/.26)
   const ribs=.39*bell((ax-.97)/1.35)*(bell((y-2.99)/.18)+bell((y-1.82)/.18))
   const shade=1-Math.max(0,cos(a))*(fold+ribs+.22*bell((ax-2.1)/.26)*bell((y-2)/2))
   return [x,y,cos(a)>0?chest(x,y):cos(a)*(2+.5*bell((y-6)/2)),u*2,v,shade]
  })
  put(torso,new T.Mesh(trunk,bodySkin),0,0,0)
  // Fitted embossed belts with raised seams, sharing the chest profile.
  for(const side of [-1,1]){
   const strap=reliefGrid(10,46,(u,v)=>{
    const y=.03+7.53*v,x=side*(y-5.45)*.57+(u-.5)*.61
    return [x,y,chest(x,y)+.09+.053*sin(PI*u)+.043*cos(10*PI*u),v*2,u]
   })
   put(torso,new T.Mesh(strap,bronze),0,0,0)
  }
  const med=group(torso,0,5.45,2.97)
  const mDisc=put(med,new T.Mesh(track(new T.CylinderGeometry(1.22,1.28,.36,20)),bronze),0,0,0);mDisc.rotation.x=PI/2
  put(med,new T.Mesh(track(new T.CircleGeometry(1.18,24)),medallionMat),0,0,.2)
  put(med,new T.Mesh(torus,gold),0,0,.1).scale.set(1.24,1.24,.52)

  // Multi-fold Draped Crimson Temple Shawl across left shoulder & chest
  const shawl=reliefGrid(24,42,(u,v)=>{
   const y=7.76*v,x=1.8+1.42*v+.53*sin(v*PI)+(u-.5)*(1.43-.27*v)
   const folds=.115*sin(u*PI*6+sin(v*5))+.055*sin(u*PI*12+v*4)
   return [x,y,chest(x,y)+.32+folds-.28*bell((v-1)/.06),v,u]
  })
  put(torso,new T.Mesh(shawl,crimson),0,0,0)

  // --- SCULPTED FIERCE DEMON HEAD, JAW, TUSKS, FLOWING HAIR & RIDGED HORNS ---
  const neck=group(torso,0,7.9,.2)
  put(neck,new T.Mesh(rockCyl,faceSkin),0,.55,0).scale.set(1.78,1.65,1.58)
  const head=group(neck,0,1.88,.35)
  // --- HIGH-DETAIL SCULPTED ASUR FACE & CRANIUM ---
  const mouthDark=track(new T.MeshStandardMaterial({color:0x1b0b0c,roughness:.92}))
  const lipMat=track(new T.MeshStandardMaterial({color:0x362f3a,roughness:.72,metalness:.1}))
  // Main cranium + broad temple planes + lower face mask
  put(head,new T.Mesh(rockSph,faceSkin),0,.55,-.08).scale.set(1.78,1.95,1.82)
  put(head,new T.Mesh(rockSph,faceSkin),0,-.15,.32).scale.set(1.52,1.28,1.48)
  // Furrowed forehead frown lines (between brow & shield)
  put(head,new T.Mesh(cube,faceSkin),0,.96,1.66).scale.set(.72,.18,.34)
  for(const s of [-1,1]){
   // Heavy angular sculpted V-brow ridge + thick dark eyebrows
   const brow=put(head,new T.Mesh(rockCyl,faceSkin),s*.66,.86,1.68)
   brow.scale.set(.24,.98,.32);brow.rotation.z=PI/2-s*.28;brow.rotation.y=-s*.18
   const eBrow=put(head,new T.Mesh(rockCyl,hairMat),s*.68,.98,1.76)
   eBrow.scale.set(.13,.96,.18);eBrow.rotation.z=PI/2-s*.3;eBrow.rotation.y=-s*.18
   // Deep orbital eye socket + sculpted lower eyelid + piercing glowing ember eye
   put(head,new T.Mesh(rockSph,mouthDark),s*.64,.52,1.64).scale.set(.38,.2,.22)
   const lid=put(head,new T.Mesh(rockCyl,faceSkin),s*.64,.34,1.74)
   lid.scale.set(.1,.62,.14);lid.rotation.z=PI/2+s*.12
   put(head,new T.Mesh(track(new T.SphereGeometry(.125,10,8)),eyeMat),s*.64,.52,1.78).scale.set(1.25,.68,.62)
   halo(head,'#ff8c1a',s*.64,.52,1.92,.82)
   // High chiseled cheekbones + nasolabial snarl ridges
   const chk=put(head,new T.Mesh(rockSph,faceSkin),s*1.16,.12,1.38)
   chk.scale.set(.62,.46,.58);chk.rotation.y=-s*.35
   const fold=put(head,new T.Mesh(rockCyl,faceSkin),s*.58,-.24,1.66)
   fold.scale.set(.14,.62,.18);fold.rotation.z=s*.45
   // Pointed demonic ears + heavy engraved gold hoop earrings
   const earP=put(head,new T.Mesh(cone10,faceSkin),s*1.86,.22,-.05)
   earP.scale.set(.28,.82,.26);earP.rotation.z=-s*1.15;earP.rotation.y=-s*.25
   const ear=put(head,new T.Mesh(torus,gold),s*1.88,-.42,.08)
   ear.scale.set(.44,.44,.44);ear.rotation.y=PI*.42
  }
  // Sculpted aquiline nose bridge + flared nostril wings + upper snarl lip
  const nose=put(head,new T.Mesh(rockCyl,faceSkin),0,.28,1.84)
  nose.scale.set(.26,.72,.32);nose.rotation.x=.22
  put(head,new T.Mesh(rockSph,faceSkin),0,-.05,1.96).scale.set(.32,.22,.28)
  for(const s of [-1,1])put(head,new T.Mesh(rockSph,faceSkin),s*.3,-.1,1.82).scale.set(.24,.18,.22)
  // Upper sculpted sneering lip & thick curved mustache
  const uLip=put(head,new T.Mesh(rockCyl,lipMat),0,-.36,1.78)
  uLip.scale.set(.16,1.18,.22);uLip.rotation.z=PI/2
  for(const s of [-1,1]){
   const mst=put(head,new T.Mesh(rockCyl,hairMat),s*.64,-.42,1.74)
   mst.scale.set(.18,.88,.22);mst.rotation.z=PI/2+s*.36;mst.rotation.y=-s*.25
  }
  // Upper row of sharp ivory teeth + upper fangs
  for(let k=-2;k<=2;k++){
   const ut=put(head,new T.Mesh(cone10,tuskMat),k*.18,-.48,1.76)
   ut.scale.set(.075,.22,.075);ut.rotation.z=PI
  }

  // Articulated Heavy Granite Jaw + Open Snarling Mouth + Lower Teeth & Curved Ivory Tusks + Sculpted Beard
  const jaw=group(head,0,-.68,.42)
  put(jaw,new T.Mesh(rockSph,faceSkin),0,-.34,.78).scale.set(1.38,.78,1.16)
  put(jaw,new T.Mesh(cube,mouthDark),0,.14,1.32).scale.set(1.18,.42,.32)
  const lLip=put(jaw,new T.Mesh(rockCyl,lipMat),0,-.12,1.44)
  lLip.scale.set(.14,1.12,.18);lLip.rotation.z=PI/2
  // Lower row of clenched teeth
  for(let k=-2;k<=2;k++){
   put(jaw,new T.Mesh(cone10,tuskMat),k*.16,.02,1.44).scale.set(.07,.2,.07)
  }
  // Two iconic thick curved upward ivory lower tusks (दाँत)
  for(const s of [-1,1]){
   const t1=put(jaw,new T.Mesh(cone10,tuskMat),s*.58,.28,1.52)
   t1.scale.set(.16,.72,.16);t1.rotation.z=-s*.24;t1.rotation.x=.16
   const tBase=put(jaw,new T.Mesh(rockSph,lipMat),s*.6,-.04,1.48)
   tBase.scale.set(.22,.16,.18)
  }
  // Sculpted layered beard framing granite chin + flowing wind-swept curved hair strands
  put(jaw,new T.Mesh(rockSph,hairMat),0,-.72,.82).scale.set(1.48,.86,1.02)
  for(const s of [-1,1])put(jaw,new T.Mesh(rockCyl,hairMat),s*1.12,-.25,.72).scale.set(.42,.95,.46)
  put(head,new T.Mesh(rockSph,hairMat),0,1.75,-.38).scale.set(1.88,1.12,1.82)
  for(const s of [-1,1]){
   for(let k=0;k<5;k++){
    const hGeo=buildHairRibbon(s,3.8+k*.4,k*.55,k*.52-.4)
    put(head,new T.Mesh(hGeo,hairMat),0,1.05-k*.42,-.55-k*.12)
   }
  }

  // --- TWO COLOSSAL SMOOTH CURVED RIDGED BULL-ASUR HORNS ---
  for(const s of [-1,1]){
   const hMesh=put(head,new T.Mesh(buildHornGeo(s),hornMat),s*1.38,1.38,.12)
   const hRing=put(head,new T.Mesh(torus,bronze),s*1.58,1.48,.16)
   hRing.scale.set(.58,.58,.58);hRing.rotation.y=s*.5;hRing.rotation.z=-s*.7
  }

  // --- REFINED GOLDEN FOREHEAD SHIELD / MANI (Balanced glow — never washes out facial detail!) ---
  const shield=group(head,0,1.48,1.84)
  const shieldTex=makeForeheadShieldTex()
  const shieldDisc=put(shield,new T.Mesh(disk,track(new T.MeshBasicMaterial({map:shieldTex,transparent:true,opacity:.86,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))),0,0,.08)
  shieldDisc.scale.set(1.52,1.52,1)
  const shieldRing=put(shield,new T.Mesh(torus,gold),0,0,0)
  shieldRing.scale.set(.56,.56,.32)
  const shieldHalo=halo(shield,'#f5a623',0,0,.14,1.75)
  shieldHalo.material=track(shieldHalo.material.clone());shieldHalo.material.opacity=.36

  // --- ARTICULATED 4-ARM FACTORY (Layered Pauldrons + Chiseled Stone Muscles + Engraved Gauntlets) ---
  function makeArm(side,upper,sx,sy,sz){
   const shoulder=group(torso,sx,sy,sz)
   // Layered overlapping bronze temple pauldron plates (zero round cartoon balls!)
   buildPauldron(shoulder,side,upper,bronze,gold)

   // Sculpted volcanic stone upper arm (deltoid + bicep + tricep)
   const uLen=4.8
   function limb(parent,len,fore){
    const geo=reliefGrid(28,24,(u,v)=>{
     const a=u*TAU,x=v*len
     const peak=bell((x-2.28)/1.06)
     const radius=fore
      ?.85+.39*bell((x-1.05)/1.14)+.06*cos(4*a+x)*sin(v*PI)
      :1.01+.49*bell((x-.47)/1.17)+peak*(.38+.14*cos(a-.7)+.09*cos(3*a-.35*x))
     return [side*x,cos(a)*radius+(fore?-.09:.13)*sin(v*PI),sin(a)*radius*.96,
      u+(upper?.21:.52),v*.68+(fore?.38:0)+(side<0?.31:0),
      .95-.29*bell((x-3.36)/.65)-.27*bell((x-1.45)/.31)*sin(a)**2]
    },side<0)
    put(parent,new T.Mesh(geo,bodySkin),0,0,0)
   }
   limb(shoulder,uLen,false)
   // Ornate bronze bicep band with gold rims
   const band=put(shoulder,new T.Mesh(cyl12,bronze),side*3.35,0,0)
   band.rotation.z=PI/2;band.scale.set(1.26,.82,1.26)
   for(const o of [-.42,.42]){
    const r0=put(shoulder,new T.Mesh(torus,gold),side*(3.35+o),0,0)
    r0.rotation.y=PI/2;r0.scale.set(1.26,1.26,.42)
   }

   // Elbow joint pivot + armored elbow cop
   const elbow=group(shoulder,side*uLen,0,0)
   put(elbow,new T.Mesh(rockSph,faceSkin),0,0,0).scale.set(1.12,1.12,1.12)
   put(elbow,new T.Mesh(rockSph,bronze),0,-.35,-.55).scale.set(.82,.76,.62)

   // Sculpted forearm + flared layered bronze gauntlet/bracer
   const fLen=4.5
   limb(elbow,fLen,true)
   const brGeo=track(new T.CylinderGeometry(1.14,1.26,2.45,14))
   const bracer=put(elbow,new T.Mesh(brGeo,bronze),side*2.95,0,0)
   bracer.rotation.z=side*PI/2
   for(const ox of [1.75,4.1]){
    const br=put(elbow,new T.Mesh(torus,gold),side*ox,0,0)
    br.rotation.y=PI/2;br.scale.set(ox>3.5?1.14:1.22,ox>3.5?1.14:1.22,.44)
   }

   // Wrist & Sculpted 5-Fingered Stone Fist
   const wrist=group(elbow,side*fLen,0,0)
   put(wrist,new T.Mesh(rockSph,faceSkin),side*.62,0,0).scale.set(.92,.84,.92)
   for(let f=0;f<4;f++){
    const fg=put(wrist,new T.Mesh(rockCyl,faceSkin),side*(1.02+f*.05),-.4+f*.26,.58)
    fg.scale.set(.23,.72,.23);fg.rotation.x=PI*.42
   }
   const thumb=put(wrist,new T.Mesh(rockCyl,faceSkin),side*.8,.66,.4)
   thumb.scale.set(.25,.74,.25);thumb.rotation.z=side*.65

   const weapon=group(wrist,side*.95,0,.35)
   const weakPoint=group(wrist,side*.7,0,.4)
   return {shoulder,elbow,wrist,weapon,weakPoint,side,upper}
  }

  const armSpear=makeArm(-1,true,-4.65,6.65,.15)  // Upper-Right (viewer left): WAR SPEAR
  const armMace=makeArm(-1,false,-4.3,3.55,.75)   // Lower-Right (viewer left): SPIKED MACE
  const armAxe=makeArm(1,true,4.65,6.65,.15)      // Upper-Left (viewer right): DOUBLE AXE
  const armSword=makeArm(1,false,4.3,3.55,.75)    // Lower-Left (viewer right): GREATSWORD

  // --- WEAPON 1: ORNATE BARBED WAR SPEAR (महा-भाला) ---
  {
   const w=armSpear.weapon
   put(w,new T.Mesh(cyl12,bronze),0,0,0).scale.set(.22,16.5,.22)
   for(let y=-6;y<=6;y+=2.4){const rg=put(w,new T.Mesh(torus,gold),0,y,0);rg.rotation.x=PI/2;rg.scale.set(.26,.26,.26)}
   put(w,new T.Mesh(rockSph,gold),0,7.1,0).scale.set(.46,.58,.46)
   // Diamond-faceted steel spearhead + curved gold side barbs
   const tip=put(w,new T.Mesh(track(new T.ConeGeometry(.88,4.0,4)),bladeSteel),0,9.4,0)
   tip.scale.set(1.0,1,.38)
   for(const s of [-1,1]){
    const barb=put(w,new T.Mesh(track(new T.ConeGeometry(.38,1.75,4)),gold),s*.68,7.6,0)
    barb.scale.set(1,1,.35);barb.rotation.z=-s*.55
   }
   put(w,new T.Mesh(cone10,gold),0,-8.3,0).scale.set(.34,1.25,.34)
   // Layered flowing crimson cloth tassels
   for(let k=0;k<2;k++){
    const tas=put(w,new T.Mesh(track(new T.PlaneGeometry(.72,2.8)),crimson),-.45-k*.22,5.6-k*.3,k*.12)
    tas.rotation.z=.48+k*.18
   }
   w.rotation.set(.1,.12,-.72)
  }

  // --- WEAPON 2: COLOSSAL FACETED & SPIKED WAR MACE (महा-गदा) ---
  {
   const w=armMace.weapon
   put(w,new T.Mesh(cyl12,bronze),0,1.4,0).scale.set(.34,8.2,.34)
   for(let y=-1.6;y<=2.4;y+=1.2){const rg=put(w,new T.Mesh(torus,gold),0,y,0);rg.rotation.x=PI/2;rg.scale.set(.38,.38,.38)}
   put(w,new T.Mesh(rockSph,gold),0,-2.65,0).scale.set(.74,.68,.74)
   const headM=group(w,0,5.2,0)
   // Chiseled fluted bronze mace globe + embossed relief bands + forged steel spikes
   const mGeo=chiselGeo(new T.IcosahedronGeometry(2.32,2),.05,5.0,41)
   put(headM,new T.Mesh(mGeo,bronze),0,0,0)
   put(headM,new T.Mesh(torus,gold),0,0,0).scale.set(2.35,2.35,.42)
   const tr2=put(headM,new T.Mesh(torus,gold),0,0,0);tr2.scale.set(2.35,2.35,.42);tr2.rotation.y=PI/2
   const tr3=put(headM,new T.Mesh(torus,gold),0,0,0);tr3.scale.set(2.35,2.35,.42);tr3.rotation.x=PI/2
   // Embossed demon medallion right on front of the mace head!
   put(headM,new T.Mesh(track(new T.CircleGeometry(1.12,20)),medallionMat),0,0,2.38)
   for(let i=0;i<16;i++){
    const phi=Math.acos(1-2*(i+.5)/16),th=i*2.39996
    const nx=sin(phi)*cos(th),ny=cos(phi),nz=sin(phi)*sin(th)
    if(nz>.85)continue // keep front demon relief clean
    const sp=put(headM,new T.Mesh(track(new T.ConeGeometry(.3,1.02,4)),darkIron),nx*2.42,ny*2.42,nz*2.42)
    sp.quaternion.setFromUnitVectors(new V(0,1,0),new V(nx,ny,nz))
   }
   w.rotation.set(.2,.1,.48)
  }

  // --- WEAPON 3: MASSIVE DOUBLE-BLADED BATTLE AXE (परशु) ---
  {
   const w=armAxe.weapon
   put(w,new T.Mesh(cyl12,bronze),0,1.2,0).scale.set(.32,11.2,.32)
   for(let y=-3.2;y<=2.4;y+=1.4){const rg=put(w,new T.Mesh(torus,gold),0,y,0);rg.rotation.x=PI/2;rg.scale.set(.36,.36,.36)}
   put(w,new T.Mesh(rockSph,gold),0,-4.4,0).scale.set(.6,.6,.6)
   const headA=group(w,0,4.8,0)
   put(headA,new T.Mesh(cube,bronze),0,0,0).scale.set(1.35,2.45,.72)
   put(headA,new T.Mesh(track(new T.ConeGeometry(.44,2.15,4)),gold),0,2.2,0)
   const axeShape=new T.Shape()
   axeShape.moveTo(0,-.88);axeShape.quadraticCurveTo(1.85,-1.52,3.25,-2.72)
   axeShape.quadraticCurveTo(4.08,0,3.25,2.72)
   axeShape.quadraticCurveTo(1.85,1.52,0,.88);axeShape.closePath()
   const axeBladeGeo=track(new T.ExtrudeGeometry(axeShape,{depth:.24,bevelEnabled:true,bevelThickness:.07,bevelSize:.08,bevelSegments:2}))
   axeBladeGeo.translate(0,0,-.12)
   const edgeShape=new T.Shape()
   edgeShape.moveTo(2.78,-2.35);edgeShape.quadraticCurveTo(3.58,0,2.78,2.35)
   edgeShape.lineTo(3.38,2.78);edgeShape.quadraticCurveTo(4.28,0,3.38,-2.78);edgeShape.closePath()
   const edgeGeo=track(new T.ExtrudeGeometry(edgeShape,{depth:.16,bevelEnabled:false}))
   edgeGeo.translate(0,0,-.08)
   for(const s of [-1,1]){
    const bl=put(headA,new T.Mesh(axeBladeGeo,bronze),s*.42,0,0);bl.scale.x=s
    const ed=put(headA,new T.Mesh(edgeGeo,bladeSteel),s*.42,0,0);ed.scale.x=s
   }
   w.rotation.set(.08,0,.35)
  }

  // --- WEAPON 4: COLOSSAL DIAMOND-SECTION BROAD GREATSWORD (महा-खड्ग) ---
  {
   const w=armSword.weapon
   put(w,new T.Mesh(cyl12,bronze),0,-1.4,0).scale.set(.3,3.4,.3)
   for(let y=-2.4;y<=-.4;y+=.75){const rg=put(w,new T.Mesh(torus,gold),0,y,0);rg.rotation.x=PI/2;rg.scale.set(.35,.35,.35)}
   put(w,new T.Mesh(rockSph,gold),0,-3.2,0).scale.set(.66,.56,.66)
   // Ornate sweeping bronze crossguard
   const guard=put(w,new T.Mesh(cube,bronze),0,.45,0);guard.scale.set(3.5,.62,.68)
   put(w,new T.Mesh(torus,gold),0,.45,.15).scale.set(.55,.55,.45)
   for(const s of [-1,1]){
    const tipG=put(w,new T.Mesh(cone10,gold),s*1.95,.65,0)
    tipG.scale.set(.38,.95,.38);tipG.rotation.z=-s*1.15
   }
   // True sculpted diamond-cross-section tapered blade + engraved central bronze fuller
   put(w,new T.Mesh(buildGreatswordBladeGeo(),bladeSteel),0,.65,0)
   put(w,new T.Mesh(cube,bronze),0,4.8,.16).scale.set(.28,7.6,.12)
   put(w,new T.Mesh(cube,bronze),0,4.8,-.16).scale.set(.28,7.6,.12)
   w.rotation.set(.15,-.1,-.42)
  }

  // --- HEROIC CONCEPT-ART POSE (All 4 arms, 4 weapons & forehead shield 100% visible) ---
  armSpear.shoulder.rotation.set(.12,.22,-.24)
  armSpear.elbow.rotation.set(.08,.22,-.62)
  armSpear.wrist.rotation.set(0,0,.15)

  armMace.shoulder.rotation.set(.18,.32,.14)
  armMace.elbow.rotation.set(.14,.42,-.18)
  armMace.wrist.rotation.set(0,0,-.25)

  armAxe.shoulder.rotation.set(.1,-.22,.28)
  armAxe.elbow.rotation.set(.08,-.25,.66)
  armAxe.wrist.rotation.set(0,0,-.12)

  armSword.shoulder.rotation.set(.18,-.32,-.14)
  armSword.elbow.rotation.set(.14,-.42,.22)
  armSword.wrist.rotation.set(0,0,.22)

  const arms={spear:armSpear,mace:armMace,axe:armAxe,sword:armSword}
  for(const a of Object.values(arms)){
   a.baseS=a.shoulder.rotation.clone()
   a.baseE=a.elbow.rotation.clone()
  }

  rig={root,waist,torso,neck,head,jaw,shield,shieldDisc,shieldHalo,arms,skinMat:bodySkin,t:0}
  return rig
 }

 // Step 2 Idle Life ONLY (heavy breathing + subtle volcanic crack pulse + forehead shield rotation)
 function tick(dt=.016,now=t){
  if(!rig)return
  rig.t+=dt
  const br=sin(now*1.35)
  rig.torso.position.y=.8+br*.22
  rig.head.rotation.x=.06+br*.035
  rig.jaw.rotation.x=.04+Math.max(0,br)*.05
  rig.arms.spear.shoulder.rotation.z=rig.arms.spear.baseS.z-br*.032
  rig.arms.axe.shoulder.rotation.z=rig.arms.axe.baseS.z+br*.032
  rig.arms.mace.shoulder.rotation.z=rig.arms.mace.baseS.z+br*.026
  rig.arms.sword.shoulder.rotation.z=rig.arms.sword.baseS.z-br*.026
  rig.skinMat.emissiveIntensity=.98+.26*sin(now*2.1)
  rig.shieldDisc.rotation.z=now*.35
  rig.shieldHalo.scale.setScalar(1.72+.18*sin(now*3.0))
 }

 return {
  build:buildBoss,tick,clear,
  get rig(){return rig}
 }
})()
window.bossRankAsur=bossRankAsur
