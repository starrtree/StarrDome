import { mountFrontier } from './frontier.js';
import { bindSoundButton, wakeSound, playSound, makeFootsteps } from './sound.js';
const $=s=>document.querySelector(s), c=$('#world'), g=c.getContext('2d'), D=$('#panel'), bgMotion=matchMedia('(prefers-reduced-motion: reduce)'), options=['Sol','Tide','Nova','Grove'], hues=[[38,'#ffc875'],[198,'#82dafe'],[272,'#d3a4ff'],[152,'#80e7b3']], key='starrdome-realm-v1';
const places=[
 {id:'cronuts',name:'Cronuts',x:-.66,z:.27,h:318,icon:'donut',desc:'Hop into the dream world of Max Starr’s CRONUTS.',url:'https://starrtree.github.io/Cronuts/'},
 {id:'swerve',name:'SWERVE',x:0,z:.12,h:196,icon:'road',desc:'Hit the neon streets in SWERVE: World Tour.',url:'https://swerve-world-tour.mastarrmindx.chatgpt.site/'},
 {id:'alean',name:'ALEAN',x:.66,z:.27,h:129,icon:'alien',desc:'Take flight in ALEAN: Neon Flight.',url:'https://starrtree.github.io/ALEAN/'},
 {id:'home',name:'Home Dome',x:.65,z:.73,h:44,icon:'home',desc:'Plant all three StarrSeeds here to light your Starlink.'}
];
const seeds=[{id:0,x:-.65,z:.55,p:0},{id:1,x:0,z:.39,p:1},{id:2,x:.64,z:.48,p:2}];
let data={avatar:0,seeds:[],visits:[],lit:false};try{const a=JSON.parse(localStorage.getItem(key));if(a&&Array.isArray(a.seeds)&&Array.isArray(a.visits))data={avatar:Number.isInteger(a.avatar)&&hues[a.avatar]?a.avatar:0,seeds:[...new Set(a.seeds.filter(x=>[0,1,2].includes(x)))],visits:a.visits.filter(x=>places.some(p=>p.id===x)),lit:!!a.lit&&[0,1,2].every(x=>a.seeds.includes(x))}}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{} update()}
function update(){
 $('#count').textContent='✦ '+data.seeds.length+' / 3';
 $('#quest').textContent=data.lit?'Your dome is glowing':data.seeds.length===3?'Plant the StarrSeeds':'Find three StarrSeeds';
 $('#hint').textContent=data.lit?'Follow a Starlink or try a new portal.':data.seeds.length===3?'Head to your Home Dome.':'Walk through the plaza to collect them.';
 document.documentElement.style.setProperty('--tone',hues[data.avatar][1]);
}
update();
bindSoundButton($('#soundToggle'));
const footsteps=makeFootsteps(.20);
const frontier=mountFrontier({tone:()=>hues[data.avatar][1],avatar:()=>options[data.avatar],back:()=>c.focus({preventScroll:true})});
let W=0,H=0,sX,sY,y0,U,player={x:-.18,z:.86},goal=null,joy=[0,0],held=new Set(),active=false,near=null,facing=1,last=0,walk=0,msgT,idAt=null,actName='';
const clamp=(n,l,r)=>Math.max(l,Math.min(r,n));
const proj=(x,z)=>[W*.5+x*sX*(.87+.20*z),y0+z*sY];
const unproj=(x,y)=>{const z=clamp((y-y0)/sY,.09,.94);return{x:clamp((x-W*.5)/(sX*(.87+.20*z)),-.91,.91),z}};
function resize(){const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio,2);W=r.width;H=r.height;c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0);sX=Math.min(W*.49,H*.95);y0=H*(W<560?.48:.50);sY=H*(W<560?.33:.37);U=clamp(Math.min(W/10,H/8),22,72)}
addEventListener('resize',resize);resize();
const dist=(a,b)=>Math.hypot((a.x-b.x), (a.z-b.z)*.87);
function announce(m){clearTimeout(msgT);const n=$('#notice');n.textContent=m;n.classList.add('on');msgT=setTimeout(()=>n.classList.remove('on'),2300)}
function ellipse(x,y,a,b,fill){g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fillStyle=fill;g.fill()}
function path(pts,stroke,width,fill){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(fill){g.closePath();g.fillStyle=fill;g.fill()}if(stroke){g.lineCap='round';g.lineJoin='round';g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}}
function star(ctx,x,y,r,fill,n=4){ctx.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,s=i%2?r*.28:r;ctx[i?'lineTo':'moveTo'](x+Math.cos(a)*s,y+Math.sin(a)*s)}ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
const particles=[];
function emitSeed(seed){
 if(bgMotion.matches)return;
 const start=performance.now()/1000;
 for(let i=0;i<22;i++){const a=i*2.39996;particles.push({x:seed.x,z:seed.z,angle:a,speed:24+i%7*8,start})}
}
function paintSeedBursts(t){
 for(let i=particles.length-1;i>=0;i--){const p=particles[i],age=t-p.start;if(age>.85){particles.splice(i,1);continue}if(age<0)continue;
 const [x,y]=proj(p.x,p.z);g.save();g.globalAlpha=(1-age/.85)**1.6;
 star(g,x+Math.cos(p.angle)*p.speed*age,y-12+Math.sin(p.angle)*p.speed*.53*age-45*age,2.5+(i%3),'#ffe9a4');g.restore();}
}
function gatePath(){
 g.beginPath();g.moveTo(-25,0);g.lineTo(-25,-39);g.bezierCurveTo(-25,-83,25,-83,25,-39);g.lineTo(25,0);g.closePath();
}
function gateWorld(p,t){
 g.save();gatePath();g.clip();
 const sky=g.createLinearGradient(0,-72,0,0);sky.addColorStop(0,`hsl(${p.h} 58% 11%)`);sky.addColorStop(.75,`hsl(${p.h} 65% 30%)`);sky.addColorStop(1,'#111e39');
 g.fillStyle=sky;g.fillRect(-26,-76,52,76);
 if(p.icon==='donut'){
   const drift=Math.sin(t*.85)*4;
   for(let j=0;j<15;j++){const x=(j*19%51)-25,y=-8-(j*31%62);star(g,x,y,1+j%3*.4,j%3?'#ffd6ee':'#fff0ad')}
   ellipse(-9+drift,-51,9,7,'#ffe0a379');ellipse(-9+drift,-51,5,4,'#e25ea7');
   for(let j=0;j<3;j++){const x=j*26-26+drift,y=-13-j%2*9;ellipse(x,y,15,7,'#da9ed987');ellipse(x+9,y+3,11,5,'#ffcdeb87')}
 }else if(p.icon==='road'){
   ellipse(0,-42,14,13,'#ef8ae2');
   for(let j=0;j<11;j++){const bx=-28+j*5,y=-19-j*13%22;g.fillStyle='#10213e';g.fillRect(bx,y,4.5,-y);g.fillStyle=j%2?'#9cf8f98e':'#ffbad88e';g.fillRect(bx+1,y+4,1.3,2)}
   path([[-22,0],[-3,-25],[3,-25],[23,0]],'#9cf9ff',.85,'#272555');
   for(let j=0;j<4;j++){const f=((t*.55+j*.25)%1)**2,y=-24+f*28;path([[0,y],[0,y+1+f*3]],'#ffe8a1',1)}
 }else{
   for(let j=0;j<18;j++){const x=(j*17%51)-25,y=-3-(j*29%68);star(g,x,y,1.3,j%3?'#b7ffda':'#f8efb7')}
   const x=Math.sin(t*.7)*8;ellipse(8,-48,15,13,'#73c7ca');g.save();g.translate(8,-48);g.rotate(-.40);g.beginPath();g.ellipse(0,0,22,5,0,0,Math.PI*2);g.strokeStyle='#d4ffe6';g.lineWidth=1.35;g.stroke();g.restore();
   ellipse(x,-23,10,2.8,'#b4fbde');ellipse(x,-25,4,3,'#ccf8ed');path([[x-4,-23],[x-11,1],[x+11,1],[x+4,-23]],null,0,'#b0ffd850');
 }
 g.restore();
}
function portal(p,t){
 const [x,y]=proj(p.x,p.z), s=U*(.88+p.z*.30);
 ellipse(x,y+2,s*.55,s*.18,'#041824b8');ellipse(x,y,s*.48,s*.135,`hsla(${p.h},65%,62%,.38)`);
 g.save();g.translate(x,y);g.scale(s/60,s/60);
 if(p.id==='home'){
  const grad=g.createLinearGradient(0,-60,0,0);grad.addColorStop(0,'#8defdb40');grad.addColorStop(1,data.lit?'#ffd8768f':'#3a857155');
  g.beginPath();g.ellipse(0,-3,33,54,0,Math.PI,Math.PI*2);g.closePath();g.fillStyle=grad;g.fill();g.strokeStyle=data.lit?'#ffdf96':'#b1f5e5';g.lineWidth=2;g.stroke();
  path([[-22,-3],[-22,-21],[0,-41],[22,-21],[22,-3]],'#fae8b0',2,'#345d60');g.fillStyle='#ffcf73';g.fillRect(-5,-17,10,14);if(data.lit)star(g,0,-32,8,'#fff3bb');
 }else{
  gateWorld(p,t);
  const hot=near===p, tint=`hsl(${p.h} 92% 78%)`;
  gatePath();g.lineWidth=8;g.strokeStyle='#101d31';g.stroke();
  g.save();g.shadowColor=tint;g.shadowBlur=hot?20:7;
  g.lineWidth=hot?3:2;g.strokeStyle=tint;g.stroke();g.restore();
  const tick=bgMotion.matches?0:t;
  for(let j=0;j<6;j++){const a=tick*.75+j*Math.PI/3;star(g,Math.cos(a)*31,-35+Math.sin(a)*32,hot?2.5:1.5,j%2?tint:'#fff5da')}
  star(g,0,-73,hot?7:5,'#fff0b6');

 }
 g.restore();
 g.font='800 '+clamp(U*.25,13,17)+'px system-ui';g.textAlign='center';g.textBaseline='middle';
 const label=p.name, wid=g.measureText(label).width+18;g.fillStyle='#091e29e8';g.beginPath();g.roundRect(x-wid/2,y+8,wid,25,10);g.fill();g.fillStyle='#f9f0d1';g.fillText(label,x,y+20);
}
function drawPlayer(t){
 const [x,y]=proj(player.x,player.z),u=U*(.80+.24*player.z);
 ellipse(x,y,u*.27,u*.11,'#081b23ad');
 g.save();g.translate(x,y+(walk&&!bgMotion.matches?Math.sin(t*18)*u*.048:0));g.scale(facing*u/60,u/60);const h=hues[data.avatar][0];
 const grad=g.createLinearGradient(-14,-55,18,0);grad.addColorStop(0,`hsl(${h},96%,85%)`);grad.addColorStop(1,`hsl(${h},83%,48%)`);
 const phase=walk&&!bgMotion.matches?Math.sin(t*17)*3.7:0;
 ellipse(-7,-5+phase,6,8,grad);ellipse(7,-5-phase,6,8,grad);ellipse(0,-15,12,11,grad);ellipse(-12,-17,5,8,grad);ellipse(12,-17,5,8,grad);
 g.beginPath();g.moveTo(-11,-48);g.quadraticCurveTo(0,-74,8,-53);g.lineTo(12,-47);g.quadraticCurveTo(31,-43,23,-38);g.lineTo(16,-33);g.quadraticCurveTo(14,-21,0,-21);g.quadraticCurveTo(-14,-21,-17,-33);g.lineTo(-23,-39);g.quadraticCurveTo(-28,-45,-11,-48);g.fillStyle=grad;g.fill();g.lineWidth=1.2;g.strokeStyle='#fff8d78f';g.stroke();
 ellipse(-6,-39,2.1,3.8,'#fff8d7');ellipse(7,-39,2.1,3.8,'#fff8d7');g.beginPath();g.arc(.5,-36,4,0,Math.PI);g.strokeStyle='#fff8d7';g.lineWidth=2.1;g.stroke();g.restore();
}
const motion={x:0,z:0};
function domeSky(t){
 const sky=g.createRadialGradient(W*.5,H*.20,1,W*.5,H*.32,Math.max(W,H)*.72);
 sky.addColorStop(0,'#e6ffd425');sky.addColorStop(.45,'#69dce917');sky.addColorStop(1,'#10082e55');g.fillStyle=sky;g.fillRect(0,0,W,H);
 g.save();
 for(let j=0;j<6;j++){g.beginPath();g.ellipse(W*.50,H*.54,W*(.482+j*.005),H*(.49+j*.006),0,Math.PI,Math.PI*2);g.strokeStyle=['#74e5fb39','#a1efda39','#ffe5a742','#ffb99d35','#f7aafa31','#baaeff2d'][j];g.lineWidth=1.6;g.stroke()}
 for(let i=0;i<72;i++){const x=((i*83.17)%100)/100*W,y=((i*i*1.81+9*i)%100)/100*H*.46;
 const pulse=bgMotion.matches?.6:.6+.36*Math.sin(t*1.8+i*2.4);
 g.globalAlpha=pulse*.75; if(i%11===0)star(g,x,y,2.8,'#fff2bd');else ellipse(x,y,1,1,'#d4f2ff')}
 g.restore();
}
function terrain(t){
 const [x,y]=proj(0,.48);
 const gg=g.createRadialGradient(x,y,0,x,y,sX*1.05);gg.addColorStop(0,'#518d77');gg.addColorStop(.62,'#346956');gg.addColorStop(1,'#143f3c');
 ellipse(x,y+15,sX*1.01,sY*.53,'#143133d9');ellipse(x,y,sX*1.01,sY*.53,gg);
 const pools=[[-.69,.43,.13,'#1c7377'],[.66,.43,.15,'#205a74'],[-.49,.78,.14,'#338889']];
 for(const [px,pz,r,tint] of pools){const [a,b]=proj(px,pz);const glow=g.createRadialGradient(a,b,0,a,b,sX*r);glow.addColorStop(0,'#8ce4d565');glow.addColorStop(1,tint);ellipse(a,b,sX*r,sY*r*.47,'#143d46a7');ellipse(a,b-2,sX*r*.92,sY*r*.41,glow);
 for(let j=1;j<=3;j++){const f=j*.25+(bgMotion.matches?0:(t*.025)%0.19);g.beginPath();g.ellipse(a,b-2,sX*r*f,sY*r*.4*f,0,.24,Math.PI-.34);g.strokeStyle='#befff360';g.lineWidth=.7;g.stroke()}}

 ellipse(x,y,sX*.34,sY*.22,'#849b7b9c');ellipse(x,y,sX*.30,sY*.18,'#365f58');ellipse(x,y,sX*.272,sY*.155,'#4a7465');
 const route=[...places.slice(0,3),places[0]].map(p=>proj(p.x,p.z+.025));
 path(route,'#173b38aa',9);path(route,'#dec894aa',2);
 g.beginPath();g.ellipse(x,y-sY*.06,sX*.71,sY*.31,0,0,Math.PI*2);g.lineWidth=1.3;g.strokeStyle='#f8d8a061';g.stroke();
 for(const p of places){const [a,b]=proj(p.x,p.z);path([[x,y],[x+(a-x)*.47,y+(b-y)*.51],[a,b]],'#8bb09586',clamp(U*.26,6,19));path([[x,y],[x+(a-x)*.47,y+(b-y)*.51],[a,b]],'#c3cc9a7c',1.4)}
 for(let i=0;i<59;i++){const angle=i*2.39996, rr=.95*Math.sqrt(i/59), xx=x+Math.cos(angle)*sX*rr, yy=y+Math.sin(angle)*sY*rr*.49;
 if(rr>.37)ellipse(xx,yy,1.5+(i%4)*.66,.6+(i%3)*.4,i%3?'#91b38768':'#f4d289a6')}
 star(g,x,y,clamp(U*.18,7,13),'#fcdeb3');
 if(data.lit){const [a,b]=proj(.65,.73);places.slice(0,3).forEach((p,i)=>{const [d,e]=proj(p.x,p.z);g.save();g.setLineDash([3,5]);g.lineDashOffset=bgMotion.matches?0:-t*10;g.beginPath();g.moveTo(a,b-U*.88);g.quadraticCurveTo((a+d)/2,Math.min(b,e)-U*(2.3+i*.08),d,e-U*1.14);g.strokeStyle='#ffdb957e';g.lineWidth=1.8;g.stroke();g.restore()})}
 if(goal){const [a,b]=proj(goal.x,goal.z),[px,py]=proj(player.x,player.z);g.save();g.setLineDash([2,6]);path([[px,py],[a,b]],'#e2fff39f',1.5);g.restore();ellipse(a,b,9,4,'#a2f9ec67');star(g,a,b-5,5,'#ecfff0')}
}
function make(title,kicker,body){
 $('#panelBody').innerHTML='<small>'+kicker+'</small><h2 id="panelTitle">'+title+'</h2>'+body;
 held.clear();joy=[0,0];$('#joy b').style.transform='';goal=null;idAt=null;if(!D.open)D.showModal();$('#close').focus();
}
function openPlace(p){
 if(!p)return;
 playSound(p.id==='home'?'door':'portal');
 if(p.id==='home'){
  if(data.seeds.length===3&&!data.lit){data.lit=true;save();playSound('grow');announce('Starlink lit! Your dome is connected.')}
  make('Home Dome','YOUR REALM','<p>'+(data.lit?'Your StarrSeeds lit three Starlinks. The gold trails point back to the game portals.':'Bring back the three StarrSeeds to grow your Starlinks.')+'</p><div class="tokens">'+seeds.filter(s=>data.seeds.includes(s.id)).map(s=>'<span class="token">✦ '+places[s.p].name+' Seed</span>').join('')+'</div><p>Portal visits: '+data.visits.length+' / 3. Seeds are earned in this realm, not synced from the games.</p>');return;
 }
 make(p.name,'GAME PORTAL','<p>'+p.desc+'</p><a class="primary" id="openPortal" target="_blank" rel="noopener noreferrer" href="'+p.url+'">Play '+p.name+'</a><p>Opens in a new tab. Come back here to keep exploring.</p>');
 $('#openPortal').addEventListener('click',()=>{playSound('door');if(!data.visits.includes(p.id)){data.visits.push(p.id);save()}});
}
$('#map').onclick=()=>{playSound('menu');make('Realm Atlas','FIND YOUR WAY','<p>Pick a landmark to walk there.</p><div class="tiles">'+places.map(p=>'<button data-place="'+p.id+'">'+p.name+'<small>'+(p.id==='home'?'Your Starlinks':data.visits.includes(p.id)?'Portal visited':'Game portal')+'</small></button>').join('')+'</div>');D.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{const p=places.find(q=>q.id===b.dataset.place);D.close();goal={x:p.x,z:p.z+.09};idAt=p.id})};
$('#avatar').onclick=()=>{playSound('menu');make('Choose your StarrVis','STARFORM','<p>Same little explorer. Four colors to make it yours.</p><div class="tiles">'+options.map((n,i)=>'<button data-tone="'+i+'" aria-pressed="'+(data.avatar===i)+'"><span style="color:'+hues[i][1]+'">✦</span> '+n+'</button>').join('')+'</div>');D.querySelectorAll('[data-tone]').forEach(b=>b.onclick=()=>{data.avatar=Number(b.dataset.tone);save();D.querySelectorAll('[data-tone]').forEach(q=>q.setAttribute('aria-pressed',String(q===b)));setPortrait(performance.now()+800);D.close();announce(options[data.avatar]+' selected')})};
$('#close').onclick=()=>D.close();D.addEventListener('close',()=>c.focus({preventScroll:true}));
$('#action').onclick=()=>openPlace(near);
const movement=['arrowleft','arrowright','arrowup','arrowdown','a','s','w','d'];
addEventListener('keydown',e=>{if(!active||frontier.active||D.open||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('button,a'))return;const k=e.key.toLowerCase();if(movement.includes(k)){e.preventDefault();held.add(k);goal=null;idAt=null}if(k==='e'){e.preventDefault();if(!e.repeat)openPlace(near)}});
addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));addEventListener('blur',()=>{held.clear();motion.x=motion.z=0;joy=[0,0];$('#joy b').style.transform=''});
c.addEventListener('pointerdown',e=>{if(!active||D.open)return;const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;c.focus({preventScroll:true});
 for(const seed of seeds){if(data.seeds.includes(seed.id))continue;const [a,b]=proj(seed.x,seed.z);if(Math.abs(a-x)<22&&y>b-Math.max(22,U*.46)&&y<b+13){goal={x:seed.x,z:seed.z};idAt=null;return}}
 for(const p of places){const[a,b]=proj(p.x,p.z);if(Math.abs(a-x)<Math.max(U*.48,25)&&y>b-U*1.32&&y<b+32){if(near===p)openPlace(p);else{goal={x:p.x,z:p.z+.09};idAt=p.id}return}}
 if(y>=y0-15&&y<=y0+sY+18){goal=unproj(x,y);idAt=null}
});
let jp=null;const J=$('#joy');function drag(e){const r=J.getBoundingClientRect();const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,m=Math.hypot(x,y),f=m>6?Math.min(1,(m-6)/26)/m:0;joy=[x*f,y*f];J.firstElementChild.style.transform='translate('+joy[0]*22+'px,'+joy[1]*22+'px)';goal=null;idAt=null}
J.onpointerdown=e=>{jp=e.pointerId;J.setPointerCapture(jp);drag(e)};J.onpointermove=e=>{if(jp===e.pointerId)drag(e)};J.onpointerup=J.onpointercancel=J.onlostpointercapture=()=>{jp=null;joy=[0,0];J.firstElementChild.style.transform=''};
let introTime=null,portraitEnd=0;function setPortrait(t){portraitEnd=t}
const sw=$('#starwave'), sg=sw.getContext('2d');
function loader(t,showFace){
 sg.clearRect(0,0,160,128);
 for(let y=0;y<6;y++)for(let x=0;x<8;x++){const v=showFace?1:bgMotion.matches?0:.5+.5*Math.cos(t*6-x*.76-y*.55);star(sg,14+x*19,15+y*19,showFace?2:1+v*6,showFace?'#6ad9ec35':'#9debff',8)}
 if(showFace){const pts=[[28,49],[62,47],[80,20],[98,47],[133,49],[109,76],[80,102],[51,76],[28,49]];
 sg.beginPath();pts.forEach(([x,y],i)=>sg[i?'lineTo':'moveTo'](x,y));sg.strokeStyle='#a6edff';sg.lineWidth=1.5;sg.stroke();pts.forEach(([x,y])=>star(sg,x,y,5,'#b9f7ff',8));star(sg,67,60,4,'#c6f8ff');star(sg,94,60,4,'#c6f8ff');sg.beginPath();sg.arc(80,65,12,0,Math.PI);sg.stroke();star(sg,80,77,4,'#c6f8ff')}
}
$('#enter').onclick=()=>{if(introTime!==null)return;wakeSound();introTime=performance.now();$('#enter').disabled=true;$('#enter').textContent='Finding your Starform…'};
function step(ms){
 const t=ms/1000, dt=Math.min(.04,(ms-last)/1000);last=ms;
 if(!active){const elapsed=introTime===null?0:ms-introTime;loader(t,elapsed>390||!!(bgMotion.matches&&introTime!==null));if(introTime!==null&&elapsed>(bgMotion.matches?80:1030)){$('#intro').hidden=true;active=true;c.focus({preventScroll:true})}}
 if(active&&!frontier.active&&!D.open){
  let dx=joy[0]+Number(held.has('arrowright')||held.has('d'))-Number(held.has('arrowleft')||held.has('a')),dz=joy[1]+Number(held.has('arrowdown')||held.has('s'))-Number(held.has('arrowup')||held.has('w'));
  if(goal){const gx=goal.x-player.x,gz=goal.z-player.z,d=Math.hypot(gx,gz);
    if(d<.017){player={...goal};goal=null;motion.x=motion.z=dx=dz=0;if(idAt){const p=places.find(q=>q.id===idAt);near=p;idAt=null;openPlace(p)}}
    else{const pace=clamp(d*7,.20,1);dx=gx/d*pace;dz=gz/d*pace}
  }
  const den=Math.max(1,Math.hypot(dx,dz)),blend=1-Math.exp(-dt*(dx||dz?14:23));
  motion.x+=(dx/den*.81-motion.x)*blend;motion.z+=(dz/den*.67-motion.z)*blend;
  const sx=motion.x*dt,sz=motion.z*dt,px=player.x,pz=player.z;
  player.x=clamp(player.x+(goal&&sx*(goal.x-player.x)>0&&Math.abs(sx)>Math.abs(goal.x-player.x)?goal.x-player.x:sx),-.91,.91);
  player.z=clamp(player.z+(goal&&sz*(goal.z-player.z)>0&&Math.abs(sz)>Math.abs(goal.z-player.z)?goal.z-player.z:sz),.09,.94);
  if(!D.open)footsteps(Math.hypot(player.x-px,player.z-pz),ms,.79);
  walk=Math.hypot(motion.x,motion.z)>.06;if(Math.abs(motion.x)>.05)facing=motion.x<0?-1:1;
  for(const s of seeds)if(!data.seeds.includes(s.id)&&dist(player,s)<.098){data.seeds.push(s.id);playSound('seed');emitSeed(s);save();announce(places[s.p].name+' Seed found!')}
  near=places.filter(p=>dist(player,p)<.174).sort((a,b)=>dist(player,a)-dist(player,b))[0]||null;
 }
 const name=near?(near.id==='home'?(data.seeds.length===3&&!data.lit?'Light your dome':'Home Dome'):'Enter '+near.name):'';
 if(actName!==name){actName=name;$('#action').textContent=name;$('#action').hidden=!name}
 if(frontier.active){requestAnimationFrame(step);return}
 g.clearRect(0,0,W,H);domeSky(t);terrain(t);
 const actors=[...places.map(p=>({z:p.z,paint:()=>portal(p,bgMotion.matches?0:t)})), ...seeds.filter(s=>!data.seeds.includes(s.id)).map(s=>({z:s.z,paint:()=>{const[x,y]=proj(s.x,s.z),a=U*.15;ellipse(x,y,a,a*.32,'#ffdf8f5a');g.save();g.shadowColor='#ffeb99';g.shadowBlur=12;star(g,x,y-a*1.9+(bgMotion.matches?0:Math.sin(t*3+s.id)*3),a,'#fff2ae',5);g.restore()}})),{z:player.z,paint:()=>drawPlayer(t)}];
 actors.sort((a,b)=>a.z-b.z).forEach(a=>a.paint());paintSeedBursts(t);
 if(active&&ms<portraitEnd){const [x,y]=proj(player.x,player.z);g.save();g.globalAlpha=Math.min(1,(portraitEnd-ms)/300);star(g,x,y-U*1.18,10,hues[data.avatar][1]);g.restore()}
 requestAnimationFrame(step);
}
requestAnimationFrame(step);
