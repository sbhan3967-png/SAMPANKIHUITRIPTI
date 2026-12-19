const get=id=>document.getElementById(id);
const cover=get('cover'), main=document.querySelector('main'), music=get('music');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
history.scrollRestoration='manual';
for(let i=0;i<62;i++){
  const star=document.createElement('b');
  const size=1+Math.random()*2;
  star.style.cssText='width:'+size+'px;height:'+size+'px;left:'+Math.random()*100+'%;top:'+Math.random()*115+'%;animation-delay:-'+Math.random()*8+'s';
  get('lights').append(star);
}
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting)entry.target.classList.add('seen');
},{threshold:.14});
document.querySelectorAll('section').forEach(section=>observer.observe(section));

// A soft, pentatonic instrumental accompaniment
let audio,timer;
function toggleMusic(){
  if(audio){
    clearInterval(timer);
    audio.close();
    audio=null;
    music.setAttribute('aria-pressed','false');
    return;
  }
  if(!window.AudioContext){music.hidden=true;return}
  audio=new AudioContext();
  music.setAttribute('aria-pressed','true');
  const notes=[0,7,14,16,19,16,14,7,-3,4,9,14,16,14,9,4,-5,2,7,9,14,9,7,2,0,7,16,14,9,7,4,2];
  let index=0;
  function play(){
    const now=audio.currentTime;
    for(let k=0;k<4;k++){
      const scale=notes[index++%notes.length], start=now+.52*k;
      for(const harmonic of [1,2,3]){
        const tone=audio.createOscillator(), amp=audio.createGain();
        tone.frequency.value=196*2**(scale/12)*harmonic;
        amp.gain.setValueAtTime(0,start);
        amp.gain.linearRampToValueAtTime(.046/harmonic**2,start+.035);
        amp.gain.exponentialRampToValueAtTime(.00001,start+3.3);
        tone.connect(amp).connect(audio.destination);
        tone.start(start);tone.stop(start+3.4);
      }
    }
  }
  play();timer=setInterval(play,2080);
}
music.onclick=toggleMusic;
get('open').onclick=()=>{
  if(cover.classList.contains('opening'))return;
  main.hidden=false;
  cover.classList.add('opening');
  window.scrollTo({top:0,behavior:'instant'});
  setTimeout(()=>{
    cover.hidden=true;
    document.querySelector('h2').focus({preventScroll:true});
  },reduced.matches?0:1200);
  if(!reduced.matches)toggleMusic();
};
get('replay').onclick=()=>{
  if(audio)toggleMusic();
  main.hidden=true;
  cover.classList.remove('opening');
  cover.hidden=false;
  document.querySelectorAll('.seen').forEach(s=>s.classList.remove('seen'));
  window.scrollTo({top:0,behavior:'instant'});
  get('open').focus({preventScroll:true});
};
document.querySelectorAll('a.next').forEach(link=>link.onclick=e=>{
  e.preventDefault();
  document.querySelector(link.hash).scrollIntoView();
});
