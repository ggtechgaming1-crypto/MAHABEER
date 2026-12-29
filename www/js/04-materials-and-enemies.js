const patterns={wool:grunge('wool'),decay:grunge('decay'),steel:grunge('steel')}
function surface(color,type='wool'){
 const key=color+type
 if(!surfaceCache.has(key)){
  const tex=patterns[type],metal=type==='steel'
  surfaceCache.set(key,new T.MeshStandardMaterial({color,map:tex,bumpMap:tex,bumpScale:metal?.002:.004,metalness:metal?.51:.025,roughness:metal?.384:type==='decay'?.93:.84,side:T.DoubleSide}))
 }
 return surfaceCache.get(key)
}
const forms=new Map()
function form(key,create){
 if(!forms.has(key))forms.set(key,create())
 return forms.get(key)
}
function grid(xs,ys,point,flip=false){
 const positions=[],uv=[],idx=[]
 for(let j=0;j<=ys;j++)for(let i=0;i<=xs;i++){
  const u=i/xs,v=j/ys,[x,y,z,s=u,t=v]=point(u,v,i,j)
  positions.push(x,y,z);uv.push(s,t)
  if(i&&j){
   const d=j*(xs+1)+i,a=d-xs-2,b=a+1,c=d-1
   if(flip)idx.push(a,b,c,b,d,c)
   else idx.push(a,c,b,b,c,d)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals();return g
}
function piece(p,mat,geo,x=0,y=0,z=0){
 let o=put(p,new T.Mesh(geo,mat),x,y,z)
 o.castShadow=true;o.receiveShadow=true;return o
}
const globe=new T.SphereGeometry(1,16,12),smallGlobe=new T.SphereGeometry(1,9,6)
// Fold rigid details with the same material into a single local mesh.
// Only siblings attached to the same joint are eligible. Never bake poses.
function packDetails(parent){
 const batches=new Map()
 for(const o of parent.children){
  if(!o.isMesh||o.isInstancedMesh||o.morphTargetInfluences||!o.frustumCulled||
     Array.isArray(o.material)||o.material.transparent||o.children.length||
     o.geometry.attributes.color||!o.geometry.attributes.uv||!o.geometry.index)continue
  const list=batches.get(o.material)||[]
  o.updateMatrix();list.push(o);batches.set(o.material,list)
 }
 for(const [mat,list] of batches){
  if(list.length<2)continue
  const key='fixed:'+list.map(o=>o.geometry.id+':'+o.matrix.elements.join(',')).join('|')
  const geo=form(key,()=>{
   const positions=[],uvs=[],normals=[],indices=[]
   for(const o of list){
    const g=o.geometry.clone().applyMatrix4(o.matrix),offset=positions.length/3
    for(const v of g.attributes.position.array)positions.push(v)
    for(const v of g.attributes.normal.array)normals.push(v)
    for(const v of g.attributes.uv.array)uvs.push(v)
    for(const i of g.index.array)indices.push(i+offset)
   }
   const merged=new T.BufferGeometry()
   merged.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   merged.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
   merged.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
   merged.setIndex(indices)
   return merged
  })
  const merged=piece(parent,mat,geo)
  merged.castShadow=list.some(o=>o.castShadow)
  merged.receiveShadow=list.some(o=>o.receiveShadow)
  parent.remove(...list)
 }
}
function organic(p,mat,x,y,z,w,h,d){
 const o=piece(p,mat,handheld&&Math.max(w,h,d)<.13?smallGlobe:globe,x,y,z);o.scale.set(w,h,d);return o
}
// Profiles run from the feet towards the head. z offsets define the curve of the spine.
function sculpt(p,mat,rows,wrinkles=0,frayed=0){
 const key=JSON.stringify([rows,wrinkles,frayed])
 let g=form(key,()=>grid(frayed?60:24,rows.length-1,(u,v,i,j)=>{
  const [y,rx,rz,z=0,dx=0]=rows[j],a=TAU*u
  const warp=1+wrinkles*(.43*cos(7*a+32*y)+.35*sin(a*12-7*y)+.27*cos(a*4+16*y))
  const hem=j===0?frayed*(.22*sin(17*a)+.74*(.5+.5*sin(7*a))**4):0
  return [dx+sin(a)*rx*warp,y-hem,z-cos(a)*rz*warp,u*2,v]
 }))
 return piece(p,mat,g)
}
// Facial landmarks on the four portrait tiles: horizontal center, eye-line, chin and half width.
const faces=[[.52,.395,.951,.328],[.517,.389,.991,.318],[.515,.343,.989,.361],[.519,.336,.987,.327]]
function faceShape(k){
 return form('face'+k,()=>{
  const [cx,eyes,chin,wide]=faces[k]
  const rings=[[-.228,.035,.092,.041],[-.213,.083,.161,.057],[-.165,.133,.162,.127],[-.121,.152,.166,.161],[-.067,.161,.172,.19],[0,.169,.177,.194],[.071,.172,.174,.194],[.13,.164,.157,.175],[.189,.122,.11,.144],[.228,.036,.035,.05],[.23,.001,.01,.011]]
  const bell=(x,a,b)=>Math.exp(-(((x-a)/b)**2))
  const mesh=grid(64,62,(u,v)=>{
   const y=-.228+v*.458,a=(u-.5)*TAU
   let i=1;while(i<rings.length-1&&rings[i][0]<y)i++
   const bottom=rings[i-1],top=rings[i],alpha=(y-bottom[0])/(top[0]-bottom[0])
   const interp=n=>bottom[n]*(1-alpha)+top[n]*alpha
   // Shape only the playable face. The other atlas tiles use the original profile.
   const c=cos(a),jaw=k===0?1+.035*bell(y,-.148,.049)-.05*bell(y,-.084,.031):1
   const x=sin(a)*interp(1)*jaw,X=Math.abs(x)
   let z=-(c>=0?interp(2):interp(3))*c
   if(c>0){
    const nose=.055*bell(X,0,.03)*bell(y,-.073,.034)+.036*bell(X,0,.021)*bell(y,-.018,.065)
    const lips=.024*bell(X,0,.071)*bell(y,-.126,.044)
    const brow=.021*bell(X,.076,.066)*bell(y,.035,.022)
    const sockets=.026*bell(X,.073,.038)*bell(y,0,.021)
    const cheeks=.026*bell(X,.099,.047)*bell(y,-.046,.041)
    if(k===0){
     // Bridge, septum, nostril wings, cheek plane and the ridge above each socket.
     const bridge=.044*bell(X,0,.020)*bell(y,-.019,.064)
     const tip=.049*bell(X,0,.026)*bell(y,-.069,.032)
     const wings=.022*bell(X,.03,.015)*bell(y,-.078,.015)
     const orbital=.031*bell(X,.068,.044)*bell(y,.034+.15*(X-.07),.019)
     const eye=.012*bell(X,.073,.032)*bell(y,-.001,.013)
     const plane=.034*bell(X,.106,.039)*bell(y,-.038,.029)-.009*bell(X,.103,.029)*bell(y,-.104,.039)
     const chin=.022*bell(X,0,.064)*bell(y,-.189,.022)
     z-=(bridge+tip+wings+orbital+eye+plane+chin+lips-sockets*1.18)*c
    }else z-=(nose+lips+brow+cheeks-sockets)*c
   }
   let vy=y<0?eyes-y*(chin-eyes)/.228:eyes-y*(eyes-.01)/.206
   let sx=cx+wide*x/.17
   if(k===0){
    // Keep the scar and beard registered while narrowing each eyelid.
    const eye=bell(y,0,.026)*bell(X,.071,.058)
    sx+=.23*(x-Math.sign(x)*.071)*eye
    vy+=(-.47*y+.27*(X-.072))*eye
   }
   return [x,y,z,(k%2+sx)/2,1-(Math.floor(k/2)+clamp(vy,.007,.994))/2]
  })
  // Keep the facial texture on the forward hemisphere only.
  const front=[],back=[]
  for(let i=0;i<mesh.index.count;i+=6){
   const bucket=i/6%64>=16&&i/6%64<48?front:back
   for(let v=0;v<6;v++)bucket.push(mesh.index.array[i+v])
  }
  mesh.setIndex(front.concat(back))
  mesh.addGroup(0,front.length,0);mesh.addGroup(front.length,back.length,1)
  return mesh
 })
}
// Use one continuous surface for the hero. Blend out the portrait before the
// temples, and shade the opening between the moving lips on the face itself.
function heroSkin(){
 const mat=new T.MeshStandardMaterial({map:atlas,roughness:.91,bumpMap:veerFinish.pores,bumpScale:.00036})
 const jaw={value:0}
 mat.userData.jaw=jaw
 mat.onBeforeCompile=shader=>{
  shader.uniforms.jawOpen=jaw
  shader.vertexShader='varying vec3 facePoint;\n'+shader.vertexShader.replace('#include <morphtarget_vertex>',
   '#include <morphtarget_vertex>\nfacePoint = transformed;')
  shader.fragmentShader='varying vec3 facePoint; uniform float jawOpen;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   float portrait=smoothstep(-.025,.082,-facePoint.z);
   vec3 skin=mix(vec3(.19,.087,.055),vec3(.38,.194,.13),smoothstep(-.16,-.025,facePoint.y));
   diffuseColor.rgb=mix(skin,diffuseColor.rgb,portrait);
   float x=facePoint.x/.055;
   float opening=jawOpen*.021*max(0.,1.-x*x);
   float below=-facePoint.y-.132-.002*x*x;
   float inside=smoothstep(0.,.002,below)*smoothstep(0.,.002,opening-below)*portrait;
   vec3 mouth=mix(vec3(.019,.004,.006),vec3(.42,.33,.255),1.-smoothstep(.002,.005,below));
   diffuseColor.rgb=mix(diffuseColor.rgb,mouth,inside);
   float temple=smoothstep(.11,.17,abs(facePoint.x));
   float cheek=exp(-256.*(facePoint.y+.06)*(facePoint.y+.06));
   diffuseColor.rgb*=vec3(1.21,1.13,1.045)*(1.-.115*temple+.035*cheek);
  `)
 }
 return mat
}
function makeHead(parent,k){
 const skull=group(parent),human=k===0,frost=k===3,brute=k===2
 const skin=human?veerFinish.skin:surface([0,0xcebc98,0xb58f81,0xb4c2c2][k],'decay')
 const face=piece(skull,human?heroSkin():[dermis,skin],faceShape(k))
 if(human){
  const g=face.geometry,source=g.attributes.position
  if(!g.morphAttributes.position){
   const jaw=source.clone()
   for(let i=0;i<source.count;i++){
    const x=source.getX(i),y=source.getY(i),z=source.getZ(i)
    const weight=T.MathUtils.smoothstep(-y,.127,.14)*T.MathUtils.smoothstep(-z,.028,.146)
    const curl=1-T.MathUtils.smoothstep(Math.abs(x),.028,.115)
    jaw.setXYZ(i,x,y-weight*(.009+.016*curl),z+weight*.006)
   }
   g.morphAttributes.position=[jaw]
  }
  face.updateMorphTargets()
  skull.userData.speak=value=>{
   const amount=clamp(value,0,1)
   face.morphTargetInfluences[0]=face.material.userData.jaw.value=amount
  }
 }else organic(skull,skin,0,.022,.069,.174,.215,.149)
 for(let s of [-1,1]){
  organic(skull,skin,s*.17,-.024,.008,.035,.069,.031).rotation.z=-s*.23
  organic(skull,surface(0x482e2b),s*.183,-.026,-.012,.011,.032,.009)
  if(human){
   organic(skull,surface(0xffb347,'steel'),s*.195,-.066,-.007,.009,.013,.01)
  }else{
   const x=s*(brute?.078:.08)
   const glow=frost?'#6cffff':'#ffac28'
   box(skull,glow,x,.001,-.159,.009,.006,.006,globe)
   halo(skull,frost?0x13cfff:0xff6504,x,0,-.18,.079)
  }
 }
 if(human)sunDress.hair(skull)
 else if(!brute){
  const rand=seeded(32+k),hair=human?veerFinish.roots:surface(frost?0x465462:0x241c1c)
  organic(skull,hair,0,.136,.053,.19,.137,.203)
  organic(skull,hair,0,.04,.145,.163,.174,.09)
  if(human){
   organic(skull,hair,0,.047,.085,.177,.196,.143)
   for(const s of [-1,1]){
    const temple=organic(skull,hair,s*.156,.094,.013,.045,.133,.101)
    temple.rotation.x=.21
    organic(skull,hair,s*.157,.005,-.042,.016,.053,.026).rotation.x=.26
   }
  }
  // Curved, tapered locks, swept away from the forehead.
  const strands=[[],[],[]]
  for(let i=0;i<(human?340:87);i++){
   const a=i*2.4,dist=.095+rand()*.083,w=human?.003+rand()*.009:.008+rand()*.016,high=rand()*.031
   const startX=sin(a)*dist*.68,startZ=-cos(a)*dist*.75
   const front=cos(a)>.62
   const tipY=front?(human?.021:.057)+rand()*.095:(human?-.063:-.183)+rand()*.161
   const endX=.205*sin(a)-(front?.051:0),endZ=.058-.195*cos(a)
   const cat=human&&front&&startX>.01&&startX<.042?2:i%4===1?1:0
   strands[cat].push({a,w,high,startX,startZ,tipY,endX,endZ,front})
  }
  strands.forEach((locks,n)=>{
   if(!locks.length)return
   let geo=form('locks'+k+':'+n,()=>{
    const sides=handheld?4:5
    let g=grid(sides,locks.length*10,(u,v,i,j)=>{
     let ix=Math.min(locks.length-1,Math.floor(j/10)),f=Math.min(1,(j-ix*10)/9)
     const {a,w,high,startX,startZ,tipY,endX,endZ,front}=locks[ix]
     let radius=w*(1-f**2.5)*(.71+.39*sin(f*PI))*Math.min(1,f*10)
     let x=startX*(1-f)+endX*f+.041*sin(a)*sin(PI*f)-.025*sin(f*PI*2)+sin(3*a+f*3)*.021+.042*sin(PI*f)
     let z=startZ*(1-f)+endZ*f-.073*cos(a)*sin(PI*f)
     if(human&&front){
      z-=(.047+.017*sin(a*52))*f
      x+=.022*sin(43*a)*f*f+.018*sin(3*a+f*PI)
     }
     let y=(.249+high)*(1-f*f)-.066*(1-f)**12+tipY*f*f-.031*sin(3*a)*sin(PI*f)+.012*cos(a*5+8*f)
     // Preserve the swept crest. Stagger the part, roots and tips inside each clump.
     if(human){
      x+=.011*sin(23*a+4*f)*sin(PI*f)
      y+=.009*sin(29*a+6*f)+.013*cos(a*41)*f+.011*(1-f)
      z+=.008*sin(31*a+5*f)
      radius*=1.21-.38*f
     }
     return [x+radius*sin(u*TAU),y+radius*cos(u*TAU)*.56,z+radius*cos(u*TAU),u,f]
    })
    // Remove the seam triangles between independent strands.
    const flat=Array.from(g.index.array).filter((_,index)=>Math.floor(index/(sides*6))%10!==9)
    g.setIndex(flat);g.computeVertexNormals()
    if(human){
     const values=[]
     for(let j=0;j<g.attributes.position.count;j++){
      const row=Math.floor(j/(sides+1)),f=(row%10)/9,id=Math.floor(row/10)
      const w=(.68+.24*cos(id*14.127)+.16*sin(id*9.259))*(.51+.66*sin(f*PI)+.23*f)
      values.push(w,w,w)
     }
     g.setAttribute('color',new T.Float32BufferAttribute(values,3))
    }
    return g
   })
   const clump=piece(skull,human?veerFinish.locks[n]:n===1?surface(frost?0x898e94:0x312f38):hair,geo)
   if(human)(skull.userData.hair??=[]).push(clump)
  })
 }
 return skull
}
function boots(parent,cloth,leather,s){
 const thigh=group(parent,.153*s,1.305,.046*s),knee=group(thigh,0,-.625)
 thigh.rotation.z=s*.114
 sculpt(thigh,cloth,[[-.647,.081,.088,-.007],[-.553,.11,.121,-.017],[-.51,.117,.124],[-.457,.104,.125],[-.31,.138,.143],[-.18,.156,.169,.023],[.029,.143,.146,.03],[.087,.094,.102]],.066)
 sculpt(knee,cloth,[[-.59,.077,.077],[-.46,.074,.081],[-.26,.104,.131,.024],[-.15,.108,.12,.019],[0,.099,.101,-.008],[.056,.074,.077]],.056)
 sculpt(knee,leather,[[-.616,.088,.087],[-.47,.092,.102],[-.417,.1,.115],[-.383,.089,.095],[-.319,.107,.108],[-.282,.113,.118]],.041)
 organic(knee,leather,0,-.55,-.066,.112,.108,.21)
 organic(knee,leather,0,-.61,-.076,.119,.047,.224)
 packDetails(knee)
 return {thigh,knee,s}
}
function fingers(hand,material,s,open){
 organic(hand,material,0,-.024,0,.078,.122,.057)
 for(let i=0;i<4;i++){
  const f=group(hand,(i-1.5)*.031,-.104,-.012)
  f.rotation.z=open?(i-1.5)*.179:0
  f.rotation.x=open?.32+sin(i*3)*.12:1.12
  const len=(i==3||!i)?.048:.065
  organic(f,material,0,-len*.49,0,.019,len*.76,.021)
  organic(f,material,0,-len-.013,-.024,.015,.043,.016).rotation.x=open?.69:1.7
  f.updateMatrix()
  for(const bone of [...f.children]){bone.applyMatrix4(f.matrix);hand.add(bone)}
  hand.remove(f)
 }
 organic(hand,material,-s*.056,-.022,-.042,.026,.071,.025).rotation.z=-s*.6
 packDetails(hand)
}
let infectedSerial=0
function warrior(type){
 const boss=type==='lord',heavy=type==='guard',ranged=type==='mage'
 const root=group(scene),body=group(root),chest=group(body,0,1.32),legs=[],arms=[]
 const id=infectedSerial++,variant=id%3
 const skin=surface(ranged?0xcbe2eb:heavy||boss?0xb79f80:0xd6c197,'decay')
 const cloth=surface(boss?0x752024:ranged?0x2c4b62:heavy?0x4c4237:[0xa89061,0xb3a6a1,0x537679][variant],'decay')
 const pants=surface(0x2f2d35,'decay'),leather=surface(0x271f20),rust=surface(0x9b715b,'steel')
 const darkRed=surface(0x541f1c,'decay')
 shadow(root,1.5)
 for(let s of [-1,1])legs.push(boots(body,pants,leather,s))
 sculpt(chest,cloth,[[-.092,.284,.181],[.108,.265,.166],[.229,.23,.161],[.342,.28,.185],[.514,.355,.215,.005],[.593,.37,.205],[.667,.306,.165],[.692,.129,.114]],.087,.169)
 // A ripped open collar and loose sections of the old uniform.
 organic(chest,skin,0,.555,-.147,.145,.155,.072)
 for(let s of [-1,1]){
  organic(chest,cloth,s*.135,.565,-.194,.064,.184,.032).rotation.z=-s*.415
  for(let j=0;j<4;j++){
   let strip=organic(chest,variant===1?darkRed:leather,s*.147,.391-j*.075,-.162,.074,.012,.017)
   strip.rotation.set(.23,s*.231,s*.36+.166*sin(j*4))
  }
 }
 for(let i=0;i<4;i++)organic(chest,rust,.021,.337-i*.094,-.18,.016,.016,.012)
 for(let s of [-1,1]){
  const upper=group(chest,.359*s,.557),elbow=group(upper,0,-.405),wrist=group(elbow,0,-.41)
  organic(upper,cloth,0,-.054,0,.148,.163,.155)
  sculpt(upper,skin,[[-.45,.064,.072],[-.332,.085,.086],[-.209,.106,.097],[0,.098,.103]])
  sculpt(upper,cloth,[[-(s===1?.188:.26),.128,.122],[-.098,.138,.144],[.052,.123,.12]],.082,.124)
  sculpt(elbow,skin,[[-.452,.052,.056],[-.342,.059,.061],[-.138,.091,.104],[-.078,.096,.101],[.023,.075,.084]],.03)
  for(let j=0;j<3;j++){
   let mark=organic(elbow,darkRed,.055*s,-.149-j*.061,-.058,.027,.008,.023)
   mark.rotation.z=s*.42
  }
  fingers(wrist,skin,s,true)
  arms.push({upper,elbow,wrist,s})
 }
 organic(chest,cloth,0,.644,.005,.156,.067,.126)
 let neck=group(chest,0,.643,-.023)
 organic(neck,skin,0,.085,0,.116,.164,.118)
 let head=makeHead(neck,boss||heavy?2:ranged?3:1)
 head.position.set(0,.324,-.079);head.scale.setScalar(1.14)
 if(ranged){
  for(let s of [-1,1])halo(arms[(s+1)/2].wrist,0x23e4ff,0,-.123,0,.52)
  for(let i=-2;i<=2;i++)box(chest,0x3d737e,i*.102,.736,.18,.04,.35,.056,cone).rotation.z=-i*.29
 }
 if(heavy){
  let buckler=group(arms[0].elbow,0,-.234,-.159);arms[0].grabShield=buckler
  buckler.rotation.x=.48
  for(let j=0;j<3;j++){
   const layer=piece(buckler,j===1?leather:rust,form('shield'+j,()=>new T.CylinderGeometry([.456,.402,.126][j],[.47,.42,.138][j],.076,14)),0,-j*.05,0)
   layer.rotation.y=.13
  }
  for(let i=0;i<8;i++)organic(buckler,rust,.34*cos(i*.785),-.102,.34*sin(i*.785),.031,.017,.031)
 }
 if(boss){
  const brass=surface(0xe4aa5b,'steel'),crown=head.userData.crown=group(head)
  for(let i=0;i<10;i++){
   const a=i*TAU/10
   const spire=piece(crown,brass,cone,.167*sin(a),.218,-.167*cos(a))
   spire.scale.set(.048,.147+.106*(i%2),.047)
   organic(crown,surface(0xe74513,'steel'),.189*sin(a),.154,-.189*cos(a),.016,.021,.016)
  }
  sculpt(crown,brass,[[.121,.184,.185],[.127,.199,.199],[.135,.191,.191],[.169,.191,.191],[.176,.198,.198],[.181,.182,.182]])
  packDetails(crown)
  for(let s of [-1,1]){
   organic(chest,rust,s*.375,.58,0,.239,.209,.248)
   for(let j=0;j<3;j++)box(chest,0x985f46,s*(.282+j*.078),.776,.01,.087,.452-j*.046,.073,cone).rotation.z=-s*(.3+j*.371)
   for(let j=0;j<4;j++)organic(chest,brass,s*(.091+j*.047),.332+.062*j,-.194,.033,.045,.031)
  }
  halo(chest,0xff4f08,0,.41,-.216,.51)
 }
 for(const joint of [chest,head,...arms.flatMap(a=>[a.upper,a.elbow])])packDetails(joint)
 const scale=boss?1.61:heavy?1.16:ranged?.98:.986+.031*variant
 root.scale.set(scale*(heavy||boss?1.24:1),scale,scale)
 const max=boss?2220:heavy?354:ranged?124:145
 const e={root,body,chest,neck,head,arms,legs,seed:id*5.3,step:id*.77,p:root.position,hp:max,max,cool:.6,type,boss,heavy,ranged,stun:0,flinch:0,wind:0,attack:0,phase:1,recovery:0}
 e.grabShield=arms[0].grabShield;undeadPose(e,0,0,false,0,0)
 return e
}
function undeadPose(e,dt,time,moving,wind,slash){
 const leap=e.kind==='leap'&&wind>0?1.42*sin(PI*wind):0
 const tremor=sin(time*12+e.seed)*.041,breath=sin(time*3.72+e.seed)
 const recoil=sin(PI*e.flinch/.17)
 e.step+=dt*(moving?(e.heavy?6.8:8.3):1.18)
 const limp=sin(e.step),sway=(moving?.11:.046)*limp
 const grab=slash**.55
 e.body.position.y=e.air?1.93*sin(PI*e.air/.84):leap
 e.body.rotation.z=sway*.46+recoil*.12
 e.chest.position.y=1.273+.022*breath+(moving?.046*Math.abs(limp):0)-.088*wind
 e.chest.rotation.set(-.313+.043*breath-.43*grab+.22*wind+.32*recoil,-sway*1.7-.32*wind+.285*grab,sway)
 e.neck.rotation.set(.171+.06*breath-.11*wind+.21*recoil,.141*sin(e.step*.82),.124+.127*limp+tremor)
 e.legs.forEach(({thigh,knee,s},i)=>{
  const gait=e.step+i*PI
  thigh.rotation.x=.193+(moving?.61:.087)*sin(gait)*(s>0?.68:1)+wind*.17+grab*s*.37
  knee.rotation.x=-.357-(moving?.766:.085)*Math.max(0,cos(gait))-.16*wind
 })
 for(let {upper,elbow,wrist,s} of e.arms){
  const guard=e.heavy&&s<0
  const reach=guard?.75:e.ranged?1.15:s>0?.82:.39
  upper.rotation.set(reach-s*limp*.236+wind*(e.ranged?.69:-.59)+grab*(s>0?1.22:.85),s*(.177-.494*wind+.24*grab),s*(.303+.175*wind+.114*breath),'YXZ')
  elbow.rotation.x=(guard?.94:.428)+s*.196*limp+.292*wind-.25*grab
  wrist.rotation.set(-.51+.119*breath+grab*.39,.168*s,-s*.38+tremor)
 }
}

