const handheld=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
const T=THREE,$=id=>document.getElementById(id),scene=new T.Scene,cam=new T.PerspectiveCamera(48,1,.05,165),r=new T.WebGLRenderer({antialias:true,powerPreference:handheld?'default':'high-performance'}),{sin,cos,PI,random,hypot}=Math
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.12;r.outputColorSpace=T.SRGBColorSpace
const clamp=T.MathUtils.clamp,TAU=PI*2
document.body.prepend(r.domElement)
function texture(w,h,paint){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 paint(canvas.getContext('2d'),w,h)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 return map
}
function seeded(seed=714){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
// Sumi-e mountains, rooftops and banks of mist, painted once per viewport.
function panorama(title,index){
 const h=1080,w=Math.ceil(h*clamp(cam.aspect,.35,3)),rand=seeded()
 return texture(w,h,(c,w,h)=>{
 const moon=index==1,eclipse=index==2,jungle=index==10
 const sx=w*(cam.aspect>1?.683:.51),sy=title?319:204,sr=title?207:121
 function fill(x,y,rr,color){c.fillStyle=color;c.beginPath();c.arc(x,y,rr,0,TAU);c.fill()}
 function polygon(col,...points){
  c.fillStyle=col;c.beginPath()
  for(let [x,y] of points)c.lineTo(x,y)
  c.closePath();c.fill()
 }
 let grad=c.createLinearGradient(0,0,0,650)
 let shades=jungle?['#1a6ec4','#4faae8','#9be0f8','#e4fae0']:moon?['#090e29','#2d4577','#82cdec','#d6f6ff']:eclipse?['#170f28','#742139','#ff5825','#ffc36a']:['#502039','#cc3641','#ff753e','#ffc976']
 shades.forEach((v,i)=>grad.addColorStop(i/3,v));c.fillStyle=grad;c.fillRect(0,0,w,h)
 let glow=c.createRadialGradient(sx,sy,1,sx,sy,sr*2.4)
 glow.addColorStop(0,moon?'#c0ffff':'#fffca7');glow.addColorStop(1,moon?'#78eaff00':'#ff7e2900');fill(sx,sy,sr*2.4,glow)
 fill(sx,sy,sr,moon?'#e0ffff':'#fff3bd')
 if(eclipse)fill(sx,sy,sr-9,'#290e24')
 for(let i=0;i<38;i++){
  let x=rand()*w,y=rand()*540
  for(let j=0;j<14;j++){
   let a=x+rand()*250,b=y+rand()*19
   polygon(jungle?'#ffffff42':moon?'#84aede24':'#ffda8a26',[a-160,b],[a+170,b-2],[a+37,b-rand()*10])
  }
 }
 const ridge=jungle?['#69ad7c','#448a59','#29633c','#184226']:moon?['#6485ad','#49638c','#28355c','#151b35']:eclipse?['#a93235','#79212d','#491831','#201327']:['#ef7951','#b94344','#722443','#371933']
 for(let j=0;j<4;j++){
  let color=ridge[j],y0=(title?390:246)+j*52
  const peak=x=>y0+66*cos(x*.012+j*1.45)+28*sin(x*.023+j)+14*sin(x*.05)+6*sin(x*.13)+8*rand()-95*Math.min(1,Math.abs(x-sx)/680)
  let points=[[0,h]]
  for(let x=0;x<=w+3;x+=3){
   let y=peak(x);points.push([x,y])
   if(rand()<.42&&j>0){
    let a=rand()*j*13
    polygon(color,[x-a*.28,y+9],[x,y-a],[x+a*.28,y+9])
   }
  }
  polygon(color,...points,[w+3,h])
  if(j==2){
   for(let x of [sx-385,sx+315]){
    let y=peak(x)+48
    let height=x>sx?6:4
    for(let k=0;k<height;k++){
     let a=74-k*6
     c.fillStyle=color;c.fillRect(x-a*.54,y-49,a*1.08,65)
     for(let v=-2;v<3;v++){c.fillStyle='#ff9f57';c.fillRect(x+v*10,y-17,3,7)}
     polygon(color,[x-a,y-29],[x-a*1.2,y-49],[x-a*.82,y-40],[x-a*.43,y-51],[x,y-81],[x+a*.43,y-51],[x+a*.82,y-40],[x+a*1.2,y-49],[x+a,y-29])
     y-=48
    }
    polygon(color,[x-4,y-19],[x,y-91],[x+4,y-19])
   }
  }
  if(j<3){grad=c.createLinearGradient(0,y0-60,0,y0+106);grad.addColorStop(0,'#ffffff00');grad.addColorStop(1,moon?'#8bdaf674':'#ffbc7377');c.fillStyle=grad;c.fillRect(0,y0-60,w,280)}
 }
 for(let i=0;i<16;i++){
  let x=sx-360+rand()*460,y=130+rand()*110-(x-sx)*.18,s=5+rand()*13
  polygon('#411d2a',[x-s,y-s*.4],[x-4,y-3],[x,y],[x+s*.45,y-s*.42],[x+s,y-s*.4],[x,y+s*.21])
 }
 // Overhanging branches and individual leaves.
 function branch(x,y,a,len,level){
  let X=x+len*cos(a),Y=y+len*sin(a)
  polygon('#241123',[x,y-level*level*.63],[X,Y-level],[X,Y+level],[x,y+level*level*.63])
  if(level>1)for(let s of [-1,1])branch(X,Y,a+s*(.22+rand()*.6),len*(.57+rand()*.26),level-1)
  else for(let i=0;i<65;i++){
   let u=X+rand()*134-67,v=Y+rand()*64-32
   polygon(['#230f21','#490e22','#761427','#941924'][i%4],[u,v],[u+15,v+6],[u+5,v+11],[u-15,v+7])
  }
 }
 if(title){branch(w+22,42,PI-.1,Math.min(160,w*.09),5);branch(-22,42,.01,Math.min(265,w*.12),5)}
 const pixels=c.getImageData(0,0,w,h)
 for(let i=0;i<pixels.data.length;i+=4){let n=rand()*10-5;for(let k=0;k<3;k++)pixels.data[i+k]+=n}
 c.putImageData(pixels,0,0)
 })
}
const valley=new T.TextureLoader().load(media['valley.png'])
valley.colorSpace=T.SRGBColorSpace
let place=-1
// Change just the 3D drawing buffer. Text and controls keep native CSS sizing.
let intermediatePose=false,quality=1,slowFrames=0,fastFrames=0
function sizeBuffer(w,h,gs=window.gameSettings){
 const preset=gs?gs.graphics:(handheld?'medium':'high')
 const maxDpr=preset==='low'?1.0:preset==='medium'?1.35:2.25
 const budget=preset==='low'?600000:preset==='medium'?920000:(handheld?2240000:3200000)
 const ratio=Math.min(devicePixelRatio,maxDpr,Math.sqrt(budget/(w*h)))*quality
 r.setDrawingBufferSize(w,h,ratio)
 r.domElement.style.width=w+'px';r.domElement.style.height=h+'px'
}
function adaptQuality(dt){
 if(!handheld||dt<=0||dt>.24||state!=='play')return
 if(adaptQuality.rest>0){adaptQuality.rest-=dt;return}
 slowFrames=Math.max(0,slowFrames+(dt>.026?1:-.65))
 fastFrames=dt<.019?fastFrames+dt:0
 if(slowFrames<11&&fastFrames<4)return
 const next=clamp(quality+(slowFrames>=11?-.125:.0625),.625,1)
 slowFrames=fastFrames=0
 if(next!==quality){quality=next;sizeBuffer(innerWidth,innerHeight);adaptQuality.rest=1.5}
}
function resize(){
 let w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);cam.aspect=w/h;cam.updateProjectionMatrix()
 sizeBuffer(w,h)
 scene.background=place<0?valley:place===11?new T.Color(0x231d30):place===10?new T.Color(0x54b2ec):new T.Color(0x191223)
}
onresize=resize
scene.fog=new T.FogExp2(0xb24347,.03)
const hemi=new T.HemisphereLight(0xffe8d6,0x8d74a2,1.52),light=new T.DirectionalLight(0xffc891,2.45)
light.position.set(5,10,-7)
r.shadowMap.enabled=true
r.shadowMap.type=handheld?T.PCFShadowMap:T.PCFSoftShadowMap
light.castShadow=true
const shadowResolution=handheld?1024:2048
light.shadow.mapSize.set(shadowResolution,shadowResolution)
Object.assign(light.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:.3,far:64})
light.shadow.camera.updateProjectionMatrix()
light.shadow.normalBias=handheld?.024:.016;light.shadow.bias=-.00024;light.shadow.radius=handheld?1.2:2.0
// AAA Offline Procedural IBL Environment Map (PMREM) for crisp metallic armor, gold & weapon reflections
try{
 const pmrem=new T.PMREMGenerator(r)
 const envScene=new T.Scene()
 const envGeo=new T.SphereGeometry(20,24,16)
 const envTex=texture(256,128,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#2a3a64');g.addColorStop(.32,'#6b557a')
  g.addColorStop(.52,'#ffb870');g.addColorStop(.62,'#5c3c48');g.addColorStop(1,'#14111c')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  const sun=c.createRadialGradient(w*.7,h*.36,2,w*.7,h*.36,w*.18)
  sun.addColorStop(0,'#fff7dc');sun.addColorStop(.45,'#ffaa55aa');sun.addColorStop(1,'#ffaa5500')
  c.fillStyle=sun;c.fillRect(0,0,w,h)
  const rim=c.createRadialGradient(w*.22,h*.44,2,w*.22,h*.44,w*.16)
  rim.addColorStop(0,'#9ee8ff99');rim.addColorStop(1,'#9ee8ff00')
  c.fillStyle=rim;c.fillRect(0,0,w,h)
 })
 const envDome=new T.Mesh(envGeo,new T.MeshBasicMaterial({map:envTex,side:T.BackSide}))
 envScene.add(envDome)
 scene.environment=pmrem.fromScene(envScene,.04).texture
 envGeo.dispose();envTex.dispose();envDome.material.dispose();pmrem.dispose()
}catch(_){}
const fill=new T.DirectionalLight(0x8fd8ff,1.28)
fill.position.set(-4,5,7)
const bladeLight=new T.PointLight(0x27ccff,2.1,3.1,2)
scene.add(light.target,light,hemi,fill,bladeLight)
light.position.multiplyScalar(2.4)
const mistMap=texture(256,256,(c,w,h)=>{
 const rand=seeded()
 for(let i=0;i<290;i++){
  const x=rand()*180+38,y=rand()*168+44,sz=rand()*40+9
  let g=c.createRadialGradient(x,y,0,x,y,sz)
  g.addColorStop(0,'#ffffff38');g.addColorStop(1,'#ffffff00')
  c.fillStyle=g;c.fillRect(x-sz,y-sz,sz*2,sz*2)
 }
})
const veils=Array.from({length:handheld?6:12},(_,i)=>{
 const mat=new T.SpriteMaterial({map:mistMap,color:0xffc6a1,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false,opacity:.043})
 const sprite=put(scene,new T.Sprite(mat),(i%6-2.5)*5.3,1.03,-14+(i%4)*2.35)
 sprite.scale.set(18,3.8,1);return sprite
})
// AAA Atmospheric Floating Golden Embers / Dust Motes (single Points draw call)
const arenaEmbers=(()=>{
 const count=handheld?56:144
 const pos=new Float32Array(count*3),seed=new Float32Array(count)
 const rand=seeded(9137)
 for(let i=0;i<count;i++){
  pos[i*3]=(rand()-.5)*32
  pos[i*3+1]=.25+rand()*7.2
  pos[i*3+2]=(rand()-.5)*32
  seed[i]=rand()*TAU
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(pos,3))
 const mat=new T.PointsMaterial({
  map:mistMap,color:0xffcf7a,size:handheld?.28:.24,transparent:true,opacity:.48,
  blending:T.AdditiveBlending,depthWrite:false,sizeAttenuation:true
 })
 const pts=new T.Points(geo,mat)
 pts.frustumCulled=false
 scene.add(pts)
 return {pts,geo,seed,count,lastT:0}
})()
function detailLight(time){
 if(arenaEmbers&&typeof hero!=='undefined'){
  const dtE=clamp(time-arenaEmbers.lastT,0,.06);arenaEmbers.lastT=time
  const attr=arenaEmbers.geo.attributes.position
  const cx=hero.p.x,cz=hero.p.z
  for(let i=0;i<arenaEmbers.count;i++){
   let x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i)
   const ph=arenaEmbers.seed[i]
   y+=dtE*(.34+.18*sin(ph))
   x+=dtE*.22*sin(time*.75+ph)
   z+=dtE*.18*cos(time*.62+ph)
   if(y>7.6){y=.25;x=cx+(sin(ph*3.1+time)*15);z=cz+(cos(ph*2.7+time)*15)}
   if(x-cx>17)x-=34;else if(x-cx<-17)x+=34
   if(z-cz>17)z-=34;else if(z-cz<-17)z+=34
   attr.setXYZ(i,x,y,z)
  }
  attr.needsUpdate=true
 }
 const speed=clamp(run+.41*sprint+(dash>0?.74:0),0,1)
 const locks=hero.head.userData.hair
 if(locks)for(let i=0;i<locks.length;i++){
  const a=time*4.6-i*1.08
  locks[i].rotation.x=.024*sin(a)+speed*(.076+.032*sin(2.3*a))
  locks[i].rotation.z=.023*cos(a*.84)+.036*sin(hero.chest.rotation.y)*speed
 }
 const sx=place<0?0:hero.p.x,sz=place<0?0:hero.p.z-4
 // Quantize translations in the light's image plane to stabilize shadow edges.
 const texel=36/light.shadow.mapSize.x
 const u=Math.round((-.81373347*sx-.58123819*sz)/texel)*texel
 const v=Math.round((-.440479*sx+.616671*sz)/texel)*texel
 const x=-.81373347*u-.58123819*v/.75778,z=-.58123819*u+.81373347*v/.75778
 light.target.position.set(x,0,z);light.position.set(x+12,24,z-16.8)
 bladeLight.position.copy(hero.tip.getWorldPosition(new V)).lerp(hero.right.hand.getWorldPosition(new V),.54)
 bladeLight.intensity=hero.blade.parent!==hero.right.hand?0:swing>0?4.6:arsenal.held?1.88:.55
 windArt?.lighting()
 for(let i=0;i<veils.length;i++){
  let o=veils[i];o.position.x=(i%6-2.5)*5.3+sin(time*.12+i*8)*4
  o.position.y=.46+.32*sin(time*.35+i)
 }
}

const cube=new T.BoxGeometry,rock=new T.DodecahedronGeometry(1),cone=new T.ConeGeometry(1,1,6),mats={}
function put(p,o,x,y,z){p.add(o);o.position.set(x,y,z);return o}
function group(p,x=0,y=0,z=0){return put(p,new T.Group,x,y,z)}
function box(p,c,x,y,z,a,b,d,geo=cube){
 let mat=mats[c]??=(typeof c=='string'?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,flatShading:true}))
 let o=put(p,new T.Mesh(geo,mat),x,y,z);o.scale.set(a,b,d);return o
}
const dark=0x201727,red=0x99221a,gold=0xfba33b,lit='#ffde7a'
const disk=new T.PlaneGeometry(1,1)
const haze=texture(128,128,c=>{
 let g=c.createRadialGradient(64,64,0,64,64,64)
 for(let [x,a] of [[0,1],[.15,.65],[.45,.22],[1,0]])g.addColorStop(x,'rgba(255,255,255,'+a+')')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
const haloMats={}
function halo(p,color,x,y,z,size){
 const mat=haloMats[color]??=new T.SpriteMaterial({color,map:haze,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false})
 const sprite=put(p,new T.Sprite(mat),x,y,z);sprite.scale.setScalar(size);return sprite
}
function shadow(root,size){
 let o=put(root,new T.Mesh(disk,shade),0,.026,0)
 o.rotation.x=-PI/2;o.scale.set(size*2.2,size*1.6,1)
}
// Dense contact core, fading to an elliptical ambient penumbra.
const contactMask=texture(128,128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 for(const [at,a] of [[0,1],[.14,.91],[.27,.62],[.53,.21],[.81,.055],[1,0]])
  g.addColorStop(at,'rgba(255,255,255,'+a+')')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
const shade=new T.MeshBasicMaterial({map:contactMask,color:0x130e19,transparent:true,opacity:.82,depthWrite:false})
function paving(zone){
 const rand=seeded(),ice=zone==1,lava=zone==2
 let map=texture(1536,1536,(c,w,h)=>{
 c.fillStyle=ice?'#081328':lava?'#fe5821':'#2d1c30';c.fillRect(0,0,w,h)
 let cw=ice?384:96,ch=ice?32:72
 for(let j=0;j<h;j+=ch){
  for(let i=-(j/ch%2)*cw*.5;i<w;i+=cw){
   let n=rand(),g=c.createLinearGradient(i,j,i+cw,j+ch)
   g.addColorStop(0,ice?'#394963':lava?'#473043':'#846165')
   g.addColorStop(1,ice?'#273454':lava?'#332535':'#614755')
   c.fillStyle=g;c.fillRect(i+1,j+1,cw-1.8,ch-1.8)
   c.fillStyle='rgba(19,9,27,'+n*.27+')';c.fillRect(i+1,j+1,cw-1.8,ch-1.8)
   c.fillStyle='#ffffff29';c.fillRect(i+1,j+1,cw-1,1.5)
   for(let k=0;k<(ice?35:22);k++){
    c.fillStyle=rand()<.5?'#060b1c28':'#fff4ca15'
    c.fillRect(i+rand()*cw,j+rand()*ch,rand()*(ice?100:9),rand()*2)
   }
  }
 }
 if(zone>=0){
  c.save();c.translate(w/2,h/2)
  c.strokeStyle=ice?'#afefff52':lava?'#ffad4c8c':'#ffd48e59';c.lineWidth=3
  for(let rad of [102,109,281,302,310,562,571]){c.beginPath();c.arc(0,0,rad,0,TAU);c.stroke()}
  for(let i=0;i<16;i++){
   c.rotate(PI/8)
   c.beginPath();c.moveTo(0,111);c.lineTo(49,186);c.lineTo(0,278);c.lineTo(-49,186);c.closePath();c.stroke()
   c.fillStyle=c.strokeStyle;c.fillRect(-20,286,40,10)
  }
  c.restore()
 }
 let grad=c.createRadialGradient(w*.5,h*.45,0,w*.5,h*.45,w*.58)
 grad.addColorStop(0,ice?'#95efff30':'#ff996026');grad.addColorStop(1,'#0d0918aa')
 c.fillStyle=grad;c.fillRect(0,0,w,h)
 let pixels=c.getImageData(0,0,w,h)
 for(let i=0;i<pixels.data.length;i+=4){let a=(rand()-.5)*19;for(let k=0;k<3;k++)pixels.data[i+k]+=a}
 c.putImageData(pixels,0,0)
 })
 map.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy())
 return map
}
const grain=texture(512,512,(c,w,h)=>{
 const rand=seeded()
 c.fillStyle='#ececec';c.fillRect(0,0,w,h)
 for(let i=0;i<4800;i++){
  let x=rand()*w,y=rand()*h,size=rand()**4*62+1
  c.fillStyle=i%2?'#0c081021':'#f5f6ff22'
  c.beginPath();c.ellipse(x,y,size,size*.43,rand()*TAU,0,TAU);c.fill()
 }
 let data=c.getImageData(0,0,w,h)
 for(let i=0;i<data.data.length;i+=4){
  let n=(rand()-.5)*46
  for(let k=0;k<3;k++)data.data[i+k]+=n
 }
 c.putImageData(data,0,0)
})
grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(5,5)

// Original periodic stone microrelief. One shared 256² tile, no network or
// per-frame work. Convert a wrapped height field to tangent-space normals.
const stoneNormals=(()=>{
 const n=256,rng=seeded(21073),h=new Float32Array(n*n)
 for(let cells=8;cells<=256;cells*=2){
  const lattice=Float32Array.from({length:cells*cells},()=>rng()-.5)
  const get=(x,y)=>lattice[(y%cells)*cells+x%cells]
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=x*cells/n,v=y*cells/n,i=u|0,j=v|0,m=T.MathUtils.lerp
   h[y*n+x]+=m(m(get(i,j),get(i+1,j),u-i),m(get(i,j+1),get(i+1,j+1),u-i),v-j)*Math.pow(8/cells,.68)
  }
 }
 const rgba=new Uint8Array(n*n*4)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x,a=3*(h[y*n+(x+255)%n]-h[y*n+(x+1)%n]),b=3*(h[(y+255)%n*n+x]-h[(y+1)%n*n+x])
  const k=127/Math.sqrt(1+a*a+b*b)
  rgba.set([128+a*k,128+b*k,128+k,255],i*4)
 }
 const map=new T.DataTexture(rgba,n,n)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy());map.needsUpdate=true
 return map
})()
function finishCourt(index){
 const floor=ground.material
 if(floor.isMeshStandardMaterial&&!floor.normalMap){
  stoneNormals.repeat.set(Math.max(2,ground.scale.x/5),Math.max(2,ground.scale.y/5))
  floor.normalMap=stoneNormals
  floor.normalScale.setScalar(index===5?.19:index===1?.26:index===10?.33:.43)
  if(!floor.roughnessMap)floor.roughnessMap=grain
  floor.needsUpdate=true
 }
 // Keep the local key and weather controllers. Cool the darkest bounce
 // and gently separate the skyline from the combat plane.
 const cold=index===1||index===7
 hemi.groundColor.lerp(new T.Color(cold?0x526583:0x795654),.32)
 fill.color.lerp(new T.Color(cold?0xc9e3ff:0xd2daff),.23)
 hemi.intensity*=1.055
 scene.fog.color.lerp(hemi.color,.055)
 scene.fog.density*=.94
}

// High only. Extract highlights from the resolved framebuffer once,
// accumulate at quarter resolution, then composite a soft single halo.
// Neither UI nor menus are drawn into the capture.
const highlightPass=(()=>{
 let screen,small,w=0,h=0,extract,spread,quad,plane,camera2
 const zero=new T.Vector2()
 function release(){
  if(screen){screen.dispose();small.dispose();screen=small=null}
 }
 function init(){
  plane=new T.Scene();camera2=new T.Camera()
  const vertexShader='varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
  const pass=(frag,blend)=>new T.ShaderMaterial({vertexShader,uniforms:{src:{value:null},px:{value:new T.Vector2()}},
   depthWrite:false,depthTest:false,toneMapped:false,transparent:blend,
   blending:blend?T.AdditiveBlending:T.NoBlending,
   fragmentShader:'varying vec2 v; uniform sampler2D src; uniform vec2 px;'+frag})
  extract=pass(`
   void main(){
    vec3 c=(texture2D(src,v+px).rgb+texture2D(src,v-px).rgb+
     texture2D(src,v+vec2(px.x,-px.y)).rgb+texture2D(src,v+vec2(-px.x,px.y)).rgb)*.25;
    float l=dot(c,vec3(.32,.55,.13));
    gl_FragColor=vec4(c*smoothstep(.72,.98,l),1.);
   }`,false)
  spread=pass(`
   void main(){
    vec3 s=texture2D(src,v).rgb*2.;
    s+=texture2D(src,v+px).rgb+texture2D(src,v-px).rgb;
    s+=texture2D(src,v+vec2(px.x,-px.y)).rgb+texture2D(src,v+vec2(-px.x,px.y)).rgb;
    s+=texture2D(src,v+vec2(px.x*2.,0.)).rgb+texture2D(src,v-vec2(px.x*2.,0.)).rgb;
    s+=texture2D(src,v+vec2(0.,px.y*2.)).rgb+texture2D(src,v-vec2(0.,px.y*2.)).rgb;
    gl_FragColor=vec4(s*.016,1.);
   }`,true)
  quad=new T.Mesh(new T.PlaneGeometry(2,2),extract);quad.frustumCulled=false;plane.add(quad)
 }
 return function highlights(){
  if(window.gameSettings?.graphics!=='high'||quality<.86){release();return}
  if(!quad)init()
  if(!screen||w!==r.domElement.width||h!==r.domElement.height){
   release();w=r.domElement.width;h=r.domElement.height
   screen=new T.FramebufferTexture(w,h);screen.magFilter=screen.minFilter=T.LinearFilter
   small=new T.WebGLRenderTarget(Math.max(1,w>>2),Math.max(1,h>>2),{depthBuffer:false})
   extract.uniforms.src.value=screen;extract.uniforms.px.value.set(1/w,1/h)
   spread.uniforms.src.value=small.texture;spread.uniforms.px.value.set(5/w,5/h)
  }
  const clear=r.autoClear
  try{
   r.copyFramebufferToTexture(zero,screen)
   r.autoClear=false;quad.material=extract;r.setRenderTarget(small);r.render(plane,camera2)
   r.setRenderTarget(null);quad.material=spread;r.render(plane,camera2)
  }finally{r.setRenderTarget(null);r.autoClear=clear}
 }
})()

let stage,ground,limit,flakes,particles=[],lamps=[]
function loadStage(index){
 if(place==index&&stage)return
 place=index;resize()
 if(stage){
  stage.userData.sky?.material.dispose()
  stage.traverse(o=>{if(o.isInstancedMesh)o.dispose()})
  stage.userData.sky?.material?.map?.dispose?.()
  const trees=stage.userData.trees
  if(trees){trees.geometry.dispose();trees.material.dispose()}
  const terr=stage.userData.surroundingTerrain
  if(terr){terr.geometry.dispose();terr.material.dispose()}
  for(const tex of stage.userData.stoneTextures||[ground?.material?.map])tex?.dispose?.()
  for(const mat of stage.userData.ventMaterials||[])mat.dispose()
  stage.userData.glow.dispose();ground.material.dispose();scene.remove(stage)
 }
 const ice=index==1,lava=index>=2,title=index<0,rand=seeded(index+73)
 stage=group(scene);let land=new T.Group
 const [width,depth]=courts[index]||[30,30]
 limit=title?10.6:width/2-1.1
 reach=title?10.4:depth/2-1.1
 const front=-reach-1
 scene.fog.color.set(ice?0x315778:lava?0x853232:0x754045);scene.fog.density=title?.025:.019
 veils.forEach(o=>o.material.opacity=.043)
 veils.forEach(o=>o.material.color.set(ice?0x94beff:lava?0xff8268:0xffceaf))
 hemi.color.set(ice?0xb0ddff:0xbcc5e8);hemi.intensity=1.17
 fill.color.set(ice?0xc9e2ff:0xc1ddff);fill.intensity=1.42
 light.color.set(ice?0x7ceaff:lava?0xff7845:0xffaf64);light.intensity=ice?3.2:4.24
 ground=put(stage,new T.Mesh(disk,title?new T.MeshStandardMaterial({map:paving(index),bumpMap:grain,bumpScale:.042,roughnessMap:grain,roughness:.71,metalness:.31,color:0xa8b2bf}):index===11?bossRankStage.floor():index===10?nagaWorld.floor():index===9?bloodWorld.floor():index>=7?stoneFloor(1):index>=5?heaven.floor():stoneFloor(index>=3?2:index)),0,0,0)
 ground.receiveShadow=true;ground.rotation.x=-PI/2;ground.scale.set(width,depth,1)
 const edge=limit+1,flame=ice?'#aafaff':'#fff3a0',fire=ice?'#258dff':'#ff4f0b'
 lamps=[]
 const glowMaterial=new T.MeshBasicMaterial({map:haze,color:fire,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.5})
 stage.userData.glow=glowMaterial
 function lantern(x,y,z,tall=false){
  let size=tall?1.4:1
  box(land,dark,x,y*.5,z,.168,y,.168)
  box(land,0x413244,x,.17,z,.59,.34,.59)
  box(land,fire,x,y,z,.43*size,.9*size,.43*size)
  box(land,flame,x,y,z,.438*size,.71*size,.44*size)
  for(let s of [-1,1]){
   box(land,dark,x,y+s*.48*size,z,.68*size,.09,.68*size)
   box(land,dark,x+s*.204*size,y,z+.22*size,.046,.95*size,.04)
  }
  box(land,dark,x,y+.715*size,z,.69*size,.4*size,.69*size,cone)
  lamps.push(halo(stage,fire,x,y,z+.34,3.9))
  const glow=put(stage,new T.Mesh(disk,glowMaterial),x,.018,z)
  glow.rotation.x=-PI/2;glow.scale.set(5,6,1)
 }
 if(index===11)bossRankStage.build(land,rand)
 else if(index===10)nagaWorld.build(land,rand)
 else if(index===9)bloodWorld.build(land,rand)
 else if(index>=7)kaal.build(land,rand)
 else if(index===6)fort.build(land,rand)
 else if(index===5)heaven.build(land,rand)
 else if(index===4)valleyScene.build(land,rand)
 else if(index===3)abyss.build(land,rand)
 else{
 for(let s of [-1,1]){
  let x=edge*s
  if(!ice&&!lava){
   for(let j=0;j<48;j++){
    let height=rand()*2.4+.8
    box(land,0x261e22,s*(edge+3+rand()*4),-.64,rand()*depth-depth/2,rand()*2+1,height,2.6,rock)
   }
  }
  for(let i=front+1;i<=reach+1;i+=3){
   box(land,ice?0x23253a:red,x,.64,i,.26,1.35,.26)
   box(land,gold,x,1.37,i,.31,.13,.31)
   for(let y of [.39,.95])box(land,lava?dark:red,x,y,i,.145,.145,3)
   if(Math.round(i-front-1)%6==0)lantern(x,1.91,i)
  }
  for(let j=0;j<1150;j++){
   let xx=s*(edge-(rand()**3)*edge),z=(rand()-.5)*(depth-2)
   box(land,ice?0xaddbfe:[0xc52e23,0xf78123,0xffb030][j%3],xx,.017,z,.122,.009,.065).rotation.y=j
   if(!ice){
    let height=rand()*(title?1.33:.83)
    box(land,lava?0xaa3024:0xe39545,x+s*rand()*3,height*.31,z,.05,height,.032,cone).rotation.z=.48*sin(j*.4)
   }
  }
  for(let j=0;j<26;j++){
   let xx=(edge+1.8+rand()*7)*s,z=(rand()-.54)*depth
   if(ice){
    for(let k=0;k<4;k++){
     let X=xx+rand()*2
     let bamboo=box(land,[0x163e4b,0x235b69,0x15243d][k%3],X,4,z,.098,12,.098)
     bamboo.rotation.z=sin(j+k)*.22
     for(let i=0;i<5;i++)box(land,0x235166,X+rand(),rand()*8,z,.83,.082,.22,rock).rotation.z=sin(i*j)*.67
    }
   }else if(lava){
    box(land,0x291729,xx,2,z,rand()*2+1,rand()*6+2,1.7,rock)
    box(land,'#ff5c18',xx,rand()*4,z,1.6,.082,1.75,rock)
   }
  }
  for(let z of [front,front-4,front-8])lantern(s*4.6,1.56,z,true)
  if(!title){
   for(let j=0;j<(edge-5)/1.47;j++){
    let X=s*(6+j*1.47)
    box(land,dark,X,1.38,front,.36,2.88,.36)
    for(let y of [.61,2.3])box(land,red,X,y,front,1.52,.19,.19)
    if(j%2)box(land,lava?red:dark,X,3.1,front,.93,3,.082)
   }
  }
 }
 if(!title){
  for(let i=0;i<18;i++)box(land,ice?0x233655:0x553e4c,0,-.16+i*.139,front-i*.61,10,.28,.62)
  for(let z of [front,front-7]){
   let wood=ice?0x25263c:red
   for(let s of [-1,1]){
    box(land,wood,s*3.63,3.6,z,.57,7.4,.64).rotation.z=s*.052
    for(let y of [1.2,4.97,6.44])box(land,gold,s*(3.83-y*.052),y,z,.65,.13,.68)
    box(land,dark,s*3.79,.72,z,.8,1.5,.82)
   }
   for(let [y,w,c] of [[5.45,10,wood],[6.95,11,wood],[7.37,12,dark]])box(land,c,0,y,z,w,.43,.8)
   box(land,dark,0,6.25,z+.4,1,1.66,.21);box(land,gold,0,6.2,z+.56,.54,.54,.1).rotation.z=.785
  }
 }
 if(!title)landscape(land,ice,lava,edge,lantern,rand)
 if(ice)box(land,'#233b61',0,-1.4,0,80,.08,80)
 }
 if(index>=0&&index<5){
  const first=land.children.length
  horizon(land,index,rand)
  if(index<3)for(const o of land.children.slice(first))o.userData.earlyBackdrop=true
 }
 // Nagin Van builds its own banks and ridges. The generic plinth would cover its river and trail.
 if(index!==5&&index!==10&&index!==11){
  const isDwarpal=index===3,isSnow=index===1,isBlood=index===9,isMount=index===7||index===8
  const isLavaStage=index===2||index===4||index===6
  const terrColor=isSnow?0x6889a8:isDwarpal?0x22182a:isBlood?0x381720:isMount?0x353342:isLavaStage?0x351d23:0x44302f
  const ridgeColor=isSnow?0x9ec0de:isDwarpal?0x3c273d:isBlood?0x5e252e:isMount?0x58556b:isLavaStage?0x5c2e2c:0x6d4a3f
  const valleyColor=isSnow?0x293b52:isDwarpal?0x0d0912:isBlood?0x18090e:isMount?0x191822:isLavaStage?0x190d11:0x1e1519
  const plinthColor=isSnow?0x31455e:isDwarpal?0x181320:isBlood?0x241016:isMount?0x23222d:isLavaStage?0x25161c:0x2c2024
  const rockColor=isSnow?0x4c6887:isDwarpal?0x2c1e30:isBlood?0x421b25:isMount?0x403e4f:isLavaStage?0x3d2228:0x3f2d2e
  const hw=isDwarpal?13.2:width/2,hd=isDwarpal?12.4:depth/2,cz=isDwarpal?-2:0
  // 280x280 high-detail vertex-colored terrain apron seamlessly connecting courtyard edges to distant mountains.
  const early=index>=0&&index<3
  const tSeg=early?(handheld?76:100):(handheld?56:80),tGeo=new T.PlaneGeometry(280,280,tSeg,tSeg)
  tGeo.rotateX(-PI/2)
  const pos=tGeo.attributes.position
  const colArr=new Float32Array(pos.count*3)
  const cLow=new T.Color(valleyColor),cMid=new T.Color(terrColor),cHi=new T.Color(ridgeColor),cTmp=new T.Color()
  const terrainNoise=earlyChapterScenery.field(281+index)
  if(early){const palette=earlyChapterScenery.themes[index].ridge;cLow.set(palette[0]);cMid.set(palette[1]);cHi.set(palette[2])}
  for(let i=0;i<pos.count;i++){
   const vx=pos.getX(i),vz=pos.getZ(i)
   const dx=Math.max(0,Math.abs(vx)-hw),dz=Math.max(0,Math.abs(vz-cz)-hd)
   const distOut=hypot(dx,dz)
   let y=isDwarpal?-3.05:-2.6
   if(distOut>.05){
    const rim=clamp((distOut-.05)/4.2,0,1)
    const hill=clamp((distOut-5.5)/32,0,1)
    const wave=sin(vx*.075+index*1.7)*cos(vz*.068-index*.9)*2.4+sin((vx+vz)*.042)*2.8+cos(vx*.14-vz*.11)*.95
    if(isDwarpal){
     // Keep Narak ka Dwar gate & black tunnel corridor (x in [-12,12], z in [-42,-10]) completely clear below floor!
     const inGateCorridor=Math.abs(vx)<12.5&&vz<-10&&vz>-42
     if(inGateCorridor){
      y=-3.08
     }else{
      const canyonOut=Math.max(0,hypot(Math.max(0,Math.abs(vx)-22),Math.max(0,Math.abs(vz-6)-34)))
      const cliff=clamp(canyonOut/18,0,1)
      y=-2.88+cliff*(7.8+Math.abs(wave)*1.7)+rim*.12
     }
    }else{
     const inFrontGate=Math.abs(vx)<7.5&&vz<-hd&&vz>-hd-20
     const baseEdge=isSnow?-.32:-.24
     y=inFrontGate?-1.45:(-2.4*(1-rim)+baseEdge*rim+hill*(7.2+wave*1.45)+rim*sin(vx*.28)*cos(vz*.24)*.32)
    }
   }
   if((early||index>=4)&&distOut>5&&!(Math.abs(vx)<8&&Math.abs(vz)>hd&&Math.abs(vz)<hd+22)){
    const rise=earlyChapterScenery.smooth((distOut-5)/17)
    y+=rise*((terrainNoise(vx*.14,vz*.14)-.45)*6+(terrainNoise(vx*.36,vz*.31)-.5)*2.8)
   }
   pos.setY(i,y)
   const hNorm=clamp((y+3.0)/11.5,0,1)
   if(hNorm<.45)cTmp.copy(cLow).lerp(cMid,hNorm/.45)
   else cTmp.copy(cMid).lerp(cHi,(hNorm-.45)/.55)
   cTmp.multiplyScalar(.76+.45*terrainNoise(vx*.19,vz*.19)+.13*terrainNoise(vx*.52,vz*.52))
   colArr[i*3]=cTmp.r;colArr[i*3+1]=cTmp.g;colArr[i*3+2]=cTmp.b
  }
  tGeo.setAttribute('color',new T.BufferAttribute(colArr,3))
  tGeo.computeVertexNormals()
  const tMat=new T.MeshStandardMaterial({
   vertexColors:true,roughness:.88,metalness:.08,
   bumpMap:grain,bumpScale:.11,roughnessMap:grain
  })
  const tMesh=new T.Mesh(tGeo,tMat)
  tMesh.receiveShadow=true
  stage.add(tMesh)
  stage.userData.surroundingTerrain=tMesh
  // Solid beveled stone foundation plinth directly under courtyard perimeter (eliminates floating-slab edge)
  if(!isDwarpal){
   box(land,plinthColor,0,-2.22,cz,width+.75,4.4,depth+.75)
   box(land,rockColor,0,-.22,cz,width+1.45,.48,depth+1.45)
  }else{
   // Extra dark obsidian canyon walls & rocky ledges around Dwarpal arena & bridge flanks (never blocking gate!)
   for(let s of [-1,1]){
    box(land,plinthColor,s*29,1.2,6,14,10,92)
    for(let k=0;k<18;k++){
     const kz=-24+k*3.8,kx=s*(14.4+(k%3)*2.1)
     box(land,rockColor,kx,-1.3+(k%4)*.45,kz,3.2+(k%3),3.6+(k%4)*.9,3.4,rock)
    }
   }
  }
  // Grounded perimeter boulders & rocky outcrops along courtyard sides & ends (strictly clear of all gates & bridges)
  const rSeed=seeded(8123+index)
  for(let i=0;i<76;i++){
   const sideShot=i<56
   const s=i%2?1:-1
   let rx,rz
   if(sideShot){
    rx=s*(hw+1.1+rSeed()*11.5)
    rz=cz+(rSeed()-.5)*(depth+14)
   }else{
    rx=(rSeed()-.5)*(width+18)
    rz=cz+s*(hd+1.8+rSeed()*10.5)
   }
   // Keep central front/back gate corridors completely unobstructed on every stage
   if(Math.abs(rx)<9.2&&(rz<cz-hd+2||rz>cz+hd-2))continue
   // Extra clearance for Dwarpal Ash Bridge & Narak ka Dwar entrance tunnel
   if(isDwarpal&&((Math.abs(rx)<13.5&&rz>8&&rz<28)||(Math.abs(rx)<13.0&&rz<-9.5)))continue
   const rw=1.4+rSeed()*3.4,rh=.9+rSeed()*2.6,rd=1.4+rSeed()*3.2
   const ry=isDwarpal?-2.1+rh*.35:-.55+rh*.32
   const b=box(land,rockColor,rx,ry,rz,rw,rh,rd,rock)
   b.rotation.set((rSeed()-.5)*.28,rSeed()*PI,(rSeed()-.5)*.28)
  }
 }
 if(index>=0){
  const cold=index===1||index===7
  hemi.groundColor.set(index===10?0x3d7335:cold?0x706d87:index>=2&&index<=4||index===9?0xa95144:0xa07e73)
  fill.position.set(-5.7,3.8,6.3);fill.intensity*=1.07
  const floor=ground.material
 if(floor.map)floor.map.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy())
 if(floor.bumpMap)floor.bumpScale=Math.max(floor.bumpScale||0,.068)
 if(floor.isMeshStandardMaterial){floor.roughness=Math.max(.58,floor.roughness);floor.metalness=Math.min(.22,floor.metalness)}
  // Seeded basalt chips and fallen chips at the extreme edges only, batched with the scenery.
  const scatter=seeded(4991+index),cap=index===9?104:48
  if(index!==5&&index!==11)for(let i=0;i<cap;i++){
   const s=i%2?1:-1,r=.056+.185*scatter()**3,z=(scatter()-.5)*depth*.92
   if(index===7&&z>7||index===6&&z>9)continue
   const chip=box(land,cold?0x415369:index===6?0x986045:0x382937,s*(limit+.41+scatter()*.44),r*.14,z,r*1.53,r*.68,r,rock)
   chip.rotation.set(.15,scatter()*PI,.27)
  }
 }else hemi.groundColor.set(0xa083ad)
 stage.userData.cameraBlocks=index<0?[]:shotSafety.build(index===9?land.children.filter(o=>!o.userData.wall):land.children)
 const batches={}
 for(let o of land.children){if(index>=0&&index<3&&o.userData.earlyBackdrop)continue;o.updateMatrix();(batches[o.geometry.id+'-'+o.material.id+(o.userData.bank||o.userData.wall||'')]??=[]).push(o)}
 for(let arr of Object.values(batches)){
  let o=new T.InstancedMesh(arr[0].geometry,arr[0].material,arr.length)
  arr.forEach((v,i)=>o.setMatrixAt(i,v.matrix))
  if(arr.length<300&&o.material.isMeshStandardMaterial){
   o.castShadow=o.receiveShadow=true
   if(o.material.map!==grain){o.material.map=grain;o.material.needsUpdate=true}
  }
  if(arr[0].userData.wall)o.userData.wall=arr[0].userData.wall
  if(arr[0].userData.bank)heaven.banks[arr[0].userData.bank].push(o)
  stage.add(o)
 }
 if(index>=0&&index<3){earlyChapterScenery.build(index,width,depth);eaveDetails(index)}
 if(index>=0&&index!==10)earlyChapterScenery.accents(index)
 if(index>=0)finishCourt(index)
 flakes=new T.InstancedMesh(rock,mats[flame]??new T.MeshBasicMaterial({color:flame}),240)
 flakes.material=index===11?(mats['#ffd2a0']??=new T.MeshBasicMaterial({color:0xffd2a0})):index===10?(mats['#4dffaa']??=new T.MeshBasicMaterial({color:0x4dffaa})):index===9?(mats['#ff7042']??=new T.MeshBasicMaterial({color:0xff7042})):index>=5?(mats['#ffdb78']??=new T.MeshBasicMaterial({color:0xffdb78})):ice?mats[flame]:mats[fire]
 flakes.frustumCulled=false;stage.add(flakes)
 particles=Array.from({length:index===3?88:index>=7?32:index===6?38:index===5?72:240},()=>[rand()*32-16,rand()*9,(rand()-.5)*depth,rand()*.045+.011])
 if(index>=5)flakes.count=particles.length
 if(index===3){
  flakes.count=particles.length
  flakes.material=mats[0x777483]||mats[fire]
  for(const p of particles)p[0]=Math.sign(p[0])*(9.5+rand()*6)
 }
}
const dummy=new T.Object3D
function breeze(dt,t){
 if(stage?.userData.lavaFlow)stage.userData.lavaFlow.offset.y=t*.091
 if(place>=0&&stage.userData.earlyChapterWind)stage.userData.earlyChapterWind.value=t
 if(place===9)bloodWorld.weather()
 if(place===11)bossRankStage.weather(dt,t)
 else if(place===10)nagaWorld.weather()
 else if(place>=7)kaal.weather()
 if(place===5)heaven.animate()
 if(place===4)valleyScene.animate()
 if(stage.userData.sky)stage.userData.sky.position.copy(cam.position)
 particles.forEach((p,i)=>{
  p[0]+=dt*(.77+sin(i)*.49);p[1]+=dt*(place>=2?1.42:-.77)
  if(p[1]<0||p[1]>9){p[0]=random()*32-16;p[1]=place>=2?0:9}
  if(place===3&&Math.abs(p[0])<9.3)p[0]=-15
  dummy.position.set(p[0],p[1],p[2]);dummy.rotation.set(i+t*3,i,t*2)
  dummy.scale.set(p[3]*(place==1?1:2),p[3],.014);dummy.updateMatrix();flakes.setMatrixAt(i,dummy.matrix)
 })
 flakes.instanceMatrix.needsUpdate=true
 lamps.forEach((lamp,i)=>lamp.scale.setScalar(3.9+.21*sin(t*6+i)))
}

// Dimensions include a one metre strip for the railings on each side.
const courts=[[34,46],[22,58],[32,40],[26,46],[32,40],[34,34],[32,42],[32,48],[32,48],[48,90],[56,106],[26,20]]
let reach=10.4
const floorLoader=new T.TextureLoader()
function stoneFloor(index){
 const abyssFloor=place===3
 const material=new T.MeshStandardMaterial({color:[0x514548,0x54657a,0x3d2a34][index],roughness:.65,metalness:.22})
 const map=floorLoader.load(media['court'+index+'.jpg'],texture=>{
  material.map=texture;material.color.setHex(abyssFloor?0x799dc5:0xbfc5cf);material.needsUpdate=true
 })
 const relief=floorLoader.load(media['relief'+index+'.jpg'],texture=>{
  material.bumpMap=material.roughnessMap=texture
  material.bumpScale=.057;material.roughness=1;material.needsUpdate=true
 })
 stage.userData.stoneTextures=[map,relief]
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=relief.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy())
 return material
}
// Batch the branches and leaves into one reusable crown.
function grove(ice,lava,edge,rand){
 const pts=[],cols=[],tint=new T.Color()
 function tri(a,b,c,color,brightness){
  tint.setHex(color).multiplyScalar(brightness)
  for(let v of [a,b,c]){pts.push(...v);cols.push(tint.r,tint.g,tint.b)}
 }
 const palette=ice?[0x34586c,0x7398ae,0xdceefe]:lava?[0x24141f,0x74251b,0xbc3916]:[0x8a1811,0xdf461a,0xff9228]
 function branch(x,y,z,angle,length,level){
  let radial=length*(level==4?.12:.52+rand()*.39)
  let X=x+cos(angle)*radial,Y=y+length*(level==4?1:.26+rand()*.67),Z=z+sin(angle)*radial
  let radius=.021*level*level+.026
  for(let i=0;i<5;i++){
   let point=(a,top)=>[(top?X:x)+cos(a)*radius*(top?.62:1),top?Y:y,(top?Z:z)+sin(a)*radius*(top?.62:1)]
   let a=i*TAU/5,b=(i+1)*TAU/5
   tri(point(a,0),point(b,0),point(a,1),0x392728,1)
   tri(point(a,1),point(b,0),point(b,1),0x392728,1)
  }
  if(level>1){
   for(let j=0;j<3;j++)branch(X,Y,Z,angle+j*2.1+rand()-.5,length*(.6+rand()*.28),level-1)
  }else{
   for(let j=0;j<(handheld?46:104);j++){
    let a=rand()*TAU,d=rand()**.55*1.45,xx=X+d*cos(a),zz=Z+d*sin(a),h=Y+rand()*.92-d*.34
    let r=(.08+rand()*.31)*(handheld?1.41:1),dx=cos(j)*r,dz=sin(j)*r
    tri([xx-dx,h,zz-dz],[xx+dx,h+.1,zz+dz],[xx-dz,h+rand()*.34-.1,zz+dx],palette[Math.floor(rand()*3)],.56+rand()*.7)
   }
  }
 }
 branch(0,0,0,0,3.6,4)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals()
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const trees=new T.InstancedMesh(geo,mat,20),obj=new T.Object3D
 for(let i=0;i<20;i++){
  const side=i%2?1:-1
  obj.position.set(side*(i<4?7+rand()*6:edge+1+rand()*2),-.65,i<4?-reach-3-rand()*4:-reach+Math.floor((i-4)/2)*reach*.29)
  obj.rotation.y=rand()*TAU;obj.scale.setScalar(.73+rand()*.55)
  obj.updateMatrix();trees.setMatrixAt(i,obj.matrix)
 }
 trees.castShadow=!handheld;trees.receiveShadow=true;stage.add(trees);stage.userData.trees=trees
}
function landscape(land,ice,lava,edge,lantern,rand){
 grove(ice,lava,edge,rand)
 const wood=ice?0x243249:0x561c16,roof=0x1c1e2c
 const windowColor=ice?'#a1edff':lava?'#ff6a23':'#ffba59'
 function shrine(x,z,n){
  for(let k=0;k<n;k++){
   const y=k*3.44,w=5.4-k*.49
   box(land,wood,x,y+1.6,z,w*1.48,3.3,6)
   for(let j=-3;j<=3;j++){
    box(land,windowColor,x+j*w*.18,y+1.61,z+3.01,w*.13,1.6,.08)
    for(let b of [-.44,.44])box(land,roof,x+j*w*.18,y+1.61+b,z+3.09,w*.14,.075,.09)
   }
   for(let i=-8;i<=8;i++){
    let f=i/8
    box(land,roof,x+f*w,y+3+f*f*.85,z,w/7,.33,9-1.5*Math.abs(f)).rotation.z=f*.32
    box(land,wood,x+f*w,y+2.78+f*f*.85,z,w/7,.13,8.7-1.5*Math.abs(f)).rotation.z=f*.32
   }
   box(land,roof,x,y+3.57,z,w,2.2,5,cone)
  }
  box(land,gold,x,n*3.44+1,z,.19,3,.19,cone)
 }
 shrine(0,-reach-18,lava?6:4)
 for(let s of [-1,1]){
  shrine(s*(edge+6),-reach-7,3)
  for(let j=0;j<30;j++){
   let x=s*(edge+8+rand()*23),z=rand()*70-48
   const backdrop=box(land,ice?0x496687:0x38293c,x,-4,z,4+rand()*7,7+rand()*18,6,rock)
   if(place>=0&&place<3)backdrop.userData.earlyBackdrop=true
  }
  for(let z=-reach+5;z<reach;z+=10){
   // Small stone gardens along the side paths.
   const x=s*(edge-2.25)
   lantern(x,1.64,z)
   for(let i=0;i<16;i++){
    let a=i*2.4,d=.37+rand()*.65
    box(land,ice?0xbad6ec:0x443940,x+d*cos(a),.045,z+d*sin(a),.23+rand()*.27,.1+rand()*.39,.41,rock)
   }
   for(let i=0;i<74;i++){
    let a=i*2.4,d=.59+rand()*.61
    box(land,ice?0x91b9ca:lava?0xac421b:0x758045,x+d*cos(a),.19,z+d*sin(a),.053,.42+rand()*.6,.04,cone).rotation.z=cos(a)*.54
   }
  }
  for(let i=0;i<edge;i+=1.5)box(land,roof,s*i,.24,reach+1,1.52,.48,.54)
 }
}


// Chapter 1–3 only: adapt Nagin Van's periodic noise, tapering branch meshes,
// alpha-tested leaf sprays, wind shader and batched ground cover to each biome.
// These are visual decorations; the original court, gates and movement bounds remain.
const earlyChapterScenery=(()=>{
 const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
 // Periodic value noise for small detail and softly broken shafts of sunlight.
 function field(seed){
  const random=seeded(seed),a=Float32Array.from({length:65536},random)
  return (x,y)=>{
   const u=Math.floor(x),v=Math.floor(y),i=u&255,j=(u+1)&255,k=(v&255)<<8,l=((v+1)&255)<<8
   const dx=smooth(x-u),dy=smooth(y-v)
   return (a[k+i]*(1-dx)+a[k+j]*dx)*(1-dy)+(a[l+i]*(1-dx)+a[l+j]*dx)*dy
  }
 }
 function foliage(palette){
  return texture(512,512,(c,w,h)=>{
   const rand=seeded(2281)
   const greens=palette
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
     const cut=b*(.32+rand()*.26)
     c.save();c.translate(px,py);c.rotate(a)
     c.beginPath();c.moveTo(-b,0);c.quadraticCurveTo(-b*.15,-cut*1.92,b,0)
     c.quadraticCurveTo(b*.18,cut*1.6,-b,0);c.fill()
     c.fillStyle='#fff6c133';c.beginPath();c.moveTo(-b,0);c.quadraticCurveTo(-b*.15,-cut*1.92,b,0);c.fill()
     c.restore()
    }
   }
  })
 }
 function bark(palette){
  const rand=seeded(491)
  const tex=texture(256,512,(c,w,h)=>{
   c.fillStyle=palette.bark;c.fillRect(0,0,w,h)
   for(let i=0;i<860;i++){
    const x=rand()*w,y=rand()*h-90,long=15+rand()*145
    c.strokeStyle=i%2?'#231d1e68':'#b8a07d4d';c.lineWidth=.6+rand()**2*5
    c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+7,y+long*.28,x-7,y+long*.67,x+1,y+long);c.stroke()
   }
   for(let i=0;i<380;i++){
    c.fillStyle=i%2?palette.barkFleck:'#31251f65'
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
  mat.customProgramCacheKey=()=> 'earlyChapterScenery_'+move+(grass?'_floor':'')
  return mat
 }
 function meadow(palette){
  return texture(256,192,(c,w,h)=>{
   const rand=seeded(619)
   const base=palette.grassBase
   const tips=palette.grassTips
   for(let i=0;i<77;i++){
    const root=24+rand()*204,falloff=1-.67*Math.abs(root-128)/128
    const x=root+(rand()-.56)*61+(root-128)*.14
    const y=h-(.27+.71*rand())*falloff*h,thick=2+rand()*4.4
    const shade=c.createLinearGradient(0,h,0,y)
    shade.addColorStop(0,base[i%4]);shade.addColorStop(.54,palette.grassMid)
    shade.addColorStop(1,tips[Math.floor(rand()*5)])
    c.fillStyle=shade
    c.beginPath();c.moveTo(root-thick/2,h)
    c.quadraticCurveTo(root-thick*.4,(y+h)*.5,x,y)
    c.quadraticCurveTo(root+thick*.84,(y+h)*.5,root+thick/2,h)
    c.fill()
    if(i%9===0){
     c.fillStyle=tips[i%5]
     for(let j=0;j<7;j++){
      c.beginPath();c.ellipse(x+((j%2)*2-1)*2,y+j*2.6,1.2,3.8,j%2?.48:-.48,0,TAU);c.fill()
     }
    }
   }
  })
 }

 const themes=[
  {name:'autumn',foliage:['#502522','#743525','#a34b25','#b9652c','#d98439','#edaa4f','#f4bc63','#ffd28a'],bark:'#67504a',barkFleck:'#bb936344',grassBase:['#48332a','#5f402c','#67492b','#73552e'],grassMid:'#987043',grassTips:['#c09758','#cda56b','#d7b97f','#dbbf88','#e0a66d'],floor:[.79,.66,.52],ridge:[0x332731,0x765345,0x9c7861],fog:0x9a685c,key:0xffdfbd,hemi:0xd5d6ec,fill:0xffd8b9,mist:0xeab795},
  {name:'snow',foliage:['#344657','#496272','#647f8d','#7e9bac','#a7c0ce','#bed5df','#dcebf2','#eff6fb'],bark:'#647483',barkFleck:'#e3eff088',grassBase:['#708b9d','#8297a4','#7c8999','#abbfc9'],grassMid:'#c1d4df',grassTips:['#d5e5ee','#ecf6fc','#b8ccd7','#f1f8ff','#e2eef5'],floor:[.69,.79,.93],ridge:[0x263b55,0x6e8da9,0xc1d7e7],fog:0x708bab,key:0xd4edff,hemi:0xc4e4ff,fill:0xe6eaff,mist:0xaacde9},
  {name:'lava',foliage:['#251b24','#45252a','#5f2e27','#864326','#ac4b25','#bc622e','#d88443','#e5a063'],bark:'#38292c',barkFleck:'#a45a3044',grassBase:['#36272a','#48302d','#5e3b32','#654033'],grassMid:'#8f5033',grassTips:['#b77245','#c28852','#ad5a37','#ce995e','#8d5b46'],floor:[.67,.49,.43],ridge:[0x241520,0x56332e,0x885044],fog:0x85504a,key:0xffb87d,hemi:0xc3a7b3,fill:0xffbca2,mist:0xef8c60}
 ]
 function floorDetail(theme,keep){
  const noise=field(5121),rand=seeded(716+place),base=theme.floor
  const map=keep(texture(512,512,(c,w,h)=>{
   const im=c.createImageData(w,h),p=im.data
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=i/w*16,z=j/h*16,n=noise(x*.9,z*.9),fine=noise(x*3,z*3),fleck=rand()-.5
    const shade=.68+.38*n+.17*fine+.19*fleck
    const k=(j*w+i)*4
    p[k]=255*base[0]*shade;p[k+1]=255*base[1]*shade;p[k+2]=255*base[2]*shade;p[k+3]=255
   }
   c.putImageData(im,0,0)
   for(let i=0;i<3200;i++){
    const x=rand()*w,y=rand()*h,a=rand()*TAU
    c.strokeStyle=i%3?'#322a254b':'#ffffff55';c.lineWidth=.7+rand()*.9
    c.beginPath();c.moveTo(x,y);c.lineTo(x+cos(a)*(1+rand()*6),y+sin(a)*(1+rand()*4));c.stroke()
   }
  }))
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy())
  // Keep the Chapter 1–3 original stone/ice/obsidian paving and its relief map.
  // Nagin Van uses an independent detail sample over its large-scale ground map.
  const mat=ground.material
  mat.onBeforeCompile=shader=>{
   shader.uniforms.earlyGroundDetail={value:map}
   shader.fragmentShader='uniform sampler2D earlyGroundDetail;\n'+shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n#ifdef USE_MAP\n diffuseColor.rgb *= mix(vec3(1.), texture2D(earlyGroundDetail,vMapUv*vec2(7.,10.)).rgb, .38);\n#endif')
  }
  mat.customProgramCacheKey=()=> 'earlyChapterGround_'+theme.name
  mat.needsUpdate=true
 }
 function build(index,width,depth){
  const theme=themes[index],rand=seeded(117902+index),wind={value:0},owned=new Set()
  const keep=o=>{owned.add(o);return o}
  stage.addEventListener('removed',()=>{for(const o of owned)o.dispose();owned.clear()})
  stage.userData.earlyChapterWind=wind
  floorDetail(theme,keep)
  // Chapter 11's balanced key/hemisphere/fill setup, with biome-specific colors.
  scene.fog.color.set(theme.fog);scene.fog.density=index===1?.0148:.016
  light.color.set(theme.key);light.intensity=index===1?3.5:3.95
  hemi.color.set(theme.hemi);hemi.intensity=1.35
  fill.color.set(theme.fill);fill.intensity=1.25
  veils.forEach(o=>{o.material.color.set(theme.mist);o.material.opacity=.021})
  const previousEmberColor=arenaEmbers.pts.material.color.clone()
  stage.addEventListener('removed',()=>arenaEmbers.pts.material.color.copy(previousEmberColor))
  arenaEmbers.pts.material.color.set(index===1?0xd8ebff:index===2?0xffa04a:0xffd18c)
  const dummy=new T.Object3D(),tint=new T.Color()
  function instances(name,geo,mat,list){
   if(!list.length)return
   const mesh=new T.InstancedMesh(geo,mat,list.length);mesh.name='early-'+theme.name+'-'+name
   for(let i=0;i<list.length;i++){
    const [x,y,z,sx,sy,sz,yaw,pitch,roll,r,g,b]=list[i]
    dummy.position.set(x,y,z);dummy.rotation.set(pitch,yaw,roll,'YXZ');dummy.scale.set(sx,sy,sz)
    dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)
    if(r!==undefined)mesh.setColorAt(i,tint.setRGB(r,g,b))
   }
   mesh.computeBoundingSphere();stage.add(mesh);return mesh
  }
  function ridgeline(layer){
   const noise=field(281+index*41+layer*77),positions=[],colors=[],uv=[],indices=[]
   const segments=128,bands=18,base=Math.max(width,depth)/2+(layer===0?25:52)
   const low=new T.Color(theme.ridge[0]),mid=new T.Color(theme.ridge[1]),high=new T.Color(theme.ridge[2]),tint=new T.Color()
   for(let j=0;j<=bands;j++)for(let i=0;i<=segments;i++){
    const a=(i%segments)*TAU/segments,u=j/bands,rad=base+u*(layer===0?38:54)
    const x=cos(a)*rad,z=sin(a)*rad
    const crest=.27+.73*noise(cos(a)*7.4+18,sin(a)*7.4+24)
    const profile=Math.sin(PI*Math.pow(u,.9))**1.18
    const detail=noise(x*.21,z*.21),gully=noise(x*.078,z*.078)
    const y=-4+profile*((layer===0?16:24)*crest+6*gully+3*detail)
    positions.push(x,y,z);uv.push(x*.052,z*.052)
    const elevation=smooth((y-4)/20),snowLine=index===1?smooth((y-8+detail*5)/8):elevation
    tint.copy(low).lerp(mid,smooth((y+5)/13)).lerp(high,snowLine*.86)
    const strata=.065*sin(y*2.92+x*.24+gully*5)+.12*Math.abs(sin(a*37+gully*3))
    tint.multiplyScalar(.59+.49*detail+.19*gully+strata)
    colors.push(tint.r,tint.g,tint.b)
    if(j&&i){const k=j*(segments+1)+i,m=k-segments-1;indices.push(m-1,k-1,m,m,k-1,k)}
   }
   const geo=keep(new T.BufferGeometry())
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals()
   const material=keep(new T.MeshLambertMaterial({vertexColors:true,map:grain,side:T.DoubleSide}))
   const mesh=new T.Mesh(geo,material);mesh.name='chapter-ridge-'+layer;stage.add(mesh)
  }
  ridgeline(1);ridgeline(0)
  // Existing terrain is the source of truth for height. Raycast static scenery
  // onto it so roots and rocks never float, including rear-facing cameras.
  const terrain=stage.userData.surroundingTerrain,ray=new T.Raycaster(),down=new V(0,-1,0)
  terrain.updateMatrixWorld(true)
  const height=(x,z)=>{ray.set(new V(x,80,z),down);const hit=ray.intersectObject(terrain,false)[0];return hit?hit.point.y:-1}
  const previous=stage.userData.trees
  if(previous){stage.remove(previous);previous.dispose();previous.geometry.dispose();previous.material.dispose();delete stage.userData.trees}
  const wood=keep(new T.MeshLambertMaterial({map:keep(bark(theme)),vertexColors:true,side:T.DoubleSide}))
  const leaf=keep(leaves(keep(foliage(theme.foliage)),wind,.072))
  const quad=keep(new T.PlaneGeometry(1,1))
  const forms=[treeForm(114),treeForm(309)],trunks=[[],[]],tops=[],scrub=[],grass=[],stone=[]
  for(const form of forms)keep(form.geo)
  function clump(list,x,y,z,w,light,count){
   const a=rand()*TAU
   for(let k=0;k<count;k++){
    const yaw=a+k*PI/count,dx=(rand()-.5)*w*.44,dz=(rand()-.5)*w*.44
    const tilt=k===2?1.13:.18+rand()*.44,lum=light*(.84+.27*rand())
    list.push([x+dx,y+w*(k*.105-.12),z+dz,w*2.23,w*(1.42+rand()*.63),1,yaw,tilt,(rand()-.5)*.62,lum,lum,lum])
   }
  }
  const hw=width/2,hd=depth/2,flakesOfEarth=[]
  function tree(x,z,sc,variant){
   const y=height(x,z)-.09,a=rand()*TAU
   trunks[variant].push([x,y,z,sc,sc,sc,a,0,0])
   // Snow carries frosted branches; lava has mostly bare, scorched branches.
   for(const [dx,h,dz,w] of forms[variant].sprays){
    if(index===2&&rand()<.78)continue
    const px=x+(dx*cos(a)+dz*sin(a))*sc,pz=z+(dz*cos(a)-dx*sin(a))*sc
    clump(tops,px,y+h*sc,pz,w*sc*(index===2?.64:1),(.58+.42*smooth((h-3.8)/4.4)),index===2?1:2)
   }
  }
  for(const side of [-1,1]){
   for(let k=0;k<9;k++){
    const z=-hd+3+k*(depth-6)/8+(rand()-.5)*1.1
    tree(side*(hw+4.4+rand()*2.6),z,(index===2?.65:.88)+rand()*.47,k%2)
   }
   for(let k=0;k<13;k++){
    const z=(rand()-.5)*(depth+33),x=side*(hw+13+rand()*12)
    tree(x,z,.61+rand()*.63,k%2)
   }
   for(let k=0;k<33;k++){
    const z=(rand()-.5)*(depth+2),x=side*(hw+1.6+rand()*5.7),w=.38+rand()*.68,y=height(x,z)
    if(index!==2||k%3===0)clump(scrub,x,y+w*.36,z,w,.7+rand()*.25,2)
    else stone.push([x,y+.22,z,.45+w,.22+w*.38,.4+w,rand()*PI,0,.2,.8,.7,.65])
   }
   // Fine crossed tuft cards restricted to the edge of the playable courtyard.
   // Neither grass nor scrub changes camera blocks, movement, gates or puzzles.
   for(let k=0;k<240;k++){
    const x=side*(hw-.15-rand()**2*2.2),z=(rand()-.5)*(depth-4)
    const h=(.12+rand()*.28)*(index===1?.62:index===2?.7:1),w=.26+rand()*.42,a=rand()*PI,lum=.61+rand()*.35
    if(index===2&&rand()<.55)continue
    for(let j=0;j<2;j++)grass.push([x,.009,z,w,h,1,a+j*PI*.5,0,0,lum,lum,lum])
   }
   for(let k=0;k<210;k++){
    const x=side*(hw-rand()**2*3.1),z=(rand()-.5)*(depth-3),a=rand()*TAU,sz=.025+rand()**2*.11
    flakesOfEarth.push([x,.019,z,sz,sz*(index===1?1.45:.58),1,a,PI/2,0,.74+rand()*.26,.74+rand()*.23,.76+rand()*.24])
   }
   for(let k=0;k<50;k++){
    const x=side*(hw+2+rand()*15),z=(rand()-.5)*(depth+16),y=height(x,z),sz=.4+rand()**2*2
    stone.push([x,y+.17*sz,z,sz,.46*sz,.77*sz,rand()*PI,.2,.12,.84+rand()*.16,.84,.84])
   }
  }
  for(let k=0;k<forms.length;k++)instances('trunks',forms[k].geo,wood,trunks[k])
  instances('crowns',quad,leaf,tops);instances('shrubs',quad,leaf,scrub)
  const grassMat=keep(leaves(keep(meadow(theme)),wind,.037,true))
  instances('ground-cover',keep(new T.PlaneGeometry(1,1).translate(0,.5,0)),grassMat,grass)
  const stoneMat=keep(new T.MeshStandardMaterial({color:theme.ridge[1],roughness:.96,map:grain,vertexColors:true}))
  instances('grounded-rocks',splitStone,stoneMat,stone)
  const litterMat=keep(new T.MeshBasicMaterial({color:index===1?0xc9dceb:index===2?0x8f4e35:0xc48b51,side:T.DoubleSide}))
  instances('edge-litter',keep(new T.CircleGeometry(1,5)),litterMat,flakesOfEarth)
  // Lava runs only beyond the side fences; preserve the original combat floor.
  if(index===2){
   const p=[],ix=[],uv=[],mat=keep(new T.MeshStandardMaterial({color:0xc2471d,emissive:0xff510a,emissiveIntensity:.9,roughness:.83,side:T.DoubleSide}))
   for(const side of [-1,1]){
    const start=p.length/3
    for(let i=0;i<=48;i++){
     const z=-hd-1+i*(depth+2)/48,center=side*(hw+8+1.9*sin(z*.21)+.7*sin(z*.6))
     for(let j=0;j<3;j++){
      const x=center+(j-1)*(.6+.28*cos(z*.5));p.push(x,height(x,z)+.08,z);uv.push(j/2,i/48)
     }
     if(i)for(let j=0;j<2;j++){const k=start+i*3+j;ix.push(k-3,k,k-2,k-2,k,k+1)}
    }
   }
   const geo=keep(new T.BufferGeometry());geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals()
   mat.map=mat.emissiveMap=stage.userData.lavaFlow=keep(magmaCrust())
   mat.color.setHex(0xffffff);mat.emissive.setHex(0xffcc98)
   const lava=new T.Mesh(geo,mat);lava.name='chapter-lava-runnels';stage.add(lava)
  }
  // The existing 360-degree sky is kept. Layered, cool/warm distant terrain
  // is enhanced via the original apron mesh rather than a second floating slab.
 }
 // Small themed accents are drawn as batches, independent of game state.
 // Work in ground-local extents so the narrower bridge and moving slabs
 // never inherit the rectangular court dressing.
 function accents(id){
  const rng=seeded(82381+id),owned=[],keep=o=>{owned.push(o);return o}
  stage.addEventListener('removed',()=>{for(const o of owned)o.dispose()})
  const rows=[],chips=[],tufts=[],lines=[],spires=[]
  const summit=id===11
  const hot=id===2||id===3||id===4
  const b=themes[id===1||id===7?1:hot||id===9?2:0]
  const wind=stage.userData.earlyChapterWind??={value:0}
  const half=summit?12:ground.scale.x*.5,back=ground.position.z,depth=ground.scale.y*.5
  const slate=[0x755349,0x92b9d3,0x53333a,0x423648,0x352632,0xc8ae91,0xbd804f,0x667d84,0x846354,0x573846,0,0x817471][id]
  const metal=[0xeaaa54,0xb4e5fa,0xc66b32,0x9a7353,0xa3694a,0xf7cf85,0xffce74,0x8da8bb,0xce934c,0xb66c57,0,0xb79471][id]
  const theme={...b,name:'court'+id,floor:id===5?[.97,.91,.83]:id===7?[.69,.76,.8]:id===9?[.88,.66,.68]:[.84,.76,.7]}
  if(id>=3&&!summit)floorDetail(theme,keep)
  if(id===6||id===7||summit){
   theme.grassBase=['#343624','#47492d','#5a6238','#435236']
   theme.grassMid=id===7?'#667964':'#81834a'
   theme.grassTips=['#c8b673','#99ab6f','#afb880','#b9a161','#dde0ac']
  }
  const tuft=(x,z,sz)=>{
   const a=rng()*PI
   for(let k=0;k<2;k++)tufts.push([x,.004,z,sz*1.8,sz,1,0xffffff,a+k*PI/2])
  }
  if(summit){
   for(let k=0;k<118;k++){
    const a=rng()*TAU,d=11.65+rng()*1.25
    const x=cos(a)*d,z=2.4+sin(a)*d*.76
    if(z<-4.2||z>11.65)continue
    tuft(x,z,.12+.25*rng())
    if(k%3===0)chips.push([x,.042,z,.21,.105,.31,slate,a])
   }
  }
  for(const sign of [-1,1]){
   const x=sign*(half-.38)
   if(!summit)for(let k=0;k<94;k++){
    const z=back+(rng()-.5)*(depth*2-2),p=x-sign*rng()**3*1.3
    const s=.042+rng()**3*.154
    if(id!==5)chips.push([p,.014,z,s*1.45,s*.51,s,slate,rng()*TAU])
    if([6,7,8,9].includes(id))tuft(p,z,.095+.21*rng())
   }
   if(id<3){
    // The front shrine. Bronze tracing, carved gable, hanging votive
    // plaques, a snow cap on Him Setu and burnt rafters at the volcano.
    const z=-reach-1,roof=id===1?0xcbdce6:id===2?0x462934:0x413136
    for(let i=0;i<=12;i++){
     const u=i/12,y=7.63+.78*u*u
     rows.push([sign*(.25+i*.49),y,z,.56,.18,1.38,roof,0,0,sign*u*.23],
       [sign*(.25+i*.49),y-.136,z+.69,.53,.08,.075,metal,0,0,sign*u*.23])
     if(i%3===0&&i)rows.push([sign*i*.44,5.015,z,.155,.53,.14,metal,0,0,.23*sign])
    }
    for(let j=0;j<6;j++){
     const xx=sign*(5.8+j*1.47)
     rows.push([xx,2.65,z,.44,.19,.48,metal],[xx,1.75,z,.47,1.95,.45,roof])
    }
    if(id===1)for(let i=0;i<31;i++){
     const h=.16+.58*rng()
     spires.push([sign*(.7+4.6*rng()),5.26-h*.5,z+.28,.067,h,.067,0xb9e5f6,0,PI])
    }
   }else if(id===3||id===4){
    // Fractured fluted basalt above the river, outboard of both routes.
    for(let j=0;j<35;j++){
     const z=back+(rng()-.5)*depth*2.36,p=sign*(half+2+rng()*3)
     const h=(id===3?4:6)+rng()*4.7,base=id===3?-3:-1.4
     rows.push([p,base+h*.5,z,1.07,h,1.12,slate,rng()*.35,0,-.09*sign])
     lines.push([p-sign*.57,base+h*.29,z,.055,h*.54,.055,id===3?0xb94820:0xff8832,0,0,-.09*sign])
    }
    if(id===3)for(let k=0;k<7;k++){
     const z=11+k*2
     rows.push([sign*4.8,.48,z,.23,6.72,.22,0x352833])
     for(let j=0;j<4;j++)rows.push([sign*4.8,2.2+j*.36,z,.35,.105,.36,metal])
    }
   }else if(id===5){
    // Celestial rings suspended beyond the marble balustrade.
    for(let j=0;j<3;j++){
     const z=-19+j*14,p=sign*25
     for(let k=0;k<28;k++){
      const a=TAU*k/28
      rows.push([p,5+cos(a)*4,z+sin(a)*4,.21,.17,.85,k%4?metal:0xffefdc,0,a])
      if(k%4===0)lines.push([p,5+cos(a)*3.6,z+sin(a)*3.6,.21,.48,.12,0xffdc91,0,a])
     }
    }
   }else if(id===6){
    // Sunlit sandstone parapet with alternating merlons.
    for(let i=0;i<27;i++){
     const z=-18+1.46*i
     rows.push([sign*15.67,1.21,z,1.19,.11,1.44,0xd4a166],[sign*15.67,1.39,z,.8,.34,.82,slate])
    }
   }else if(id===7||id===8){
    for(let i=0;i<24;i++){
     const z=i*1.86-23,w=.38+rng()*.96,h=4+rng()*9
     const p=sign*(19+3*rng())
     chips.push([p,h*.19,z,w*1.8,h,w*2,slate,rng()*.45])
     if(id===8)spires.push([p,h*.64,z,w,h*.6,w,metal])
    }
    // Bridge curb studs end at the court, below combat sightlines.
    if(id===7)for(let j=0;j<16;j++)rows.push([3.76*sign,.048,8.49+j,.21,.15,.91,j%4?slate:metal])
   }else if(id===9){
    // Crimson buttresses outside Raktabeej's expanded play bounds.
    for(let j=0;j<14;j++){
     const z=-39+j*6
     rows.push([sign*23.3,4,z,1.7,10,2.4,slate,0,0,-sign*.08])
     for(let k=0;k<5;k++)rows.push([sign*23.3,8+k*.4,z,2-k*.22,.3,2.7-k*.25,k%2?slate:metal])
     lines.push([sign*22.36,3.1,z,.09,4.2,.16,0xcf4330])
    }
   }
  }
  sceneryBatch(cube,facadeSurface,rows,'biome-architecture')
  sceneryBatch(cone,facadeSurface,spires,'finials')
  if(lines.length)sceneryBatch(cube,keep(new T.MeshBasicMaterial()),lines,'inlay')
  if(chips.length)sceneryBatch(splitStone,keep(new T.MeshLambertMaterial({map:grain,vertexColors:true})),chips,'stratified-rim')
  if(tufts.length)sceneryBatch(keep(new T.PlaneGeometry(1,1).translate(0,.5,0)),keep(leaves(keep(meadow(theme)),wind,.031,true)),tufts,'wind-grasses')
 }
 return {build,themes,field,smooth,accents}
})()


// Visual batches live outside land (the camera blocker source). No collider,
// physics, spawn RNG or navigation data is derived from these decorations.
function sceneryBatch(geo,material,rows,name){
 if(!rows.length)return
 const mesh=new T.InstancedMesh(geo,material,rows.length),pose=new T.Object3D(),color=new T.Color()
 mesh.name=name
 for(let i=0;i<rows.length;i++){
  const [x,y,z,w,h,d,tint,yaw=0,pitch=0,roll=0]=rows[i]
  pose.position.set(x,y,z);pose.rotation.set(pitch,yaw,roll,'YXZ')
  pose.scale.set(w,h,d);pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix)
  mesh.setColorAt(i,color.set(tint))
 }
 mesh.receiveShadow=true;mesh.computeBoundingSphere();stage.add(mesh)
 return mesh
}
const facadeSurface=new T.MeshLambertMaterial({map:grain})
const splitStone=(()=>{
 const geo=new T.IcosahedronGeometry(1,1),v=geo.attributes.position
 const colors=[]
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),y=v.getY(i),z=v.getZ(i)
  const f=.96+.135*sin(x*4+z*2)*cos(y*6-z)+.05*sin(z*8-y*3)
  const k=.58+.34*y+.074*sin(23*y+x*3)
  v.setXYZ(i,x*f+y*.16,Math.min(.74,y*f)*.93,z*f)
  colors.push(k,k*.97,k*.95)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 return geo
})()
function eaveDetails(index){
 const rows=[],trim=[0xc69248,0x9bb4c4,0xb96132][index]
 function gallery(x,z,n){
  for(let k=0;k<n;k++){
   const w=5.4-k*.49,y=k*3.44
   for(let j=-3;j<=3;j++){
    const xx=x+j*w*.18
    rows.push([xx,y+1.61,z+3.105,.052,1.63,.08,0x241c24],
      [xx,y+.77,z+3.13,w*.153,.09,.27,trim])
   }
   for(const s of [-1,1]){
    rows.push([x+s*w*.69,y+1.56,z+3.1,.27,3.08,.34,0x41242a],
     [x+s*w*.69,y+2.68,z+3.13,.51,.21,.48,trim],
     [x+s*w*.84,y+3.18,z+3.58,.22,1.15,.25,trim,0,0,-s*.75])
   }
  }
 }
 gallery(0,-reach-18,index===2?6:4)
 for(const s of [-1,1])gallery(s*(limit+7),-reach-7,3)
 sceneryBatch(cube,facadeSurface,rows,'carved-eaves')
}
// Tiled cooled crust, with offset hot rivulets. Only UVs move.
function magmaCrust(){
 const map=texture(256,256,(c,w,h)=>{
  const im=c.createImageData(w,h),d=im.data,rand=seeded(831)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const a=x*TAU/w,b=y*TAU/h
   const ripple=sin(3*a+2*b+sin(b*6))+cos(5*b-2*a+sin(a*4))
   const heat=Math.exp(-Math.abs(ripple)*4.6),ash=rand()*14,k=(y*w+x)*4
   d[k]=117+ash+heat*220;d[k+1]=19+ash+heat*181;d[k+2]=11+heat*43;d[k+3]=255
  }
  c.putImageData(im,0,0)
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1,9)
 return map
}

// Fixed north-up overview with the same aspect ratio as the walkable court.
const locator=$('locator').getContext('2d')
function mapOverview(){
 // Fit the wider dimension, keeping a full 18px gutter for rotated marks.
 const world=place===11?bossRankStage:place===10?nagaWorld:place===9?bloodWorld:null
 const halfW=world?world.halfWidth:limit
 const halfD=place===11?10.6:world?world.halfDepth:place===3?Math.max(reach,25):reach
 const c=locator,scale=102/Math.max(halfW,halfD),w=halfW*scale,d=halfD*scale
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,240,240)
 c.translate(120,120)
 c.fillStyle='#0d101f99';c.fillRect(-w,-d,2*w,2*d)
 c.strokeStyle='#ecd59b9c';c.lineWidth=2;c.strokeRect(-w,-d,2*w,2*d)
 if(place===10){
  for(const g of nagaWorld.gates){
   c.fillStyle=g.opened?'#4bffa6':'#d4a846';const gap=g.opened?5*scale:0
   c.fillRect(-w,g.z*scale-1.5,w-gap,3);c.fillRect(gap,g.z*scale-1.5,w-gap,3)
  }
 }else if(place===9){
  for(const g of gates.sections)if(g.node.visible){
   c.fillStyle='#e2ac6e';const gap=g.opened?4*scale:0
   c.fillRect(-w,g.z*scale-1.5,w-gap,3);c.fillRect(gap,g.z*scale-1.5,w-gap,3)
  }
 }else if(place===11){
  c.fillStyle='#fff5bf16';c.beginPath();c.ellipse(0,2.4*scale,w,7.65*scale,0,0,TAU);c.fill()
 }else{
 c.fillStyle='#fff5bf18';c.fillRect(-3.3*scale,-d,6.6*scale,2*d)
 c.beginPath();c.arc(0,0,6.8*scale,0,TAU);c.stroke()
 for(let z=5-reach;z<reach;z+=10)for(let s of [-1,1]){
  c.fillStyle='#ffe1aa9e';c.fillRect(s*(limit-1.25)*scale-2,z*scale-2,4,4)
 }
 }
 function mark(p,col,r,diamond=false){
  c.save();c.translate(clamp(p.x*scale,-w,w),clamp(p.z*scale,-d,d))
  c.fillStyle=col;c.strokeStyle='#1a1025';c.lineWidth=3;c.beginPath()
  if(diamond){c.rotate(PI/4);c.rect(-r,-r,r*2,r*2)}
  else c.arc(0,0,r,0,TAU)
  c.stroke();c.fill();c.restore()
 }
 if(objective){
  let p=objective.node.position
  c.strokeStyle='#fff3c4';c.setLineDash([5,6]);c.beginPath();c.moveTo(hero.p.x*scale,hero.p.z*scale);c.lineTo(clamp(p.x*scale,-w,w),clamp(p.z*scale,-d,d));c.stroke();c.setLineDash([])
  mark(p,objective.gate?'#ffbf3b':'#5feeff',9,true)
 }
 for(let e of enemies)mark(e.p,e.boss?'#ff9844':'#ff5448',e.boss?10:7,e.boss)
 c.translate(clamp(hero.p.x*scale,-w,w),clamp(hero.p.z*scale,-d,d));c.rotate(-hero.body.rotation.y)
 c.fillStyle='#fff';c.strokeStyle='#183045';c.lineWidth=3
 c.beginPath();c.moveTo(0,-16);c.lineTo(11,10);c.lineTo(0,6);c.lineTo(-11,10);c.closePath();c.stroke();c.fill()
}

// Skin and fabric detail is shared between all the articulated figures.
const atlas=new T.TextureLoader().load(media['faces.png'])
atlas.colorSpace=T.SRGBColorSpace
atlas.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy())
const dermis=new T.MeshStandardMaterial({map:atlas,roughness:.73,emissiveMap:atlas,emissive:0x363636})
const surfaceCache=new Map()
function grunge(kind){
 const rand=seeded(9733)
 let pattern=texture(256,256,(c,w,h)=>{
  c.fillStyle='#eeeeee';c.fillRect(0,0,w,h)
  for(let n=0;n<790;n++){
   let x=rand()*w,y=rand()*h,radius=rand()**3*30+.6
   let g=c.createRadialGradient(x,y,0,x,y,radius)
   g.addColorStop(0,kind==='decay'?'#260e14be':'#392d2b69');g.addColorStop(1,'#15122000')
   c.fillStyle=g;c.fillRect(x-radius,y-radius,radius*2,radius*2)
  }
  for(let i=0;i<800;i++){
   let x=rand()*w,y=rand()*h
   c.strokeStyle=rand()<.5?'#150c1666':'#fff6d451'
   c.lineWidth=rand()*.85;c.beginPath();c.moveTo(x,y)
   if(kind==='steel')c.lineTo(x+rand()*21,y-rand()*7)
   else for(let j=0;j<5;j++)c.lineTo(x+=rand()*4-2,y+=rand()*3)
   c.stroke()
  }
  let pixels=c.getImageData(0,0,w,h)
  for(let i=0;i<pixels.data.length;i+=4){
   let n=(rand()-.5)*60+12*sin(i/4*PI/2)+9*sin((i>>10)*2)
   for(let k=0;k<3;k++)pixels.data[i+k]+=n
  }
  c.putImageData(pixels,0,0)
 })
 pattern.wrapS=pattern.wrapT=T.RepeatWrapping
 return pattern
}
