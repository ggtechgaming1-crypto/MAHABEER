// Offline illustrated opening: 2s disclaimer + 19s story + 1s time jump.
// The original descent, dialogue and tutorial remain owned by story.start().
const prologueScroll=(()=>{
 const slides=[
  {kind:'disclaimer',dur:2000,title:'काल्पनिक कथा',caption:'यह एक काल्पनिक कथा है। किसी वास्तविक व्यक्ति, धर्म, जाति या समुदाय से इसका कोई संबंध नहीं है।'},
  {kind:'invasion',dur:4700,img:'invasion.webp',caption:'एक भयानक दानव ने समृद्ध राज्य पर आक्रमण किया।',anim:'kbZoomIn'},
  {kind:'fall',dur:4800,img:'fall.webp',caption:'राजा, सेना और प्रजा, सब उसके प्रकोप में नष्ट हो गए।',anim:'kbPanRight'},
  {kind:'rescue',dur:4600,img:'rescue.webp',caption:'एक ऋषि ने नन्हे राजकुमार वीर को बचा लिया।',anim:'kbZoomIn'},
  {kind:'training',dur:4900,img:'training.webp',caption:'ऋषि ने उसे योद्धा बनाया। अब वीर बदला लेने लौटा।',anim:'kbHeroRise'},
  {kind:'after',dur:1000,title:'20 साल बाद'}
 ]
 const asset='assets/prologue/'
 const pictures=slides.filter(s=>s.img).map(s=>{const pic=new Image();pic.src=asset+s.img;return pic})
 const narration=new Audio(asset+'narration.mp3')
 narration.preload='auto'
 let el=null,imgEl=null,titleEl=null,capEl=null,skipEl=null,timer=null,idx=0,onDone=null,active=false
 let elapsed=0,started=0
 const total=slides.reduce((n,s)=>n+s.dur,0)
 function stopVoice(){
  narration.pause()
  try{narration.currentTime=0}catch(_){}
 }
 function ensureDom(){
  if(el)return
  el=document.createElement('div')
  el.id='prologueOverlay';el.hidden=true
  el.setAttribute('role','dialog');el.setAttribute('aria-label','महावीर की आरंभिक कथा')
  el.innerHTML=`
   <div class="pro-frame">
    <img class="pro-img" alt=""/>
    <div class="pro-vignette"></div>
    <div class="pro-embers" aria-hidden="true"></div>
    <div class="pro-title" hidden></div>
    <div class="pro-caption-wrap"><p class="pro-caption"></p></div>
    <button class="pro-skip" type="button">छोड़ें »</button>
   </div>`
  document.body.appendChild(el)
  imgEl=el.querySelector('.pro-img')
  titleEl=el.querySelector('.pro-title')
  capEl=el.querySelector('.pro-caption')
  skipEl=el.querySelector('.pro-skip')
  skipEl.onclick=()=>{if(idx>0&&idx<slides.length-1)finish()}
  const embers=el.querySelector('.pro-embers')
  for(let i=0;i<18;i++){
   const spark=document.createElement('i')
   spark.style.cssText='--x:'+((i*37+9)%100)+'%;--y:'+((i*19+12)%96)+'%;--delay:'+(-(i%8)*.62)+'s;--dur:'+(3.2+(i%5)*.53)+'s'
   embers.appendChild(spark)
  }
 }
 function renderSlide(i){
  idx=i
  const s=slides[i]
  el.dataset.scene=s.kind
  imgEl.hidden=!s.img
  imgEl.className='pro-img'
  if(s.img){
   imgEl.src=asset+s.img
   void imgEl.offsetWidth
   imgEl.style.animationDuration=s.dur+'ms'
   imgEl.className='pro-img '+s.anim
  }
  titleEl.hidden=!s.title
  titleEl.textContent=s.title||''
  capEl.parentElement.hidden=!s.caption
  capEl.textContent=s.caption||''
  skipEl.hidden=!s.img
 }
 function tick(){
  if(!active||document.hidden)return
  const now=elapsed+performance.now()-started
  if(now>=total){finish();return}
  let i=0,end=slides[0].dur
  while(now>=end&&i<slides.length-1)end+=slides[++i].dur
  if(i!==idx)renderSlide(i)
  clearTimeout(timer)
  timer=setTimeout(tick,Math.max(5,end-now))
 }
 function playVoice(){
  if(muted||window.gameSettings?.muted)return
  narration.volume=Math.max(0,Math.min(1,window.gameSettings?.sfxVol??1))
  if(narration.volume>0)narration.play().catch(()=>{})
 }
 function start(cb){
  ensureDom();clearTimeout(timer);stopVoice()
  active=true;onDone=cb||null
  elapsed=0;started=performance.now()
  state='pause'
  document.body.classList.add('prologueActive')
  el.hidden=false;renderSlide(0)
  // Start the packaged track while the chapter-launch tap still grants audio
  // playback. Its leading 2 seconds and final second are silent.
  playVoice();tick()
 }
 function dismiss(){
  active=false;clearTimeout(timer);stopVoice()
  if(el)el.hidden=true
  document.body.classList.remove('prologueActive')
 }
 function finish(){
  if(!active)return
  const cb=onDone;onDone=null
  dismiss();state='play'
  if(typeof cb==='function')cb()
 }
 function stop(){dismiss();onDone=null}
 document.addEventListener('visibilitychange',()=>{
  if(!active)return
  if(document.hidden){
   elapsed+=performance.now()-started
   clearTimeout(timer);narration.pause()
   el.classList.add('pro-paused')
  }else{
   started=performance.now()
   el.classList.remove('pro-paused')
   try{narration.currentTime=elapsed/1000}catch(_){}
   playVoice();tick()
  }
 })
 return {get active(){return active},get slideIndex(){return idx},slidesCount:slides.length,start,finish,stop}
})()
