// Veer's materials stay local to his rig. Small repeating maps use the existing lights.
const veerFinish=(()=>{
 const rand=seeded(715)
 function tile(n,paint){
  const tex=texture(n,n,paint)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy())
  return tex
 }
 function grain(c,n,base,rnd,weave=0){
  const pixels=c.createImageData(n,n)
  for(let i=0;i<n*n;i++){
   const x=i%n,y=Math.floor(i/n)
   const a=base+rnd*(rand()-.5)+weave*(cos(PI*x*.5)*.5+sin(PI*y*.5)*.5)
   pixels.data.set([a,a,a,255],4*i)
  }
  c.putImageData(pixels,0,0)
 }
 const pores=tile(256,(c,n)=>grain(c,n,126,74))
 pores.repeat.set(3,3)
 // Soft occlusion at the collar and below the jaw, with paired neck tendons.
 const neck=tile(128,(c,n)=>{
  const pixels=c.createImageData(n,n),noise=seeded(203)
  for(let i=0;i<n*n;i++){
   const u=Math.abs((i%n)/n-.5),v=Math.floor(i/n)/n
   const ridge=u-.152+.108*v
   const l=.53+.31*sin(PI*v)+.16*Math.exp(-1900*ridge*ridge)
          -.15*Math.exp(-900*(ridge+.043)**2)+.07*noise()
   pixels.data.set([157*l,106*l,82*l,255],i*4)
  }
  c.putImageData(pixels,0,0)
 })
 const fabric=tile(256,(c,n)=>{
  grain(c,n,226,29,21)
  for(let y=-20;y<290;y+=31){
   c.strokeStyle='#1c100b26';c.lineWidth=1.4
   c.beginPath();c.moveTo(0,y);c.bezierCurveTo(80,y-19,160,y+19,256,y);c.stroke()
  }
 })
 const leather=tile(256,(c,n)=>{
  grain(c,n,212,56)
  for(let i=0;i<843;i++){
   c.strokeStyle=i%3?'#13090035':'#ffe6af40';c.lineWidth=rand()*1.4
   let x=rand()*n,y=rand()*n
   c.beginPath();c.moveTo(x,y)
   for(let k=0;k<4;k++)c.lineTo(x+=rand()*3,y+=rand()*4-2)
   c.stroke()
  }
  for(const y of [14,242]){
   c.beginPath();c.moveTo(0,y);c.lineTo(n,y);c.lineWidth=8;c.strokeStyle='#261405be';c.stroke()
   c.setLineDash([9,7]);c.lineWidth=6;c.strokeStyle='#fff3d3';c.stroke();c.setLineDash([])
  }
 })
 const brushed=tile(256,(c,n)=>{
  grain(c,n,207,33)
  for(let i=0;i<1150;i++){
   const x=rand()*n,y=rand()*n
   c.strokeStyle=i%3?'#28180b3a':'#ffffff69';c.lineWidth=.33+rand()
   c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*24,y+rand()*5-2.5);c.stroke()
  }
  for(let i=0;i<260;i++){
   const y=i%2?rand()*14:n-rand()*14
   c.fillStyle=i%4?'#fff9e998':'#3825108c';c.fillRect(rand()*n,y,rand()*8,rand()*2.9)
  }
 })
 const braid=tile(128,(c,n)=>{
  grain(c,n,207,20)
  for(let i=0;i<99;i++){
   const x=rand()*n
   c.strokeStyle=i%3?'#16111577':'#fff1df55';c.lineWidth=rand()*1.6
   c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+6,38,x-6,87,x,128);c.stroke()
  }
 })
 const hem=tile(256,(c,n)=>{
  c.fillStyle='#901f1a';c.fillRect(0,0,n,n)
  for(let x of [3,9,16,236,246,252]){
   c.fillStyle=x%2?'#ffc67a':'#bd7737';c.fillRect(x,0,3,n)
  }
  for(let x of [39,214])for(let y=0;y<=256;y+=32){
   c.fillStyle='#d1873d';c.beginPath();c.moveTo(x-13,y);c.lineTo(x,y+14);c.lineTo(x+13,y);c.lineTo(x,y-14);c.fill()
   c.fillStyle='#6f2118';c.fillRect(x-3,y-3,6,6)
  }
  for(let y=0;y<256;y+=2){c.fillStyle='#2c121223';c.fillRect(0,y,256,1)}
 })
 // Woven indigo panels. Bake the zari border, paisleys, seams and fold shadows
 // into one shared texture instead of individual strips and rivets.
 const brocade=tile(512,(c,n)=>{
  c.fillStyle='#1c3954';c.fillRect(0,0,n,n)
  const diamond=(x,y,w,h,color)=>{
   c.fillStyle=color;c.beginPath();c.moveTo(x-w,y);c.lineTo(x,y-h);c.lineTo(x+w,y);c.lineTo(x,y+h);c.fill()
  }
  for(let j=0;j<11;j++)for(let i=0;i<9;i++){
   const x=i*61+30*(j%2),y=j*52
   diamond(x,y,12,6,'#415b6a');diamond(x,y,9,5,'#1b344f')
   c.strokeStyle='#53656e';c.lineWidth=1.5
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-13,y-7,x+4,y-15);c.quadraticCurveTo(x+11,y-6,x,y);c.stroke()
  }
  c.fillStyle='#761e18';c.fillRect(443,0,69,n);c.fillRect(0,475,n,37)
  for(const x of [6,15,428,442,452,501]){
   c.fillStyle='#dcac61';c.fillRect(x,0,x===442?7:3,n)
  }
  for(const y of [451,465,477,506]){
   c.fillStyle='#efb567';c.fillRect(0,y,n,y===465?5:2)
  }
  for(let i=0;i<13;i++){
   diamond(477,20+i*40,18,16,'#f6bf6a');diamond(477,20+i*40,8,9,'#87331b')
   diamond(i*40+15,491,16,8,'#e4aa5e')
  }
  c.strokeStyle='#c29554';c.lineWidth=4
  for(let i=0;i<7;i++){
   const x=50+58*i
   c.beginPath();c.moveTo(x-26,448);c.bezierCurveTo(x-33,435,x-6,434,x,413)
   c.bezierCurveTo(x+6,434,x+33,435,x+26,448);c.stroke()
   diamond(x,439,8,8,'#d2a058')
  }
  for(let x=0;x<n;x++){
   const k=sin(x*.061)+.5*cos(.082*x)+.27*sin(.135*x)
   c.fillStyle=k>0?'rgba(0,3,13,'+k*.28+')':'rgba(171,199,230,'+-k*.073+')'
   c.fillRect(x,0,1,n)
  }
  for(let y=0;y<n;y+=2){c.fillStyle='#11071125';c.fillRect(0,y,n,1)}
 })
 const make=(color,map,roughness,metalness,bumpScale,vertexColors=false)=>new T.MeshStandardMaterial({
  color,map,roughness,metalness,bumpMap:map,bumpScale,side:T.DoubleSide,vertexColors
 })
 const cloth=color=>make(color,fabric,.92,0,.0009)
 const hide=color=>make(color,leather,.69,.045,.0012)
 const steel=color=>make(color,brushed,.36,.47,.0011)
 return {pores,neck:new T.MeshStandardMaterial({map:neck,bumpMap:pores,bumpScale:.00032,roughness:.91}),skin:new T.MeshStandardMaterial({color:0x9e6350,bumpMap:pores,bumpScale:.00027,roughness:.89}),
  brocade:make(0xffffff,brocade,.87,.02,.0013),roots:make(0x1f1919,braid,.86,.01,.0003),
  locks:[0x292121,0x453735,0x314556].map(color=>make(color,braid,.67,.035,.00038,true)),
  wrap:cloth(0xc02e19),trim:make(0xffffff,hem,.81,.045,.00048),
  indigo:cloth(0x193555),pants:cloth(0x313346),black:cloth(0x182137),
  strap:hide(0x783e28),boot:hide(0x362322),iron:steel(0x567591),bronze:steel(0xe9ae63),
  alloy:make(0xffffff,brushed,.435,.43,.00073,true)}
})()

// Keep the hip and knee pivots, but model the boot around an articulated ankle.
function veerLeg(body,s){
 const m=veerFinish
 const thigh=group(body,.153*s,1.305,.046*s),knee=group(thigh,0,-.625)
 const foot=group(knee,0,-.528)
 sculpt(thigh,m.pants,[[-.65,.077,.087],[-.591,.089,.099],[-.549,.116,.122],[-.528,.096,.105],[-.482,.111,.109],[-.459,.102,.107],[-.358,.126,.13],[-.25,.132,.145],[-.192,.153,.163],[-.159,.14,.149],[-.024,.153,.162],[.044,.142,.156]],.054)
 sculpt(knee,m.boot,[[-.588,.078,.086],[-.52,.078,.076],[-.421,.084,.094],[-.327,.094,.101],[-.22,.107,.132,.019],[-.112,.103,.117,.011],[-.05,.09,.098],[.061,.079,.082]],.045)
 for(let y of [-.413,-.47])sculpt(knee,m.strap,[[y-.023,.089,.092],[y+.023,.092,.103]])
 sculpt(foot,m.boot,[[-.127,.091,.178,-.064],[-.112,.098,.189,-.066],[-.071,.096,.175,-.058],[-.046,.089,.158,-.037],[-.011,.083,.111,-.015],[.037,.082,.085],[.059,.078,.083]],.043)
 sculpt(foot,m.black,[[-.147,.089,.18,-.066],[-.132,.098,.192,-.066],[-.108,.098,.192,-.066]],.01)
 sculpt(foot,m.strap,[[-.102,.098,.116,-.149],[-.067,.094,.094,-.144],[-.041,.077,.075,-.133]])
 packDetails(knee);packDetails(foot)
 return {s,thigh,knee,foot}
}
// Correct only the rendered soles. Root travel, attack sockets and animation
// clocks are independent of this contact pass, including on the landing pose.
const solePoint=new T.Vector3(),soleRotation=new T.Quaternion(),soleFlat=new T.Quaternion()
const soleToe=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-1.12)
function fitBoots(h){
 const height=h.p.y+h.body.position.y
 for(const {thigh,knee,foot} of h.legs){
  // Fold the shin up behind the kneeling leg and rest on the ball of the foot.
  const kneeY=height+thigh.position.y+solePoint.copy(knee.position).applyQuaternion(thigh.quaternion).y
  const kneel=ease((.27-kneeY)/.125)
  thigh.position.y+=Math.max(0,.15-kneeY)
  knee.rotation.x+=(-1.86-thigh.rotation.x-knee.rotation.x)*kneel
  soleRotation.multiplyQuaternions(thigh.quaternion,knee.quaternion)
  const ankle=Math.max(.15,kneeY)+solePoint.copy(foot.position).applyQuaternion(soleRotation).y
  const plant=1-ease((ankle-.187)/.184)
  soleFlat.copy(soleRotation).invert()
  foot.quaternion.identity().slerp(soleFlat,plant)
  if(kneel>0)foot.quaternion.slerp(soleFlat.multiply(soleToe),kneel)
  // Keep the natural lift on the moving leg. Test both ends of a tilted sole.
  const tip=solePoint.set(0,-.147,-.258).applyQuaternion(foot.quaternion).applyQuaternion(soleRotation).y
  const heel=solePoint.set(0,-.147,.126).applyQuaternion(foot.quaternion).applyQuaternion(soleRotation).y
  const gap=ankle+Math.min(tip,heel)-.002
  thigh.position.y-=gap<0?gap:Math.min(.035,gap)*plant*(1-kneel)
 }
}
// ============================================================================
// MAHAVEER v10 UPPER-BODY UPGRADE (Fitted Golden Cuirass + Realistic Bare Arms)
// Preserves original face/head/hair/rig, red scarf, lower outfit & weapons.
// ============================================================================
const mahaveerV10 = (() => {
 let cache = null;

 function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
 function smooth(e0, e1, x) {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
 }
 function bell(x, c, w) {
  const d = (x - c) / w;
  return Math.exp(-d * d);
 }

 // Lightweight procedural warm temple/studio PMREM environment map for metallic gold & gem only.
 function buildGoldEnvMap() {
  const w = 256, h = 128;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const c = cv.getContext('2d');

  const bg = c.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0.00, '#3e2d24');
  bg.addColorStop(0.28, '#966638');
  bg.addColorStop(0.46, '#2b1e16');
  bg.addColorStop(0.55, '#160f0b');
  bg.addColorStop(1.00, '#241911');
  c.fillStyle = bg;
  c.fillRect(0, 0, w, h);

  const lobes = [
   [w * 0.22, h * 0.28, 46, 'rgba(255,244,210,0.98)'],
   [w * 0.22, h * 0.28, 86, 'rgba(255,198,116,0.55)'],
   [w * 0.74, h * 0.34, 36, 'rgba(175,220,255,0.68)'],
   [w * 0.52, h * 0.20, 42, 'rgba(255,224,158,0.78)'],
   [w * 0.88, h * 0.48, 28, 'rgba(255,176,82,0.72)'],
   [w * 0.10, h * 0.52, 24, 'rgba(255,170,74,0.58)'],
   [w * 0.42, h * 0.62, 38, 'rgba(16,10,6,0.88)'],
   [w * 0.64, h * 0.58, 44, 'rgba(14,10,8,0.88)']
  ];
  for (const [x, y, rad, col] of lobes) {
   const g = c.createRadialGradient(x, y, 1, x, y, rad);
   g.addColorStop(0, col);
   g.addColorStop(1, 'rgba(0,0,0,0)');
   c.fillStyle = g;
   c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  const src = new T.CanvasTexture(cv);
  src.mapping = T.EquirectangularReflectionMapping;
  src.colorSpace = T.SRGBColorSpace;
  const pmrem = new T.PMREMGenerator(r);
  pmrem.compileEquirectangularShader();
  const rt = pmrem.fromEquirectangular(src);
  src.dispose();
  pmrem.dispose();
  return rt.texture;
 }

 // Convert grayscale height canvas into a crisp tangent-space RGB normal map.
 function heightToNormalTexture(heightCanvas, strength, wrapS, wrapT) {
  const w = heightCanvas.width, h = heightCanvas.height;
  const src = heightCanvas.getContext('2d').getImageData(0, 0, w, h).data;
  const out = document.createElement('canvas');
  out.width = w; out.height = h;
  const ctx = out.getContext('2d');
  const dst = ctx.createImageData(w, h);
  const d = dst.data;

  const sample = (x, y) => {
   const xi = ((x % w) + w) % w;
   const yi = y < 0 ? 0 : y >= h ? h - 1 : y;
   return src[(yi * w + xi) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
   for (let x = 0; x < w; x++) {
    const tl = sample(x - 1, y - 1), tc = sample(x, y - 1), tr = sample(x + 1, y - 1);
    const ml = sample(x - 1, y),                             mr = sample(x + 1, y);
    const bl = sample(x - 1, y + 1), bc = sample(x, y + 1), br = sample(x + 1, y + 1);
    const dx = (tr + 2 * mr + br) - (tl + 2 * ml + bl);
    const dy = (bl + 2 * bc + br) - (tl + 2 * tc + tr);
    let nx = -dx * strength, ny = -dy * strength, nz = 1.0;
    const inv = 1 / Math.hypot(nx, ny, nz);
    nx *= inv; ny *= inv; nz *= inv;
    const idx = (y * w + x) * 4;
    d[idx]     = Math.round((nx * 0.5 + 0.5) * 255);
    d[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
    d[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
    d[idx + 3] = 255;
   }
  }
  ctx.putImageData(dst, 0, 0);
  const tex = new T.CanvasTexture(out);
  tex.wrapS = wrapS; tex.wrapT = wrapT;
  tex.anisotropy = Math.min(4, r.capabilities.getMaxAnisotropy());
  return tex;
 }

 // 1024x1024 Indian-inspired engraved antique gold cuirass PBR maps (albedo, normal, roughness).
 function buildCuirassTextures() {
  const N = handheld ? 512 : 1024;
  const sc = N / 1024;
  const rand = seeded(941);

  const hCv = document.createElement('canvas');
  hCv.width = N; hCv.height = N;
  const c = hCv.getContext('2d');

  c.fillStyle = 'rgb(142,142,142)';
  c.fillRect(0, 0, N, N);

  const baseImg = c.getImageData(0, 0, N, N);
  const bd = baseImg.data;
  for (let i = 0; i < N * N; i++) {
   const x = i % N, y = (i / N) | 0;
   const m = Math.sin(x * 0.10 / sc) * Math.cos(y * 0.12 / sc) * 4.0 + (rand() - 0.5) * 8.5;
   const v = Math.max(0, Math.min(255, Math.round(142 + m)));
   const p = i * 4;
   bd[p] = bd[p + 1] = bd[p + 2] = v; bd[p + 3] = 255;
  }
  c.putImageData(baseImg, 0, 0);

  c.save();
  c.scale(sc, sc);
  c.lineCap = 'round';
  c.lineJoin = 'round';

  function engravePath(drawFn, width, ridge, groove) {
   c.save();
   c.strokeStyle = `rgb(${ridge},${ridge},${ridge})`;
   c.lineWidth = width + 5.5;
   drawFn(); c.stroke();
   c.strokeStyle = `rgb(${groove},${groove},${groove})`;
   c.lineWidth = width;
   drawFn(); c.stroke();
   c.restore();
  }

  function reliefPetal(cx, cy, len, wid, angle, fillH, grooveH) {
   c.save();
   c.translate(cx, cy);
   c.rotate(angle);
   c.fillStyle = `rgb(${grooveH},${grooveH},${grooveH})`;
   c.beginPath();
   c.moveTo(0, 4);
   c.bezierCurveTo(-wid * 1.15, -len * 0.34, -wid * 0.85, -len * 0.78, 0, -len - 5);
   c.bezierCurveTo(wid * 0.85, -len * 0.78, wid * 1.15, -len * 0.34, 0, 4);
   c.closePath(); c.fill();

   const g = c.createLinearGradient(0, 0, 0, -len);
   g.addColorStop(0, `rgb(${fillH - 25},${fillH - 25},${fillH - 25})`);
   g.addColorStop(0.55, `rgb(${fillH},${fillH},${fillH})`);
   g.addColorStop(1, `rgb(${Math.min(255, fillH + 20)},${Math.min(255, fillH + 20)},${Math.min(255, fillH + 20)})`);
   c.fillStyle = g;
   c.beginPath();
   c.moveTo(0, 0);
   c.bezierCurveTo(-wid, -len * 0.34, -wid * 0.72, -len * 0.76, 0, -len);
   c.bezierCurveTo(wid * 0.72, -len * 0.76, wid, -len * 0.34, 0, 0);
   c.closePath(); c.fill();

   c.strokeStyle = `rgb(${grooveH + 22},${grooveH + 22},${grooveH + 22})`;
   c.lineWidth = 2.4;
   c.beginPath(); c.moveTo(0, -len * 0.14); c.lineTo(0, -len * 0.78); c.stroke();
   c.restore();
  }

  function swirlScroll(x0, y0, dir, scale) {
   engravePath(() => {
    c.beginPath();
    c.moveTo(x0, y0);
    c.bezierCurveTo(
     x0 + dir * 36 * scale, y0 - 30 * scale,
     x0 + dir * 72 * scale, y0 + 12 * scale,
     x0 + dir * 50 * scale, y0 + 46 * scale
    );
    c.bezierCurveTo(
     x0 + dir * 32 * scale, y0 + 64 * scale,
     x0 + dir * 10 * scale, y0 + 42 * scale,
     x0 + dir * 24 * scale, y0 + 26 * scale
    );
   }, 4.8 * scale, 228, 38);
   engravePath(() => {
    c.beginPath();
    c.moveTo(x0 + dir * 34 * scale, y0 - 4 * scale);
    c.quadraticCurveTo(x0 + dir * 60 * scale, y0 - 36 * scale, x0 + dir * 84 * scale, y0 - 18 * scale);
   }, 3.4 * scale, 218, 48);
  }

  const cx = 512;

  // 1. Pectoral contoured V-arch border separating upper chest from abdomen
  engravePath(() => {
   c.beginPath();
   c.moveTo(cx - 410, 365);
   c.bezierCurveTo(cx - 245, 422, cx - 95, 458, cx, 526);
   c.bezierCurveTo(cx + 95, 458, cx + 245, 422, cx + 410, 365);
  }, 10, 240, 26);
  engravePath(() => {
   c.beginPath();
   c.moveTo(cx - 385, 398);
   c.bezierCurveTo(cx - 230, 452, cx - 88, 490, cx, 560);
   c.bezierCurveTo(cx + 88, 490, cx + 230, 452, cx + 385, 398);
  }, 5.5, 228, 36);

  // 2. Radiating double diamond filigree framing the central sternum gem
  for (const rScale of [1.0, 1.42]) {
   engravePath(() => {
    c.beginPath();
    c.moveTo(cx, 345 - 92 * rScale);
    c.lineTo(cx + 96 * rScale, 345);
    c.lineTo(cx, 345 + 98 * rScale);
    c.lineTo(cx - 96 * rScale, 345);
    c.closePath();
   }, rScale === 1 ? 6.5 : 4.2, 238, 30);
  }

  // 3. Symmetrical Indian Rajput scrollwork across pectorals, mid-abdomen, ribs & obliques
  for (const s of [-1, 1]) {
   swirlScroll(cx + s * 96, 248, s, 1.25);
   swirlScroll(cx + s * 168, 326, s, 1.15);
   swirlScroll(cx + s * 62, 168, s, 0.92);
   reliefPetal(cx + s * 188, 282, 54, 18, s * 0.72, 232, 40);
   reliefPetal(cx + s * 255, 345, 48, 16, s * 1.05, 226, 44);
   reliefPetal(cx + s * 124, 404, 42, 14, s * 2.15, 224, 44);

   swirlScroll(cx + s * 36, 565, s, 1.22);
   swirlScroll(cx + s * 135, 530, s, 1.18);
   swirlScroll(cx + s * 238, 495, s, 1.10);
   swirlScroll(cx + s * 155, 645, s, 1.18);
   swirlScroll(cx + s * 275, 615, s, 1.08);
   swirlScroll(cx + s * 185, 760, s, 1.05);
   swirlScroll(cx + s * 315, 735, s, 1.00);

   engravePath(() => {
    c.beginPath();
    c.moveTo(cx + s * 275, 455);
    c.quadraticCurveTo(cx + s * 365, 560, cx + s * 315, 695);
   }, 6.5, 230, 36);
   engravePath(() => {
    c.beginPath();
    c.moveTo(cx + s * 215, 510);
    c.quadraticCurveTo(cx + s * 295, 630, cx + s * 245, 790);
   }, 5.0, 222, 42);

   reliefPetal(cx + s * 78, 632, 56, 17, s * 0.45, 228, 40);
   reliefPetal(cx + s * 112, 705, 48, 15, s * 0.85, 222, 44);
  }

  // 4. Signature Indian Lotus Motif positioned clearly above the red waist wrap
  const ly = 842;
  reliefPetal(cx, ly, 185, 38, 0, 246, 26);
  for (const s of [-1, 1]) {
   reliefPetal(cx + s * 22, ly + 4, 158, 33, s * 0.34, 238, 30);
   reliefPetal(cx + s * 46, ly + 10, 128, 28, s * 0.68, 230, 34);
   reliefPetal(cx + s * 72, ly + 18, 96, 22, s * 1.02, 222, 38);
   reliefPetal(cx + s * 98, ly + 22, 66, 16, s * 1.32, 214, 42);
  }
  reliefPetal(cx, ly - 12, 78, 19, 0, 250, 34);

  // 5. Lower waist beaded border trim + fine micro-wear scratches
  engravePath(() => { c.beginPath(); c.moveTo(0, 915); c.lineTo(1024, 915); }, 7, 240, 28);
  engravePath(() => { c.beginPath(); c.moveTo(0, 945); c.lineTo(1024, 945); }, 6, 236, 32);
  for (let x = 12; x < 1024; x += 24) {
   c.fillStyle = 'rgb(248,248,248)';
   c.beginPath(); c.arc(x, 930, 4.8, 0, TAU); c.fill();
  }
  for (let i = 0; i < 360; i++) {
   const x = rand() * 1024, y = 70 + rand() * 830;
   const len = 10 + rand() * 32, ang = (rand() - 0.5) * 1.4;
   c.strokeStyle = i % 3 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(20,20,20,0.18)';
   c.lineWidth = 0.7 + rand() * 0.7;
   c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); c.stroke();
  }
  c.restore();

  const hData = c.getImageData(0, 0, N, N).data;
  const aCv = document.createElement('canvas'); aCv.width = N; aCv.height = N;
  const aCtx = aCv.getContext('2d'); const aImg = aCtx.createImageData(N, N);
  const rCv = document.createElement('canvas'); rCv.width = N; rCv.height = N;
  const rCtx = rCv.getContext('2d'); const rImg = rCtx.createImageData(N, N);
  const ad = aImg.data, rd = rImg.data;

  for (let i = 0; i < N * N; i++) {
   const p = i * 4;
   const h = hData[p] / 255;
   const grain = (rand() - 0.5) * 0.03;

   let cr, cg, cb;
   if (h < 0.36) {
    const t = h / 0.36;
    cr = 36 + t * 94;
    cg = 22 + t * 64;
    cb = 9  + t * 25;
   } else if (h < 0.68) {
    const t = (h - 0.36) / 0.32;
    cr = 130 + t * 84;
    cg = 86  + t * 74;
    cb = 34  + t * 34;
   } else {
    const t = (h - 0.68) / 0.32;
    cr = 214 + t * 38;
    cg = 160 + t * 56;
    cb = 68  + t * 54;
   }
   ad[p]     = Math.max(0, Math.min(255, Math.round(cr + grain * 52)));
   ad[p + 1] = Math.max(0, Math.min(255, Math.round(cg + grain * 42)));
   ad[p + 2] = Math.max(0, Math.min(255, Math.round(cb + grain * 24)));
   ad[p + 3] = 255;

   const rough = clamp01(0.84 - h * 0.66 + grain * 1.3);
   const rv = Math.round(rough * 255);
   rd[p] = rd[p + 1] = rd[p + 2] = rv; rd[p + 3] = 255;
  }
  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const map = new T.CanvasTexture(aCv);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = T.ClampToEdgeWrapping; map.wrapT = T.ClampToEdgeWrapping;
  map.anisotropy = Math.min(4, r.capabilities.getMaxAnisotropy());

  const roughnessMap = new T.CanvasTexture(rCv);
  roughnessMap.wrapS = T.ClampToEdgeWrapping; roughnessMap.wrapT = T.ClampToEdgeWrapping;
  roughnessMap.anisotropy = Math.min(4, r.capabilities.getMaxAnisotropy());

  const normalMap = heightToNormalTexture(hCv, 2.4, T.ClampToEdgeWrapping, T.ClampToEdgeWrapping);
  return { map, normalMap, roughnessMap };
 }

 // 512x512 realistic Indian bare-skin PBR textures: pores, subtle veins, joint creases, natural roughness.
 function buildSkinTextures(withArmHair = false) {
  const N = 512;
  const rand = seeded(409);

  const aCv = document.createElement('canvas'); aCv.width = N; aCv.height = N;
  const aCtx = aCv.getContext('2d');
  const hCv = document.createElement('canvas'); hCv.width = N; hCv.height = N;
  const hCtx = hCv.getContext('2d');
  const rCv = document.createElement('canvas'); rCv.width = N; rCv.height = N;
  const rCtx = rCv.getContext('2d');

  const aImg = aCtx.createImageData(N, N);
  const hImg = hCtx.createImageData(N, N);
  const rImg = rCtx.createImageData(N, N);
  const ad = aImg.data, hd = hImg.data, rd = rImg.data;

  for (let y = 0; y < N; y++) {
   const v = y / N;
   for (let x = 0; x < N; x++) {
    const u = x / N;
    const p = (y * N + x) * 4;

    const mottle =
     Math.sin(u * TAU * 3 + Math.cos(v * TAU * 2) * 1.4) * 0.35 +
     Math.sin(u * TAU * 7 - v * TAU * 5) * 0.25 +
     Math.cos((u + v) * TAU * 11) * 0.15;
    const pore =
     Math.sin(x * 0.90) * Math.sin(y * 0.90) * 0.34 +
     (rand() - 0.5) * 0.66;

    // Photorealistic warm Indian wheatish-tan skin matching Mahaveer's face with subtle sun-kissed outer side
    const tanShift = Math.sin(u * TAU) * 6.2;
    const freckle = rand() > 0.9965 ? -14 : 0;
    const microWarm = Math.cos(u * TAU * 17 + v * TAU * 13) * 1.9;
    const rCol = 160 + mottle * 6.2 + tanShift + pore * 4.6 + microWarm + freckle;
    const gCol = 109 + mottle * 4.6 + tanShift * 0.68 + pore * 3.4 + microWarm * 0.7 + freckle * 0.8;
    const bCol = 81  + mottle * 3.5 + tanShift * 0.50 + pore * 2.6 + microWarm * 0.5 + freckle * 0.65;

    ad[p]     = Math.max(0, Math.min(255, Math.round(rCol)));
    ad[p + 1] = Math.max(0, Math.min(255, Math.round(gCol)));
    ad[p + 2] = Math.max(0, Math.min(255, Math.round(bCol)));
    ad[p + 3] = 255;

    const hv = Math.max(0, Math.min(255, Math.round(128 + pore * 26 + mottle * 7)));
    hd[p] = hd[p + 1] = hd[p + 2] = hv; hd[p + 3] = 255;

    const rv = Math.max(0, Math.min(255, Math.round((0.55 - mottle * 0.05 - pore * 0.045) * 255)));
    rd[p] = rd[p + 1] = rd[p + 2] = rv; rd[p + 3] = 255;
   }
  }
  aCtx.putImageData(aImg, 0, 0);
  hCtx.putImageData(hImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  // Subtle branching surface veins (cephalic, median cubital & forearm flexor paths)
  const veins = [
   [[142, 42], [150, 140], [164, 245], [155, 360], [148, 468]],
   [[158, 220], [192, 285], [218, 368], [210, 455]],
   [[332, 85], [344, 190], [326, 305], [340, 420]],
   [[334, 250], [302, 330], [295, 425]]
  ];
  for (const pts of veins) {
   aCtx.save();
   aCtx.strokeStyle = 'rgba(62,74,70,0.18)';
   aCtx.lineWidth = 4.2;
   aCtx.lineCap = 'round';
   aCtx.beginPath();
   aCtx.moveTo(pts[0][0], pts[0][1]);
   for (let i = 1; i < pts.length; i++) {
    const mx = (pts[i - 1][0] + pts[i][0]) * 0.5;
    const my = (pts[i - 1][1] + pts[i][1]) * 0.5;
    aCtx.quadraticCurveTo(pts[i - 1][0], pts[i - 1][1], mx, my);
   }
   aCtx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
   aCtx.stroke();
   aCtx.restore();

   hCtx.save();
   hCtx.strokeStyle = 'rgba(210,210,210,0.34)';
   hCtx.lineWidth = 3.8;
   hCtx.lineCap = 'round';
   hCtx.beginPath();
   hCtx.moveTo(pts[0][0], pts[0][1]);
   for (let i = 1; i < pts.length; i++) {
    const mx = (pts[i - 1][0] + pts[i][0]) * 0.5;
    const my = (pts[i - 1][1] + pts[i][1]) * 0.5;
    hCtx.quadraticCurveTo(pts[i - 1][0], pts[i - 1][1], mx, my);
   }
   hCtx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
   hCtx.stroke();
   hCtx.restore();
  }

  for (let i = 0; i < 90; i++) {
   const x = rand() * N, y = rand() * N, len = 12 + rand() * 30;
   hCtx.strokeStyle = 'rgba(74,74,74,0.20)';
   hCtx.lineWidth = 0.85;
   hCtx.beginPath(); hCtx.moveTo(x, y); hCtx.quadraticCurveTo(x + len * 0.5, y + 2, x + len, y); hCtx.stroke();
  }

  // Delicate, subtle, natural fine arm hair (barely-there realistic follicle strokes along outer arm & forearm)
  if (withArmHair) {
   const hairRand = seeded(5821);
   aCtx.save();
   hCtx.save();
   aCtx.lineCap = 'round';
   hCtx.lineCap = 'round';
   for (let i = 0; i < 1650; i++) {
    const hx = hairRand() * N;
    const hy = hairRand() * N;
    // Concentrate naturally on outer/lateral side (u near 0.15..0.85), sparser on inner arm
    const uFrac = hx / N;
    const outerBias = 0.45 + 0.55 * Math.sin(uFrac * Math.PI);
    if (hairRand() > outerBias) continue;
    const len = 4.2 + hairRand() * 6.8;
    const drift = (hairRand() - 0.35) * 3.4;
    const alpha = 0.135 + hairRand() * 0.125; // very fine, light & natural up close
    const lw = 0.52 + hairRand() * 0.48;
    aCtx.strokeStyle = `rgba(34,22,16,${alpha.toFixed(3)})`;
    aCtx.lineWidth = lw;
    aCtx.beginPath();
    aCtx.moveTo(hx, hy);
    aCtx.quadraticCurveTo(hx + drift * 0.55, hy + len * 0.52, hx + drift, hy + len);
    aCtx.stroke();
    hCtx.strokeStyle = `rgba(155,155,155,${(alpha * 0.9).toFixed(3)})`;
    hCtx.lineWidth = lw * 0.85;
    hCtx.beginPath();
    hCtx.moveTo(hx, hy);
    hCtx.quadraticCurveTo(hx + drift * 0.55, hy + len * 0.52, hx + drift, hy + len);
    hCtx.stroke();
   }
   aCtx.restore();
   hCtx.restore();
  }

  const map = new T.CanvasTexture(aCv);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = T.RepeatWrapping; map.wrapT = T.RepeatWrapping;
  map.anisotropy = Math.min(4, r.capabilities.getMaxAnisotropy());

  const roughnessMap = new T.CanvasTexture(rCv);
  roughnessMap.wrapS = T.RepeatWrapping; roughnessMap.wrapT = T.RepeatWrapping;

  const normalMap = heightToNormalTexture(hCv, 1.05, T.RepeatWrapping, T.RepeatWrapping);
  return { map, normalMap, roughnessMap };
 }

 function materials() {
  if (cache) return cache;
  const envMap = buildGoldEnvMap();
  const cuirassTex = buildCuirassTextures();
  const skinTex = buildSkinTextures(false);
  const armSkinTex = buildSkinTextures(true);

  const cuirass = new T.MeshStandardMaterial({
   color: 0xffffff,
   map: cuirassTex.map,
   normalMap: cuirassTex.normalMap,
   normalScale: new T.Vector2(1.45, 1.45),
   roughnessMap: cuirassTex.roughnessMap,
   roughness: 1.0,
   metalness: 0.86,
   envMap,
   envMapIntensity: 1.28,
   side: T.DoubleSide
  });

  const goldTrim = new T.MeshStandardMaterial({
   color: 0xe6b95c,
   roughness: 0.24,
   metalness: 0.90,
   envMap,
   envMapIntensity: 1.38,
   bumpMap: cuirassTex.roughnessMap,
   bumpScale: 0.0007,
   side: T.DoubleSide
  });

  const goldDark = new T.MeshStandardMaterial({
   color: 0x6f4b1d,
   roughness: 0.42,
   metalness: 0.84,
   envMap,
   envMapIntensity: 1.05,
   side: T.DoubleSide
  });

  const cyanGem = new T.MeshPhysicalMaterial({
   color: 0x22dcff,
   emissive: 0x10a8df,
   emissiveIntensity: 0.72,
   roughness: 0.08,
   metalness: 0.12,
   clearcoat: 1.0,
   clearcoatRoughness: 0.05,
   envMap,
   envMapIntensity: 1.55
  });

  // Bare skin (lightweight MeshStandardMaterial on mobile to prevent GPU heating; MeshPhysicalMaterial on desktop)
  const bareSkin = handheld ? new T.MeshStandardMaterial({
   color: 0xffffff,
   map: skinTex.map,
   normalMap: skinTex.normalMap,
   normalScale: new T.Vector2(0.76, 0.76),
   roughnessMap: skinTex.roughnessMap,
   roughness: 0.88,
   metalness: 0.02,
   side: T.FrontSide
  }) : new T.MeshPhysicalMaterial({
   color: 0xffffff,
   map: skinTex.map,
   normalMap: skinTex.normalMap,
   normalScale: new T.Vector2(0.76, 0.76),
   roughnessMap: skinTex.roughnessMap,
   roughness: 0.94,
   metalness: 0.0,
   clearcoat: 0.08,
   clearcoatRoughness: 0.62,
   sheen: 0.24,
   sheenRoughness: 0.72,
   sheenColor: new T.Color(0xe6ac88),
   side: T.FrontSide
  });

  // Dedicated vertex-colored bare skin for continuous skinned arms (subtle fine arm hair + natural skin sheen)
  const bareSkinArm = bareSkin.clone();
  bareSkinArm.map = armSkinTex.map;
  bareSkinArm.normalMap = armSkinTex.normalMap;
  bareSkinArm.roughnessMap = armSkinTex.roughnessMap;
  bareSkinArm.normalScale = new T.Vector2(0.84, 0.84);
  bareSkinArm.vertexColors = true;

  cache = { envMap, cuirass, goldTrim, goldDark, cyanGem, bareSkin, bareSkinArm };
  return cache;
 }

 // Shared torso anatomical profile function (athletic V-taper, sculpted pecs, flat abs, no inflation).
 function torsoPointAngle(a, v, inflate = 0) {
  const sa = Math.sin(a), ca = Math.cos(a);
  const absSa = Math.abs(sa);
  const front = Math.max(0, ca);
  const back = Math.max(0, -ca);

  const frontHemDrop = -0.030 * Math.pow(front, 1.8) * (1 - smooth(0.0, 0.35, v));
  const y = 0.148 + v * 0.548 + frontHemDrop;

  let rx =
   0.222
   + 0.024 * smooth(0.0, 0.32, v)
   + 0.078 * smooth(0.28, 0.68, v)
   - 0.048 * smooth(0.76, 1.0, v);
  rx += 0.016 * bell(v, 0.64, 0.20) * Math.pow(absSa, 1.4);

  const rzFront =
   0.156
   + 0.016 * smooth(0.0, 0.36, v)
   + 0.036 * smooth(0.40, 0.72, v)
   - 0.056 * smooth(0.76, 1.0, v);
  const rzBack =
   0.146
   + 0.014 * smooth(0.0, 0.40, v)
   + 0.024 * smooth(0.45, 0.74, v)
   - 0.044 * smooth(0.78, 1.0, v);

  const sq = 1 + 0.045 * (absSa * Math.abs(ca));
  const x = (rx * sq + inflate) * sa;
  let zMag = (ca >= 0 ? rzFront : rzBack) * sq + inflate;

  if (front > 0) {
   const pecDome = 0.022 * bell(v, 0.69, 0.145) * bell(absSa, 0.46, 0.34) * Math.pow(front, 0.9);
   const pecUnderCut = -0.008 * bell(v, 0.515, 0.055) * bell(absSa, 0.42, 0.38) * front;
   const sternumValley = -0.010 * bell(absSa, 0, 0.14) * bell(v, 0.66, 0.22) * front;
   const abFlatten = -0.009 * Math.pow(front, 2.2) * (1 - smooth(0.38, 0.56, v));
   const lineaAlba = -0.004 * bell(absSa, 0, 0.10) * (1 - smooth(0.44, 0.58, v)) * front;
   zMag += pecDome + pecUnderCut + sternumValley + abFlatten + lineaAlba;
  }
  if (back > 0) {
   const spineGroove = -0.011 * bell(absSa, 0, 0.15) * bell(v, 0.52, 0.38) * back;
   const scapula = 0.012 * bell(v, 0.70, 0.15) * bell(absSa, 0.44, 0.26) * back;
   zMag += spineGroove + scapula;
  }

  const z = -ca * zMag;
  return [x, y, z];
 }

 // Smooth parametric angular half-span for sleeveless front/back cuirass plates.
 function cuirassHalfAngle(v) {
  const cut = smooth(0.50, 0.88, v);
  return Math.PI * 0.5 - 0.86 * cut + 0.10 * Math.sin(cut * Math.PI) * smooth(0.75, 1.0, v);
 }

 // Build the smooth sleeveless golden cuirass, exact-fit beveled rims, cyan diamond gem & bare torso underlayer
 function buildCuirass(chest) {
  const m = materials();

  // 1. Continuous bare-skin upper-torso underlayer (clavicles, traps, armpit & smooth shoulder sockets)
  const underGeo = form('mahaveerUpperSkinV10', () => {
   const xs = 40, ys = 18;
   const pos = [], uv = [], idx = [];
   for (let j = 0; j <= ys; j++) {
    const t = j / ys;
    const v = 0.36 + t * 0.64;
    for (let i = 0; i <= xs; i++) {
     const u = i / xs;
     const a = (u - 0.5) * TAU;
     const [x, y, z] = torsoPointAngle(a, v, -0.005);
     const topPinch = smooth(0.84, 1.0, v);
     const shoulderFlare = 0.028 * bell(v, 0.76, 0.14) * Math.abs(Math.sin(a));
     const xx = (x + Math.sign(x) * shoulderFlare) * (1 - 0.30 * topPinch);
     const zz = z * (1 - 0.22 * topPinch);
     const yy = y + 0.022 * topPinch;
     pos.push(xx, yy, zz);
     uv.push(u * 2, t * 1.4);
     if (i && j) {
      const d = j * (xs + 1) + i, a0 = d - xs - 2, b0 = a0 + 1, c0 = d - 1;
      idx.push(a0, c0, b0, b0, c0, d);
     }
    }
   }
   const g = new T.BufferGeometry();
   g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
   g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
   g.setIndex(idx);
   g.computeVertexNormals();
   return g;
  });
  piece(chest, m.bareSkin, underGeo);

  // 2. Smooth Parametric Sleeveless Golden Cuirass (Front Breastplate + Back Plate)
  function buildPlateShell(isFront) {
   return form(isFront ? 'mahaveerCuirassFrontV10' : 'mahaveerCuirassBackV10', () => {
    const xs = handheld ? 36 : 48, ys = handheld ? 30 : 40;
    const pos = [], uv = [], idx = [];
    for (let j = 0; j <= ys; j++) {
     const v = j / ys;
     const halfA = cuirassHalfAngle(v);
     for (let i = 0; i <= xs; i++) {
      const u = i / xs;
      const f = u * 2 - 1;
      const a = isFront ? f * halfA : Math.PI - f * halfA;
      const neckDip = smooth(0.86, 1.0, v) * (1 - smooth(0.0, 0.62, Math.abs(f))) * (isFront ? 0.085 : 0.055);
      const vv = Math.max(0, v - neckDip);
      const [x, y, z] = torsoPointAngle(a, vv, 0.011);
      pos.push(x, y, z);
      const uTex = 0.5 + (f * halfA / (Math.PI * 0.5)) * 0.46;
      uv.push(uTex, vv);
      if (i && j) {
       const d = j * (xs + 1) + i, a0 = d - xs - 2, b0 = a0 + 1, c0 = d - 1;
       if (isFront) idx.push(a0, c0, b0, b0, c0, d);
       else idx.push(a0, b0, c0, b0, d, c0);
      }
     }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
   });
  }
  piece(chest, m.cuirass, buildPlateShell(true));
  piece(chest, m.cuirass, buildPlateShell(false));

  // 3. Restrained Beveled Gold Piping Borders hugging the EXACT parametric plate boundaries
  const hemGeo = form('cuirassHemTrimV10', () => {
   const pts = [];
   for (let i = 0; i < 48; i++) {
    const a = (i / 48 - 0.5) * TAU;
    const [x, y, z] = torsoPointAngle(a, 0.010, 0.014);
    pts.push(new V(x, y, z));
   }
   return new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 56, 0.0095, 8, true);
  });
  piece(chest, m.goldTrim, hemGeo);

  // Exact-fit Sleeveless Armhole Beveled Gold Rims (hugging front edge, straight over traps, down back edge!)
  for (const s of [-1, 1]) {
   const armRimGeo = form('cuirassArmRimV10_' + s, () => {
    const pts = [];
    const nSide = 14;
    for (let i = 0; i <= nSide; i++) {
     const v = 0.50 + (i / nSide) * 0.48;
     const a = s * cuirassHalfAngle(v);
     const [x, y, z] = torsoPointAngle(a, v, 0.013);
     pts.push(new V(x, y, z));
    }
    // Straight arched bridge over the top of the trapezius strap (no outward loop!)
    const topA = cuirassHalfAngle(0.98);
    const pFront = torsoPointAngle(s * topA, 0.98, 0.013);
    const pBack = torsoPointAngle(s * (Math.PI - topA), 0.98, 0.013);
    for (let i = 1; i < 5; i++) {
     const t = i / 5;
     pts.push(new V(
      pFront[0] + (pBack[0] - pFront[0]) * t,
      pFront[1] + (pBack[1] - pFront[1]) * t + 0.006 * Math.sin(t * Math.PI),
      pFront[2] + (pBack[2] - pFront[2]) * t
     ));
    }
    for (let i = 0; i <= nSide; i++) {
     const v = 0.98 - (i / nSide) * 0.48;
     const a = s * (Math.PI - cuirassHalfAngle(v));
     const [x, y, z] = torsoPointAngle(a, v, 0.013);
     pts.push(new V(x, y, z));
    }
    return new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 48, 0.0082, 7, true);
   });
   piece(chest, m.goldTrim, armRimGeo);
  }

  // Subtle sculpted gold V-contour trim below the pectorals
  const pecTrimGeo = form('cuirassPecTrimV10', () => {
   const pts = [];
   for (let i = 0; i <= 28; i++) {
    const f = (i / 28) * 2 - 1;
    const v = 0.485 + 0.115 * Math.pow(Math.abs(f), 1.25);
    const a = f * (cuirassHalfAngle(v) * 0.94);
    const [x, y, z] = torsoPointAngle(a, v, 0.0145);
    pts.push(new V(x, y, z));
   }
   return new T.TubeGeometry(new T.CatmullRomCurve3(pts, false), 32, 0.0068, 6, false);
  });
  piece(chest, m.goldTrim, pecTrimGeo);

  // 4. Central Glowing Cyan Diamond Chest Gem & Multi-Tiered Sculpted Gold Bezel
  const [gx, gy, gz] = torsoPointAngle(0, 0.655, 0.014);
  const gemGroup = group(chest, gx, gy, gz - 0.004);
  gemGroup.rotation.x = 0.07;

  const bezelOuterGeo = form('gemBezelOuterV10', () => {
   const shape = new T.Shape();
   shape.moveTo(0, 0.076); shape.lineTo(0.056, 0); shape.lineTo(0, -0.080); shape.lineTo(-0.056, 0); shape.closePath();
   const hole = new T.Path();
   hole.moveTo(0, 0.052); hole.lineTo(0.038, 0); hole.lineTo(0, -0.054); hole.lineTo(-0.038, 0); hole.closePath();
   shape.holes.push(hole);
   return new T.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.004, bevelSegments: 2 });
  });
  piece(gemGroup, m.goldTrim, bezelOuterGeo, 0, 0, -0.008);

  const bezelInnerGeo = form('gemBezelInnerV10', () => {
   const shape = new T.Shape();
   shape.moveTo(0, 0.054); shape.lineTo(0.040, 0); shape.lineTo(0, -0.056); shape.lineTo(-0.040, 0); shape.closePath();
   return new T.ExtrudeGeometry(shape, { depth: 0.008, bevelEnabled: false });
  });
  piece(gemGroup, m.goldDark, bezelInnerGeo, 0, 0, -0.003);

  const crystalGeo = form('cyanDiamondCrystalV10', () => {
   const w = 0.037, hTop = 0.052, hBot = 0.054, zBase = -0.005, zApex = -0.025;
   const verts = [
    0, 0, zApex,
    0, hTop, zBase,
    w, 0, zBase,
    0, -hBot, zBase,
    -w, 0, zBase,
    0, hTop * 0.55, zApex * 0.72,
    w * 0.55, 0, zApex * 0.72,
    0, -hBot * 0.55, zApex * 0.72,
    -w * 0.55, 0, zApex * 0.72
   ];
   const indices = [
    0, 5, 6,  0, 6, 7,  0, 7, 8,  0, 8, 5,
    5, 1, 2,  5, 2, 6,
    6, 2, 3,  6, 3, 7,
    7, 3, 4,  7, 4, 8,
    8, 4, 1,  8, 1, 5
   ];
   const g = new T.BufferGeometry();
   g.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
   g.setIndex(indices);
   g.computeVertexNormals();
   return g;
  });
  piece(gemGroup, m.cyanGem, crystalGeo);
  packDetails(gemGroup);
 }

 // TRUE SINGLE-MESH CONTINUOUS SKINNED BARE ARM (deltoid -> bicep/tricep -> smooth elbow -> forearm -> wrist).
 // Zero elbow seam, smooth linear-blend skinning across the elbow joint (y = -0.399), 1 draw call per arm!
 function buildSkinnedBareArmGeo(s) {
  return form('mahaveerContinuousArmV10_' + s, () => {
   const xs = handheld ? 28 : 36, ys = handheld ? 38 : 48;
   const pos = [], uv = [], colors = [], skinIdx = [], skinWgt = [], idx = [];
   const yTop = 0.118, yBot = -0.828; // seamless acromion/deltoid slope -> elbow (-0.399) -> smooth wrist-to-palm (-0.828)

   for (let j = 0; j <= ys; j++) {
    const v = j / ys; // 0 = top of deltoid slope, ~0.55 = elbow pivot (-0.399), 1 = wrist (-0.816)
    const y = yTop + (yBot - yTop) * v;

    // Smooth organic shoulder dome closure at top & clean wrist cap at bottom (gentle anatomical acromion slope)
    let capScale = 1.0;
    if (v < 0.19) {
     const t = v / 0.19;
     capScale = Math.pow(Math.sin(t * Math.PI * 0.5), 0.72); // smooth natural shoulder slope, zero pinched seam!
    } else if (v > 0.985) {
     capScale = Math.max(0.76, Math.cos(((v - 0.985) / 0.015) * Math.PI * 0.35));
    }

    // Deep medial-clavicular tuck so shoulder merges seamlessly into torso/cuirass armhole (eliminates stuck-on gap)
    const cx = -s * 0.094 * Math.pow(1 - smooth(0.0, 0.32, v), 1.32);
    const cz = -0.006 * bell(v, 0.28, 0.18);

    // Smooth 2-bone elbow skinning weights centered right at y = -0.399
    const wLower = smooth(-0.335, -0.465, y);
    const wUpper = 1.0 - wLower;

    // Normalized upper-arm coordinate uY in [0,1] (deltoid->elbow) and forearm fY in [0,1] (elbow->wrist)
    const uY = clamp01((yTop - y) / (yTop - (-0.399)));
    const fY = clamp01((-0.399 - y) / ((-0.399) - yBot));

    for (let i = 0; i <= xs; i++) {
     const u = i / xs;
     const a = u * TAU;
     const ca = Math.cos(a), sa = Math.sin(a);
     const lat = Math.max(0, s * ca);
     const med = Math.max(0, -s * ca);
     const ant = Math.max(0, -sa);
     const post = Math.max(0, sa);

     // Base skeletal radius profile: broad shoulder -> muscular upper arm -> trim elbow -> strong upper forearm -> lean wrist
     let r =
      0.072 * (1 - smooth(0.08, 0.54, v))
      + 0.062 * (smooth(0.08, 0.54, v) - smooth(0.56, 0.96, v))
      + 0.043 * smooth(0.56, 0.96, v);

     // --- UPPER ARM ANATOMY (uY in 0..1) ---
     const upperMask = 1 - smooth(-0.35, -0.44, y);
     // 1. Deltoid (natural rounded athletic shoulder flowing seamlessly out of trapezius/chest)
     const deltLat  = 0.030 * bell(uY, 0.24, 0.18) * Math.pow(lat, 0.85);
     const deltAnt  = 0.024 * bell(uY, 0.24, 0.17) * Math.pow(ant, 1.05);
     const deltPost = 0.022 * bell(uY, 0.24, 0.17) * Math.pow(post, 1.05);
     const deltMed  = 0.044 * bell(uY, 0.16, 0.18) * Math.pow(med, 0.72);
     const deltTie  = -0.0045 * bell(uY, 0.42, 0.09) * Math.pow(lat * ant, 0.5);

     // 2. Biceps brachii (elongated anterior peak)
     const bicep = 0.025 * bell(uY, 0.62, 0.17) * Math.pow(ant, 1.25);

     // 3. Triceps brachii (long & lateral heads higher on back, flattening into tendon above elbow)
     const tricepLong = 0.023 * bell(uY, 0.55, 0.17) * Math.pow(post, 1.15);
     const tricepLat  = 0.015 * bell(uY, 0.58, 0.15) * Math.pow(lat * 0.72 + post * 0.72, 1.6);

     // 4. Brachialis lateral sulcus between bicep & tricep
     const sulcus = -0.006 * bell(uY, 0.62, 0.16) * Math.pow(lat, 2.4);

     // --- ELBOW ANATOMY (y ~ -0.399) ---
     const olecranon = 0.006 * bell(y, -0.405, 0.028) * Math.pow(post, 1.8);
     const cubitalDip = -0.006 * bell(y, -0.398, 0.025) * Math.pow(ant, 1.8);

     // --- FOREARM ANATOMY (fY in 0..1) ---
     const lowerMask = smooth(-0.36, -0.43, y);
     // 5. Brachioradialis (outer-anterior ridge starting slightly above elbow!)
     const brachio = 0.024 * bell(fY, 0.22, 0.19) * Math.pow(0.68 * lat + 0.68 * ant, 1.5);
     // 6. Forearm flexor carpi belly (medial-posterior fullness)
     const flexor = 0.020 * bell(fY, 0.28, 0.20) * Math.pow(0.66 * med + 0.56 * post, 1.4);
     // 7. Extensor ridge (outer-back)
     const extensor = 0.013 * bell(fY, 0.30, 0.18) * Math.pow(0.66 * lat + 0.66 * post, 1.6);
     // 8. Subtle bony ulnar styloid bump at outer-back wrist
     const ulnar = 0.0045 * bell(fY, 0.88, 0.055) * Math.pow(0.60 * med + 0.72 * post, 1.8);

     const upperDelta = (deltLat + deltAnt + deltPost + deltMed + deltTie + bicep + tricepLong + tricepLat + sulcus) * upperMask;
     const lowerDelta = (brachio + flexor + extensor + ulnar) * lowerMask;

     // Realistic oval cross-section: deeper front-to-back on upper arm, oval bony flattening at wrist
     const wristFlat = smooth(0.68, 0.96, v);
     const ovalX = 0.95 + 0.06 * bell(uY, 0.22, 0.15) * upperMask + 0.13 * wristFlat;
     const ovalZ = 1.05 * upperMask + 1.0 * (1 - upperMask) - 0.20 * wristFlat;

     const rad = Math.max(0.001, (r + upperDelta + olecranon + cubitalDip + lowerDelta) * capScale);
     const x = cx + rad * ca * ovalX;
     const z = cz + rad * sa * ovalZ;
     pos.push(x, y, z);
     uv.push(u, v * 2.4);

     // Subtle anatomical vertex AO shading (highlights muscle separation naturally under soft lighting)
     const ao = clamp01(
      0.99
      - 0.09 * Math.max(0, -deltTie) * 14 * upperMask
      - 0.08 * Math.max(0, -sulcus) * 15 * upperMask
      - 0.08 * Math.max(0, -cubitalDip) * 14
      - 0.025 * med * (1 - smooth(0.0, 0.35, v))
      + 0.03 * (deltLat + bicep + brachio) * 10
     );
     colors.push(ao, ao * 0.995, ao * 0.99);

     skinIdx.push(0, 1, 0, 0);
     skinWgt.push(wUpper, wLower, 0, 0);

     if (i && j) {
      const d = j * (xs + 1) + i, p0 = d - xs - 2, p1 = p0 + 1, p2 = d - 1;
      idx.push(p0, p1, p2, p1, d, p2);
     }
    }
   }
   const g = new T.BufferGeometry();
   g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
   g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
   g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
   g.setAttribute('skinIndex', new T.Uint16BufferAttribute(skinIdx, 4));
   g.setAttribute('skinWeight', new T.Float32BufferAttribute(skinWgt, 4));
   g.setIndex(idx);
   g.computeVertexNormals();
   return g;
  });
 }

 // Sculpted bare warrior hand with metacarpal palm, thenar pad, visible knuckles, articulated fingers & thumb
 function buildBareHand(hand, s) {
  const skin = materials().bareSkin;
  organic(hand, skin, 0, -0.008, 0, 0.048, 0.032, 0.036);
  organic(hand, skin, 0, -0.048, -0.004, 0.062, 0.074, 0.030);
  const thenar = organic(hand, skin, -s * 0.036, -0.040, -0.020, 0.028, 0.046, 0.026);
  thenar.rotation.z = s * 0.26;
  organic(hand, skin, s * 0.042, -0.052, -0.006, 0.022, 0.050, 0.024);

  const fingerSpecs = [
   { x: -s * 0.038, len1: 0.048, len2: 0.040, r: 0.0135, curl1: 0.52, curl2: 0.82 },
   { x: -s * 0.012, len1: 0.054, len2: 0.044, r: 0.0140, curl1: 0.60, curl2: 0.90 },
   { x:  s * 0.014, len1: 0.049, len2: 0.040, r: 0.0132, curl1: 0.68, curl2: 0.98 },
   { x:  s * 0.039, len1: 0.040, len2: 0.034, r: 0.0118, curl1: 0.76, curl2: 1.04 }
  ];
  for (let i = 0; i < 4; i++) {
   const fs = fingerSpecs[i];
   organic(hand, skin, fs.x, -0.106, 0.006, fs.r * 1.16, fs.r * 1.06, fs.r * 1.16);

   const f = group(hand, fs.x, -0.106, -0.002);
   f.rotation.x = fs.curl1;
   f.rotation.z = s * (i - 1.5) * 0.04;
   organic(f, skin, 0, -fs.len1 * 0.5, 0, fs.r, fs.len1 * 0.62, fs.r * 1.02);
   organic(f, skin, 0, -fs.len1, 0.002, fs.r * 0.96, fs.r * 0.92, fs.r * 0.98);
   const dist = group(f, 0, -fs.len1, 0);
   dist.rotation.x = fs.curl2;
   organic(dist, skin, 0, -fs.len2 * 0.52, 0, fs.r * 0.84, fs.len2 * 0.62, fs.r * 0.84);
   dist.updateMatrix();
   for (const b of [...dist.children]) { b.applyMatrix4(dist.matrix); f.add(b); }
   f.remove(dist);
   f.updateMatrix();
   for (const b of [...f.children]) { b.applyMatrix4(f.matrix); hand.add(b); }
   hand.remove(f);
  }

  const thumb = group(hand, -s * 0.048, -0.048, -0.024);
  thumb.rotation.set(0.35, -s * 0.35, -s * 0.58);
  organic(thumb, skin, 0, -0.026, 0, 0.0165, 0.032, 0.016);
  const thumbTip = group(thumb, 0, -0.050, 0);
  thumbTip.rotation.set(0.48, 0, s * 0.25);
  organic(thumbTip, skin, 0, -0.020, 0, 0.014, 0.026, 0.0135);
  thumbTip.updateMatrix();
  for (const b of [...thumbTip.children]) { b.applyMatrix4(thumbTip.matrix); thumb.add(b); }
  thumb.remove(thumbTip);
  thumb.updateMatrix();
  for (const b of [...thumb.children]) { b.applyMatrix4(thumb.matrix); hand.add(b); }
  hand.remove(thumb);

  packDetails(hand);
 }

 // Build one continuous skinned bare arm with exact original joint coordinates:
 // shoulder(s*0.39, 0.571, 0) -> elbow(0, -0.399, 0) -> hand(0, -0.407, 0)
 // Places EXACTLY ONE thin golden kada on the LEFT wrist ONLY (s === -1).
 function buildBareArm(chest, s) {
  const m = materials();
  const shoulder = group(chest, s * 0.39, 0.571, 0);
  const elbow = group(shoulder, 0, -0.399, 0);
  const hand = group(elbow, 0, -0.407, 0);

  // Attach 2 lightweight Three.js Bones directly inside the original shoulder & elbow rig pivots
  const bUpper = new T.Bone();
  const bLower = new T.Bone();
  shoulder.add(bUpper);
  elbow.add(bLower);

  const armMesh = new T.SkinnedMesh(buildSkinnedBareArmGeo(s), m.bareSkinArm);
  armMesh.castShadow = true;
  armMesh.receiveShadow = true;
  armMesh.frustumCulled = false; // Ensures smooth visibility & prevents packDetails from merging SkinnedMesh
  shoulder.add(armMesh);
  chest.updateMatrixWorld(true);
  armMesh.bind(new T.Skeleton([bUpper, bLower]));

  buildBareHand(hand, s);

  // EXACTLY ONE thin golden kada on LEFT wrist only (s === -1). Right wrist (s === +1) completely bare.
  if (s === -1) {
   const kadaGeo = form('mahaveerLeftKadaV10', () => {
    const g = new T.TorusGeometry(0.054, 0.0082, 14, 36);
    g.rotateX(Math.PI / 2);
    g.scale(1.06, 1.0, 0.86);
    g.computeVertexNormals();
    return g;
   });
   const kada = piece(elbow, m.goldTrim, kadaGeo, 0, -0.362, 0);
   kada.rotation.z = 0.04;
   kada.name = 'MahaveerLeftWristKada';
  }

  return { shoulder, elbow, hand };
 }

 return { materials, buildCuirass, buildBareArm };
})();

// Preserves lower-body leg armor, straps, hip guards, waist belt & sashEnd.
// Replaces old upper-body blue-steel chest/shoulder/forearm armor with fitted golden cuirass.
function regalia(chest,legs,right,left){
 const m=veerFinish,blue=0x567692,iron=0x344b62,brass=0xda9c50,shadow=0x202634,silver=0x91a5ad
 function fit(parent,build){
  const pos=[],uv=[],colors=[],index=[],tint=new T.Color()
  function sheet(nx,ny,color,point){
   tint.setHex(color)
   for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const u=i/nx,v=j/ny
    const wear=(1-.45*sin(v*PI))*(.89+.09*sin(i*24.3+j*19.7))
    const light=.7+.49*wear
    pos.push(...point(u,v));colors.push(tint.r*light,tint.g*light,tint.b*light);uv.push(u,v)
    const b=pos.length/3-1
    if(i&&j)index.push(b-nx-2,b-nx-1,b,b-nx-2,b,b-1)
   }
  }
  function plate(color,fn){
   for(const [a,b,c,d] of [[0,.054,brass,.004],[.054,.095,shadow,0],[.095,.96,color,.005],[.96,1,silver,0]]){
    sheet(handheld?11:17,c===color?4:1,c,(u,v)=>fn(u,a+(b-a)*v,d+.003*sin(PI*v)))
   }
  }
  build(plate,sheet)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index);g.computeVertexNormals()
  piece(parent,m.alloy,g)
 }
 // Preserve existing lower hip tassets below the waist belt
 fit(chest,(plate)=>{
  for(const s of [-1,1])for(const face of [-1,1]){
   for(let j=0;j<3;j++)plate(j===0?blue:iron,(u,v,d)=>{
    const a=.72+u*1.74,r=.301+.027*j-.024*v+d
    return [s*r*sin(a),.014-j*.082+.098*v-.04*sin(u*PI),face*.78*r*cos(a)]
   })
  }
 })
 // Fitted sculpted golden chest cuirass + cyan diamond gem (replaces old blue-steel torso)
 mahaveerV10.buildCuirass(chest)
 // Preserve existing lower-body leg greaves, knee guards & thigh/calf leather straps.
 // Shoulders, arms & hands remain completely bare (zero pauldrons, bracers or gloves).
 for(const {thigh,knee,s} of legs){
  fit(knee,plate=>{
   plate(iron,(u,v,d)=>{
    const a=(u-.5)*2.69,r=.081+.045*v+.009*sin(v*PI)+d
    return [r*sin(a),-.438+.377*v+.06*(1-cos(a)), -(r+.012+.022*(1-Math.abs(2*u-1)))*cos(a)]
   })
   plate(blue,(u,v,d)=>{
    const a=(u-.5)*3.3
    return [(.12+d)*sin(a),-.109+v*.171+.069*(v-.48)*cos(a),-(.137+d+.013*sin(PI*v))*cos(a)]
   })
  })
  for(const [y,rx,rz] of [[-.207,.112,.137],[-.296,.103,.115]]){
   sculpt(knee,m.strap,[[y,rx,rz,.014],[y+.032,rx+.002,rz+.004,.014]])
  }
  for(const y of [-.316,-.392])sculpt(thigh,m.strap,[[y,.134,.143],[y+.042,.136,.145]]).rotation.z=s*.097
  organic(thigh,m.bronze,s*.064,-.305,-.14,.027,.026,.011)
  packDetails(thigh);packDetails(knee)
 }
 // Preserve lower waist sash end & belt buckle
 const sash=piece(chest,m.trim,form('sashEnd',()=>grid(10,18,(u,v)=>{
  const x=-.036+.121*(u-.5)-.102*v
  return [x,.095-.433*v+.052*u,-.226-.037*sin(PI*v)-.018*sin(u*TAU*2)*v-.04*v,u,1-1.9*v]
 })))
 const buckle=piece(chest,m.bronze,cube,0,.123,-.236)
 buckle.scale.set(.155,.083,.026)
 const inset=piece(chest,m.boot,cube,0,.123,-.251)
 inset.scale.set(.121,.052,.014)
}

const cylinders={}
const up=new T.Vector3(0,1,0),V=T.Vector3
function taper(parent,color,y,top,bottom,height,depth=1,n=12){
 const k=[top,bottom,height,n].join(',');return box(parent,color,0,y,0,1,1,depth,cylinders[k]??=new T.CylinderGeometry(top,bottom,height,n))
}
function ribbon(parent,n,color,opacity=1){
 const geo=new T.PlaneGeometry(1,1,1,n)
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:opacity<1,opacity,depthWrite:opacity===1}))
 parent.add(mesh);mesh.frustumCulled=false
 return mesh
}
// Ark — a sun hunter with a split storm coat, a recurve bow and a prism blade.
function approvedSilverSword(parent){
 const sword=group(parent);
 const make=(color,metalness,roughness,emissive=0,emissiveIntensity=0)=>new T.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity,side:T.DoubleSide});
const steel=make(0xbec9d2,.56,.29), bevel=make(0xf0f5fa,.49,.22), blue=new T.MeshBasicMaterial({color:0x61b6ff,toneMapped:false}), bronze=make(0xb28a49,.54,.32), gold=make(0xe2be7a,.49,.24), dark=make(0x22252a,.04,.83), raised=make(0x464a50,.07,.82);
function mesh(g,m){const ob=new T.Mesh(g,m);sword.add(ob);return ob}
function tube(points,r,m,segments=24){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),segments,r,6,false),m)}
// Stylized visual mesh only.
const rows=[];for(let i=0;i<=52;i++){let t=i/52,y=-1.12+5.2*t;let curve=.48*Math.pow(t,4.5);let w=(.13*(1-.18*t))*(t>.82?Math.pow((1-t)/.18,.7):1);w=Math.max(.001,w);let d=.038*(1-.45*t)*(t>.89?Math.max(.04,(1-t)/.11):1);rows.push({y,x:curve,w,d})}
let p=[],idx=[],groups=[];for(let k=0;k<rows.length-1;k++){let a=rows[k],b=rows[k+1];let cs=q=>[[q.x-q.w,q.y,0],[q.x-q.w*.64,q.y,q.d*.38],[q.x+q.w*.12,q.y,q.d],[q.x+q.w*.82,q.y,q.d*.43],[q.x+q.w,q.y,0],[q.x+q.w*.82,q.y,-q.d*.43],[q.x+q.w*.12,q.y,-q.d],[q.x-q.w*.64,q.y,-q.d*.38]];let x=cs(a),z=cs(b);for(let f=0;f<8;f++){let n=(f+1)%8;let i=p.length/3;p.push(...x[f],...x[n],...z[n],...z[f]);idx.push(i,i+1,i+2,i,i+2,i+3);groups.push(f===0||f===7||f===3||f===4?1:0)}}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals();
for(let mat=0;mat<2;mat++){
 const g=geo.clone(),indices=[];
 groups.forEach((v,i)=>{if(v===mat)indices.push(...idx.slice(i*6,i*6+6))});
 g.setIndex(indices);
 const ob=mesh(g,mat?bevel:steel);ob.userData.silverBlade=true;
}
geo.dispose();
const spine=rows.slice(0,-1).map(q=>[q.x+q.w*.995,q.y,0]);spine.push([rows.at(-1).x,rows.at(-1).y,0]);tube(spine,.010,blue,64);
function cylinder(rt,rb,h,y,m){let o=mesh(new T.CylinderGeometry(rt,rb,h,28,1),m);o.position.y=y;return o}
function sphere(x,y,z,sx,sy,sz,m){let o=mesh(new T.SphereGeometry(1,24,14),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);return o}
const gripY=-1.78;cylinder(.115,.105,1.14,gripY,dark);
for(let k=0;k<13;k++){let pts=[];for(let j=0;j<=36;j++){let t=j/36,a=t*Math.PI*2;pts.push([Math.cos(a)*.118,-2.28+k*.078+t*.075,Math.sin(a)*.118])}tube(pts,.014,raised,40)}
cylinder(.143,.143,.09,-1.22,gold);cylinder(.142,.143,.07,-1.32,bronze);cylinder(.135,.135,.07,-2.32,gold);sphere(0,-2.43,0,.145,.145,.135,bronze);sphere(0,-2.52,0,.075,.058,.075,gold);
sphere(0,-1.15,0,.155,.21,.12,bronze);sphere(0,-1.15,.11,.082,.105,.025,gold);sphere(0,-1.15,-.11,.082,.105,.025,gold);
for(let s of [-1,1]){tube([[0,-1.18,0],[s*.22,-1.2,0],[s*.39,-1.12,0],[s*.49,-.96,0],[s*.47,-.84,0]],.055,bronze);tube([[s*.08,-1.18,.035],[s*.22,-1.18,.042],[s*.39,-1.10,.042],[s*.46,-.96,.03]],.018,gold);sphere(s*.47,-.84,0,.065,.065,.065,gold)}
for(let side of [-1,1]){let pts=[];for(let j=0;j<=24;j++){let a=j/24*Math.PI*2;pts.push([Math.sin(a)*.045,-1.15+Math.cos(a)*.081,side*.139])}tube(pts,.009,bronze,30)}

 sword.position.y=1.78*.405;sword.scale.setScalar(.405);
 packDetails(sword);
 sword.name='MahaveerSilverSword';
 return sword;
}
function createArk(){
 const root=group(scene),body=group(root),chest=group(body,0,1.34),head=makeHead(chest,0),legs=[],coat=[]
 const m=veerFinish
 const ink=0x111323,navy=0x102548,blue=0x125781,steel=0x667fa0,gold=0xeb9643,fire=0xe74019,cyan='#54faff',hair=0x162342
 shadow(root,1.65)
 for(let s of [-1,1]){
  const leg=veerLeg(body,s)
  legs.push(leg)

  const panel=piece(chest,m.brocade,new T.PlaneGeometry(1,1,12,19))
  panel.frustumCulled=false
  coat.push({mesh:panel,s})
 
 }
 head.scale.set(.779,.805,.806)
 head.position.set(0,1.008,-.028)
 // Lower pelvic/waist dark indigo base only (upper torso replaced by fitted golden cuirass)
 sculpt(chest,m.indigo,[[-.122,.279,.162],[.04,.246,.164],[.137,.224,.154],[.165,.216,.151]],.038)
 // Gathered maroon waist wrap, visible between the belt and hip guards.
 for(let i=0;i<3;i++)sculpt(chest,m.wrap,[[.012+i*.068,.265,.194],[.04+i*.068,.273,.206],[.103+i*.068,.241,.182]],.048).rotation.z=-.094+.12*i
 sculpt(chest,m.strap,[[.086,.283,.218],[.166,.282,.219]])
 for(const s of [-1,1]){
  const pouch=piece(chest,m.boot,cube,s*.281,.052,.044)
  pouch.scale.set(.097,.157,.191);pouch.rotation.z=s*.13
  const clasp=piece(chest,m.bronze,cube,s*.28,.067,-.061)
  clasp.scale.set(.043,.038,.012)
 }
 // Handloom stole folds follow the collar rather than stacking into the jaw.
 piece(chest,m.neck,form('veerNeck',()=>grid(32,10,(u,v)=>{
  const a=TAU*(u-.5),w=.094+.052*(1-v)**2
  const ridge=.005*cos(4*a)*sin(PI*v)
  return [(w+ridge)*sin(a),.661+.278*v,-(.094+.031*(1-v)**2+ridge)*cos(a)]
 })))
 for(let i=0;i<3;i++){
  const fold=piece(chest,i===0?m.trim:m.wrap,form('veerDrape'+i,()=>grid(44,7,(u,v)=>{
   const a=TAU*u,r=.251-.037*i+.021*sin(PI*v)+.009*sin(8*a+3*v)-.026*v
   const y=.645+i*.055+v*.094-.068*cos(a)+(.053-i*.034)*sin(a)+.014*sin(4*a-2*v)
   return [r*sin(a),y,-(.96*r+.086*Math.max(cos(a),0))*cos(a),v,u*5]
  })))
  fold.rotation.y=i*.138
 }
 const tails=[ribbon(chest,24,0xff451c),ribbon(chest,24,0xb91813)]
 // Continuous skinned bare arms & hands (exact original joint coordinates; single left-wrist kada)
 const arm=s=>mahaveerV10.buildBareArm(chest,s)
 // Crossed back mounts follow the torso through turns, jumps and dodges.
 const rack=group(chest,0,.44,.46)
 const swordMount=group(rack,.54,.58,0),bowMount=group(rack,-.06,-.16,.15)
 swordMount.rotation.z=2.46
 bowMount.rotation.set(0,PI/2,.72,'ZXY')
 const right=arm(1),left=arm(-1),blade=group(swordMount)
 for(const side of [-1,1]){
  const clip=group(chest,side*.22,.49,.363)
  clip.rotation.z=side>0?-.6:.72
  box(clip,0x402c23,0,0,0,.21,.114,.119)
  for(const x of [-.077,.077])box(clip,gold,x,0,.059,.024,.127,.021)
 }
 regalia(chest,legs,right,left)
 const tip=group(blade,.48*.405,(4.08+1.78)*.405,0)
 const trail=[ribbon(body,32,0x00a6ff,.64),ribbon(body,32,0xddffff,.98),ribbon(body,32,0x3bfff3,.94)]
 for(let mesh of trail)mesh.material.blending=T.AdditiveBlending
 for(let tail of tails){tail.material.dispose();tail.material=tail===tails[0]?m.trim:m.wrap;tail.castShadow=true}
 root.traverse(o=>{
  if(!o.isMesh||!o.material.isMeshStandardMaterial)return
  if(!o.material.map&&!o.material.bumpMap&&!o.material.normalMap&&!o.material.envMap){
   const c=o.material.color.getHex()
   o.material=surface(c,[gold,steel,0x82b1d6].includes(c)?'steel':'wool')
  }
  o.castShadow=o.receiveShadow=true
 })
 approvedSilverSword(blade)
 for(const joint of [chest,head,left.shoulder,right.shoulder,left.elbow,right.elbow,blade])packDetails(joint)
 return {root,body,tip,chest,head,legs,tails,coat,right,left,blade,rack,swordMount,bowMount,...makeBow(bowMount),trail,p:root.position}
}
