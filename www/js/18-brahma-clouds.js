// Brahmadev's review-only celestial rig. All rendering is in the 3D prayer
// scene: curved facial surfaces with a real moving lip seam, scene lighting,
// and depth-separated cloud layers. No screen-space picture overlay.
function makeBrahmaSky(world,wind=false,sun=false,shiva=false){
 const ox=sun?-1.23:0,oz=sun?1.85:0
 const root=group(world,ox,shiva?7.6:sun?7.95:wind?6.9:6.0,-8.2+oz),H=9.6,lipV=shiva?.753:sun?.789:wind?.687:.589,lipR=shiva?.079:sun?.086:wind?.073:.055
 const name=shiva?"Mahadev":sun?"Suryadev":wind?"Pawan Dev":"Brahmadev",baseY=shiva?7.6:sun?7.95:wind?6.88:5.85
 root.visible=false;root.scale.set(1.18,1.10,1)
 const faceMap=new T.TextureLoader().load(shiva?'assets/mahadev/albedo.webp':sun?'assets/suryadev/albedo.webp':wind?'assets/pawan/albedo.webp':'assets/brahma/albedo.webp')
 faceMap.colorSpace=T.SRGBColorSpace
 const drift={value:0}
 const G=(u,v,x,y,sx,sy)=>Math.exp(-(((u-x)/sx)**2)-(((v-y)/sy)**2))
 const seam=u=>lipV+.003*Math.min(1,((u-.503)/lipR)**2)
 const lipWeight=u=>Math.max(0,1-((u-.503)/lipR)**2)**1.45
 function vertex(u,v,part,open){
  const dx=(u-.5)/.43,dy=(v-.49)/.72
  let z=1.12*Math.sqrt(Math.max(.025,1-dx*dx-dy*dy))
  z+=.19*G(u,v,.503,shiva?.605:sun?.65:wind?.554:.484,.038,.094) // nose bridge
  z+=.24*G(u,v,.503,shiva?.662:sun?.696:wind?.619:.515,.034,.033) // nose tip
  z+=.19*(G(u,v,.391,shiva?.627:sun?.67:wind?.58:.488,.08,.065)+G(u,v,.616,shiva?.627:sun?.67:wind?.58:.488,.08,.065))
  z-=.08*(G(u,v,.426,shiva?.548:sun?.574:wind?.49:.435,.044,.032)+G(u,v,.580,shiva?.548:sun?.574:wind?.49:.435,.044,.032))
  z+=.075*G(u,v,.503,lipV,.074,.034)
  z+=.17*G(u,v,.5,.24,.18,.16) // crown sits forward
  let x=(u-.5)*H,y=(.5-v)*H
  const w=lipWeight(u),s=seam(u)
  if(part===0){
   const fall=Math.exp(-(((v-s)/.025)**2))
   y+=H*.003*open*w*fall
  }else{
   // Lower lip peels away from the upper lip; jaw/beard follow with
   // progressively less motion away from the actual mouth corners.
   const fall=Math.exp(-Math.max(0,v-s)/.12)
   y-=H*.020*open*w*fall
   z-=.035*open*w*fall
  }
  return [x,y,z]
 }
 function meshPart(part){
  const N=88,M=part?46:66,verts=[],morph=[],uv=[],ix=[]
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
   const u=i/N,s=seam(u),v=part?s+(1-s)*j/M:s*j/M
   verts.push(...vertex(u,v,part,0));morph.push(...vertex(u,v,part,1));uv.push(u,1-v)
  }
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){
   const k=j*(N+1)+i;ix.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setIndex(ix);geom.computeVertexNormals()
  geom.morphAttributes.position=[new T.Float32BufferAttribute(morph,3)]
  return geom
 }
 const material=new T.MeshStandardMaterial({map:faceMap,color:shiva?0xc2d9f5:sun?0xffdcb5:wind?0xd1e4f4:0xe8d6bf,roughness:.95,metalness:0,emissive:0xffffff,emissiveMap:faceMap,emissiveIntensity:.32,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:0,alphaTest:.016})
 material.onBeforeCompile=shader=>{
  shader.uniforms.cloudAge=drift
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vFaceUv;').replace('#include <uv_vertex>','#include <uv_vertex>\nvFaceUv=uv;')
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
   uniform float cloudAge;varying vec2 vFaceUv;
   float shash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float snoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(shash(i),shash(i+vec2(1.,0.)),f.x),mix(shash(i+vec2(0.,1.)),shash(i+vec2(1.,1.)),f.x),f.y);}
  `).replace('#include <alphatest_fragment>',`
   vec2 uvF=vFaceUv;
   float n=.66*snoise(uvF*7.+vec2(cloudAge*.085,-cloudAge*.032))+.34*snoise(uvF*14.-vec2(cloudAge*.06,0.));
   float c=1.-smoothstep(.28,.52,length((uvF-vec2(.5,.49))*vec2(1.25,.75)));
   float veil=clamp(.50+.38*c-.39*smoothstep(.37,.8,n),.10,.81);
   float rim=(1.-.73*smoothstep(.12,.34,abs(uvF.x-.5)))*smoothstep(.055,.34,uvF.y)*(1.-.72*smoothstep(.66,.97,uvF.y));
   diffuseColor.a*=veil*rim;
   diffuseColor.rgb=mix(diffuseColor.rgb,${shiva?'vec3(.56,.69,.86)':sun?'vec3(.94,.68,.34)':wind?'vec3(.50,.71,.85)':'vec3(.83,.65,.46)'},.18+.24*(1.-veil));
   #include <alphatest_fragment>`)
 }
 material.customProgramCacheKey=()=>shiva?'mahadev-sky-v1':sun?'surya-sky-v1':wind?'pawan-sky-v1':'brahma-sky-v1'
 const upper=new T.Mesh(meshPart(0),material),lower=new T.Mesh(meshPart(1),material)
 upper.name=name+' upper face';lower.name=name+' articulated lower jaw'
 upper.renderOrder=5;lower.renderOrder=5;root.add(upper,lower)
 // The mouth cavity joins the exact two deformed lip edges; it is never a
 // painted oval or a second face image. Interior is exposed only as lips part.
 const mouthGeo=new T.BufferGeometry(),closed=[],opened=[],mi=[]
 for(let i=0;i<=18;i++){
  const u=.503-lipR+2*lipR*i/18,v=seam(u)
  for(const part of [0,1]){
   let a=vertex(u,v,part,0),b=vertex(u,v,part,1)
   a[2]-=.018;b[2]-=.018
   closed.push(...a);opened.push(...b)
  }
  if(i<18){const k=2*i;mi.push(k,k+1,k+2,k+1,k+3,k+2)}
 }
 mouthGeo.setAttribute('position',new T.Float32BufferAttribute(closed,3))
 mouthGeo.setIndex(mi);mouthGeo.computeVertexNormals()
 mouthGeo.morphAttributes.position=[new T.Float32BufferAttribute(opened,3)]
 const mouthMat=new T.MeshBasicMaterial({color:0x65434a,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:0})
 const mouth=new T.Mesh(mouthGeo,mouthMat);mouth.renderOrder=4;root.add(mouth)
 // Procedural layered cloud texture painted once. Multi-octave noise with
 // irregular soft alpha, not a solid square or a flat face composite.
 const cloudMap=texture(320,160,(c,w,h)=>{
  const data=c.createImageData(w,h)
  const hash=(x,y)=>{let v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)}
  const noise=(x,y)=>{const ix=Math.floor(x),iy=Math.floor(y);let a=x-ix,b=y-iy;a=a*a*(3-2*a);b=b*b*(3-2*b);return (hash(ix,iy)*(1-a)+hash(ix+1,iy)*a)*(1-b)+(hash(ix,iy+1)*(1-a)+hash(ix+1,iy+1)*a)*b}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=(x/w-.5)*2,v=(y/h-.5)*2
   const n=.52*noise(u*3.2+8,v*4.1+8)+.28*noise(u*7.5+19,v*8+18)+.13*noise(u*18+9,v*17+3)+.07*noise(u*35+13,v*36+9)
   const m=Math.max(0,1-u*u-v*v),a=Math.max(0,Math.min(1,(m*(.41+n)-.075)*1.48))*(.45+.55*n)
   const lit=Math.max(0,Math.min(1,.42+.54*n-.13*v))
   let k=(y*w+x)*4
   data.data[k]=shiva?130+100*lit:sun?205+50*lit:wind?142+96*lit:176+79*lit;data.data[k+1]=shiva?155+90*lit:sun?150+99*lit:wind?174+81*lit:135+111*lit;data.data[k+2]=shiva?190+65*lit:sun?89+117*lit:wind?203+52*lit:111+109*lit;data.data[k+3]=Math.round(a*255)
  }
  c.putImageData(data,0,0)
 })
 const clouds=[]
 const cloudLayout=[
  [-7,7.7,-12,10,5,.58],[-1.5,9.7,-12.5,12,5,.54],[5.9,8.7,-12,10,5,.55],
  [-8,5.1,-11,10,4.5,.65],[7.7,4.9,-11,10,4.6,.66],[-2.5,2.8,-11,13,3.9,.50],
  [-4.6,6.4,-6.3,5.8,5.1,.72],[4.6,6.7,-6.6,5.9,5.3,.68],
  [-2.7,9.1,-6.0,7.5,3.5,.68],[3.6,8.8,-6.7,7.3,3.4,.70],
  [-2.8,3.9,-5.8,7.5,2.9,.70],[2.9,3.5,-5.7,7.8,2.75,.76],
  [0,2.7,-6.1,12.6,2.6,.68],
  [0,6.1,-5.8,6.1,1.45,.18],
  [0,8.65,-5.8,9.3,3.1,.48],[-1.8,4.45,-5.6,6.8,2.1,.50],[2.1,4.45,-5.65,7.0,2.3,.51]
 ]
 for(let i=0;i<cloudLayout.length;i++){
  const [x,y,z,w,h,o]=cloudLayout[i],front=z>-8
  const mat=new T.SpriteMaterial({map:cloudMap,color:shiva?(front?0xc5ddff:0x7389a9):sun?(front?0xffe3a8:0xffb768):wind?(front?0xc9eaff:0x86adcd):(front?0xffddab:0xc79c85),transparent:true,depthWrite:false,opacity:0})
  const sprite=new T.Sprite(mat);sprite.scale.set(w,h,1);sprite.position.set(x+ox,y,z+oz);sprite.renderOrder=front?7:2;world.add(sprite)
  clouds.push({sprite,x:x+ox,y,z:z+oz,w,h,o,front})
 }
 // Soft intersecting shafts in world space and scattered light travelling
 // down to the receiving hands.
 const rayTexture=texture(64,128,(c,w,h)=>{
  const d=c.createImageData(w,h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const f=y/h,b=1-Math.abs(x/w-.5)*2,edge=Math.max(0,b)**2.5
   const k=(y*w+x)*4;d.data[k]=(wind||shiva)?180:255;d.data[k+1]=(wind||shiva)?240:230;d.data[k+2]=(wind||shiva)?255:177;d.data[k+3]=Math.round(255*edge*Math.sin(Math.PI*f)**.5)
  }
  c.putImageData(d,0,0)
 })
 const stream=group(world),streamMat=new T.MeshBasicMaterial({map:rayTexture,color:(wind||shiva)?0x9defff:0xffdfab,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,opacity:0})
 for(let i=0;i<3;i++){const q=new T.Mesh(new T.PlaneGeometry(1,1),streamMat);q.rotation.y=i*Math.PI/3;stream.add(q);q.renderOrder=8}
 const sparkMat=new T.SpriteMaterial({map:haze,color:(wind||shiva)?0xb7f8ff:0xffdaa0,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0})
 const sparks=Array.from({length:20},()=>{const q=new T.Sprite(sparkMat);q.renderOrder=9;world.add(q);return q})
 let amount=0
 const sourcePoint=new V(ox,3.9,-7.2+oz)
 function update(show,jaw,age,power,target){
  root.visible=show>.005;material.opacity=(shiva?.95:.88)*show;mouthMat.opacity=.58*show;drift.value=age
  root.rotation.y=.07+.035*sin(age*.55);root.rotation.x=-.045+.018*sin(age*.66)
  root.position.y=baseY+.07*sin(age*.81)
  if(!Number.isFinite(amount))amount=0
  amount+=(clamp(Number.isFinite(jaw)?jaw:0,0,1)-amount)*.48
  for(const mesh of [upper,lower,mouth])mesh.morphTargetInfluences[0]=amount
  for(let i=0;i<clouds.length;i++){
   const q=clouds[i],phase=age*(q.front?.23:.12)*(wind?1.5:1)+i*1.6
   q.sprite.position.set(q.x+(.66+.06*(i%3))*sin(phase),q.y+.24*sin(phase*.84),q.z+.13*cos(phase))
   q.sprite.material.opacity=q.o*(shiva&&q.front&&q.y>=3.8&&q.y<=5.2?.60:1)*((sun||shiva)?show:.26+.74*show)*(.88+.12*sin(phase*.8))
   q.sprite.visible=!(sun||shiva)||show>.005
  }
  stream.visible=power>.004;streamMat.opacity=power*.34;sparkMat.opacity=power*.52
  const diff=target.clone().sub(sourcePoint),len=diff.length()
  stream.position.copy(sourcePoint).lerp(target,.5)
  stream.quaternion.setFromUnitVectors(new V(0,1,0),diff.clone().normalize())
  stream.scale.set(1.12+.30*power,len,1)
  for(let i=0;i<sparks.length;i++){
   const q=sparks[i],f=(age*.72+i*.061)%1
   q.visible=stream.visible;q.position.copy(sourcePoint).lerp(target,f)
   const spread=.36*(1-f);q.position.x+=spread*sin(i*7.2+age*2);q.position.z+=spread*cos(i*5.1+age*2)
   q.scale.setScalar(.09+.09*sin(f*PI))
  }
 }
 function hide(){root.visible=false;for(const q of clouds)q.sprite.visible=false;stream.visible=false;for(const q of sparks)q.visible=false;amount=0}
 return {root,upper,lower,mouth,material,clouds,sourcePoint,update,hide,name,get jaw(){return amount}}
}

// Dialogue completion gate for the three cloud blessing cinematics.
// Animation time is never a substitute for an audible track's actual end.
// A temporary decoder stall, pause/resume, or delayed play() is not an end.
class BlessingDialogue {
 constructor(rec,duration,silent=false){
  this.rec=rec;this.duration=duration;this.clock=0;this.tail=0;this.done=false
  this.silent=!!silent||!rec;this.pending=false;this.rejected=false
  this.started=false;this.attempts=0;this.wait=0;this.resumeWait=0;this.closed=false
  if(!this.silent){
   rec.pause();try{rec.currentTime=0}catch(_){}
   rec.muted=muted
   this.tryPlay()
  }
 }
 tryPlay(){
  if(this.closed||this.silent||this.pending||!this.rec)return
  this.pending=true;this.rejected=false;this.attempts++
  try{
   Promise.resolve(this.rec.play()).then(()=>{if(!this.closed){this.pending=false;this.rejected=false}},()=>{if(!this.closed){this.pending=false;this.rejected=true}})
  }catch(_){this.pending=false;this.rejected=true}
 }
 silentFallback(){
  // Give permanently unavailable audio the full remaining dialogue time,
  // without cutting off a playable or temporarily stalled recording.
  this.rec?.pause();this.silent=true;this.pending=false;this.tail=0
 }
 step(dt){
  if(this.closed||this.done)return this.done
  if(this.silent){
   this.clock=Math.min(this.duration,this.clock+dt)
   if(this.clock>=this.duration)this.tail+=dt
   this.done=this.tail>=.22
   return this.done
  }
  const rec=this.rec
  const time=Number.isFinite(rec.currentTime)?rec.currentTime:0
  if(time>.015){this.started=true;this.wait=0}
  this.clock=Math.max(0,time)
  // The actual media-ended event/state, not story elapsed time, unlocks
  // the handoff. Keep a short natural hold after the last spoken syllable.
  if(rec.ended){
   this.tail+=dt;this.done=this.tail>=.22;return this.done
  }
  this.tail=0
  if(rec.error){
   // Actual decoder failure is distinct from waiting or buffering.
   // Keep the remaining silent timeline if playback genuinely cannot run.
   this.silentFallback();return false
  }
  if(!this.started){
   this.wait+=dt
   if(this.rejected&&!this.pending&&this.attempts<2&&this.wait>=.35){
    this.tryPlay();this.wait=0
   }else if((this.rejected&&this.attempts>=2)||this.wait>=15&&time<=.015&&(rec.paused||rec.readyState<=1)){
    this.silentFallback()
   }
  }else if(rec.paused&&!this.pending){
   // Pause/resume or a temporary interruption must resume at the same
   // media position, never cause the next scene to start prematurely.
   this.resumeWait+=dt
   if(this.resumeWait>=.4){this.resumeWait=0;this.tryPlay()}
  }else this.resumeWait=0
  return false
 }
 dispose(){
  this.closed=true
  if(this.rec&&!this.rec.ended)this.rec.pause()
 }
}
