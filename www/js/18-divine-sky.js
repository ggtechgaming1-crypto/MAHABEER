// Celestial blessing visual layer only. The existing story, voice, combat
// and grant functions still own all timing and progression.
const divineSky=(()=>{
 const palette={
  brahma:{rgb:'255,213,132',dust:'255,239,193'},
  vayu:{rgb:'117,219,255',dust:'213,252,255'},
  surya:{rgb:'255,174,57',dust:'255,238,156'},
  mahadev:{rgb:'163,192,255',dust:'237,243,255'}
 }
 const images={}
 for(const key of Object.keys(palette)){
  const img=new Image();img.src='assets/divine/'+key+'.webp';images[key]=img
 }
 let canvas=null,ctx=null,current=null
 const point=new T.Vector3(),headPoint=new T.Vector3()
 function ensure(){
  if(canvas)return
  canvas=document.createElement('canvas');canvas.id='divineSkyLayer'
  canvas.hidden=true;canvas.setAttribute('aria-hidden','true')
  canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;'
  r.domElement.after(canvas);ctx=canvas.getContext('2d',{alpha:true})
 }
 function present(key,alpha,power,target,age){
  if(!palette[key]||alpha<=.001){clear();return}
  current={key,alpha:Math.max(0,Math.min(1,alpha)),power:Math.max(0,Math.min(1,power)),target:target.clone(),age}
 }
 function clear(){current=null;if(canvas)canvas.hidden=true;document.body.classList.remove('divineBlessing')}
 function draw(){
  if(!current||state!=='play'||!story.active||!['prayer','blessing','gift8'].includes(story.kind)){clear();return}
  ensure()
  const {key,alpha,power,target,age}=current,img=images[key],col=palette[key]
  if(!img.complete||!img.naturalWidth){canvas.hidden=true;return}
  const factor=Math.min(1,1280/innerWidth,720/innerHeight)
  const W=Math.max(1,Math.round(innerWidth*factor)),H=Math.max(1,Math.round(innerHeight*factor))
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  canvas.hidden=false;document.body.classList.add('divineBlessing');canvas.dataset.deity=key;canvas.dataset.power=power.toFixed(3)
  ctx.clearRect(0,0,W,H)
  // A very wide, soft glow anchors the apparition to the sky rather than
  // drawing a rectangular poster over the 3D environment.
  const aura=ctx.createRadialGradient(W*.5,H*.235,H*.03,W*.5,H*.28,W*.49)
  aura.addColorStop(0,`rgba(${col.rgb},${alpha*.36})`)
  aura.addColorStop(.43,`rgba(${col.rgb},${alpha*.13})`)
  aura.addColorStop(1,'rgba(0,0,0,0)')
  ctx.fillStyle=aura;ctx.fillRect(0,0,W,H*.74)
  // Frame the face above the visible head, never over the receiving hero.
  cam.updateMatrixWorld(true)
  hero.head.getWorldPosition(headPoint)
  headPoint.y+=.22
  headPoint.project(cam)
  const heroTop=(.5-headPoint.y*.5)*H
  const skyBottom=Math.max(H*.43,Math.min(H*.65,heroTop-H*.035))
  const y=-H*.045,h=skyBottom-y+H*.004*Math.sin(age*.62),w=h*img.naturalWidth/img.naturalHeight*1.09
  const x=(W-w)*.5+W*.004*Math.sin(age*.43)
  ctx.globalAlpha=alpha;ctx.drawImage(img,x,y,w,h);ctx.globalAlpha=1
  // Power flows down from the cloud light toward the actual hero/receiving
  // palm. The original 3D weapon and receiving pose remain on-screen.
  cam.updateMatrixWorld(true)
  point.copy(target).project(cam)
  const tx=(point.x*.5+.5)*W,ty=(.5-point.y*.5)*H
  const sx=W*.5,sy=skyBottom-H*.09
  const intensity=power*alpha
  if(intensity>.006&&Number.isFinite(tx+ty)&&point.z<1&&ty>sy-H*.08){
   const dx=tx-sx,dy=ty-sy,span=Math.max(1,Math.hypot(dx,dy)),nx=-dy/span,ny=dx/span
   const beam=ctx.createLinearGradient(sx,sy,tx,ty)
   beam.addColorStop(0,`rgba(${col.rgb},0)`)
   beam.addColorStop(.24,`rgba(${col.rgb},${.18*intensity})`)
   beam.addColorStop(.76,`rgba(${col.dust},${.42*intensity})`)
   beam.addColorStop(1,`rgba(${col.dust},${.22*intensity})`)
   const cone=(a,b)=>{
    ctx.beginPath();ctx.moveTo(sx+nx*a,sy+ny*a);ctx.lineTo(sx-nx*a,sy-ny*a)
    ctx.lineTo(tx-nx*b,ty-ny*b);ctx.lineTo(tx+nx*b,ty+ny*b);ctx.closePath();ctx.fill()
   }
   ctx.globalCompositeOperation='screen';ctx.fillStyle=beam
   for(let i=0;i<5;i++){ctx.globalAlpha=.40;cone(H*(.104-.017*i),H*(.022-.0035*i))}
   ctx.globalAlpha=.68;cone(H*.019,H*.006);ctx.globalAlpha=1
   const glow=ctx.createRadialGradient(tx,ty,0,tx,ty,H*.105)
   glow.addColorStop(0,`rgba(${col.dust},${.57*intensity})`);glow.addColorStop(1,'rgba(0,0,0,0)')
   ctx.fillStyle=glow;ctx.fillRect(tx-H*.11,ty-H*.11,H*.22,H*.22)
   for(let i=0;i<25;i++){
    const f=(age*.56+i*.097)%1,spread=H*(.075*(1-f)+.012)
    const j=Math.sin(i*7.38+age*1.1)*spread
    ctx.globalAlpha=intensity*(.22+.66*Math.sin(Math.PI*f))
    ctx.fillStyle='rgb('+col.dust+')'
    ctx.beginPath();ctx.arc(sx+dx*f+nx*j,sy+dy*f+ny*j,H*(.0018+(i%4)*.0006),0,Math.PI*2);ctx.fill()
   }
   ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
  }
  // A handful of moving translucent cloud highlights lend depth without
  // animating facial features or adding a heavy 3D mesh/particle system.
  for(let i=0;i<5;i++){
   const cx=W*(.16+i*.17)+W*.025*Math.sin(age*.33+i*1.8)
   const cy=skyBottom-H*(.055+.028*Math.sin(i*2.3+age*.48))
   const g=ctx.createRadialGradient(cx,cy,0,cx,cy,H*.18)
   g.addColorStop(0,`rgba(${col.dust},${.07*alpha})`);g.addColorStop(1,'rgba(0,0,0,0)')
   ctx.fillStyle=g;ctx.fillRect(cx-H*.18,cy-H*.18,H*.36,H*.36)
  }
 }
 return {present,draw,clear,get current(){return current}}
})()
