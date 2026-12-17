// Avance promocional. Ilustraciones originales de Epic Life, sin motor de juego.
import { drawRunner } from './runner.js'

const W = 1200, H = 556, floor = 461
const tau = 2 * Math.PI
const names = ['n1-arbol-2','n1-arbol-3','n1-casota-4','n1-casota-2','n1-tienda-1','n1-letrero-2','n1-edificio-3','n1-maceta-2','n1-poste-2','n1-cajas-1']
const mod = (x,d) => ((x % d) + d) % d

export function makeFilm(canvas, compact=false) {
  // La misma escena conserva su sistema de coordenadas a cualquier densidad.
  let small=compact
  canvas.width=small?720:W; canvas.height=small?334:H
  const c=canvas.getContext('2d',{alpha:false})
  c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
  function resolution(zoom){
    if(!compact)return false
    // Umbrales distintos para no reasignar la textura si el gesto se invierte.
    const next=small ? zoom<.1 : zoom<.025
    if(small===next)return false
    small=next
    canvas.width=small?720:W;canvas.height=small?334:H
    c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
    return true
  }
  const assets={}
  const loaded=Promise.all(names.map(async n=>{
    const img=new Image()
    img.src='./'+n+'.webp'
    try {await img.decode(); assets[n]=img} catch{}
  }))
  function rect(x,y,w,h,col,r=0,edge=null,b=2.6){
    c.fillStyle=col
    c.beginPath(); c.roundRect(x,y,w,h,r); c.fill()
    if(edge){c.lineWidth=b;c.strokeStyle=edge;c.stroke()}
  }
  function circle(x,y,r,col,edge=null,b=3){
    c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
    if(edge){c.lineWidth=b;c.strokeStyle=edge;c.stroke()}
  }
  function cloud(x,y,s){
    c.save()
    c.translate(x,y);c.scale(s,s)
    c.beginPath();c.moveTo(0,4)
    c.bezierCurveTo(13,4,29,0,40,-6);c.bezierCurveTo(49,-15,66,-20,81,-17)
    c.bezierCurveTo(101,-42,139,-45,153,-28);c.bezierCurveTo(179,-31,193,-18,198,-10)
    c.quadraticCurveTo(208,-14,226,-6);c.bezierCurveTo(250,-8,270,4,282,-2)
    c.bezierCurveTo(270,12,229,8,209,11);c.bezierCurveTo(178,20,166,9,145,14)
    c.bezierCurveTo(104,23,87,13,73,14);c.bezierCurveTo(57,15,16,14,0,4)
    c.fillStyle='#fff9eb'; c.fill(); c.lineWidth=1.8;c.strokeStyle='#565163';c.stroke()
    c.restore()
  }
  function prop(n,x,y,h){
    const img=assets[n]; if(!img)return
    const w=img.width/img.height*h
    if(x+w/2<0||x-w/2>W)return
    c.drawImage(img,Math.round(x-w/2),Math.round(y-h),Math.round(w),Math.round(h))
  }
  const sky=c.createLinearGradient(0,0,0,420)
  sky.addColorStop(0,'#79bee9');sky.addColorStop(.5,'#ffd6ab');sky.addColorStop(1,'#ffc495')
  // Los edificios y sus ventanas se desplazan juntos. Se pintan una sola vez.
  const skyline=document.createElement('canvas')
  skyline.width=1722;skyline.height=300
  const layer=skyline.getContext('2d')
  layer.translate(0,-185)
  for(let b=0;b<22;b++){
    const h=118+(b*1351%143),x=b*78
    layer.fillStyle='#c59d92';layer.strokeStyle='#9c7b80';layer.lineWidth=1.3
    layer.beginPath();layer.roundRect(x,476-h,80,h,1);layer.fill();layer.stroke()
    layer.fillRect(x+6,464-h,34,12)
    for(let j=0;j<3;j++)for(let k=0;k<4;k++){
      layer.fillStyle=(k+j)%3?'#e3c2aa':'#a6949d'
      layer.fillRect(x+j*24+6,495-h+k*28,16,17)
    }
  }
  function scenery(offset){
    rect(0,0,W,H,sky)
    circle(828,143,83,'#fff8bb')
    for (let i=0;i<2;i++){
      let x=-mod(offset*.054,1460)+i*1460
      cloud(x+80,126,1.08);cloud(x+365,192,.69);cloud(x+540,68,1.3);cloud(x+983,163,1.04);cloud(x+1116,76,.59)
    }
    for(let i=0;i<2;i++){
      const x=-mod(offset*.12,1680)+i*1680
      if(x<W)c.drawImage(skyline,x,185)
    }
    // Tres planos a velocidades distintas.
    for(let i=0;i<2;i++){
      const x=-mod(offset*.37+336,2200)+i*2200
      prop('n1-casota-2',x+156,473,295)
      prop('n1-casota-4',x+410,475,276)
      prop('n1-arbol-3',x+575,461,210)
      prop('n1-tienda-1',x+1020,465,220)
      prop('n1-letrero-2',x+1268,495,405)
      prop('n1-edificio-3',x+1820,479,294)
      prop('n1-arbol-2',x+2060,479,277)
    }
    for(let i=0;i<2;i++){
      const x=-mod(offset*.61,2070)+i*2070
      prop('n1-arbol-2',x+100,462,246)
      prop('n1-maceta-2',x+305,462,80)
      prop('n1-poste-2',x+865,467,280)
      prop('n1-arbol-3',x+1258,468,204)
      prop('n1-maceta-2',x+1520,463,71)
      prop('n1-arbol-2',x+1906,468,308)
    }
    rect(-4,floor,W+8,36,'#ede2cd',0,'#2d2836',4)
    rect(0,floor+16,W,19,'#b9a396')
    for(let x=-mod(offset,125);x<W;x+=125)rect(x,floor+2,2.8,32,'#65534b')
    rect(0,floor+36,W,68,'#484453')
    for(let x=-mod(offset,212);x<W;x+=212)rect(x,floor+64,116,8,'#e9b444')
  }
  function dollar(x,y,r,spin=1){
    c.save();c.translate(x,y);c.scale(spin,1)
    circle(0,0,r+3,'#fff2a8','#693412',2.5)
    circle(0,0,r,'#ffb805')
    circle(0,0,r*.78,'#ffce21','#df7e00',2.5)
    c.fillStyle='#9d5108';c.textAlign='center'; c.textBaseline='middle';c.font='900 '+r*1.55+'px Arial'
    c.fillText('$',0,r*.09)
    c.restore()
  }
  function sparkle(x,y,size){
    c.fillStyle='white';c.beginPath()
    for(let i=0;i<8;i++){
      const d=i%2?size*.28:size
      c.lineTo(x+Math.cos(i*tau/8)*d,y+Math.sin(i*tau/8)*d)
    }
    c.fill()
  }
  let clicked=-10,clock=0
  function frame(t,scroll=0){
    clock=t
    const x=351, speed=384, d=t*speed+scroll*1650
    const period=1280, shift=mod(d+280,period)
    const a=Math.max(-1,Math.min(1,(shift-723)/280))
    const jump=Math.max(1-a*a,Math.max(0,1-(2*(t-clicked)/1.26-1)**2))
    scenery(d)
    c.fillStyle='#47243a55';c.beginPath();c.ellipse(x,floor,91-jump*40,9-jump*4,0,0,tau);c.fill()
    for(let i=-1;i<2;i++){
      let bx=x+i*period+723-shift
      if(bx>-140&&bx<W+140)prop('n1-cajas-1',bx,floor,100)
    }
    const positions=[126,262,480,600,720,840,960,1120]
    for (let i=0;i<2;i++) positions.forEach((pos,index)=>{
      const dx=pos+i*period-shift, y=floor-107-147*Math.max(0,1-((pos-720)/334)**2)
      if(dx>W-x+40)return
      if(dx<-158)return
      if(dx<-22){
        sparkle(x+dx*.25,y+dx*.4,Math.max(0,20+dx*.125))
        return
      }
      dollar(x+dx,y+6*Math.sin(3*t+index),30,.88+.12*Math.sin(t*4+index))
      if(index%2===0)sparkle(x+dx+21,y-23,10+6*Math.sin(5*t+index))
    })
    drawRunner(c,x,floor-jump*168,214,mod(d/246+.38,1),jump)
    const count=34+Math.floor((d+280)/period)*8+positions.filter(p=>p<shift-22).length
    // El marcador se retira antes de que el acercamiento recorte sus extremos.
    if(scroll>=.92)return
    c.save()
    c.globalAlpha=Math.min(1,(.92-scroll)/.10)
    rect(99,32,149,57,'#171526ed',20)
    dollar(130,60.5,20)
    c.fillStyle='#fff';c.font='bold 35px Verdana';c.textAlign='center';c.textBaseline='middle';c.fillText(count,193,62)
    rect(324,53,552,16,'#fff9ed',8,'#28202f',2)
    rect(326,55,97+mod(d/23,407),12,'#f17c4d',6)
    rect(951,34,173,53,'#171526e6',18)
    c.fillStyle='#fff';c.font='bold 28px Verdana';c.fillText('NIVEL 1',1037,62)
    c.restore()
  }
  return {frame,loaded,resolution,leap(){clicked=clock}}
}
