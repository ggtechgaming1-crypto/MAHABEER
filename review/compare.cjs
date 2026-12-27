// Pair matching gameplay captures at their native pixel size.
const fs=require('node:fs'), sharp=require('sharp')
const baseline='captures/before/', updated='captures/after/', both='captures/comparison/'
fs.mkdirSync(both,{recursive:true})
;(async()=>{
 const files=fs.readdirSync(baseline).filter(x=>x.endsWith('.jpg')&&fs.existsSync(updated+x))
 for(const file of files){
  const {width:w,height:h}=await sharp(baseline+file).metadata()
  const label=Buffer.from(`<svg width="${2*w+4}" height="62" xmlns="http://www.w3.org/2000/svg"><g font-family="sans-serif" font-size="21" letter-spacing="1.5" fill="#eeeeea"><text x="26" y="39">BEFORE</text><text x="${w+30}" y="39" fill="#efc986">AFTER</text></g><text x="${2*w-24}" y="39" font-family="sans-serif" font-size="19" text-anchor="end" fill="#bbb8b3">MAHAVEER  /  ${file.slice(0,-4).toUpperCase()}</text></svg>`)
  await sharp({create:{width:w*2+4,height:h+62,channels:3,background:'#11131a'}}).composite([
   {input:label,left:0,top:0},{input:baseline+file,left:0,top:62},{input:updated+file,left:w+4,top:62}
  ]).jpeg({quality:96,chromaSubsampling:'4:4:4'}).toFile(both+file)
 }
 const b=JSON.parse(fs.readFileSync(baseline+'measurements.json')),a=JSON.parse(fs.readFileSync(updated+'measurements.json'))
 fs.writeFileSync('captures/README.txt',[
  'MAHAVEER / PLAYABLE HERO REVIEW','',
  'Before   '+process.env.ORIGINAL,'After    '+process.env.GITHUB_SHA,'',
  'Chrome with mobile input and SwiftShader. Local web assets only. 960 x 540 CSS viewport.',
  'The comparison cameras are in the review script only. Play and touch-hold use the game camera.',
  'Video is a silent fixed-step sequence rendered from the playable game. It is not a live device speed test.',
  'The timing sample is the median time per 10 ms simulation tick over 15 batches of 80 ticks.',
  'It includes control and the pose solve. Rendering, AI and the UI are excluded. This is not Android FPS.',
  'Before '+JSON.stringify(b),'After '+JSON.stringify(a)
 ].join('\n'))
 console.log('PASS comparison pairs',files.length)
})().catch(e=>{console.error(e);process.exitCode=1})
