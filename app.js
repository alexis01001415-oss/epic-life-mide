import {makeFilm} from './carrera.js?v=1.1'
const $=s=>document.querySelector(s)
const clamp=n=>Math.max(0,Math.min(1,n))
const mix=(a,b,f)=>a+(b-a)*f
function ease(n,a,b){const f=clamp((n-a)/(b-a));return f*f*(3-2*f)}
const html=document.documentElement
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const stage=$('.stage'),section=$('#inicio'),chapter=$('.chapter'),copy=$('.hero-copy')
const jump=$('#leap'),explore=$('.explore'),poster=$('#poster')
const sweep=$(".sweep")
const sky=$('.sky'),stars=$('.stars')
const film=makeFilm($('#film'))
let w,h,mobile,range,staticMode=reduce.matches,studio,dirty=true
let t=.188,frameID=0,last=0,lastFilm=-1,p=0,px=0,py=0,mx=0,my=0
for(let i=0;i<54;i++){
  const star=document.createElement('i')
  const pts=[[5,30],[30,21],[38,39],[50,20],[60,77],[79,22],[92,57],[40,72],[92,35],[64,18],[2,54]]
  const [x,y]=pts[i]||[(i*137.03)%100,((i*43.73)%69)+8]
  const k=i<pts.length
  star.style.cssText='left:'+x+'%;top:'+y+'%;--s:'+(k?(i%4+3)*.25+'vmax':(i%3+1)+'px')+';--col:'+['#fff3ce','#bf94ff','#e1f0ff','#fff4b4'][i%4]+';--delay:-'+i*.7+'s;--length:'+(1.3+i%4*.41)+'s'
  if(k)star.className='glint'
  stars.appendChild(star)
}
function updateMotion(){
  staticMode=reduce.matches
  html.classList.toggle('static',staticMode)
  if(staticMode)section.after(chapter)
  else if(chapter.parentElement!==stage)stage.insertBefore(chapter,explore)
  last=0
  refresh()
}
reduce.addEventListener('change',updateMotion)
jump.onclick=()=>{film.leap();request()}
function request(){if(!frameID&&!document.hidden)frameID=requestAnimationFrame(draw)}
function refresh(){
  w=stage.offsetWidth;h=stage.offsetHeight
  mobile=matchMedia('(max-width:760px),(max-aspect-ratio:4/5)').matches&&!(w>h&&h<=520)
  range=Math.max(1,section.offsetHeight-h)
  studio?.size(w,h)
  dirty=true;sync()
}
function sync(){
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
  if(document.hidden){last=0;return}
  const dt=last?Math.min(.05,(now-last)/1000):0
  if(!staticMode&&!dirty&&now-last<1000/62){request();return}
  last=now
  if(!staticMode)t+=dt
  px=staticMode?0:mix(px,mx,.065); py=staticMode?0:mix(py,my,.065)
  const f=ease(p,0,.24), turn=ease(p,.12,.538), glide=ease(p,.1,.548), intro=ease(p,.415,.56)*(1-ease(p,.72,.819)), zoom=ease(p,.73,.987)
  const ix=mobile? .5 : .696, iy=mobile?.594:.498
  const size=mobile?Math.min(.93*w,.528*h):Math.min(.557*w,h<520?h*.98:h*1.15)
  const width=mix(mix(size,mobile?size:Math.min(w*.485,h*1.04),glide)+Math.sin(turn*Math.PI)*size*.025,Math.max(w*1.24,h*2.41),zoom)
  const move=staticMode?0:(1-zoom)
  const cx=w*mix(mix(ix,mobile?.5:.304,glide),.5,zoom)+zoom*Math.min(width*.194,Math.max(0,(width*.80-w)*.43))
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
    poster.style.transform='translate(-50%,-50%) perspective(1500px) rotateZ('+(-rz)+'rad) rotateY('+((.19+.35*Math.sin(turn*6.28))*(1-zoom))+ 'rad)'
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
    const full=p>=.985
    jump.style.visibility=!staticMode&&(full||p<.13||(p>.55&&p<.75))?'visible':'hidden'
    jump.style.left=(full?0:cx-width*.46)+'px'
    jump.style.top=(full?0:cy-width*.2)+'px'
    jump.style.width=(full?w:width*.92)+'px'
    jump.style.height=(full?h:width*.4)+'px'
    jump.style.transform=full?'none':'rotate('+(-rz)+'rad)'
    jump.style.borderRadius=full?'0':''
    dirty=false
  }
  if(!staticMode)request()
}
window.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||staticMode)return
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
