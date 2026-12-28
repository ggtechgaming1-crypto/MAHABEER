const mahadevLine={"duration":9.816,"cues":[0,3.05,6.65],"phrases":["वीर, जब तुम्हारे प्राण संकट में हों,","तभी इस दिव्य त्रिशूल का प्रयोग करना।","यह मेरा वरदान है।"],"jaw":"0000002469999996500133399961000599864588897997104688898885445888404982005898864478652100000000039975589864039954303697459994006795333799986115885025998887620016854676642100000000000000000000000000000000000359999999999999799974699764387887764346642000000000000000000000000000000000000000000000000"}
// Chapter 8 · the second cinematic begins only after Kaalasur's rescue
// finishes. The original trishul remains at the gate until Mahadev gifts it.
const mahadevBoon={
 active:false,sky:null,dialogue:null,
 start(){
  this.clear();this.active=true;document.body.classList.add('brahmaCloudPrayer');this.end=null;this.started=false;this.clock=0
  this.beats=new Set()
  hero.p.set(0,0,3.85);hero.body.rotation.y=0;pose()
  this.world=group(scene,0,6.5,0)
  this.sky=makeBrahmaSky(this.world,false,false,true);this.sky.hide()
  this.rec=new Audio('assets/mahadev/dialogue.mp3');this.rec.preload='auto'
  const staff=trident.staff
  staff.visible=trident.stem.visible=true;staff.scale.setScalar(1.6)
  this.from=new V(0,3.24,-16.392)
  staff.position.copy(this.from);staff.quaternion.setFromUnitVectors(new V(0,1,0),new V(0,0,-1));staff.rotateY(PI/2)
  for(const {fork} of trident.blades){fork.visible=true;fork.position.set(0,0,0);fork.rotation.set(0,0,0);fork.scale.setScalar(1)}
  $('skipStory').hidden=true;$('storyText').textContent=''
  this.step(0)
 },
 step(dt){
  const a=story.age,h=hero,staff=trident.staff
  if(!this.active)return
  const show=ease((a-.35)/1.75)
  if(a>=2.15&&!this.started){
   this.started=true;voice?.pause();voice=muted?null:this.rec
   this.dialogue=new BlessingDialogue(voice,mahadevLine.duration,muted)
  }
  if(this.started&&this.end===null){
   const done=this.dialogue.step(dt);this.clock=this.dialogue.clock
   const n=this.clock<mahadevLine.cues[1]?0:this.clock<mahadevLine.cues[2]?1:2
   $('storyText').textContent=mahadevLine.phrases[n]
   if(done){this.end=a;$('storyText').textContent=''}
  }
  const u=this.end===null?-1:a-this.end
  const reach=ease((u-.30)/.85)*(1-ease((u-3.25)/.80))
  pose();h.head.rotation.x=.30-.46*ease((u-2.55)/.95)
  h.right.shoulder.rotation.set(.10+.89*reach,0,.25)
  h.right.elbow.rotation.x=.38+.42*reach
  h.root.updateWorldMatrix(true,true)
  const palm=h.right.hand.getWorldPosition(new V)
  const q=ease((u-.65)/1.85),beam=ease(u/.75)*(1-ease((u-2.85)/.8))
  const k=this.clock*30,i=Math.floor(k),f=k-i,keys=this.end===null&&this.started?mahadevLine.jaw:''
  const jaw=(Number(keys[i]||0)*(1-f)+Number(keys[i+1]||0)*f)/9
  this.sky.update(show*(1-ease((u-3.1)/1.1)),jaw,a,beam,this.world.worldToLocal(palm.clone()))
  // Maintain continuity with the pinned trishul, then release, rotate
  // upright and fly into the hero's palm after the last spoken word.
  staff.position.lerpVectors(this.from,palm,q);staff.position.y+=2.6*sin(PI*q)
  staff.quaternion.setFromUnitVectors(new V(0,1,0),new V(0,0,-1));staff.rotateY(PI/2)
  staff.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(0,.58,-.18)),q)
  staff.scale.setScalar(1.6-.6*q)
  if(u>=.7&&!this.beats.has('release')){
   this.beats.add('release');tone(148,784,.8,.2);contact.spray(this.from,0x88dcff,18,.9)
  }
  const {blocks,crest,pieces}=kaal.fort,split=ease((u-.48)/1.45)
  crest.visible=u<.85
  for(const {part,p,speed} of pieces){
   part.position.copy(p);part.position.x+=(p.x<0?-1:1)*split*speed*3.3
   part.position.z+=split*speed*3;part.position.y+=split*speed*2-18*split*split
   part.rotation.z=split*speed*4
  }
  blocks.visible=u<2.25
  if(u>=.86&&!this.beats.has('gate')){
   this.beats.add('gate');thump()
   for(let j=0;j<14;j++){const o=put(scene,new T.Sprite(landingDust),(j%7-3)*1.37,1+j%4,-18);o.scale.set(7,6,1);effect(o,1.53,new V(sin(j)*2.6,1,2.6))}
  }
  if(u>=2.52&&!this.beats.has('gift')){
   this.beats.add('gift');tone(330,660,1.18,.21);contact.spray(palm,0x83deff,18,1.45)
   $('storyText').textContent='नई शक्ति प्राप्त: महाकाल त्रिशूल'
  }
  if(u>=4.5){story.event=1;story.finish()}
 },
 camera(){
  const a=story.age,u=this.end===null?-1:a-this.end
  const close=ease((u-1.6)/1.6)
  cam.position.set(.65+1.65*close,3.5-.15*close,20.4-9.7*close)
  cam.lookAt(0,7.3-4.8*close,-4.5+6.3*close)
 },
 clear(){
  this.dialogue?.dispose();this.dialogue=null;this.rec?.pause();this.rec=null
  if(this.sky){this.sky.hide();this.sky=null}
  if(this.world){this.world.traverse(o=>{if(o.isMesh){o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.emissiveMap?.dispose();o.material.dispose()}}else if(o.isSprite){o.material?.dispose()}});this.world.removeFromParent();this.world=null}
  if(this.active)document.body.classList.remove('brahmaCloudPrayer');this.active=false
 }
}
