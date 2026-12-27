// ============================================================================
// BOSS RANK FIGHT — STEP 4: GAMEPLAY SYSTEMS
// - Locked forward camera (always faces the giant Boss, never rotates behind)
// - Auto-aim on Boss hands -> auto-switches to next intact hand -> forehead shield -> fallen head
// - Instant bow-draw target reticle projected in 3D onto the targeted hand/forehead/head
// - Independent 4-hand HP, Sun Spear ONLY forehead shield break, 20s head damage scoring
// - Timed 2:30 challenge, full reset cycle, separate Rank results & Manual Aim Switch button
// - All skills unlocked inside Boss Rank Fight (Story Mode saves untouched)
// ============================================================================
const bossRankPlay=(()=>{
 const HAND_KEYS=['spear','mace','axe','sword']
 const LABELS={
  spear:'भाला हाथ',
  mace:'गदा हाथ',
  axe:'कुल्हाड़ी हाथ',
  sword:'तलवार हाथ',
  shield:'माथे का कवच',
  head:'असुर का सिर'
 }
 const CHALLENGE_SEC=150 // 2:30 timed challenge
 const HAND_MAX_HP=360
 const STORAGE_KEY='mahaveerBossRankV1'

 const st={
  active:false,
  intro:false,
  finished:false,
  timeLeft:CHALLENGE_SEC,
  score:0,
  bestScore:0,
  cycles:0,
  handsBroken:0,
  headHits:0,
  phase:'hands', // 'hands' | 'shield' | 'stunned' | 'recover'
  handHp:{spear:HAND_MAX_HP,mace:HAND_MAX_HP,axe:HAND_MAX_HP,sword:HAND_MAX_HP},
  shieldIntact:true,
  targetKey:'spear',
  strikeAppliedFor:null,
  warnCooldown:0
 }

 let hudEl=null,reticleEl=null,switchBtn=null,resultEl=null,styleInjected=false
 let manualStoryTarget=null
 const proxies={}
 const _v1=new V(),_v2=new V()

 function loadBest(){
  try{
   const raw=JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}')
   st.bestScore=Number(raw.bestScore)||0
  }catch(_){st.bestScore=0}
 }
 function saveBest(){
  if(st.score>st.bestScore){
   st.bestScore=st.score
   try{
    localStorage.setItem(STORAGE_KEY,JSON.stringify({
     bestScore:st.bestScore,
     bestCycles:st.cycles,
     updatedAt:Date.now()
    }))
   }catch(_){}
  }
 }

 function ensureStyles(){
  if(styleInjected)return
  styleInjected=true
  const s=document.createElement('style')
  s.id='brGameplayCss'
  s.textContent=`
body.bossRankIntro #hud,body.bossRankIntro #touch,body.bossRankIntro #pause,body.bossRankIntro #numbers,body.bossRankIntro #brHud,body.bossRankIntro #brAimReticle,body.bossRankIntro #aimSwitchBtn{display:none!important}
#brHud{position:fixed;top:6px;left:50%;transform:translateX(-50%);z-index:26;display:flex;flex-direction:column;align-items:center;gap:4px;pointer-events:none;font-family:'Noto Sans Devanagari',system-ui,sans-serif}
#brHud[hidden]{display:none!important}
.br-top{display:flex;align-items:center;gap:10px;background:rgba(12,10,16,.78);border:1px solid rgba(255,204,102,.42);border-radius:999px;padding:4px 14px;box-shadow:0 4px 16px rgba(0,0,0,.45)}
.br-timer{font-size:15px;font-weight:800;color:#ffe49a;letter-spacing:.5px;min-width:48px;text-align:center}
.br-timer.low{color:#ff5b42;animation:brPulse .6s infinite alternate}
.br-score{font-size:14px;font-weight:800;color:#fff4d2}
.br-score b{color:#ffcc4d;font-size:16px}
.br-phase{font-size:11px;font-weight:700;color:#ffb46e;padding:2px 8px;border-radius:999px;background:rgba(255,140,40,.18);border:1px solid rgba(255,168,76,.35)}
.br-phase.stun{color:#fff3b0;background:rgba(255,200,50,.28);border-color:#ffd966}
.br-phase.shield{color:#fff7cf;background:rgba(255,180,30,.32);border-color:#ffe066;animation:brPulse .55s infinite alternate}
.br-hands{display:flex;gap:5px;align-items:center}
.br-hand-pill{width:78px;background:rgba(10,9,14,.76);border:1px solid rgba(255,205,120,.28);border-radius:7px;padding:2px 5px 3px;transition:transform .14s,border-color .14s,opacity .2s}
.br-hand-pill.aimed{border-color:#ffd84d;box-shadow:0 0 10px rgba(255,212,64,.55);transform:scale(1.05)}
.br-hand-pill.broken{opacity:.38;border-color:rgba(255,90,70,.35)}
.br-hand-lbl{display:flex;justify-content:space-between;font-size:9px;font-weight:700;color:#f3dfb6;line-height:1.1;margin-bottom:2px}
.br-hand-bar{height:4px;background:rgba(255,255,255,.14);border-radius:3px;overflow:hidden}
.br-hand-fill{height:100%;background:linear-gradient(90deg,#ff6a2b,#ffcf4d);transition:width .12s}
.br-hand-pill.broken .br-hand-fill{width:0!important}
.br-shield-pill{display:none;align-items:center;gap:6px;background:rgba(36,22,4,.84);border:1.5px solid #ffd84d;border-radius:999px;padding:3px 12px;color:#fff3b8;font-size:11px;font-weight:800;box-shadow:0 0 14px rgba(255,196,46,.5)}
.br-shield-pill.show{display:flex}
#brAimReticle{position:fixed;z-index:25;pointer-events:none;left:-200px;top:-200px;transform:translate(-50%,-50%);transition:width .12s,height .12s}
#brAimReticle[hidden]{display:none!important}
.br-ret-ring{width:46px;height:46px;border:2px solid rgba(255,216,96,.82);border-radius:50%;position:relative;box-shadow:0 0 12px rgba(255,190,48,.45);transition:transform .12s,border-color .12s}
#brAimReticle.drawing .br-ret-ring{transform:scale(1.26);border-color:#ff5528;box-shadow:0 0 20px rgba(255,88,36,.85),inset 0 0 12px rgba(255,205,72,.5)}
#brAimReticle.shield .br-ret-ring{transform:scale(1.3);border-color:#ffe45c;box-shadow:0 0 22px rgba(255,216,66,.95)}
#brAimReticle.head .br-ret-ring{transform:scale(1.32);border-color:#4dff9b;box-shadow:0 0 22px rgba(72,255,150,.85)}
.br-ret-dot{position:absolute;left:50%;top:50%;width:7px;height:7px;border-radius:50%;background:#ffe470;transform:translate(-50%,-50%);box-shadow:0 0 8px #ffaa22}
#brAimReticle.drawing .br-ret-dot{background:#ff4422;width:9px;height:9px}
.br-ret-cross{position:absolute;inset:-6px;border-radius:50%}
.br-ret-cross:before,.br-ret-cross:after{content:'';position:absolute;background:rgba(255,232,140,.9)}
.br-ret-cross:before{left:50%;top:0;width:2px;height:100%;transform:translateX(-50%);mask-image:linear-gradient(to bottom,#000 0 22%,transparent 22% 78%,#000 78% 100%);-webkit-mask-image:linear-gradient(to bottom,#000 0 22%,transparent 22% 78%,#000 78% 100%)}
.br-ret-cross:after{top:50%;left:0;height:2px;width:100%;transform:translateY(-50%);mask-image:linear-gradient(to right,#000 0 22%,transparent 22% 78%,#000 78% 100%);-webkit-mask-image:linear-gradient(to right,#000 0 22%,transparent 22% 78%,#000 78% 100%)}
.br-ret-tag{position:absolute;left:50%;top:100%;transform:translateX(-50%);margin-top:4px;white-space:nowrap;font-size:10px;font-weight:800;color:#fff4c8;background:rgba(14,10,16,.84);border:1px solid rgba(255,210,92,.55);border-radius:999px;padding:1px 7px;text-shadow:0 1px 3px #000}
#aimSwitchBtn{position:fixed;right:264px;bottom:24px;z-index:28;width:54px;height:54px;border-radius:50%;background:radial-gradient(circle at 35% 30%,rgba(54,42,20,.94),rgba(18,14,10,.92));border:2px solid rgba(255,210,104,.75);color:#ffe494;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.55);font-family:'Noto Sans Devanagari',system-ui,sans-serif;pointer-events:auto;touch-action:manipulation;user-select:none}
#aimSwitchBtn:active{transform:scale(.92);border-color:#fff}
#aimSwitchBtn[hidden]{display:none!important}
#aimSwitchBtn span{font-size:17px;line-height:1}
#aimSwitchBtn small{font-size:8.5px;font-weight:800;line-height:1;letter-spacing:.2px}
#brResultModal{position:fixed;inset:0;z-index:60;background:rgba(7,6,12,.82);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;font-family:'Noto Sans Devanagari',system-ui,sans-serif}
#brResultModal[hidden]{display:none!important}
.br-res-card{width:min(430px,90vw);background:linear-gradient(180deg,#1d1624,#110d17);border:1.5px solid rgba(255,204,96,.65);border-radius:18px;padding:20px 22px;text-align:center;color:#f8ebd2;box-shadow:0 16px 46px rgba(0,0,0,.7)}
.br-res-title{font-size:18px;font-weight:800;color:#ffd978;margin-bottom:6px}
.br-res-grade{display:inline-flex;align-items:center;justify-content:center;width:62px;height:62px;border-radius:50%;font-size:34px;font-weight:900;color:#1b1204;background:radial-gradient(circle,#fff2a8,#ffae24);box-shadow:0 0 24px rgba(255,184,48,.65);margin:6px 0}
.br-res-score{font-size:28px;font-weight:900;color:#fff7dc;margin:4px 0 10px}
.br-res-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}
.br-res-stat{background:rgba(255,255,255,.06);border:1px solid rgba(255,214,126,.22);border-radius:10px;padding:7px 4px}
.br-res-stat b{display:block;font-size:15px;color:#ffd978}
.br-res-stat small{font-size:10px;color:#cbbba0}
.br-res-btns{display:flex;gap:10px;justify-content:center}
.br-res-btn{flex:1;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,212,116,.5);font-size:13px;font-weight:800;cursor:pointer;font-family:inherit}
.br-res-btn.primary{background:linear-gradient(180deg,#ffd35c,#d98a18);color:#1c1102;border:none}
.br-res-btn.secondary{background:rgba(255,255,255,.08);color:#f4e3c1}
.br-spear-glow{box-shadow:0 0 22px 4px rgba(255,208,64,.95)!important;border-color:#fff29c!important}
@keyframes brPulse{from{opacity:.75}to{opacity:1}}
`
  document.head.appendChild(s)
 }

 function createProxy(key){
  const anchor=new T.Object3D()
  scene.add(anchor)
  return {
   type:'bossRankPart',
   partKey:key,
   partLabel:LABELS[key],
   boss:true,
   heavy:false,
   hp:key==='head'||key==='shield'?999999:HAND_MAX_HP,
   max:key==='head'||key==='shield'?999999:HAND_MAX_HP,
   p:new V(0,0,-18),
   worldPos:new V(0,10,-18),
   root:anchor,
   chest:anchor,
   body:{position:new V(0,0,0),visible:true},
   zone:{visible:false},
   radius:key==='head'?3.4:2.2,
   wind:0,recovery:0,open:0,cool:0,flinch:0,stun:0,air:0,
   shifting:false,solarSealed:false,solarBreak:0,finishReady:false
  }
 }

 function rebuildProxies(){
  clearProxies()
  for(const k of [...HAND_KEYS,'shield','head']){
   proxies[k]=createProxy(k)
  }
  syncEnemyList()
 }

 function clearProxies(){
  for(let i=enemies.length-1;i>=0;i--)if(enemies[i]?.type==='bossRankPart')enemies.splice(i,1)
  for(const k of Object.keys(proxies)){
   const pr=proxies[k]
   if(pr?.root?.parent)pr.root.parent.remove(pr.root)
   delete proxies[k]
  }
 }

 function validKeys(){
  if(st.phase==='hands')return HAND_KEYS.filter(k=>st.handHp[k]>0)
  if(st.phase==='shield')return ['shield']
  if(st.phase==='stunned')return ['head']
  return []
 }

 function ensureValidTarget(){
  const list=validKeys()
  if(!list.length){st.targetKey=null;return null}
  if(!list.includes(st.targetKey)){
   st.targetKey=list[0]
  }
  return proxies[st.targetKey]||null
 }

 function syncEnemyList(){
  if(place!==11)return
  enemies.length=0
  const list=validKeys()
  for(const k of list){
   if(proxies[k])enemies.push(proxies[k])
  }
  ensureValidTarget()
 }

 function syncProxyPositions(){
  const rig=typeof bossRankAsur!=='undefined'?bossRankAsur.rig:null
  if(!rig||!rig.root)return
  rig.root.updateMatrixWorld(true)
  for(const k of HAND_KEYS){
   const pr=proxies[k],arm=rig.arms[k]
   if(!pr||!arm)continue
   (arm.weakPoint||arm.wrist).getWorldPosition(_v1)
   // Slight forward bias toward Veer so reticle & arrow hits sit cleanly on front of fist
   _v1.z+=1.15
   pr.worldPos.copy(_v1)
   pr.p.set(_v1.x,0,_v1.z)
   pr.root.position.copy(_v1)
   pr.hp=st.handHp[k]
  }
  if(proxies.shield&&rig.shield){
   rig.shield.getWorldPosition(_v1)
   _v1.z+=.75
   proxies.shield.worldPos.copy(_v1)
   proxies.shield.p.set(_v1.x,0,_v1.z)
   proxies.shield.root.position.copy(_v1)
   proxies.shield.hp=st.shieldIntact?999999:0
  }
  if(proxies.head&&rig.head){
   rig.head.getWorldPosition(_v1)
   _v1.y+=.35
   _v1.z+=.85
   proxies.head.worldPos.copy(_v1)
   proxies.head.p.set(_v1.x,0,_v1.z)
   proxies.head.root.position.copy(_v1)
   proxies.head.hp=999999
  }
 }

 function mountUI(){
  ensureStyles()
  if(!hudEl){
   hudEl=document.createElement('div')
   hudEl.id='brHud'
   hudEl.innerHTML=`
    <div class="br-top">
     <div class="br-timer" id="brTimer">02:30</div>
     <div class="br-score">स्कोर <b id="brScore">0</b></div>
     <div class="br-phase" id="brPhase">हाथ तोड़ें (4/4)</div>
    </div>
    <div class="br-hands" id="brHandsRow">
     ${HAND_KEYS.map(k=>`<div class="br-hand-pill" data-hand="${k}"><div class="br-hand-lbl"><span>${LABELS[k].replace(' हाथ','')}</span><span class="hpv">100%</span></div><div class="br-hand-bar"><div class="br-hand-fill" style="width:100%"></div></div></div>`).join('')}
    </div>
    <div class="br-shield-pill" id="brShieldPill">☀ माथे का कवच · केवल सूर्य भाला से तोड़ें!</div>
   `
   document.body.appendChild(hudEl)
  }
  hudEl.hidden=false
  for(const id of ['mission','chapter','status','boss']){const el=$(id);if(el)el.style.visibility='hidden'}

  if(!reticleEl){
   reticleEl=document.createElement('div')
   reticleEl.id='brAimReticle'
   reticleEl.innerHTML=`<div class="br-ret-ring"><div class="br-ret-cross"></div><div class="br-ret-dot"></div></div><div class="br-ret-tag" id="brRetTag">भाला हाथ</div>`
   document.body.appendChild(reticleEl)
  }
  reticleEl.hidden=false

  mountAimSwitchButton()
 }

 function mountAimSwitchButton(){
  ensureStyles()
  if(!switchBtn){
   switchBtn=document.createElement('button')
   switchBtn.id='aimSwitchBtn'
   switchBtn.type='button'
   switchBtn.setAttribute('aria-label','लक्ष्य बदलें')
   switchBtn.innerHTML='<span>◎</span><small>लक्ष्य</small>'
   switchBtn.addEventListener('pointerdown',e=>{
    e.preventDefault();e.stopPropagation()
    cycleAimTarget()
   })
   document.body.appendChild(switchBtn)
  }
  switchBtn.hidden=false
 }

 function updateHUD(){
  if(!hudEl||hudEl.hidden)return
  const sec=Math.max(0,Math.ceil(st.timeLeft))
  const mm=String(Math.floor(sec/60)).padStart(2,'0')
  const ss=String(sec%60).padStart(2,'0')
  const tEl=hudEl.querySelector('#brTimer')
  if(tEl){tEl.textContent=mm+':'+ss;tEl.classList.toggle('low',sec<=20)}
  const sEl=hudEl.querySelector('#brScore')
  if(sEl)sEl.textContent=st.score.toLocaleString('en-IN')
  const pEl=hudEl.querySelector('#brPhase')
  const handsLeft=HAND_KEYS.filter(k=>st.handHp[k]>0).length
  if(pEl){
   pEl.className='br-phase'+(st.phase==='stunned'?' stun':st.phase==='shield'?' shield':'')
   if(st.phase==='hands')pEl.textContent=`हाथ तोड़ें (${handsLeft}/4)`
   else if(st.phase==='shield')pEl.textContent='माथे का कवच · सूर्य भाला!'
   else if(st.phase==='stunned'){
    const rem=typeof bossRankAnim!=='undefined'?Math.max(0,bossRankAnim.state.stunTimer).toFixed(1):'20.0'
    pEl.textContent=`सिर पर प्रहार! (${rem}s)`
   }else pEl.textContent='असुर उठ रहा है...'
  }
  const row=hudEl.querySelector('#brHandsRow')
  const sp=hudEl.querySelector('#brShieldPill')
  if(row)row.style.display=st.phase==='hands'?'flex':'none'
  if(sp)sp.classList.toggle('show',st.phase==='shield')
  for(const k of HAND_KEYS){
   const pill=hudEl.querySelector(`.br-hand-pill[data-hand="${k}"]`)
   if(!pill)continue
   const pct=Math.max(0,Math.round(st.handHp[k]/HAND_MAX_HP*100))
   pill.classList.toggle('broken',st.handHp[k]<=0)
   pill.classList.toggle('aimed',st.phase==='hands'&&st.targetKey===k&&st.handHp[k]>0)
   const fill=pill.querySelector('.br-hand-fill')
   if(fill)fill.style.width=pct+'%'
   const hpv=pill.querySelector('.hpv')
   if(hpv)hpv.textContent=pct>0?pct+'%':'टूटा'
  }
  // Highlight Sun Spear button when forehead shield is exposed
  const sunBtn=$('sunSpear')
  if(sunBtn)sunBtn.classList.toggle('br-spear-glow',st.active&&st.phase==='shield')
 }

 function updateReticle(){
  if(!reticleEl)return
  if(!st.active||st.finished||state!=='play'||story.active){
   reticleEl.hidden=true
   return
  }
  const target=getAimTarget()
  if(!target||!target.worldPos){
   reticleEl.hidden=true
   return
  }
  _v2.copy(target.worldPos).project(cam)
  if(_v2.z>1){reticleEl.hidden=true;return}
  const sx=(_v2.x*.5+.5)*innerWidth
  const sy=(-_v2.y*.5+.5)*innerHeight
  reticleEl.hidden=false
  reticleEl.style.left=sx.toFixed(1)+'px'
  reticleEl.style.top=sy.toFixed(1)+'px'
  const drawing=!!(typeof archery!=='undefined'&&(archery.drawing||archery.follow>0))
  reticleEl.classList.toggle('drawing',drawing)
  reticleEl.classList.toggle('shield',target.partKey==='shield')
  reticleEl.classList.toggle('head',target.partKey==='head')
  const tag=reticleEl.querySelector('#brRetTag')
  if(tag){
   if(target.partKey==='shield')tag.textContent='माथे का कवच · सूर्य भाला!'
   else if(target.partKey==='head')tag.textContent='असुर का सिर · स्कोर!'
   else tag.textContent=drawing?'लक्ष्य: '+target.partLabel:target.partLabel
  }
 }

 function cycleAimTarget(){
  if(state!=='play'||st.intro)return null
  if(place===11&&st.active&&!st.finished){
   const list=validKeys()
   if(list.length<=1){
    const cur=ensureValidTarget()
    if(cur)say('वर्तमान लक्ष्य: '+cur.partLabel,1.1)
    return cur
   }
   const idx=list.indexOf(st.targetKey)
   st.targetKey=list[(idx+1)%list.length]
   const next=proxies[st.targetKey]
   if(typeof tone==='function')tone(520,760,.09,.06,'sine')
   if(next){
    if(typeof face==='function')face(hero,next.p)
    say('लक्ष्य: '+next.partLabel,1.1)
   }
   updateHUD()
   return next
  }
  // Story Mode: manual enemy target cycling!
  const alive=enemies.filter(e=>e&&e.hp>0&&!e.shifting)
  if(!alive.length){manualStoryTarget=null;return null}
  const idx=alive.indexOf(manualStoryTarget)
  manualStoryTarget=alive[(idx+1)%alive.length]
  if(typeof tone==='function')tone(480,700,.08,.05,'sine')
  if(typeof face==='function')face(hero,manualStoryTarget.p)
  say('लक्ष्य बदला गया',.9)
  return manualStoryTarget
 }

 function getAimTarget(){
  if(place===11&&st.active&&!st.finished){
   if(st.intro)return null
   return ensureValidTarget()
  }
  if(manualStoryTarget&&enemies.includes(manualStoryTarget)&&manualStoryTarget.hp>0&&!manualStoryTarget.shifting){
   return manualStoryTarget
  }
  manualStoryTarget=null
  return null
 }

 function onHit(e,raw,kind,source){
  if(!st.active||st.intro||st.finished||!e||e.type!=='bossRankPart')return
  const key=e.partKey
  const dmg=Math.max(1,Math.round(raw))

  // PHASE 1: HANDS (independent HP per hand; bow & ranged skills damage hands, does NOT add rankScore)
  if(HAND_KEYS.includes(key)){
   if(st.phase!=='hands'||st.handHp[key]<=0)return
   // Sword melee from plateau cannot reach giant hands far below
   if(kind==='blade'){
    if(st.warnCooldown<=0){
     st.warnCooldown=1.2
     say('हाथ तोड़ने के लिए धनुष (तीर) चलाएँ!',1.6)
    }
    return
   }
   st.handHp[key]=Math.max(0,st.handHp[key]-dmg)
   if(typeof bossRankAnim!=='undefined')bossRankAnim.triggerHitReact(key)
   if(typeof pop==='function')pop(e.worldPos.clone(),'-'+dmg,'#ffcf6b',1.2)
   if(typeof sparks==='function')sparks(e.worldPos,'#ffaa38',10)
   if(typeof weaponSfx!=='undefined')weaponSfx.play('arrowHit',.72)

   if(st.handHp[key]<=0){
    st.handsBroken++
    if(typeof bossRankAnim!=='undefined')bossRankAnim.breakHand(key)
    const remaining=HAND_KEYS.filter(k=>st.handHp[k]>0)
    if(remaining.length>0){
     // Auto-switch immediately to the next intact hand!
     st.targetKey=remaining[0]
     syncEnemyList()
     say(`${LABELS[key]} टूटा! अगला लक्ष्य: ${LABELS[st.targetKey]}`,2.0)
    }else{
     // All 4 hands broken -> Auto-switch to Forehead Shield & ready Sun Spear!
     st.phase='shield'
     st.targetKey='shield'
     if(typeof solar!=='undefined'){solar.left=0;solar.hud()}
     syncEnemyList()
     say('चारों हाथ टूटे! अब केवल सूर्य भाला (Sun Spear) से माथे का कवच तोड़ें!',3.0)
    }
   }
   updateHUD()
   return
  }

  // PHASE 2: FOREHEAD SHIELD (ONLY Sun Spear can destroy it!)
  if(key==='shield'){
   if(st.phase!=='shield'||!st.shieldIntact)return
   if(kind!=='solarSpear'){
    if(typeof pop==='function')pop(e.worldPos.clone(),'केवल सूर्य भाला!','#ffe47a',1.4)
    if(typeof sparks==='function')sparks(e.worldPos,'#ffe28a',12)
    if(typeof weaponSfx!=='undefined')weaponSfx.play('armorHit',.85)
    if(st.warnCooldown<=0){
     st.warnCooldown=1.4
     say('माथे का कवच केवल सूर्य भाला (Sun Spear) से टूटेगा!',2.2)
    }
    return
   }
   // Sun Spear shatters the forehead shield -> triggers 20-second Stun Fall!
   st.shieldIntact=false
   st.phase='stunned'
   st.targetKey='head'
   if(typeof bossRankAnim!=='undefined')bossRankAnim.startStunFall()
   syncEnemyList()
   say('कवच टूटा! 20 सेकंड तक सिर पर प्रहार करके स्कोर बढ़ाएँ!',2.8)
   updateHUD()
   return
  }

  // PHASE 3: FALLEN HEAD (20s window — ONLY head damage increases player's rank score!)
  if(key==='head'){
   if(st.phase!=='stunned')return
   st.score+=dmg
   st.headHits++
   if(typeof bossRankAnim!=='undefined')bossRankAnim.triggerHitReact('head')
   if(typeof pop==='function')pop(e.worldPos.clone(),'+'+dmg+' स्कोर','#7dff9e',1.6)
   if(typeof sparks==='function')sparks(e.worldPos,'#ffd84d',14)
   if(typeof weaponSfx!=='undefined')weaponSfx.play(kind==='blade'?'swordHit':'arrowHit',.78)
   shake=Math.max(shake,.045)
   updateHUD()
  }
 }

 function checkBossAttackDamage(){
  if(typeof bossRankAnim==='undefined')return
  const as=bossRankAnim.state
  if(as.mode!=='attack'||as.phase!=='strike'){
   st.strikeAppliedFor=null
   return
  }
  const strikeId=as.attackKey+'_'+Math.floor(gameTime*2)
  if(st.strikeAppliedFor===as.attackKey)return
  // Check once at impact peak (timer >= 0.10)
  if(as.timer<.10)return
  st.strikeAppliedFor=as.attackKey
  const z=bossRankAnim.getActiveZone?bossRankAnim.getActiveZone():null
  if(!z)return
  const inX=Math.abs(hero.p.x-z.x)<=z.sx*.52
  const inZ=Math.abs(hero.p.z-z.z)<=z.sz*.52
  if(inX&&inZ&&dash<=0&&immune<=0){
   hurt(12)
   shake=Math.max(shake,.11)
   if(hp<=0){
    hp=1 // Prevent Story Mode death screen; finish Boss Rank challenge cleanly!
    finishChallenge('वीर परास्त हुए — रैंक परिणाम')
   }
  }
 }

 function finishChallenge(reason){
  if(st.finished)return
  st.finished=true
  saveBest()
  archery.cancel()
  keys.KeyK=keys.KeyJ=false
  if(reticleEl)reticleEl.hidden=true
  const grade=st.score>=6000?'S':st.score>=3500?'A':st.score>=1500?'B':'C'
  if(!resultEl){
   resultEl=document.createElement('div')
   resultEl.id='brResultModal'
   document.body.appendChild(resultEl)
  }
  resultEl.innerHTML=`
   <div class="br-res-card">
    <div class="br-res-title">${reason||'बॉस रैंक चैलेंज पूर्ण!'}</div>
    <div class="br-res-grade">${grade}</div>
    <div class="br-res-score">${st.score.toLocaleString('en-IN')} <span style="font-size:13px;color:#ffd978">अंक</span></div>
    <div class="br-res-grid">
     <div class="br-res-stat"><b>${st.bestScore.toLocaleString('en-IN')}</b><small>सर्वश्रेष्ठ स्कोर</small></div>
     <div class="br-res-stat"><b>${st.cycles}</b><small>पूर्ण चक्र</small></div>
     <div class="br-res-stat"><b>${st.handsBroken}</b><small>हाथ तोड़े</small></div>
    </div>
    <div class="br-res-btns">
     <button class="br-res-btn primary" id="brReplayBtn">फिर से खेलें</button>
     <button class="br-res-btn secondary" id="brLobbyBtn">लॉबी में जाएँ</button>
    </div>
   </div>
  `
  resultEl.hidden=false
  resultEl.querySelector('#brReplayBtn').onclick=()=>{
   resultEl.hidden=true
   begin(11,false)
  }
  resultEl.querySelector('#brLobbyBtn').onclick=()=>{
   resultEl.hidden=true
   clear()
   menu('title')
  }
 }

 function start(){
  loadBest()
  st.active=true
  st.intro=true
  document.body.classList.add('bossRankIntro')
  st.finished=false
  st.timeLeft=CHALLENGE_SEC
  st.score=0
  st.cycles=0
  st.handsBroken=0
  st.headHits=0
  st.phase='hands'
  for(const k of HAND_KEYS)st.handHp[k]=HAND_MAX_HP
  st.shieldIntact=true
  st.targetKey='spear'
  st.strikeAppliedFor=null
  st.warnCooldown=0
  // Lock camera forward at start
  orbit.yaw=0;orbit.pitch=0;orbit.id=null
  // Ensure all skills start with 0 cooldown in Boss Rank Fight (without modifying Story saves!)
  if(typeof rain!=='undefined')rain.left=0
  if(typeof thunder!=='undefined')thunder.left=0
  if(typeof solar!=='undefined')solar.left=0
  if(typeof trident!=='undefined')trident.left=0
  if(typeof solar!=='undefined')solar.hud()
  if(typeof trident!=='undefined')trident.hud()
  if(typeof skillDial==='function'){skillDial('rain',rain);skillDial('thunder',thunder)}
  rebuildProxies()
  mountUI()
  syncProxyPositions()
  updateHUD()
 }

 function tick(dt){
  if(!st.active)return
  if(st.finished)return
  if(st.intro){
   if(typeof bossRankAnim!=='undefined'&&bossRankAnim.state.mode==='entry')return
   st.intro=false;document.body.classList.remove('bossRankIntro');clearControls()
   syncProxyPositions();updateHUD();return
  }
  // Keep camera strictly locked forward (never rotates behind!)
  orbit.yaw=0;orbit.pitch=0;orbit.id=null

  st.warnCooldown=Math.max(0,st.warnCooldown-dt)

  // Countdown challenge timer (unscaled feel during active play, paused in story/pause)
  if(state==='play'&&!story.active){
   st.timeLeft=Math.max(0,st.timeLeft-dt)
   if(st.timeLeft<=0){
    finishChallenge('समय समाप्त · बॉस रैंक परिणाम')
    return
   }
  }

  // Sync cycle recovery when bossRankAnim finishes 20s stunned -> recover -> idle!
  if(typeof bossRankAnim!=='undefined'){
   const am=bossRankAnim.state.mode
   if(st.phase==='stunned'&&am==='recover'){
    st.phase='recover'
    syncEnemyList()
   }else if(st.phase==='recover'&&am==='idle'){
    // Full timed reset cycle complete! Restore all 4 hands & forehead shield
    st.cycles++
    st.phase='hands'
    for(const k of HAND_KEYS)st.handHp[k]=HAND_MAX_HP
    st.shieldIntact=true
    st.targetKey='spear'
    syncEnemyList()
    say(`चक्र ${st.cycles+1} शुरू! असुर के चारों हाथ और कवच फिर जुड़ गए!`,2.4)
   }
  }

  syncProxyPositions()
  checkBossAttackDamage()
  updateHUD()
  updateReticle()
 }

 function clear(){
  st.active=false
  st.intro=false;document.body.classList.remove('bossRankIntro')
  st.finished=false
  clearProxies()
  if(hudEl)hudEl.hidden=true
  for(const id of ['mission','chapter','status','boss']){const el=$(id);if(el)el.style.visibility=''}
  if(reticleEl)reticleEl.hidden=true
  if(resultEl)resultEl.hidden=true
  if(switchBtn)switchBtn.hidden=true
  const sunBtn=$('sunSpear')
  if(sunBtn)sunBtn.classList.remove('br-spear-glow')
 }

 // Also show Manual Aim Switch button in Story Mode during play
 function syncSwitchButtonVisibility(){
  if(state==='play'&&!st.intro&&!story.active&&!defeat.active&&!agni.active){
   mountAimSwitchButton()
   if(switchBtn)switchBtn.hidden=false
  }else if(switchBtn){
   switchBtn.hidden=true
  }
 }

 return {
  state:st,
  start,tick,clear,onHit,
  getAimTarget,cycleAimTarget,syncSwitchButtonVisibility,
  HAND_KEYS,LABELS,HAND_MAX_HP
 }
})()
window.bossRankPlay=bossRankPlay
