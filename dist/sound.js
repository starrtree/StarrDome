const KEY='starrdome-sound-v1';
const FILES=['step-1','step-2','step-3','step-4','menu','door','portal','seed','grow'];
const LEVELS={menu:.27,door:.51,portal:.57,seed:.59,grow:.59};
let enabled=false;
try{enabled=localStorage.getItem(KEY)==='on'}catch{}
let ctx,master,loading;const buffers=new Map(),voices=new Set(),buttons=new Set();
function refreshButtons(){
 for(const b of buttons){b.setAttribute('aria-pressed',String(enabled));b.setAttribute('aria-label',enabled?'Mute game sound':'Enable game sound');b.title=enabled?'Mute game sound':'Enable game sound';b.textContent=enabled?'♫':'♪';b.classList.toggle('sound-on',enabled)}
}
export function bindSoundButton(b){
 if(!b)return;buttons.add(b);refreshButtons();
 b.addEventListener('click',()=>{enabled=!enabled;try{localStorage.setItem(KEY,enabled?'on':'off')}catch{} refreshButtons();if(enabled)wakeSound().then(()=>playSound('menu'));else stopVoices()});
}
function stopVoices(){for(const s of voices){try{s.stop()}catch{}}voices.clear()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoices()});
export async function wakeSound(){
 if(!enabled)return;
 try{
  if(!ctx){const AudioCtor=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AudioCtor)return;ctx=new AudioCtor();master=ctx.createGain();master.gain.value=.55;master.connect(ctx.destination)}
  if(ctx.state!=='running')await ctx.resume();
  if(!loading){loading=Promise.allSettled(FILES.map(async k=>{const r=await fetch(new URL('./audio/'+k+'.mp3',import.meta.url));if(!r.ok)throw new Error('Missing audio');const b=await ctx.decodeAudioData(await r.arrayBuffer());buffers.set(k,b)}))}
  await loading;
 }catch{}
}
export function playSound(k,{gain=1,rate=1}={}){
 if(!enabled||document.hidden||ctx?.state!=='running'||!buffers.has(k)||voices.size>=7)return false;
 try{
  const source=ctx.createBufferSource(),volume=ctx.createGain();source.buffer=buffers.get(k);source.playbackRate.value=rate;volume.gain.value=(LEVELS[k]??.32)*gain;source.connect(volume);volume.connect(master);voices.add(source);source.onended=()=>{voices.delete(source);source.disconnect();volume.disconnect()};source.start();return true;
 }catch{return false}
}
export function makeFootsteps(stride,minGap=230){
 let travelled=0,last=-Infinity,i=0;
 return (distance,ms,gain=1)=>{
  if(!enabled||distance<.0001)return;
  travelled=Math.min(stride*1.5,travelled+distance);
  if(travelled>=stride&&ms-last>=minGap){
   const k='step-'+(i%4+1);
   if(playSound(k,{gain,rate:[.97,1.05,1.01,.94][i%4]})){travelled-=stride;last=ms;i++}
  }
 }
}
