import {makeFilm} from './carrera.js'
import {soundtrack} from './audio.js'
const $=s=>document.querySelector(s)
const all=s=>Array.from(document.querySelectorAll(s))
const clamp=n=>Math.max(0,Math.min(1,n))
const mix=(a,b,f)=>a+(b-a)*f
function ease(n,a,b){const f=clamp((n-a)/(b-a));return f*f*(3-2*f)}
const html=document.documentElement
const sound=soundtrack()
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const stage=$('.stage'),section=$('#inicio'),chapter=$('.chapter'),copy=$('.hero-copy')
const jump=$('#leap'),motion=$('#motion'),explore=$('.explore'),poster=$('#poster')
const sweep=$(".sweep")
const sky=$('.sky'),fade=$('.fade'),stars=$('.stars')
const film=makeFilm($('#film'),sound.coin)
const header=$('header'),nav=$('nav'),menu=$('.burger')
let w,h,mobile,range,paused=reduce.matches,staticMode=reduce.matches,audio=false,studio,dirty=true
let t=.188,frameID=0,last=0,lastFilm=-1,inside=true,p=0,px=0,py=0,mx=0,my=0
let lottie,lottieVisible=false
for(let i=0;i<54;i++){
  const star=document.createElement('i')
  const pts=[[5,30],[30,21],[38,39],[50,20],[60,77],[79,22],[92,57],[40,72],[92,35],[64,18],[2,54]]
  const [x,y]=pts[i]||[(i*137.03)%100,((i*43.73)%69)+8]
  const k=i<pts.length
  star.style.cssText='left:'+x+'%;top:'+y+'%;--s:'+(k?(i%4+3)*.25+'vmax':(i%3+1)+'px')+';--col:'+['#fff3ce','#bf94ff','#e1f0ff','#fff4b4'][i%4]+';--delay:-'+i*.7+'s;--length:'+(1.3+i%4*.41)+'s'
  if(k)star.className='glint'
  stars.appendChild(star)
}
function setIcon(el,id,label,pressed){
  el.querySelector('use').setAttribute('href','#'+id)
  el.setAttribute('aria-label',label);el.title=label
  if(pressed!==undefined)el.setAttribute('aria-pressed',pressed)
}
function openNav(open){
  nav.classList.toggle('open',open)
  menu.setAttribute('aria-expanded',open)
  setIcon(menu,open?'close':'menu',open?'Cerrar menú':'Abrir menú')
}
menu.onclick=()=>openNav(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))openNav(false)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('open')){openNav(false);menu.focus()}
})
header.addEventListener('focusout',e=>{if(!header.contains(e.relatedTarget))openNav(false)})
function toggleSound(){
  audio=!audio
  sound.pause(false)
  sound.setEnabled(audio)
  setIcon($('.sound'),audio?'on':'off',audio?'Silenciar sonido':'Activar sonido',audio)
}
$('.sound').onclick=toggleSound
function updateMotion(){
  html.classList.toggle('paused',paused)
  html.classList.toggle('static',staticMode)
  html.classList.toggle('motion-ok',!paused)
  if(staticMode)section.after(chapter)
  else if(chapter.parentElement!==stage)stage.insertBefore(chapter,explore)
  setIcon(motion,paused?'play':'pause',paused?'Reanudar animaciones':'Pausar animaciones',paused)
  sound.pause(false)
  if(paused)lottie?.pause()
  else if(lottieVisible)lottie?.play()
  refresh()
}
function setPause(value){
  const previous=staticMode
  const top=section.getBoundingClientRect().bottom
  paused=value
  staticMode=value&&reduce.matches
  updateMotion()
  if(previous===staticMode)return
  // Mantén la posición de lectura al quitar o restaurar la secuencia larga.
  if(top<=0)window.scrollBy({top:section.getBoundingClientRect().bottom-top+(paused?1:-1)*chapter.offsetHeight,behavior:'instant'})
  else if(scrollY>0)window.scrollTo({top:0,behavior:'instant'})
}
motion.onclick=()=>setPause(!paused)
reduce.onchange=()=>setPause(reduce.matches)
jump.onclick=()=>{if(paused)setPause(false);film.leap();sound.jump();request()}
function request(){if(!frameID&&!document.hidden)frameID=requestAnimationFrame(draw)}
function refresh(){
  w=stage.offsetWidth;h=stage.offsetHeight
  mobile=matchMedia('(max-width:760px),(max-aspect-ratio:4/5)').matches&&!(w>h&&h<=520)
  range=Math.max(1,section.offsetHeight-h)
  studio?.size(w,h)
  dirty=true;sync()
}
const links=all('#nav a')
const markers=links.map(a=>$(a.hash))
function sync(){
  inside=scrollY<section.offsetHeight+5
  header.classList.toggle('solid',scrollY>h*.2)
  motion.hidden=!inside&&!lottieVisible
  const selected=markers.reduce((v,el,i)=>el.getBoundingClientRect().top<innerHeight*.4?i:v,0)
  links.forEach((a,i)=>{
    if(i===selected)a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  })
  p=staticMode?0:clamp(scrollY/range)
  dirty=true
  request()
}
function chapterLink(e){
  if(staticMode)return
  e?.preventDefault()
  scrollTo({top:range*.646,behavior:'smooth'})
}
explore.addEventListener('click',chapterLink)
function draw(now){
  frameID=0
  if(document.hidden||!inside){last=0;return}
  const dt=last?Math.min(.05,(now-last)/1000):0
  if(!dirty&&now-last<1000/62){request();return}
  last=now
  if(!paused)t+=dt
  px=paused?0:mix(px,mx,.065); py=paused?0:mix(py,my,.065)
  const f=ease(p,0,.24), turn=ease(p,.12,.538), glide=ease(p,.1,.548), intro=ease(p,.415,.56)*(1-ease(p,.72,.819)), zoom=ease(p,.73,.987)
  const ix=mobile? .5 : .696, iy=mobile?.576:.498
  const size=mobile?Math.min(.93*w,.552*h):Math.min(.557*w,h<520?h*.98:h*1.15)
  const width=mix(mix(size,mobile?size:Math.min(w*.485,h*1.04),glide)+Math.sin(turn*Math.PI)*size*.025,Math.max(w*1.12,h*2.41),zoom)
  const move=paused?0:(1-zoom)
  const cx=w*mix(mix(ix,mobile?.5:.304,glide),.5,zoom)+zoom*Math.min(width*.171,Math.max(0,(width*.928-w)*.46))
  const cy=h*mix(mix(iy,mobile?.318:.522,glide),.5,zoom)+move*Math.sin(t*1.34)*h*.007
  const rz=mix(mobile?.105:.147,-.061,glide)*(1-zoom)+move*(.008*Math.sin(t*.72)-py*.024)
  const ry=mix(mobile?.335:.475,-.305,glide)*(1-zoom)-turn*2*Math.PI+move*(px*.108+Math.sin(t*.5)*.036)
  const rx=mix(-.215,.075,glide)*(1-zoom)+move*(py*.095+Math.cos(t*.67)*.025)+Math.sin(turn*Math.PI)*.26
  const update=dirty||Math.abs(t-lastFilm)>=1/32
  if(update){film.frame(t,p);lastFilm=t}
  if(studio){
    studio.render({cx,cy,width,rx,ry,rz,ease:ease(p,.038,.27),t,px,py,small:mobile},update)
  }else{
    poster.style.left=cx+'px';poster.style.top=cy+'px';poster.style.width=width+'px'
    poster.style.transform='translate(-50%,-50%) perspective(1500px) rotateZ('+(-rz)+'rad) rotateY('+(.19*(1-zoom)+.35*Math.sin(turn*6.28))+ 'rad)'
  }
  if(dirty){
    copy.style.transform='translateY('+(mobile?'0':'-50%')+') translate3d('+(-f*17)+'vw,'+(-f*15)+'vh,0)'
    copy.style.opacity=1-f;copy.inert=f>.96;copy.style.visibility=f>=1?'hidden':''
    explore.style.opacity=1-ease(p,0,.11);explore.style.visibility=p>.11?'hidden':''
    if(!staticMode){
      chapter.style.visibility=intro>0?'visible':'hidden';chapter.style.opacity=intro
      chapter.style.transform='translateY(-50%) translateY('+(1-intro)*70+'px)'
    }else chapter.removeAttribute('style')
    sweep.style.opacity=ease(p,.14,.244)*(1-ease(p,.361,.485))
    sweep.style.transform='translate('+(-50+(p-.32)*123)+'%,-50%) perspective(960px) rotateY('+((p-.32)*145)+'deg) scale('+(.73+ease(p,.145,.46)*.56)+')'
    sky.style.transform='scale('+(1+p*.2)+')'
    stars.style.transform='translateY('+(-p*17)+'%)'
    fade.style.clipPath='circle('+ease(p,.93,.999)*14+'% at 50% 104%)'
    jump.style.visibility=(p<.13||(p>.55&&p<.75))?'visible':'hidden'
    jump.style.left=(cx-width*.46)+'px';jump.style.top=(cy-width*.2)+'px'
    jump.style.width=(width*.92)+'px';jump.style.height=(width*.4)+'px';jump.style.transform='rotate('+(-rz)+'rad)'
    dirty=false
  }
  if(!paused)request()
}
window.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||!inside||paused)return
  mx=e.clientX/w*2-1; my=e.clientY/h*2-1
},{passive:true})
document.addEventListener('visibilitychange',()=>{last=0;request()})
window.addEventListener('resize',refresh)
window.addEventListener('scroll',sync,{passive:true})
updateMotion()
film.loaded.then(()=>{dirty=true;request()})
import('./escena.js').then(m=>m.studio($('#scene'),$('#film'))).then(s=>{
  studio=s;refresh();stage.classList.add('ready')
}).catch(()=>{stage.classList.add('fallback')})
$('#scene').addEventListener('webglcontextlost',e=>{e.preventDefault();studio=null;stage.classList.remove('ready');request()})
const captures=[
  [6,'Una ruta de monedas en las azoteas de la ciudad'],
  [4,'Un salto frente a la tienda Epic Super'],
  [7,'Resultados del nivel y fragmentos del amuleto']
]
let current=0
const stepItems=all('#tutorial details')
function animate(el,from='translateY(16px)'){
  if(!paused&&el.animate)el.animate([{opacity:.1,transform:from},{opacity:1,transform:'none'}],{duration:435,easing:'cubic-bezier(.22,.7,.2,1)'})
}
function showShot(n){
  current=(n+captures.length)%captures.length
  stepItems.forEach((item,i)=>{item.open=i===current})
  const img=$('.shot img')
  img.alt=captures[current][1];img.src='./captura-'+captures[current][0]+'.webp'
  animate(img,'scale(1.05)');sound.choice()
}
stepItems.forEach((item,i)=>{item.querySelector('summary').onclick=e=>{if(item.open)return;e.preventDefault();showShot(i)}})
$('.prev').onclick=()=>showShot(current-1)
$('.next').onclick=()=>showShot(current+1)
const stages=[
  ['18 a 24 años','¿Lo quieres ya?','Una oferta aparece justo cuando empiezas a ahorrar. ¿Puedes dejarla pasar y seguir tu camino?','n1-edificio-3','n1-arbol-2'],
  ['25 a 44 años','¿Sigues al grupo?','Todos toman la misma ruta. El efecto manada te invita a seguirlos, aunque tu meta esté en otra dirección.','n2-edificio-13','n2-parada-6'],
  ['45 a 59 años','¿Sobra tiempo?','La meta parece lejana. Confiarte y dejar el ahorro para después puede costarte monedas justo antes del último nivel.','n3-24','n3-30'],
  ['60 años en adelante','¿Qué lograste guardar?','Llegó el retiro. Activa los amuletos que completaste y usa tus monedas para superar el último tramo.','n3-1','n1-arbol-3']
]
const tabs=all('.map-tabs button')
tabs.forEach((button,i)=>button.onclick=()=>{
  if(button.getAttribute('aria-pressed')==='true')return
  const [age,title,desc,back,side]=stages[i]
  tabs.forEach((tab,n)=>tab.setAttribute('aria-pressed',n===i))
  $('.map').dataset.step=i+1
  $('.story strong').textContent=age;$('.story h3').textContent=title;$('.story p').textContent=desc
  ;[back,side,'mas-'+(i+1),'fem-'+(i+1)].forEach((name,index)=>{
    const img=all('.town img')[index]
    img.src='./'+name+'.webp'
  })
  animate($('.story'));animate($('.town'),'translateX(25px)');sound.choice()
})
const outcomes=['Elegiste la experiencia de hoy. Tu viaje tendrá que esperar. Si tus amigos no fueran, ¿seguirías comprando el boleto?','Protegiste tu meta para después. Te pierdes el concierto, pero conservas el dinero del viaje. ¿Qué hace que valga la pena esperar?']
const choices=$('#choices'),result=$('#result')
let choice=0
all('#choices button').forEach((el,i)=>el.onclick=()=>{
  choice=i;choices.hidden=true;result.hidden=false;$('#result p').textContent=outcomes[i]
  $('#result button').focus({preventScroll:true});sound.choice();animate(result)
})
$('#result button').onclick=()=>{choices.hidden=false;result.hidden=true;choices.children[choice].focus({preventScroll:true})}
const observe=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(!entry.isIntersecting)return
  animate(entry.target,'translateY(36px)')
  observe.unobserve(entry.target)
}),{threshold:.09})
all('.reveal').forEach(el=>observe.observe(el))
let loading=false
new IntersectionObserver(async entries=>{
  lottieVisible=entries[0].isIntersecting
  motion.hidden=!inside&&!lottieVisible
  if(lottieVisible&&!loading){
    loading=true
    try{
      const [{default:player},data]=await Promise.all([import('./lottie.js'),fetch('./epic-life.json').then(r=>r.json())])
      const container=$('#lottie')
      container.replaceChildren()
      lottie=player.loadAnimation({container,renderer:'svg',loop:true,autoplay:false,animationData:data})
      lottie.goToAndStop(40,true)
    }catch{}
  }
  if(lottieVisible&&!paused)lottie?.play();else lottie?.pause()
},{rootMargin:'130px'}).observe($('#lottie'))
