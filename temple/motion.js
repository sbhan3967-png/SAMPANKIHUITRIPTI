const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const play=q('#play'),sound=q('#sound'),song=q('#song'),album=q('#album');
const clamp=n=>Math.max(0,Math.min(1,n));
const names=q('.names'),corners=all('.corner'),views=all('.panorama'),photos=all('.fan img');
history.scrollRestoration='manual';
for(let i=0;i<30;i++){
 const petal=document.createElement('b'),w=5+Math.random()*10;
 petal.style.cssText='width:'+w+'px;height:'+w*.63+'px;left:'+Math.random()*100+'%;opacity:'+(Math.random()*.45+.28)+';animation-duration:'+(10+Math.random()*9)+'s;animation-delay:'+(-Math.random()*14)+'s';
 q('#petals').append(petal);
}
const observer=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){
  const el=entry.target;
  if(!reduced.matches){
   const card=el.matches('article'),stage=el.matches('.stage');
   const delay=card&&innerWidth>600?all('article').indexOf(el)*180:0;
   el.animate([{opacity:0,transform:card?'translateY(50px) rotateY(55deg)':stage?'translateY(18%) scale(.74)':'translateY(44px)'},{opacity:1,transform:'none'}],
    {duration:stage?1600:1000,delay,easing:'cubic-bezier(.2,.8,.28,1)',fill:'backwards'});
  }
  observer.unobserve(el);
 }
},{threshold:.08});
all('.rise,article,.stage').forEach(el=>observer.observe(el));
function render(){
 const y=scrollY,h=innerHeight;
 document.body.classList.toggle('scrolled',y>h*.2);
 const still=reduced.matches;
 if(!still&&y<h*1.6){
  const p=clamp(y/(h*.64));
  names.style.transform='translateY('+y*.25+'px) scale('+(1-p*.12)+')';
  names.style.opacity=1-p;
  corners.forEach(el=>el.style.translate='0 '+(-y*.26)+'px');
 }
 const fan=q('.fan').getBoundingClientRect();
 const spread=still?1:clamp((h-fan.top)/Math.min(fan.height*.86,h*.46));
 photos.forEach((photo,i)=>photo.style.transform='rotate('+((i-1.5)*31*(1-(1-spread)**3))+'deg)');
 if(!still)views.forEach(el=>{
 const r=el.getBoundingClientRect();
 const progress=clamp((h-r.top)/(h+r.height));
 el.firstElementChild.style.translate='0 '+(progress*10-5)+'%';
 });
}
let pending=false;
function schedule(){
 if(!pending)requestAnimationFrame(()=>{pending=false;render()});
 pending=true;
}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);render();
const end=Date.parse('2027-01-18T18:00:00+05:30');
function updateClock(){
 let n=Math.max(0,Math.ceil((end-Date.now())/1000));
 if(!n){q('#clock').hidden=true;q('#clock').style.display='none';q('#heading').textContent='Tripti & Sampan • 18 January 2027';return}
 const values=[Math.floor(n/86400),Math.floor(n/3600)%24,Math.floor(n/60)%60,n%60];
 all('#clock b').forEach((el,i)=>el.textContent=String(values[i]).padStart(2,'0'));
}
updateClock();setInterval(updateClock,1000);
let running=false,frame,muted=false;
function music(){
 song.play().catch(()=>sound.setAttribute('aria-label','Tap to play music'));
}
function audioState(){
 sound.textContent=song.paused?'Play music':'Pause music';
 sound.setAttribute('aria-pressed',!song.paused);
 sound.setAttribute('aria-label',song.paused?'Play music':'Pause music');
}
song.onplay=song.onpause=audioState;
audioState();
music();
function firstGesture(){
 if(song.paused&&!muted)music();
}
document.addEventListener('click',e=>{
 if(!e.target.closest('button'))firstGesture();
},{once:true});
document.addEventListener('touchend',e=>{
 if(!e.target.closest('button'))firstGesture();
},{once:true});
sound.onclick=()=>{muted=!song.paused;muted?song.pause():music()};
function setPlay(on){
 running=on;
 play.setAttribute('aria-pressed',on);
 const label=on?'Pause invitation':'Play invitation';
 play.setAttribute('aria-label',label);
 play.querySelector('span').textContent=label;
 play.querySelector('path').setAttribute('d',on?'M5 3H10V21H5ZM14 3H19V21H14Z':'M6 3L21 12 6 21Z');
}
let tourId=0;
function stop(){tourId++;cancelAnimationFrame(frame);setPlay(false)}
function tour(){
 const max=document.documentElement.scrollHeight-innerHeight;
 if(scrollY>=max-3)scrollTo(0,0);
 if(!muted)music();
 setPlay(true);
 const session=++tourId;
 let time=performance.now(),from=scrollY;
 const functions=new Map();
 const stops=[q('header').offsetHeight-innerHeight*.86,...all('.arch>div,.entry,.stage,.portrait,.fan,.location,footer>div:first-child').map(el=>{
 const rect=el.getBoundingClientRect(),pos=Math.min(max,rect.top+scrollY+rect.height/2-innerHeight*.5);
 if(el.matches('.entry'))functions.set(pos,el.href);
 return pos
 }),max].filter((v,i,a)=>v>from+12&&(!i||v>a[i-1]+12));
 let hold=from<10?1800:0;
 async function step(now){
  if(!running)return;
  const target=stops[0];
  if(target===undefined){stop();return}
  const t=clamp((now-time-hold)/Math.max(1800,(target-from)/innerHeight*3500));
  scrollTo(0,from+(target-from)*(.5-.5*Math.cos(Math.PI*t)));
  if(t===1){
    from=stops.shift();time=now;hold=1450;
    if(functions.has(from)&&location.protocol!=='file:'){
     await switchPage(new URL(functions.get(from)),false);
     await new Promise(resolve=>setTimeout(resolve,5700));
     if(session!==tourId)return;
     closeScene();
     time=performance.now();hold=150;
    }
  }
  frame=requestAnimationFrame(step);
 }
 frame=requestAnimationFrame(step);
}
play.onclick=()=>{if(running){stop();song.pause()}else tour()};
for(const type of ['wheel','touchstart','pointerdown','keydown'])addEventListener(type,e=>{
 if(!e.target.closest?.('#controls')&&running)stop();
},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();song.pause()}});
q('#again').onclick=()=>{stop();song.pause();song.currentTime=0;location.assign(new URL('index.html',home));if(location.pathname.endsWith('index.html'))location.reload()};
photos.forEach(photo=>{
 photo.tabIndex=0;photo.setAttribute('role','button');photo.setAttribute('aria-label','Enlarge photo of '+photo.alt);
 photo.onclick=()=>{
 stop();album.querySelector('img').src=photo.src;album.querySelector('img').alt=photo.alt;album.showModal()
 };
 photo.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();photo.click()}};
});
album.onclick=()=>album.close();
const seal=q('#seal'),home=new URL('./',location.href),originalTitle=document.title;
const view=document.createElement('div');
view.id='festival-view';
document.body.append(view);
function unseal(instant){
 document.body.classList.remove('sealed');
 if(instant||reduced.matches)seal.hidden=true;
 else {
  seal.classList.add('opened');
  setTimeout(()=>seal.hidden=true,1150);
 }
 seal.inert=true;
 for(const el of all('header,body>main,#controls'))el.inert=false;
 render();
}
if(location.hash)unseal(true);
else{
 for(const el of all('header,body>main,#controls'))el.inert=true;
 seal.onclick=()=>{scrollTo(0,0);unseal(false);music()};
}
let request=0;
function closeScene(){
 view.replaceChildren();
 document.title=originalTitle;
 document.body.classList.remove('in-event');
 q('#again').before(sound);
 for(const el of all('header,body>main'))el.inert=false;
}
async function switchPage(url,push){
 const id=++request;
 const isHome=url.pathname===home.pathname||url.pathname===home.pathname+'index.html';
 if(isHome){
  closeScene();
  if(push)history.pushState({},'',url);
  const section=q(url.hash||'#timeline');
  if(section)section.scrollIntoView();
  render();return;
 }
 try{
  const res=await fetch(url);
  if(!res.ok)throw Error('Missing page');
  const doc=new DOMParser().parseFromString(await res.text(),'text/html');
  if(id!==request)return;
  const page=doc.querySelector('.festival');
  if(!page)throw Error('Missing scene');
  if(push)history.pushState({},'',url);
  document.title=doc.title;
  document.body.classList.add('in-event');
  q('#controls').append(sound);
  for(const el of all('header,body>main'))el.inert=true;
  view.replaceChildren(page);
  view.scrollTop=0;
  page.querySelector('h1').tabIndex=-1;
  page.querySelector('h1').focus({preventScroll:true});
 }catch{location.assign(url)}
}
document.addEventListener('click',e=>{
 const link=e.target.closest('.entry,.festival a');
 if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||location.protocol==='file:')return;
 e.preventDefault();stop();switchPage(new URL(link.href),true);
});
addEventListener('popstate',()=>{stop();switchPage(new URL(location.href),false)});

