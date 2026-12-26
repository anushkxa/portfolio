// Browser and CommonJS entry point. No dependencies.
function createRain(canvas){
 const ctx=canvas.getContext('2d')
 let frame=null, drops=[], last=0
 function resize(){
  const w=canvas.width=window.innerWidth
  const h=canvas.height=window.innerHeight
  drops=Array.from({length:Math.min(230,Math.ceil(w*h/5200))},()=>({
   x:Math.random()*w,y:Math.random()*h,speed:320+Math.random()*540
  }))
 }
 function draw(time){
  const dt=Math.min(.05,(time-last)/1000)
  last=time
  ctx.clearRect(0,0,canvas.width,canvas.height)
  ctx.strokeStyle='rgba(88,132,186,.34)'
  ctx.lineWidth=1.35
  ctx.beginPath()
  for(const d of drops){
   d.y+=d.speed*dt
   d.x-=d.speed*dt*.16
   if(d.y>canvas.height+20){d.y=-20;d.x=Math.random()*canvas.width}
   if(d.x<0)d.x+=canvas.width
   ctx.moveTo(d.x,d.y)
   ctx.lineTo(d.x+d.speed*.0032,d.y-d.speed*.02)
  }
  ctx.stroke()
  frame=requestAnimationFrame(draw)
 }
 return {
  start(){
   if(frame!==null)return
   resize()
   window.addEventListener('resize',resize)
   last=performance.now()
   frame=requestAnimationFrame(draw)
  },
  stop(){
   if(frame===null)return
   cancelAnimationFrame(frame)
   frame=null
   window.removeEventListener('resize',resize)
   ctx.clearRect(0,0,canvas.width,canvas.height)
  }
 }
}
if(typeof module!=='undefined' && module.exports) module.exports=createRain
