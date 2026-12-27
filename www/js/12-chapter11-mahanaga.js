// Chapter 11: नागिन वन · खुला जंगल (Open-World Lush Jungle, Rolling Hills, Forest Trees & Sky)
// Vast 56x106 sunlit green forest valley (NO indoor walls/rooms), 2 open-air mystical puzzles,
// sculpted Naga Warrior & Venom Fiend + demons, and Main Boss: महानागिन वासुकि (Colossal Forest Serpent).

// Nagin Van. Artwork is generated locally for this stage only. The floor,
// plants and trail use the same world coordinates, including the six shrines.
const nagaGrove=(()=>{
 const width=45.2,depth=106
 const sanctums=[[-14.5,24],[0,19.5],[14.5,24],[-15,-2],[15,-2],[0,-11.5]]
 const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
 const pathX=z=>1.35*sin((z-14)*PI/16)+.8*sin((z-14)*PI/8)
 const pathWidth=z=>1.45+.32*cos(z*.73)+.17*sin(z*1.5)
 function openGround(x,z){
  for(const [cx,cz] of sanctums)if((x-cx)**2+(z-cz)**2<3.45**2)return true
  return Math.abs(x)<7&&(Math.abs(z-14)<1.3||Math.abs(z+18)<1.3)
 }
 // Periodic value noise for small detail and softly broken shafts of sunlight.
 function field(seed){
  const random=seeded(seed),a=Float32Array.from({length:65536},random)
  return (x,y)=>{
   const u=Math.floor(x),v=Math.floor(y),i=u&255,j=(u+1)&255,k=(v&255)<<8,l=((v+1)&255)<<8
   const dx=smooth(x-u),dy=smooth(y-v)
   return (a[k+i]*(1-dx)+a[k+j]*dx)*(1-dy)+(a[l+i]*(1-dx)+a[l+j]*dx)*dy
  }
 }
 function floor(){
  const noise=field(5121),rand=seeded(716)
  const map=texture(640,1280,(c,w,h)=>{
   const im=c.createImageData(w,h),p=im.data
   for(let j=0;j<h;j++){
    const z=(j/h-.5)*depth,axis=pathX(z),span=pathWidth(z)
    for(let i=0;i<w;i++){
     const x=(i/w-.5)*width,n=noise(x*.28,z*.28),fine=noise(x*1.5,z*1.5),fleck=rand()-.5
     const shade=.62+.58*noise(x*.17+35,z*.21)+.27*smooth((fine+.6*n-.67)*3)
     const spot=noise(x*.7,z*.64),silt=.56*spot+.44*fine-.5
     let d=(Math.abs(x-axis)-span)+.9*(n-.5)+1.22*silt+.55*fleck
     // Side paths to the two pairs of flanking shrines.
     const branch=Math.min(Math.abs(z-22.2),Math.abs(z+5))
     if(Math.abs(x)<15.5&&branch<6){
      const trail=z>0?22.2+.12*Math.abs(x):-5+.2*Math.abs(x)
      d=Math.min(d,Math.abs(z-trail)-.46+.38*sin(x*.87)+.8*silt+.32*fleck)
     }
     const track=1-smooth((d+.48)*.87)
     const damp=smooth((Math.abs(x)-14)/9)
     const sun=(shade-.21*damp)*(1+.32*silt+.26*fleck)
     const gold=32*(n-.4)+24*silt
     const r=71+gold,g=105+gold*.86,b=46+12*n+9*silt
     const m=4*(j*w+i)
     p[m]=sun*(r+(143+29*silt-r)*track)
     p[m+1]=sun*(g+(110+25*silt-g)*track)
     p[m+2]=sun*(b+(69+15*silt-b)*track)
     p[m+3]=255
    }
   }
   c.putImageData(im,0,0)
   c.scale(w/width,h/depth);c.translate(width*.5,depth*.5)
   // Small fallen leaves, mineral chips and fine stems, baked once.
   for(let i=0;i<7200;i++){
    const x=(rand()-.5)*width,z=(rand()-.5)*depth,r=.018+rand()**3*.086
    const soil=Math.abs(x-pathX(z))<pathWidth(z)+.35
    c.fillStyle=soil?(i%3?'#52352485':'#e2b97eae'):(i%4?'#243b2190':'#bbad49ac')
    c.beginPath();c.ellipse(x,z,r,r*.42,rand()*PI,0,TAU);c.fill()
   }
   for(const [x,z] of sanctums){
    const shade=c.createRadialGradient(x,z,.45,x,z,3.8)
    shade.addColorStop(0,'#23271f85');shade.addColorStop(1,'#32322200')
    c.fillStyle=shade;c.fillRect(x-4,z-4,8,8)
   }
  })
  // High frequency lichen and dirt are tiled independently of the single
  // valley-wide path. One texture read instead of a full bump pass.
  const detail=texture(256,256,(c,w,h)=>{
   const im=c.createImageData(w,h),p=im.data
   for(let i=0;i<w*h;i++){
    const shade=133+(rand()-.5)*116
    p[4*i]=p[4*i+1]=p[4*i+2]=shade;p[4*i+3]=255
   }
   c.putImageData(im,0,0)
   for(let i=0;i<3500;i++){
    const x=rand()*w,y=rand()*h
    c.strokeStyle=i%2?'#ffffff60':'#11111173'
    c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*5-2,y-rand()*7);c.stroke()
   }
  })
  detail.colorSpace=T.NoColorSpace;detail.wrapS=detail.wrapT=T.RepeatWrapping
  detail.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy())
  stage.userData.stoneTextures=[map,detail]
  const mat=new T.MeshStandardMaterial({map,roughness:1,metalness:0})
  mat.onBeforeCompile=s=>{
   s.uniforms.forestDetail={value:detail}
   s.fragmentShader='uniform sampler2D forestDetail;\n'+s.fragmentShader.replace('#include <map_fragment>',
    '#include <map_fragment>\n diffuseColor.rgb *= .30+1.4*texture2D(forestDetail,vMapUv*vec2(9.,21.)).r;')
  }
  return mat
 }
 // Lobed, forked sprays with open space between sunlit terminal leaves.
 function foliage(){
  return texture(512,512,(c,w,h)=>{
   const rand=seeded(2281)
   const greens=['#243d2d','#2f5231','#3c6536','#4c7935','#679139','#86ab42','#adca5a','#cdd96d']
   const sprays=[]
   for(let j=0;j<69;j++){
    const angle=j*2.4,rad=Math.sqrt((j+.2)/69)
    const x=.5+cos(angle)*.35*rad,y=.50+sin(angle)*.35*rad
    sprays.push({x:x*w,y:y*h,tone:clamp(Math.floor((1-y)*4.8+rand()*2.4),1,5),size:.64+rand()*.56})
   }
   sprays.sort((a,b)=>b.y-a.y)
   c.lineCap='round'
   for(const {x,y,tone,size} of sprays){
    const length=54*size
    c.strokeStyle='#32291e';c.lineWidth=2
    c.beginPath();c.moveTo(256+(x-256)*.54,284+(y-284)*.54);c.lineTo(x,y);c.stroke()
    for(let j=0;j<53;j++){
     const u=rand()*TAU,d=length*Math.sqrt(rand()),px=x+cos(u)*d,py=y+sin(u)*d*.74
     const a=cos(u)*.48+rand()*.88-.44,b=(6+rand()*12)*size
     c.fillStyle=greens[clamp(tone+(py<y?1:-1)+Math.floor(rand()*3)-1,0,7)]
     c.beginPath();c.ellipse(px,py,b,b*(.32+rand()*.26),a,0,TAU);c.fill()
    }
   }
  })
 }
 function bark(){
  const rand=seeded(491)
  const tex=texture(256,512,(c,w,h)=>{
   c.fillStyle='#655344';c.fillRect(0,0,w,h)
   for(let i=0;i<860;i++){
    const x=rand()*w,y=rand()*h-90,long=15+rand()*145
    c.strokeStyle=i%2?'#231d1e68':'#b8a07d4d';c.lineWidth=.6+rand()**2*5
    c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+7,y+long*.28,x-7,y+long*.67,x+1,y+long);c.stroke()
   }
   for(let i=0;i<380;i++){
    c.fillStyle=i%2?'#a3a36344':'#42522665'
    c.beginPath();c.ellipse(rand()*w,rand()*h,rand()*6,rand()*11,rand(),0,TAU);c.fill()
   }
  })
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  return tex
 }
 // A reusable forked trunk, with a continuous taper from buttress to crown.
 function treeForm(seed){
  const rand=seeded(seed),p=[],uv=[],color=[],index=[],sprays=[]
  function limb(path,sides){
   const base=p.length/3,b=new V(),n=new V(),tangent=new V(),aux=new V(0,0,1)
   let dist=0
   for(let j=0;j<path.length;j++){
    const [x,y,z,radius]=path[j],prev=path[Math.max(0,j-1)],next=path[Math.min(j+1,path.length-1)]
    dist+=hypot(x-prev[0],y-prev[1],z-prev[2])
    tangent.set(next[0]-prev[0],next[1]-prev[1],next[2]-prev[2]).normalize()
    if(!j&&Math.abs(tangent.z)>.82)aux.set(1,0,0)
    n.crossVectors(tangent,aux).normalize();b.crossVectors(tangent,n).normalize()
    aux.copy(b).negate()
    for(let k=0;k<=sides;k++){
     const a=TAU*k/sides,rad=radius*(1+.08*cos(3*a+y*.5)+.065*sin(a*5))
     const u=cos(a)*rad,v=sin(a)*rad
     p.push(x+n.x*u+b.x*v,y+n.y*u+b.y*v,z+n.z*u+b.z*v)
     uv.push(k/sides,dist*.46)
     const light=.56+.44*smooth(y/2)+.09*cos(4*a)
     color.push(light,light+(y<.85?.16:0),light*.92)
     if(j&&k){
      const i=base+j*(sides+1)+k,d=i-sides-1
      index.push(d-1,d,i-1,d,i,i-1)
     }
    }
   }
  }
  const lean=rand()-.5
  limb([[0,-.23,0,.87],[0,.38,0,.58],[.08,1.65,-.08,.43],[lean*.6,3.55,.18,.38],[lean,5.3,.05,.28],[lean*2,6.4,-.2,.19],[lean*2+.17,8,-.32,.065]],9)
  for(let k=0;k<5;k++){
   const a=k*TAU/5+rand()*.44,x=cos(a),z=sin(a)
   limb([[.14*x,1.24,.14*z,.24],[.61*x,.28,.61*z,.26],[1.35*x,.06,1.35*z,.14],[1.86*x,-.08,1.86*z,.04]],4)
  }
  for(let k=0;k<8;k++){
   const a=2.4*k+rand()*.44,l=2.15+rand()*.86-k*.105
   const x=l*cos(a),z=l*sin(a),h=3.35+k*.43,dx=lean*(.55+k*.13),y=h+1.57+rand()*.52
   limb([[dx,h,.06,.19-k*.009],[dx+.42*x,h+.52,.48*z,.15],[dx+.82*x,y-.88,.81*z,.104],[dx+x,y,z,.043]],5)
   const x2=dx+.87*x-.42*z,z2=.88*z+.42*x
   limb([[dx+.41*x,h+.52,.47*z,.122],[x2,y-.57,z2,.066],[x2-.1*z,y+.15,z2+.1*x,.023]],4)
   sprays.push([dx+x,y,z,1.28+rand()*.5],[x2,y-.05,z2,1.14+rand()*.38])
  }
  sprays.push([lean*2,8.15,-.32,2.1],[lean,7.5,.22,2.35],[lean,6.45,0,2.28])
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
  geo.setIndex(index);geo.computeVertexNormals()
  return {geo,sprays}
 }
 // Shared cutout coverage, opaque depth writes and flexible tips. No
 // transparent sorting and no per-frame changes to instance buffers.
 function leaves(map,wind,move,grass=false){
  const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:grass?.32:.43})
  mat.onBeforeCompile=shader=>{
   shader.uniforms.groveTime=wind
   shader.vertexShader='uniform float groveTime;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    vec4 world=instanceMatrix*vec4(transformed,1.);
    vec2 root=instanceMatrix[3].xz;
    float phase=dot(root,vec2(.82,.45))+groveTime*1.72;
    float sway=sin(phase)+.36*sin(phase*1.84+root.y);
    world.x+=sway*${move.toFixed(3)}*uv.y*uv.y;
    world.z+=sway*${(move*.42).toFixed(3)}*uv.y;
    ${grass?'world.y=mix(instanceMatrix[3].y,world.y,1.-smoothstep(17.,30.,distance(root,cameraPosition.xz)));':''}
    vec4 mvPosition=modelViewMatrix*world;
    gl_Position=projectionMatrix*mvPosition;`)
  }
  mat.customProgramCacheKey=()=> 'nagaGrove_'+move+(grass?'_floor':'')
  return mat
 }
 function landscape(){
  const wind={value:0},rand=seeded(117902),owned=new Set()
  stage.userData.groveWind=wind
  // Stage retirement also releases custom geometries. Shared engine meshes
  // and the existing character textures are never added to this set.
  stage.addEventListener('removed',()=>{for(const resource of owned)resource.dispose();owned.clear()})
  function keep(x){owned.add(x);return x}
  keep(stage.userData.sky.geometry)
  const dummy=new T.Object3D(),tint=new T.Color()
  function instances(name,geo,mat,list){
   const mesh=new T.InstancedMesh(geo,mat,list.length)
   mesh.name=name
   for(let i=0;i<list.length;i++){
    const [x,y,z,sx,sy,sz,yaw,pitch,roll,r,g,b]=list[i]
    dummy.position.set(x,y,z);dummy.rotation.set(pitch,yaw,roll,'YXZ');dummy.scale.set(sx,sy,sz)
    dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)
    if(r!==undefined)mesh.setColorAt(i,tint.setRGB(r,g,b))
   }
   mesh.computeBoundingSphere()
   stage.add(mesh)
   return mesh
  }
  // Variable ridgelines beyond the streams. Trees share the ridge height
  // function, including the reverse view from the boss clearing.
  const noise=field(281)
  function elevation(x,z){
   const rise=Math.max(Math.abs(x)-26.8,Math.abs(z)-51.5)
   return -.35+smooth(rise/21)*(6.8+noise(x*.125,z*.105)*8+noise(x*.32,z*.23)*3)
    +smooth((rise-14)/14)*6.8
  }
  const ridge=keep(new T.PlaneGeometry(128,174,64,78))
  ridge.rotateX(-PI/2)
  const pts=ridge.attributes.position,colors=[]
  for(let k=0;k<pts.count;k++){
   const x=pts.getX(k),z=pts.getZ(k),y=elevation(x,z),v=.51+noise(x*.22,z*.18)*.81
   pts.setY(k,y)
   colors.push(.048*v,.125*v,.064*v)
  }
  ridge.setAttribute('color',new T.Float32BufferAttribute(colors,3));ridge.computeVertexNormals()
  const texCoords=ridge.attributes.uv
  for(let i=0;i<texCoords.count;i++)texCoords.setXY(i,texCoords.getX(i)*5,texCoords.getY(i)*7)
  const ridgeMat=keep(new T.MeshLambertMaterial({vertexColors:true,map:grain}))
  stage.add(new T.Mesh(ridge,ridgeMat))
  const wood=keep(new T.MeshLambertMaterial({map:keep(bark()),vertexColors:true,side:T.DoubleSide}))
  const leaf=keep(leaves(keep(foliage()),wind,.088))
  const quad=keep(new T.PlaneGeometry(1,1))
  const forms=[treeForm(114),treeForm(309)],trunks=[[],[]],tops=[],scrub=[]
  const floor=ground.material.map.image,ctx=floor.getContext('2d')
  ctx.save();ctx.scale(floor.width/width,floor.height/depth);ctx.translate(width*.5,depth*.5)
  // Accumulate small contact shadows on one half-resolution mask.
  // Composite once, avoiding thousands of canvas image resizes.
  const mask=document.createElement('canvas')
  const mw=mask.width=floor.width/2,mh=mask.height=floor.height/2
  const ink=mask.getContext('2d'),shade=ink.createImageData(mw,mh)
  function contact(x,z,size){
   const px=(x/width+.5)*mw,pz=(z/depth+.5)*mh,r=Math.max(1.5,size*mw/width)
   for(let j=Math.max(0,Math.floor(pz-r));j<=Math.min(mh-1,pz+r);j++){
    const v=(j-pz)*1.45/r
    for(let i=Math.max(0,Math.floor(px-r));i<=Math.min(mw-1,px+r);i++){
     const q=1-((i-px)/r)**2-v*v
     if(q>0){
      const k=(j*mw+i)*4+3
      shade.data[k]=Math.max(shade.data[k],q*q*94)
     }
    }
   }
  }
  function patch(x,z,size,dark){
   if(size<1){contact(x,z,size);return}
   const g=ctx.createRadialGradient(x,z,0,x,z,size)
   g.addColorStop(0,dark?'rgba(11,23,15,.66)':'rgba(13,36,26,.39)')
   g.addColorStop(1,'rgba(18,34,23,0)')
   ctx.fillStyle=g;ctx.fillRect(x-size,z-size,size*2,size*2)
  }
  // Interlocking leaf sprays at several pitches keep the crowns full as
  // the player rotates the camera or looks upward from below the canopy.
  function clump(list,x,y,z,w,light,count){
   const a=rand()*TAU,amber=rand()*.28
   for(let k=0;k<count;k++){
    const yaw=a+k*PI/count,dx=(rand()-.5)*w*.44,dz=(rand()-.5)*w*.44
    const tilt=k===2?1.13:.18+rand()*.44
    const lum=light*(.84+.27*rand())
    list.push([x+dx,y+w*(k*.105-.12),z+dz,w*2.23,w*(1.42+rand()*.63),1,yaw,tilt,(rand()-.5)*.62,
     lum*(.78+amber),lum,lum*(.84+rand()*.22)])
   }
  }
  function tree(x,z,sc,variant){
   const y=Math.max(0,elevation(x,z)),a=rand()*TAU
   trunks[variant].push([x,y,z,sc,sc,sc,a,0,0])
   const light=.85+rand()*.32
   for(const [dx,h,dz,w] of forms[variant].sprays){
    const px=x+(dx*cos(a)+dz*sin(a))*sc,pz=z+(dz*cos(a)-dx*sin(a))*sc
    clump(tops,px,y+h*sc,pz,w*sc,light*(.37+.84*smooth((h-4.8)/3.45)),h<7.2?2:3)
   }
   patch(x,z,2*sc,true);patch(x-1.86*sc,z+1.4*sc,5.3*sc,false)
  }
  for(let side of [-1,1]){
   for(let i=0;i<17;i++){
    const z=-48+i*6+(rand()-.5)*1.9,x=side*(21.15+rand()*.95)
    tree(x,z,.84+rand()*.66,i%2)
   }
   for(let k=0;k<7;k++)tree((k-3)*6.68+(rand()-.5),side*51,.91+rand()*.54,k%2)
   // A broken silhouette in the distance, shaded toward cool forest blue.
   for(let i=0;i<127;i++){
    const end=i>73
    const x=end?(rand()-.5)*79:side*(30+rand()*21)
    const z=end?side*(54+rand()*17):(rand()-.5)*118
    const w=2.1+rand()*2.36
    clump(tops,x,elevation(x,z)+w*.06,z,w,.29+rand()*.38,2)
   }
  }
  // A few tall sentinels frame the two gates without occupying the trail.
  for(const sign of [-1,1]){
   tree(sign*20.68,19,1.55,0)
   tree(sign*20.8,-23,1.7,1)
  }
  for(let k=0;k<forms.length;k++)instances('naga-trunks',keep(forms[k].geo),wood,trunks[k])
  for(let i=0;i<149;i++){
   const x=(i%2?1:-1)*(18.45+rand()*4),z=(rand()-.5)*101,w=.45+rand()*1.15
   if(openGround(x,z))continue
   clump(scrub,x,w*.5,z,w,.61+rand()*.55,3);patch(x,z,w*1.27,true)
  }
  for(const z of [14,-18])for(const s of [-1,1]){
   // Frame the existing stones with small overhanging branches.
   clump(scrub,s*7.4,6.73,z,1.57,.94,3)
   for(let i=0;i<9;i++){
    const a=i*2.4
    clump(scrub,s*7.4+1.35*cos(a),6.48-.44*rand(),z+1.41*sin(a),.54+.29*rand(),.76,2)
   }
   clump(scrub,s*13.5,4.0,z,2.34,.92,3)
   for(let i=0;i<6;i++)clump(scrub,s*(11.1+rand()*4.9),.44+rand()*.33,z+1.7+rand()*1.4,.87,.91,2)
   patch(s*7.4,z,3.7,true);patch(s*13.5,z,5.5,true)
  }
  // Low riparian growth connects the waterline to the wooded slope.
  // Anchor the second row of trunks below the bank even at oblique angles.
  const bank=[]
  for(const sign of [-1,1]){
   for(let i=0;i<45;i++){
    const x=sign*(27.6+rand()*1.8),z=i*2.33-51.3
    const w=1.29+rand()*1.09
    clump(scrub,x,elevation(x,z)+w*.4,z,w,.52+rand()*.2,2)
    if(i%3===0){
     const h=4.6+rand()*3.2,y=elevation(x,z)-.48
     bank.push([x,y,z,1,h,1,rand()*PI,.055,0])
     clump(tops,x,y+h,z,w*1.45,.68,3)
     clump(tops,x+.68,y+h-.92,z-.82,w,.45,2)
    }
   }
  }
  const stem=keep(new T.CylinderGeometry(.19,.44,1,7).translate(0,.5,0))
  const branch=keep(new T.MeshLambertMaterial({map:wood.map,color:0x9c9b8d}))
  instances('naga-far-bank',stem,branch,bank)
  instances('naga-crowns',quad,leaf,tops)
  instances('naga-understory',quad,leaf,scrub)
  groundCover(rand,wind,keep,instances,patch)
  ctx.restore()
  ink.putImageData(shade,0,0);ctx.drawImage(mask,0,0,floor.width,floor.height)
  ground.material.map.needsUpdate=true
 }
 function meadow(kind){
  return texture(256,192,(c,w,h)=>{
   const rand=seeded(619+kind)
   const base=['#253d1e','#324b20','#365622','#416426']
   const tips=['#87a33d','#95b347','#b0bf4b','#c0c554','#c5d876']
   for(let i=0;i<77;i++){
    const root=24+rand()*204,falloff=1-.67*Math.abs(root-128)/128
    const x=root+(rand()-.56)*61+(root-128)*.14
    const y=h-(.27+.71*rand())*falloff*h*(kind===1?.64:1),thick=2+rand()*4.4
    const shade=c.createLinearGradient(0,h,0,y)
    shade.addColorStop(0,base[i%4]);shade.addColorStop(.54,i%2?'#557827':'#698932')
    shade.addColorStop(1,tips[Math.floor(rand()*5)])
    c.fillStyle=shade
    c.beginPath();c.moveTo(root-thick/2,h)
    c.quadraticCurveTo(root-thick*.4,(y+h)*.5,x,y)
    c.quadraticCurveTo(root+thick*.84,(y+h)*.5,root+thick/2,h)
    c.fill()
   }
   if(kind===1){
    for(let i=0;i<7;i++){
     const x=37+i*29+rand()*20,y=20+rand()*87
     c.strokeStyle='#839343';c.lineWidth=2;c.beginPath();c.moveTo(x+9,183)
     c.quadraticCurveTo(x-6,110,x,y);c.stroke()
     c.fillStyle=i%3?'#ffe98c':'#ffab60'
     for(let k=0;k<5;k++){
      const a=k*TAU/5
      c.beginPath();c.ellipse(x+5*cos(a),y+5*sin(a),6,3.5,a,0,TAU);c.fill()
     }
     c.fillStyle='#dc6a25';c.beginPath();c.arc(x,y,3.5,0,TAU);c.fill()
    }
   }
  })
 }
 // Broad arched blades are actual tapered strips at the foot of the
 // forest. The finer grasses beneath them share one tuft texture.
 function fronds(){
  const rand=seeded(5689),v=[],uv=[],ix=[],colors=[]
  for(let i=0;i<8;i++){
   const a=i*2.4,span=.22+rand()*.42,h=.27+rand()*.61,b=.035+rand()*.046
   const start=v.length/3
   for(let j=0;j<=3;j++){
    const u=j/3,width=b*[.18,1,.73,.01][j],d=.03+span*u
    for(let side of [-1,1]){
     v.push(cos(a)*d-sin(a)*width*side,h*u*(1.54-.78*u),sin(a)*d+cos(a)*width*side)
     uv.push(.5+side*.5,u)
     const glow=(.32+.84*u)*(side>0?.76:1)
     colors.push(.29*glow,.50*glow,.083*glow)
    }
    if(j){
     const k=start+j*2
     ix.push(k-2,k-1,k,k-1,k+1,k)
    }
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(v,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(ix)
  return g
 }
 function groundCover(rand,wind,keep,instances,patch){
  const grassMat=keep(leaves(keep(meadow(0)),wind,.043,true))
  const bloomMat=keep(leaves(keep(meadow(1)),wind,.039,true))
  const ferns=keep(leaves(null,wind,.055,true))
  ferns.vertexColors=true
  ferns.defines={USE_UV:''}
  const blade=keep(new T.PlaneGeometry(1,1).translate(0,.5,0))
  const broad=[],flowers=[],noise=field(695)
  const perBand=handheld?985:1380
  for(let band=0;band<9;band++){
   const grass=[]
   for(let k=0;k<perBand;k++){
    const z=(band+rand())*11.4-51.3,x=(rand()-.5)*44
    const verge=Math.abs(x-pathX(z))-pathWidth(z)
    if(openGround(x,z)||verge<-.22)continue
    const thicket=smooth((Math.abs(x)-13)*.18)
    const edge=smooth((verge+.28)*.87)
    const arena=smooth((hypot(x,z+34)-9)/4.5)
    const lush=noise(x*.38,z*.38)
    if(rand()>.62+lush*.55+thicket*.42||(!arena&&rand()<.77))continue
    const h=(.13+.28*lush+.17*rand()+.39*thicket)*(.28+.72*edge)*(.38+.62*arena)
    const w=.44+rand()*.44+thicket*.40
    const yaw=rand()*PI,light=.47+rand()*.26+.49*noise(x*.18,z*.27)
    const isFlower=rand()<.036&&edge>.78&&arena>.87
    const stems=isFlower?flowers:grass
    const red=light*(.87+.32*rand()),blue=light*(.73+.33*rand())
    for(let j=0;j<2;j++)stems.push([x+j*.22*sin(yaw),-.018,z+j*.24*cos(yaw),w,h*(isFlower?1.26:1),1,yaw+PI*.46*j,.16,.07*(rand()-.5),red,light,blue])
    patch(x-.036,z+.042,w*.67,false)
    if((thicket>.46&&rand()<.096||edge>.65&&rand()<.012)&&arena>.58){
     const sc=.36+thicket*.73+rand()*.35
     broad.push([x,0,z,sc,sc,sc,2*yaw,0,0,red*.72,light*.79,blue*.82])
    }
   }
   // Bounded north/south bands let the frustum reject the grass behind
   // the player. Distant blades flatten before a band is retired.
   const mesh=instances('naga-grass',blade,grassMat,grass)
   mesh.userData.bandZ=band*11.4-45.6
   stage.userData.meadow.push(mesh)
  }
  instances('naga-flowers',blade,bloomMat,flowers)
  instances('naga-fronds',keep(fronds()),ferns,broad)
 }
 return {width,depth,floor,landscape}
})()

const nagaWorld={
 halfWidth:28,
 halfDepth:53,
 gates:[],
 puddles:[],
 lanterns:[],
 floor:nagaGrove.floor,
 build(land,rand){
  this.gates=[];this.puddles=[];this.lanterns=[]
  // Open sunlit jungle daylight atmosphere + 360° azure sky dome with golden sun & soft white clouds
  scene.background=new T.Color(0x54b2ec)
  scene.fog.color.set(0x9dbfbc);scene.fog.density=.0138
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
  ground.scale.set(nagaGrove.width,nagaGrove.depth,1);ground.position.set(0,0,0)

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

  stage.userData.meadow=[]
  nagaGrove.landscape()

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
  const life=stage.userData
  life.groveWind.value=t
  for(const strip of life.meadow)strip.visible=Math.abs(cam.position.z-strip.userData.bandZ)<37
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
   const wProfile=.035+.92*sin(v*PI)**.52+.18*bell(v,.25,.2)
   const hProfile=.025+.64*sin(v*PI)**.56+.14*bell(v,.32,.22)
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
// Reusable original reptile skin: overlapping, bevelled scales, mottled
// olive/bronze pigmentation, and broad flexible ventral scutes. Seam-safe UVs.
const nagaSkinMaterials=new Map()
function nagaSkinMat(key,ventral=false){
 if(nagaSkinMaterials.has(key))return nagaSkinMaterials.get(key)
 const patternKey=ventral?'body':'skin'
 let map=nagaSkinMaterials.get(patternKey+'Map')
 if(!map){
  map=texture(1024,1024,(c,w,h)=>{
   const rand=seeded(601+Number(ventral)),cols=32,rows=32,dx=w/cols,dy=h/rows
   const col=(r,g,b)=>'rgb('+[r,g,b].map(v=>clamp(Math.round(v),0,255)).join(',')+')'
   c.fillStyle='#151d15';c.fillRect(0,0,w,h)
   for(let y=-1;y<=rows;y++)for(let x=-1;x<=cols;x++){
    const cx=(x+(y%2?.5:0))*dx,cy=(y+.5)*dy
    const u=((cx/w)%1+1)%1,base=(.5+.5*cos(y*TAU/8+u*TAU*2))**2
    const olive=rand()*14,band=ventral?base*13:base*7
    const grad=c.createLinearGradient(cx-dx*.2,cy-dy*.53,cx+dx*.22,cy+dy*.52)
    grad.addColorStop(0,col(61+olive-band,75+olive-band*.75,40+olive*.5-band*.5))
    grad.addColorStop(.35,col(83+olive-band,94+olive-band*.7,57+olive*.6-band*.4))
    grad.addColorStop(.72,col(61+olive-band,75+olive-band*.7,42+olive*.5-band*.5))
    grad.addColorStop(1,col(40+olive*.5,48+olive*.5,29+olive*.35))
    c.fillStyle=grad;c.strokeStyle='rgba(19,29,17,.64)';c.lineWidth=1.35
    c.beginPath();c.moveTo(cx,cy-dy*.57)
    c.bezierCurveTo(cx+dx*.53,cy-dy*.53,cx+dx*.54,cy+dy*.04,cx,cy+dy*.58)
    c.bezierCurveTo(cx-dx*.54,cy+dy*.05,cx-dx*.53,cy-dy*.53,cx,cy-dy*.57)
    c.closePath();c.fill();c.stroke()
    c.strokeStyle='rgba(177,190,136,.20)';c.lineWidth=1
    c.beginPath();c.moveTo(cx,cy-dy*.35);c.quadraticCurveTo(cx-dx*.11,cy,cx,cy+dy*.25);c.stroke()
    for(let k=0;k<6;k++){
     c.fillStyle=rand()<.6?'rgba(232,225,169,.12)':'rgba(12,18,8,.17)'
     c.fillRect(cx+(rand()-.5)*dx*.5,cy+(rand()-.5)*dy*.6,1+rand()*1.4,1+rand()*1.4)
    }
   }
   if(ventral){
    // Distinct overlapping transverse plates on the broad underside.
    for(let y=-1;y<=rows;y++){
     const yy=y*dy,edge=w*.152
     const g=c.createLinearGradient(0,yy,0,yy+dy)
     const q=rand()*13
     g.addColorStop(0,col(93+q,80+q,46+q))
     g.addColorStop(.15,col(178+q,163+q,100+q))
     g.addColorStop(.60,col(154+q,139+q,79+q))
     g.addColorStop(1,col(75+q,70+q,42+q))
     c.fillStyle=g;c.strokeStyle='rgba(47,51,27,.8)';c.lineWidth=1.6
     c.beginPath();c.moveTo(w*.5-edge,yy+3);c.quadraticCurveTo(w*.5,yy-2,w*.5+edge,yy+3)
     c.lineTo(w*.5+edge,yy+dy-2);c.quadraticCurveTo(w*.5,yy+dy+3,w*.5-edge,yy+dy-2)
     c.closePath();c.fill();c.stroke()
    }
   }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy())
  nagaSkinMaterials.set(patternKey+'Map',map)
 }
 const color=key==='danavTail'?0xd1bc91:key==='naginSkin'?0xc0dfb5:key==='guardSkin'?0xa8c8a5:key==='venomSkin'?0xafd6c4:0xffffff
 const mat=new T.MeshStandardMaterial({color,map,bumpMap:map,bumpScale:ventral?.028:.012,roughness:.64,metalness:.025,side:T.DoubleSide})
 nagaSkinMaterials.set(key,mat)
 return mat
}
// One deforming, closed, watertight tube from neck/waist to pointed tail.
// Longitudinal rings share their indices, rather than separate floating joints.
function makeNagaTube(parent,large,mat,baseRadius,pointCount){
 const rings=large?112:44,sides=large?28:20,positions=new Float32Array((rings+1)*(sides+1)*3),uv=[],idx=[]
 for(let j=0;j<=rings;j++)for(let i=0;i<=sides;i++){
  uv.push(i/sides,j/rings*(large?2.7:1.12))
  if(i&&j){
   const d=j*(sides+1)+i,a=d-sides-2,b=a+1,c=d-1
   idx.push(a,b,c,b,d,c)
  }
 }
 // End rings meet their tiny capped tips.
 const tail=rings*(sides+1)
 for(let i=1;i<sides-1;i++){idx.push(0,i+1,i);idx.push(tail,tail+i,tail+i+1)}
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
 const mesh=piece(parent,mat,geo)
 mesh.name=large?'MahaNaag continuous scaled body':'Naga continuous scaled tail'
 mesh.frustumCulled=false
 const points=Array.from({length:pointCount},()=>new V())
 const curve=new T.CatmullRomCurve3(points,false,'centripetal')
 // A single instanced soft contact shadow follows the full coil, so
 // the raised front and grounded trunk do not read as a floating model.
 const shadows=new T.InstancedMesh(disk,shade,large?10:4)
 shadows.name='Naga body contact shadows';shadows.frustumCulled=false
 shadows.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(shadows)
 const tube={mesh,geo,points,curve,rings,sides,large,baseRadius,shadows,dummy:new T.Object3D()}
 parent.parent.addEventListener('removed',()=>geo.dispose())
 return tube
}
function nagaTubeRadius(tube,u){
 // A narrow neck/waist, thick muscular trunk, then gradual pointed taper.
 const front=tube.large?.38:.56,shoulder=ease(u/(tube.large?.32:.25))
 const taper=Math.pow(1-u,.64),broad=(front+(1-front)*shoulder)*taper
 return Math.max(tube.large?.045:.018,tube.baseRadius*broad)
}
function updateNagaTube(tube,ground=.035){
 const {curve,rings,sides,geo}=tube,attr=geo.attributes.position
 const c=new V(),tangent=new V(),right=new V(),vertical=new V()
 for(let j=0;j<=rings;j++){
  const u=j/rings,rad=nagaTubeRadius(tube,u)
  curve.getPoint(u,c);curve.getTangent(u,tangent)
  right.set(-tangent.z,0,tangent.x)
  if(right.lengthSq()<1e-6)right.set(1,0,0);else right.normalize()
  vertical.crossVectors(right,tangent).normalize()
  if(vertical.y<0)vertical.negate()
  // Keep every ventral vertex above the floor while respecting the local
  // cross-section and the tangent of the slithering spine.
  c.y=Math.max(c.y,ground+rad*.83*Math.abs(vertical.y))
  for(let i=0;i<=sides;i++){
   const a=i/sides*TAU,sa=sin(a),ca=cos(a)
   const x=rad*1.07*sa,y=rad*ca*(ca>=0?.96:.82)
   const k=j*(sides+1)+i
   attr.setXYZ(k,c.x+right.x*x+vertical.x*y,Math.max(ground,c.y+vertical.y*y),c.z+right.z*x+vertical.z*y)
  }
 }
 attr.needsUpdate=true;geo.computeVertexNormals()
 geo.computeBoundingBox();geo.computeBoundingSphere()
 const {shadows,dummy}=tube
 for(let i=0;i<shadows.count;i++){
  const u=(i+.5)/shadows.count,rad=nagaTubeRadius(tube,u)
  curve.getPoint(u,c);dummy.position.set(c.x,.026,c.z)
  dummy.rotation.set(-PI/2,0,0);dummy.scale.set(rad*2.9,rad*2.5,1)
  dummy.updateMatrix();shadows.setMatrixAt(i,dummy.matrix)
 }
 shadows.instanceMatrix.needsUpdate=true
}
function smallNagaPose(e,fall=0){
 const tube=e.serpentTube,pts=tube.points,n=e.pattharNagin
 const y=e.chest.position.y,waist=new V(0,-.045,0).applyQuaternion(e.chest.quaternion).add(e.chest.position)
 pts[0].copy(waist)
 for(let i=1;i<pts.length;i++){
  const u=i/(pts.length-1),rad=nagaTubeRadius(tube,u)
  const sway=sin(e.slitherT-i*.64)*(n?.14+u*.49:.12+u*.43)
  const upY=Math.max(rad*.84+.03,(1-ease(u/.36))*(y-.12))
  pts[i].set(sway,upY+(fall?(rad*.85+.03-upY)*fall:0),-.09-i*(n?.48:.44))
 }
 updateNagaTube(tube,.035)
}
function mahaLiveCoil(e,lift){
 const tube=e.serpentTube,pts=tube.points
 // Attach the first ring to the actual moving head, hiding the join under
 // its neck/hood; no gaps even when the boss lunges or drops its head.
 pts[0].set(0,-.43,-.46).applyQuaternion(e.head.quaternion).add(e.head.position)
 for(let i=1;i<pts.length;i++){
  const u=i/(pts.length-1),radius=nagaTubeRadius(tube,u)
  const w=ease(u/.25)
  const x=pts[0].x*(1-w)+sin(e.slitherT-i*.52)*(.82+u*2.6)*w
  const floor=radius*.84+.045
  const y=floor+(Math.max(floor,pts[0].y)-floor)*(1-ease(u/.40))
  // Match the head lunge in the upper neck; curl the rear on the floor.
  const z=1.24-i*.94+(e.head.position.z-1.9)*(1-ease(u/.38))
  pts[i].set(x,y,z)
 }
 updateNagaTube(tube,.04)
}
function mahaDeathPose(e,age){
 const s=e.nagaDeath??={head:e.head.position.clone(),rotation:e.head.quaternion.clone(),points:e.serpentTube.points.map(p=>p.clone()),hood:e.hood.scale.clone()}
 const collapse=ease((age-.25)/1.45),settle=ease((age-1.5)/.8)
 e.body.position.y=0;e.body.rotation.x=e.body.rotation.z=0
 e.head.position.copy(s.head).lerp(new V(s.head.x+.52,.92,s.head.z+1.2),collapse)
 e.head.quaternion.slerpQuaternions(s.rotation,new T.Quaternion().setFromEuler(new T.Euler(.23,0,.72,'YXZ')),collapse)
 e.hood.scale.copy(s.hood).multiply(new V(1-.52*collapse,1-.32*collapse,1))
 e.jaw.rotation.x=.12+.12*sin(collapse*PI);e.tongue.visible=false
 e.gemHalo.scale.setScalar(Math.max(.05,3.6*(1-collapse)))
 // Settle the actual solid skull, folded hood, and jaws, not a generic humanoid hip.
 e.head.updateWorldMatrix(true,true)
 const bounds=new T.Box3(),b=new T.Box3()
 e.head.traverse(o=>{if(o.isMesh&&o.visible){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();bounds.union(b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld))}})
 if(!bounds.isEmpty()&&bounds.min.y<.055)e.head.position.y+=.055-bounds.min.y
 const tube=e.serpentTube,pts=tube.points
 pts[0].set(0,-.43,-.46).applyQuaternion(e.head.quaternion).add(e.head.position)
 for(let i=1;i<pts.length;i++){
  const u=i/(pts.length-1),r=nagaTubeRadius(tube,u),orig=s.points[i]
  pts[i].copy(orig)
  pts[i].y=T.MathUtils.lerp(orig.y,r*.83+.055,collapse)
  pts[i].x+=.22*sin(u*TAU)*collapse*(1-settle*.35)
  if(i<4)pts[i].y+=(e.head.position.y-pts[i].y)*(1-i/4)*collapse
 }
 updateNagaTube(tube,.04)
}
function smallNagaDeath(e,fall){
 // Keep the serpentine tail grounded; only the humanoid torso collapses.
 const base=e.nagaDeath??={chest:e.chest.position.clone(),rotation:e.chest.quaternion.clone()}
 e.body.position.y=0;e.body.rotation.x=e.body.rotation.z=0
 e.chest.position.copy(base.chest);e.chest.position.y=T.MathUtils.lerp(base.chest.y,.43,fall)
 e.chest.quaternion.slerpQuaternions(base.rotation,new T.Quaternion().setFromEuler(new T.Euler(1.10,0,.28,'YXZ')),fall)
 if(e.gazeBeam)e.gazeBeam.visible=false
 for(const arm of e.arms){arm.upper.rotation.x=.42;arm.upper.rotation.z=arm.s*(.30+.42*fall);arm.elbow.rotation.x=.34}
 const box=new T.Box3(),temp=new T.Box3()
 e.chest.updateWorldMatrix(true,true);e.chest.traverse(o=>{if(o.isMesh&&o.visible){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();box.union(temp.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld))}})
 if(!box.isEmpty()&&box.min.y<.05)e.chest.position.y+=(.05-box.min.y)/e.body.scale.y
 smallNagaPose(e,fall)
}
// Volumetric rounded hood (front and back joined); no flat paper silhouette.
function nagaSolidHoodGeo(){
 return form('nagaSolidHoodV3',()=>grid(36,26,(u,v)=>{
  const a=u*TAU,w=Math.max(.035,2.50*Math.pow(sin(v*PI),.58)*(1+.14*Math.exp(-(((v-.57)/.25)**2))))
  const x=sin(a)*w,y=-1.65+v*3.55
  const z=-.60+.25*Math.abs(sin(a))*sin(v*PI)+.18*cos(a)*sin(v*PI)+.35*ease((v-.7)/.3)
  return [x,y,z,.5+sin(a)*.49,v*.85]
 }))
}

function makeNagaFoe(type){
 if(type==='mahanaga')return makeMahanagaBoss()
 if(type==='nagaDanav')return makeNagaDanav()
 if(type==='pattharNagin')return makePattharNagin()
 if(type==='nagaGuard'||type==='venomFiend'){
  const isVenom=type==='venomFiend'
  const root=group(scene),body=group(root)
  shadow(root,1.25)

  // Cached PBR materials (lightweight MeshStandardMaterial via surface() for cool mobile thermals)
  const skinMat=nagaSkinMat(isVenom?'venomSkin':'guardSkin')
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
 const serpentTube=makeNagaTube(body,false,nagaSkinMat('danavTail',true),0.41,7)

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
 const e={
  type:'nagaDanav',root,body,chest,head,neck,serpentTube,left,right,lElbow,rElbow,spearTip,
  arms,legs:[],
  p:root.position,v:new V,hp:hpMax,max:hpMax,seed:random()*10,
  speed:4.8,range:3.3,cool:1.4+random()*.5,wind:0,hit:0,stun:0,flinch:0,air:0,recovery:0,jolt:0,force:0,side:1,
  dead:false,boss:false,nagaDanav:true,slitherT:random()*TAU,atkT:0,atkHit:false
 }
 smallNagaPose(e);return e
}

// ============================================================================
// MINI-BOSS: शिला-नागिन (Stone-Gaze Petrifying Serpent Queen Mini-Boss)
// Unleashes glowing green petrifying light beam that turns Hero into STONE!
// ============================================================================
function makePattharNagin(){
 const root=group(scene),body=group(root)
 body.scale.setScalar(1.26)
 shadow(root,2.2)

 const skinMat=nagaSkinMat('naginSkin')
 const darkScale=nagaSkinMat('guardSkin')
 const goldMat=surface(0xe5ba52,'steel')
 const bellyMat=surface(0x3cb57a,'wool')
 const fangMat=surface(0xf6edd6,'steel')

 // --- 7-SEGMENT REGAL COILING NAGIN TAIL ---
 const serpentTube=makeNagaTube(body,false,nagaSkinMat('naginTail',true),0.46,8)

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
 const e={
  type:'pattharNagin',root,body,chest,head,neck,serpentTube,left,right,lElbow,rElbow,
  gazeBeam,eyeHalos,crownHalo,orbHalo,
  arms,legs:[],
  p:root.position,v:new V,hp:hpMax,max:hpMax,seed:random()*10,
  speed:3.3,range:10.5,cool:2.4,wind:0,hit:0,stun:0,flinch:0,air:0,recovery:0,jolt:0,force:0,side:1,
  dead:false,boss:true,pattharNagin:true,slitherT:random()*TAU,atkKind:'',atkT:0,atkHit:false
 }
 smallNagaPose(e);return e
}

function makeMahanagaBoss(){
 const root=group(scene),body=group(root)
 shadow(root,4.2)

 const scaleDark=nagaSkinMat('cobraJaw')
 const scaleMid=nagaSkinMat('cobraHead')
 const goldMat=surface(0xd8aa42,'steel')
 const bellyMat=surface(0x288c5e,'wool')
 const mouthMat=surface(0x4a121b,'decay')
 const fangMat=surface(0xfff6e0,'steel')
 const tongueMat=surface('#ff2b4a','wool')

 // One authentic continuous muscular neck, body, and tapering tail.
 const serpentTube=makeNagaTube(body,true,nagaSkinMat('cobraBody',true),1.72,20)

 // --- 2. TOWERING MUSCULAR NECK + SCULPTED FLARED ROYAL KING-COBRA HOOD + FIERCE HEAD ---
 const head=group(body,0,4.8,1.8)

 // Thick fleshy cobra hood, with natural bronze throat plates. Keep
 // the Nagamani identity but replace the oversized gold ribs with scales.
 const hood=piece(head,nagaSkinMat('cobraHood',true),nagaSolidHoodGeo(),0,-.22,-.22)

 // Sculpted Colossal King Cobra Skull & Snout (+Z forward)
 piece(head,scaleMid,mahanagaSkullGeo(),0,.08,.05)

 // Sculpted fierce eyes, heavy armored brow horns, & twin curved ivory venom fangs
 const fangGeo=curvedFangGeo()
 for(const s of [-1,1]){
  // Deep dark orbital rim + glowing molten gold-amber slit-pupil eye
  organic(head,scaleDark,s*.68,.46,1.12,.22,.18,.22)
  organic(head,new T.MeshStandardMaterial({color:0xdca13c,roughness:.32,metalness:.02}),s*.74,.45,1.22,.16,.115,.14)
  organic(head,surface(0x110b07,'wool'),s*.77,.45,1.342,.027,.095,.038)
  organic(head,surface(0xfff2cb,'wool'),s*.79,.493,1.37,.022,.023,.013) // vertical serpent slit pupil
  /* Natural amber eyes, without artificial glow. */
  // Swept golden temple horns flanking the crown
  const horn=put(head,new T.Mesh(cone,goldMat),s*.66,.92,.45)
  horn.scale.set(.095,.30,.095);horn.rotation.z=-s*.52;horn.rotation.x=-.48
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
 piece(jaw,scaleDark,form('mahaLowerJawV3',()=>grid(28,18,(u,v)=>{const a=u*TAU,m=Math.pow(sin(v*PI),.5);return [sin(a)*(.018+.64*m*(1-.4*v)),-.16+cos(a)*(.022+.19*m),-.04+1.65*v,u,v]})))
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
 const e={
  type:'mahanaga',root,body,chest:body,head,neck:head,jaw,tongue,gem,gemHalo,hood,serpentTube,
  arms:[],legs:[],seed:3.14,
  p:root.position,v:new V,hp:hpMax,max:hpMax,
  speed:4.4,range:4.8,cool:1.8,wind:0,hit:0,stun:0,flinch:0,air:0,recovery:0,jolt:0,force:0,side:1,
  dead:false,boss:true,phase:1,stagger:0,staggerHits:0,atkKind:'',atkT:0,atkHit:false,
  summonedP2:false,slitherT:0
 }
 mahaLiveCoil(e,4.8);return e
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
  if(e.pattharNagin){this.pattharNaginAI(e,dt);smallNagaPose(e);return}
  if(e.nagaDanav){this.nagaDanavAI(e,dt);smallNagaPose(e);return}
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

  // Continuous muscular coil follows the original head motion and AI.
  const stunned=e.stagger>0
  if(stunned)e.stagger-=dt
  const lift=stunned?1.6:(e.phase===2?5.4:4.6)+sin(e.slitherT*1.4)*.45
  e.head.position.set(sin(e.slitherT)*.55,lift,1.9+(e.atkKind==='lunge'&&e.atkT>.35&&e.atkT<.65?3.6:0))
  e.head.rotation.x=stunned?.58:(e.atkKind==='lunge'&&e.atkT>.35&&e.atkT<.65?.25:-.12+sin(e.slitherT)*.08)
  e.jaw.rotation.x=stunned?.1:(.16+.42*Math.max(0,sin(e.slitherT*1.8)))
  e.tongue.scale.z=.6+.55*Math.abs(sin(t*14))
  e.gemHalo.scale.setScalar(stunned?6.2:(3.6+sin(t*7)*.65))
  mahaLiveCoil(e,lift)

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
