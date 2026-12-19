const audio=document.querySelector('audio'),note=document.querySelector('.note');
note.onclick=()=>audio.paused?audio.play():audio.pause();
audio.onplay=audio.onpause=()=>{
 note.setAttribute('aria-pressed',!audio.paused);
 note.setAttribute('aria-label',audio.paused?'Play music':'Pause music');
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause()});
