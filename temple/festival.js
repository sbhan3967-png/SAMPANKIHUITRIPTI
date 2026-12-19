const audio=document.querySelector('audio'),note=document.querySelector('.note');
function sync(){
 note.textContent=audio.paused?'Play music':'Pause music';
 note.setAttribute('aria-pressed',!audio.paused);
 note.setAttribute('aria-label',note.textContent);
}
function begin(){audio.play().catch(sync)}
note.onclick=()=>audio.paused?begin():audio.pause();
audio.onplay=audio.onpause=sync;
begin();
function unlock(e){
 if(e.target!==note&&audio.paused)begin();
 document.removeEventListener('click',unlock);
 document.removeEventListener('touchend',unlock);
}
document.addEventListener('click',unlock);
document.addEventListener('touchend',unlock);
document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause()});
