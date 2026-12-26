const get=id=>document.getElementById(id)
const pad=get('pad'), ctx=pad.getContext('2d'), snapshots=[]
let pointer=null, previous, erasing=false
function blank(){
 ctx.fillStyle='white'
 ctx.fillRect(0,0,pad.width,pad.height)
}
blank()
function remember(){
 if(snapshots.length>=15)snapshots.shift()
 snapshots.push(ctx.getImageData(0,0,pad.width,pad.height))
}
let stamp=null
const stamps=document.querySelectorAll('#stamps button')
for(const tool of stamps)tool.onclick=()=>mode(false,tool)
function mode(erase,tool=null){
 stamp=tool
 for(const item of stamps)item.setAttribute('aria-pressed',String(item===tool))
 erasing=erase
 get('erase').setAttribute('aria-pressed',String(erase))
 get('pen').setAttribute('aria-pressed',String(!erase && !stamp))
}
get('pen').onclick=()=>mode(false)
get('ink').oninput=()=>mode(false,stamp)
get('erase').onclick=()=>mode(true)
function point(e){
 const r=pad.getBoundingClientRect()
 return [(e.clientX-r.left-pad.clientLeft)*pad.width/pad.clientWidth,
 (e.clientY-r.top-pad.clientTop)*pad.height/pad.clientHeight]
}
pad.onpointerdown=e=>{
 if(pointer!==null||e.button!==0)return
 if(stamp){
  remember()
  ctx.save()
  ctx.fillStyle=get('ink').value
  ctx.font=(50+Number(get('size').value)*3)+'px Georgia, serif'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillText(stamp.textContent,...point(e))
  ctx.restore()
  return
 }
 pointer=e.pointerId
 pad.setPointerCapture(pointer)
 remember()
 previous=point(e)
 ctx.lineCap='round'
 ctx.strokeStyle=erasing?'white':get('ink').value
 ctx.lineWidth=Number(get('size').value)*(erasing?3:1)
 pad.onpointermove(e)
}
pad.onpointermove=e=>{
 if(pointer!==e.pointerId)return
 ctx.beginPath()
 ctx.moveTo(...previous)
 previous=point(e)
 ctx.lineTo(...previous)
 ctx.stroke()
}
pad.onlostpointercapture=e=>{if(pointer===e.pointerId)pointer=null}
get('undo').onclick=()=>{if(snapshots.length)ctx.putImageData(snapshots.pop(),0,0)}
get('clear').onclick=()=>{remember();blank()}
get('save').onclick=()=>{
 const link=document.createElement('a')
 link.download='my-sketch.png'
 link.href=pad.toDataURL()
 link.click()
}

// Keep the ladybug clear of links and the drawing surface.
const bug = get('bug')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
let following = !motion.matches
function trailState(){
 get('follow').textContent = following ? 'Bug trail on' : 'Bug trail off'
 get('follow').setAttribute('aria-pressed',String(following))
 bug.hidden = true
}
trailState()
get('follow').onclick = () => {
 following = !following
 trailState()
}
let lastX=0,lastY=0,heading=0
function moveBug(e){
 if (!following || e.target === pad || e.buttons) {
  bug.hidden = true
  return
 }
 const x = e.clientX + (e.clientX > innerWidth - 65 ? -50 : 18)
 const y = e.clientY + (e.clientY > innerHeight - 65 ? -50 : 18)
 const dx=bug.hidden ? e.movementX : e.clientX-lastX
 const dy=bug.hidden ? e.movementY : e.clientY-lastY
 lastX=e.clientX
 lastY=e.clientY
 if(dx || dy){
  // The illustration faces up. Turn through the shortest arc across 360 degrees.
  const target=Math.atan2(dy,dx)*180/Math.PI+90
  heading=target+360*Math.round((heading-target)/360)
  bug.firstElementChild.style.transform=`rotate(${heading}deg)`
 }
 bug.hidden = false
 bug.style.transform = `translate3d(${x}px,${y}px,0)`
}
document.addEventListener('pointermove',moveBug)
let hideTimer
document.addEventListener('pointerup',e=>{
 if(e.pointerType !== 'touch')return
 moveBug(e)
 clearTimeout(hideTimer)
 hideTimer=setTimeout(()=>bug.hidden=true,900)
})
document.documentElement.addEventListener('pointerleave',()=>bug.hidden=true)
window.addEventListener('blur',()=>bug.hidden=true)
function cycle(button, label, lines){
 const target = get(label)
 lines.unshift(target.textContent)
 let index = 0
 get(button).onclick = () => {
  index = (index+1)%lines.length
  target.textContent = lines[index]
 }
}
cycle('quip','line',[
 'It worked on my machine. I live there now.',
 'I came. I saw. I added a log.',
 'My bug just requested a code review.',
 'One tiny fix later… the tests are green! ♡',
 'Plot twist: I wrote that line.'
])
cycle('idea','promptText',[
 'A strawberry debugging Java',
 'Your favourite song as a flower',
 'A tiny laptop for a ladybug',
 'A teacup full of stars',
 'A self-portrait in one continuous line'
])

// Animate only visible content and respect the visitor's motion preference.
function pop(el){
 if(!motion.matches && el.animate) el.animate([
  {opacity:.45,transform:'translateY(16px) scale(.97)'},
  {opacity:1,transform:'none'}
 ],{duration:480,easing:'ease-out'})
}
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries) if(entry.isIntersecting){
   pop(entry.target)
   observer.unobserve(entry.target)
  }
 })
 document.querySelectorAll('h2,.cases article,.cards a').forEach(el=>observer.observe(el))
}
const photos=[
 [get('portrait').getAttribute('src'),get('portrait').alt,'code & colour ♡'],
 ['0002982fb92cddb620381e0e2eeb4a98.jpg','Illustrated girl on an orange background','headphones on, world off'],
 ['ebf1bc9d366ca0ca1cb34df8fbafe604.jpg','Girl holding a black cat against a pink sky','purr programming ♡']
]
let slide=0
get('swap').onclick=()=>{
 slide=(slide+1)%photos.length
 const [src,alt,caption]=photos[slide]
 get('portrait').src=src
 get('portrait').alt=alt
 get('caption').textContent=caption
 pop(get('portrait'))
}
const cards=document.querySelectorAll('.cards a')
for(const card of cards){
 card.onpointermove=e=>{
  if(motion.matches || e.pointerType!=='mouse')return
  const r=card.getBoundingClientRect()
  const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5
  card.style.transform=`perspective(850px) translateY(-5px) rotateX(${-10*y}deg) rotateY(${10*x}deg)`
 }
 card.onpointerleave=()=>card.style.transform=''
}
for(const id of ['quip','idea','swap','save']){
 get(id).addEventListener('click',()=>{
  if(motion.matches)return
  const r=get(id).getBoundingClientRect()
  for(let i=0;i<9;i++){
   const star=document.createElement('span')
   star.className='spark'
   star.setAttribute('aria-hidden','true')
   star.textContent=i%2?'✦':'♥'
   star.style.left=r.left+r.width/2+'px'
   star.style.top=r.top+r.height/2+'px'
   document.body.append(star)
   const angle=i*2*Math.PI/9
   const anim=star.animate([{transform:'scale(.5)'},{transform:`translate(${90*Math.cos(angle)}px,${72*Math.sin(angle)-25}px) rotate(35deg)`,opacity:0}],{duration:650,easing:'ease-out'})
   anim.onfinish=()=>star.remove()
  }
 })
}

const song=get('song'), player=get('player'), mini=get('miniPause')
const rain=createRain(get('rain'))
let inView=true, playing=false
function syncMusic(active,message,buffering=false){
 playing=active
 player.classList.toggle('playing',active)
 const paused=song.paused || song.ended || !!song.error
 // Keep the night palette steady during brief buffering or seeking.
 if(!buffering || paused){
  document.documentElement.classList.toggle('night',active)
 }
 get('status').textContent=message || (active ? (motion.matches?'Now playing':'Playing with rain') : 'Play with rain')
 get('playIcon').textContent=paused?'▶':'Ⅱ'
 player.setAttribute('aria-label',(paused?'Play':'Pause')+' Every Breath You Take by The Police')
 mini.hidden=inView || paused
 if(active && !motion.matches)rain.start()
 else rain.stop()
}
player.onclick=async()=>{
 if(!song.paused && !song.ended){song.pause();return}
 try{await song.play()}
 catch(error){if(error.name!=='AbortError')syncMusic(false,'Unable to play · retry')}
}
mini.onclick=()=>song.pause()
song.onplaying=()=>syncMusic(true)
song.onpause=song.onended=()=>syncMusic(false)
song.onwaiting=song.onseeking=()=>syncMusic(false,'Loading…',true)
song.onseeked=()=>syncMusic(!song.paused && song.readyState>=3)
song.onerror=()=>syncMusic(false,'Audio unavailable')
motion.addEventListener('change',()=>syncMusic(playing))
if('IntersectionObserver' in window){
 new IntersectionObserver(([entry])=>{
  inView=entry.isIntersecting
  mini.hidden=inView || song.paused || song.ended
 }).observe(player)
}
