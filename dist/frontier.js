import { bindSoundButton, playSound, makeFootsteps } from './sound.js';
/* Seeded visual geography and local playtest ledger. No score or ownership claims leave the device. */
const SQ=Math.sqrt(3), R=5, CELL=270, K='starrdome-frontier-v1';
const types=[['Mosswild',153],['Mistvale',187],['Petal Reach',314],['Amberfield',44],['Moon Heath',255],['Bluefen',211]];
const rnd=n=>{const a=Math.sin(n*125.37+14.23)*43758.5453;return a-Math.floor(a)};
const hexDistance=(q,r)=>Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r));
const world=(q,r)=>[SQ*CELL*(q+r/2),1.5*CELL*r];
const tag=(q,r)=>q===0&&r===0?'Plaza':(q+6).toString(36).toUpperCase()+(r+6).toString(36).toUpperCase();
const grid=new Map();
for(let q=-R;q<=R;q++)for(let r=-R;r<=R;r++){const ring=hexDistance(q,r);if(ring>R)continue;
 const [x,y]=world(q,r),n=(q+8)*98+r+50,[biome,hue]=types[Math.floor(rnd(n)*types.length)];
 grid.set(tag(q,r),{id:tag(q,r),q,r,ring,x,y,n,biome,hue,cost:ring<=2?2:ring<=4?4:6,
 points:Array.from({length:6},(_,i)=>{const a=Math.PI/180*(60*i-30);return [x+CELL*Math.cos(a),y+CELL*Math.sin(a)]}),
 star:[x+(rnd(n+4)-.5)*220,y+(rnd(n+7)-.5)*190]});
}
function plotAt(x,y){
 const q=(x/SQ-y/3)/CELL,r=2*y/(3*CELL),s=-q-r;
 let a=Math.round(q),b=Math.round(r),c=Math.round(s);
 if(Math.abs(a-q)>Math.abs(b-r)&&Math.abs(a-q)>Math.abs(c-s))a=-b-c;
 else if(Math.abs(b-r)>Math.abs(c-s))b=-a-c;
 return grid.get(tag(a,b))??null;
}
const items=[...grid.values()], hub=grid.get('Plaza'), css=h=>'hsl('+h+' 36% 38%)';
const desc=(p)=>p===hub?'First Generation Plaza':p.biome+' '+p.id;
const lands=['Mound','Pond','Grove','Clear'];
const limit=(n,min,max)=>Math.max(min,Math.min(max,n));
export function mountFrontier({tone,avatar,back}){
 const e=document.createElement('section');e.className='front';e.hidden=true;e.setAttribute('aria-label','StarrDome Outer Realm');
 e.innerHTML=`<canvas id="frontWorld" tabindex="0" aria-label="Outer Realm, use WASD, arrows, or tap to explore"></canvas><header><div class="wordmark"><span class="mark">✦</span><div><strong>Outer Realm</strong><small>STARRDOME FRONTIER</small></div></div><div class="head-actions"><button id="frontSound" class="sound-toggle" type="button" aria-label="Enable game sound" aria-pressed="false" title="Enable game sound">♪</button><output id="frontBalance" aria-label="Available frontier StarrSeeds">0 ✦</output><button id="frontMapOpen">World map</button><button id="plazaReturn" class="land-return">Plaza</button></div></header><div class="district"><small id="landStatus"></small><h2 id="landName"></h2><p id="landHint"></p></div><div class="target" id="landTarget"></div><div class="notice" id="frontToast" aria-live="polite"></div><div class="joystick" id="frontStick" aria-hidden="true"><b>✦</b></div><div class="front-operations"><button id="landAction"></button></div><div class="foot" id="frontFoot">Tap to walk · WASD / arrows · E to inspect</div><dialog id="atlasDialog" aria-labelledby="frontTitle"><div class="sheet"><button id="frontClose" aria-label="Close">×</button><div id="frontSheet"></div></div></dialog>`;
 document.querySelector('.realm').append(e);const $=s=>e.querySelector(s),c=$('#frontWorld'),g=c.getContext('2d'),dialog=$('#atlasDialog'),act=$('#landAction'),m=matchMedia('(prefers-reduced-motion: reduce)');
 bindSoundButton($('#frontSound'));const footsteps=makeFootsteps(43);
 const held=new Set(), pos={x:0,y:135}, cam={x:0,y:135};
 let save={found:[],plots:{}};try{const raw=JSON.parse(localStorage.getItem(K));if(raw){save.found=Array.isArray(raw.found)?[...new Set(raw.found.filter(k=>k!=='Plaza'&&grid.has(k)))]:[];for(const p of items){const a=raw.plots?.[p.id];if(p!==hub&&a&&Array.isArray(a.edits))save.plots[p.id]={edits:a.edits.filter(d=>d&&lands.slice(0,3).includes(d.t)&&Number.isFinite(d.x)&&Number.isFinite(d.y)&&plotAt(d.x,d.y)===p).slice(0,14)}}}}catch{}
 let active=false,goal=null,way=null,brush=null,v=[0,0],pointer=null,last=0,w=0,h=0,scale=1,previous=null,toastTimer,walk=0,edgeTick=0;
 const put=()=>{try{localStorage.setItem(K,JSON.stringify(save))}catch{} sync(true)};
 const balance=()=>save.found.length-Object.keys(save.plots).reduce((sum,k)=>sum+grid.get(k).cost,0);
 const screen=(x,y)=>[w*.5+(x-cam.x)*scale,h*.59+(y-cam.y)*scale*.55];
 const inverse=(x,y)=>[(x-w*.5)/scale+cam.x,(y-h*.59)/(scale*.55)+cam.y];
 function size(){const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio,2);w=r.width;h=r.height;if(!w||!h)return;c.width=w*d;c.height=h*d;g.setTransform(d,0,0,d,0,0);scale=limit(Math.min(w/850,h/630),.43,1.22)}
 const tell=t=>{const node=$('#frontToast');node.textContent=t;node.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.classList.remove('on'),2300)};
 function sync(force=false){const p=plotAt(pos.x,pos.y)??hub;if(p!==previous||force){previous=p;
  const owned=!!save.plots[p.id];if(!owned&&brush)brush=null;
  $('#landName').textContent=desc(p);$('#landStatus').textContent=p===hub?'THE HEART OF STARRDOME':owned?'YOUR DOMAIN':'UNCLAIMED DOMAIN';
  $('#landHint').textContent=p===hub?'Walk in any direction to reach open territory.':owned?(brush?'Tap inside your domain to place: '+brush+'.':'Raise a hill, dig a pond, or plant a grove.'):'Claim for '+p.cost+' StarrSeeds · '+(save.found.includes(p.id)?'seed found':'find its hovering seed');
  $('#frontBalance').textContent=balance()+' ✦';act.textContent=p===hub?'Enter plaza':brush?'Done shaping':owned?'Shape terrain':'Inspect domain';
 }
 const target=way?desc(way)+' · '+Math.round(Math.hypot(pos.x-way.x,pos.y-way.y))+' m':'';if($('#landTarget').textContent!==target)$('#landTarget').textContent=target;
 }
 function go(x,y){if(plotAt(x,y)){goal=[x,y];return}tell('You’ve reached the edge of the realm.')}
 function show(k,title,html){playSound('menu');momentum=[0,0];held.clear();v=[0,0];goal=null;$('#frontStick b').style.transform='';$('#frontSheet').innerHTML='<small class="frontLabel">'+k+'</small><h2 id="frontTitle">'+title+'</h2>'+html;if(!dialog.open)dialog.showModal();$('#frontClose').focus()}
 function close(){dialog.close()}
 function resetBrush(){brush=null;sync(true)}
 function inspect(){const p=plotAt(pos.x,pos.y);if(!p||p===hub){leave();return}if(brush){resetBrush();return}
  if(save.plots[p.id]){show('TERRAFORM',desc(p),'<p>Pick a tool, then tap your domain to use it. You can place up to 14 features here.</p><div class="edit-options">'+lands.map((s,i)=>'<button data-tool="'+s+'">'+['⛰','◉','♣','×'][i]+' '+s+'</button>').join('')+'</div>');e.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{brush=b.dataset.tool;close();sync(true)});return}
  show('UNCLAIMED DOMAIN',desc(p),'<p>Claim this land for <strong>'+p.cost+' StarrSeeds</strong>. You have '+balance()+'. Explore and walk through hovering seeds to earn more.</p>'+ (balance()>=p.cost?'<button id="claim" class="primary">Claim this domain</button>':'<p class="maproute">You need '+(p.cost-balance())+' more. Each territory has one frontier seed.</p>'));
  const b=$('#claim');if(b)b.onclick=()=>{if(balance()<p.cost||save.plots[p.id])return;save.plots[p.id]={edits:[]};put();playSound('grow');close();tell('Domain claimed. Make it yours!')};
 }
 function map(){show('STARRDOME ATLAS','The whole realm','<p>90 claimable domains. Pick one to see its cost or set a walking route.</p><div class="frontMap" aria-label="Frontier domains"></div><p class="frontLegend">● You &nbsp; ✦ Seed available &nbsp; ◆ Your domain</p><div class="mapDetail"></div>');const box=$('.frontMap');let chosen=plotAt(pos.x,pos.y)??hub;
  function details(){const p=chosen;$('.mapDetail').innerHTML='<p><strong>'+desc(p)+'</strong><br>'+(p===hub?'Arcade portals':save.plots[p.id]?'Claimed':p.cost+' StarrSeeds to claim')+'</p><button id="routeNow">Walk here</button>';$('#routeNow').onclick=()=>{way=p;close();go(p.x,p.y);sync(true)};box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===p.id)))}
  const here=chosen;for(const p of items){const b=document.createElement('button');b.type='button';b.dataset.id=p.id;b.title=desc(p);b.setAttribute('aria-label',desc(p));b.style.left=(50+p.x/(SQ*CELL*5)*42)+'%';b.style.top=(50+p.y/(CELL*7.5)*41)+'%';b.style.setProperty('--swatch',p===hub?'#ac794a':css(p.hue));b.textContent=p===here?'●':p===hub?'⌂':save.plots[p.id]?'◆':save.found.includes(p.id)?'':'✦';if(p===here)b.classList.add('here');if(save.plots[p.id])b.classList.add('owned');b.onclick=()=>{chosen=p;details()};box.append(b)}details();
 }
 $('#frontMapOpen').onclick=map;$('#frontClose').onclick=close;dialog.addEventListener('close',()=>c.focus({preventScroll:true}));act.onclick=inspect;$('#plazaReturn').onclick=leave;
 const gate=document.querySelector('#frontGate');gate.onclick=()=>{if(active)return;playSound('portal');active=true;e.hidden=false;for(const el of document.querySelector('.realm').children)if(el!==e&&el instanceof HTMLElement)el.inert=true;cam.x=pos.x;cam.y=pos.y;size();sync(true);c.focus({preventScroll:true});requestAnimationFrame(tick)};
 function leave(){playSound('door');momentum=[0,0];active=false;last=0;held.clear();v=[0,0];goal=null;way=null;brush=null;e.hidden=true;for(const el of document.querySelector('.realm').children)if(el!==e&&el instanceof HTMLElement)el.inert=false;back()}
 addEventListener('resize',()=>{if(active)size()});
 const keys=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'];
 addEventListener('keydown',ev=>{if(!active||dialog.open||ev.ctrlKey||ev.metaKey||ev.altKey||ev.target.closest('button,a'))return;const k=ev.key.toLowerCase();if(keys.includes(k)){ev.preventDefault();held.add(k);goal=null;way=null}if(k==='e'&&!ev.repeat){ev.preventDefault();inspect()}if(k==='m'&&!ev.repeat){ev.preventDefault();map()}});
 addEventListener('keyup',ev=>held.delete(ev.key.toLowerCase()));addEventListener('blur',()=>{held.clear();momentum=[0,0];v=[0,0];$('#frontStick b').style.transform=''});
 c.addEventListener('pointerdown',ev=>{if(!active||dialog.open)return;c.focus({preventScroll:true});const [x,y]=inverse(ev.offsetX,ev.offsetY);if(brush){const p=plotAt(x,y),cur=plotAt(pos.x,pos.y),d=p&&save.plots[p.id];if(!d||cur!==p){tell('Shape land inside the domain you’re standing in.');return}
  if(brush==='Clear'){const i=d.edits.findIndex(a=>Math.hypot(a.x-x,a.y-y)<76);if(i>=0){d.edits.splice(i,1);put()}else tell('Tap closer to a feature.');return}
  if(d.edits.length>=14){tell('This domain has 14 features. Clear one to make room.');return}
  d.edits.push({t:brush,x,y});put();playSound('grow',{gain:.62});tell(brush+' placed');return}way=null;const p=plotAt(x,y);if(p&&p!==hub&&!save.found.includes(p.id)&&Math.hypot(x-p.star[0],y-p.star[1])<72){go(...p.star);return}go(x,y)});
 const stick=$('#frontStick');const drag=ev=>{const r=stick.getBoundingClientRect(),x=ev.clientX-r.left-r.width/2,y=ev.clientY-r.top-r.height/2,l=Math.hypot(x,y),f=l>6?Math.min(1,(l-6)/26)/l:0;v=[x*f,y*f];stick.firstElementChild.style.transform='translate('+v[0]*22+'px,'+v[1]*22+'px)';goal=null;way=null};
 stick.onpointerdown=ev=>{pointer=ev.pointerId;stick.setPointerCapture(pointer);drag(ev)};stick.onpointermove=ev=>{if(pointer===ev.pointerId)drag(ev)};stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=()=>{pointer=null;v=[0,0];stick.firstElementChild.style.transform=''};
 function geom(points,fill,stroke,width){g.beginPath();points.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}}
 function dot(x,y,a,b,color){g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fillStyle=color;g.fill()}
 function star(x,y,r,color){const pts=Array.from({length:8},(_,i)=>{const a=i*Math.PI/4,rr=i%2?r*.23:r;return [x+rr*Math.cos(a),y+rr*Math.sin(a)]});geom(pts,color)}
 function branch(x,y,k,hue){dot(x+8*k,y,22*k,8*k,'#051e236a');g.strokeStyle='#664a37';g.lineWidth=5*k;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-4*k,y-26*k,x+4*k,y-47*k);g.stroke();
  const a=g.createLinearGradient(x,y-75*k,x,y-19*k);a.addColorStop(0,'hsl('+hue+' 39% 59%)');a.addColorStop(1,'hsl('+hue+' 40% 29%)');dot(x-13*k,y-39*k,17*k,15*k,a);dot(x+13*k,y-42*k,20*k,16*k,a);dot(x+2*k,y-59*k,21*k,19*k,a)}
 function worldTree(x,y,k){
  dot(x,y+4*k,49*k,15*k,'#0b2b2e8a');const top=y-118*k;
  for(const [dx,dy,a] of [[-33,34,35],[35,35,34],[-54,48,28],[52,49,29],[0,20,25]])dot(x+dx*k,top+dy*k,a*k,a*.66*k,'#6799659e');
  const limbs=[[[0,118],[0,91],[-6,74],[-58,31]],[[0,94],[9,70],[58,31]], [[-58,31],[-20,31],[0,0],[20,31],[58,31]], [[-10,17],[10,17]], [[-37,49],[0,32],[37,49]],[[0,112],[-25,121]],[[0,112],[27,120]]];
  for (let i=0;i<3;i++){g.strokeStyle=['#422f36','#b47f43','#ffe59d'][i];g.lineWidth=[8,4,1.6][i]*k;g.lineJoin='round';g.lineCap='round';g.beginPath();for(const line of limbs)line.forEach(([a,b],j)=>g[j?'lineTo':'moveTo'](x+a*k,top+b*k));g.stroke()}
  g.save();g.shadowBlur=14;g.shadowColor='#ffe181';star(x,top+57*k,9*k,'#ffebae');g.restore();
 }
 function shapes(d){const [x,y]=screen(d.x,d.y),k=scale;
  if(d.t==='Pond'){dot(x,y,57*k,30*k,'#7bc2a8b0');dot(x,y+1,50*k,24*k,'#236885');dot(x-7*k,y-3*k,31*k,15*k,'#559ea8');dot(x-4*k,y-6*k,25*k,1*k,'#d7f0dca0')}
  if(d.t==='Grove'){branch(x-25*k,y-5*k,k*.85,142);branch(x+19*k,y-7*k,k,166);branch(x,y+17*k,k*.72,151)}
  if(d.t==='Mound'){dot(x,y+8*k,62*k,28*k,'#09272277');const grad=g.createLinearGradient(x,y-59*k,x,y+20*k);grad.addColorStop(0,'#a0bd75');grad.addColorStop(1,'#426b50');g.beginPath();g.moveTo(x-58*k,y+5*k);g.quadraticCurveTo(x-11*k,y-93*k,x+18*k,y-44*k);g.lineTo(x+57*k,y+7*k);g.quadraticCurveTo(x,y+35*k,x-58*k,y+5*k);g.fillStyle=grad;g.fill()}
 }
 function avatarDraw(t){const [x,y]=screen(pos.x,pos.y),k=limit(scale,.65,1.08),tint=tone();dot(x,y,k*17,k*6,'#051f29b0');g.save();g.translate(x,y+walk*(m.matches?0:Math.sin(t*18)*2));g.scale(k,k);
 const gr=g.createLinearGradient(0,-47,0,4);gr.addColorStop(0,'#fff5cf');gr.addColorStop(.32,tint);gr.addColorStop(1,tint+'ad');
 dot(-7,-4,5,7,gr);dot(7,-4,5,7,gr);dot(0,-14,11,11,gr);dot(-11,-14,5,7,gr);dot(11,-14,5,7,gr);
 g.beginPath();g.moveTo(-9,-42);g.quadraticCurveTo(0,-65,7,-47);g.lineTo(11,-42);g.quadraticCurveTo(27,-40,21,-34);g.lineTo(13,-28);g.quadraticCurveTo(5,-13,-1,-18);g.quadraticCurveTo(-12,-19,-15,-28);g.lineTo(-22,-35);g.quadraticCurveTo(-24,-40,-9,-42);g.fillStyle=gr;g.fill();dot(-5,-34,1.8,3.2,'#fff6d4');dot(6,-34,1.8,3.2,'#fff6d4');g.beginPath();g.arc(.5,-31,3.5,0,Math.PI);g.strokeStyle='#fff6d4';g.lineWidth=1.8;g.stroke();g.restore()}
 function draw(t){if(!w||!h)return;
 const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#101f44');sky.addColorStop(.32,'#163e53');sky.addColorStop(.66,'#234e4d');sky.addColorStop(1,'#0b2930');g.fillStyle=sky;g.fillRect(0,0,w,h);
 for(let i=0;i<58;i++){const x=rnd(i+57)*w,y=rnd(i+91)*h*.32;if(i%12===0)star(x,y,2.3,'#b9dbee91');else dot(x,y,1,1,'#c5deff72')}
 const ridges=['#8e83c32b','#7cb5c039','#77baae35'];
 for(let j=0;j<3;j++){const base=h*(.39+j*.075),off=m.matches?0:cam.x*(.08+j*.03);const pts=[[0,h],[0,base]];
 for(let i=0;i<=24;i++){const x=w*i/24;pts.push([x,base-Math.sin(i*.67+j)*h*.044-Math.cos(i*.34+off*.006+j)*h*.03]);}pts.push([w,h]);geom(pts,ridges[j])}
 for(let j=0;j<4;j++){g.beginPath();g.ellipse(w*.50,h*.52,w*(.475+j*.009),h*(.46+j*.012),0,Math.PI,Math.PI*2);g.strokeStyle=['#89d7f539','#a6eecb35','#ffe1a039','#e5b6ff38'][j];g.lineWidth=1.6;g.stroke()}
 const cur=plotAt(pos.x,pos.y);const scenery=[];
 for(const p of items){const [x,y]=screen(p.x,p.y);if(x<-CELL*scale-100||x>w+CELL*scale+100||y<-CELL*.82*scale-100||y>h+CELL*.82*scale+100)continue;
  const owned=!!save.plots[p.id], hi=p===cur;
  geom(p.points.map(pt=>screen(...pt)),p===hub?'#507260':`hsl(${p.hue} ${hi?35:23}% ${hi?36:29}% / ${hi?.94:.74})`,owned?'#f5d99bb7':hi?'#d8eed972':'#d5e9dc11',owned||hi?1.4:.6);
  if(p!==hub && p.n%4===1){
   const pts=p.points.map(pt=>screen(...pt));g.save();g.beginPath();pts.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.clip();
   const [cx,cy]=screen(p.x+(rnd(p.n+52)-.5)*110,p.y+(rnd(p.n+57)-.5)*110);
   for(let rr=0;rr<4;rr++){const ring=scale*(37+rr*28);g.beginPath();for(let j=0;j<=24;j++){const a=j/24*Math.PI*2,k=1+.12*Math.sin(a*3+p.n)+.06*Math.cos(a*5);
   const xx=cx+ring*k*Math.cos(a),yy=cy+ring*k*Math.sin(a)*.43;if(j)g.lineTo(xx,yy);else g.moveTo(xx,yy)}g.closePath();g.strokeStyle=p.biome==='Bluefen'?'#89dfeb35':'#b1e3af29';g.lineWidth=.9;g.stroke()}
   g.restore();
  }
  if(p!==hub && p.n%4!==0){
   const wx=x+(rnd(p.n+23)-.5)*CELL*.72*scale, wy=y+(rnd(p.n+24)-.5)*CELL*.37*scale;
   for(let j=3;j>=1;j--){const bw=(24+j*26)*scale,bh=bw*.32;dot(wx+j*2*scale,wy+j*2*scale,bw,bh, p.biome==='Bluefen'?'#52aab41c':'#c3e0b013')}
  }
  for(let j=0;j<44;j++){const n=p.n+19*j,a=rnd(n)*6.283,rr=Math.sqrt(rnd(n+300))*CELL*.85;const [xx,yy]=screen(p.x+Math.cos(a)*rr,p.y+Math.sin(a)*rr);dot(xx,yy,(1+rnd(n+8)*3)*scale,scale*.62,j%8?'#b7eec323':'#fff2b553')}
  if(p===hub){scenery.push([p.y,()=>{dot(x,y,CELL*.66*scale,CELL*.33*scale,'#1d4a45');dot(x,y,CELL*.54*scale,CELL*.27*scale,'#b9a46665');for(let j=0;j<3;j++){const a=j*Math.PI*2/3-Math.PI/2;star(x+Math.cos(a)*CELL*.32*scale,y+Math.sin(a)*CELL*.16*scale,10*scale,['#90e5ff','#ffbde0','#adf0a5'][j])}worldTree(x,y,Math.max(.75,scale*1.23))}]);continue}
  for(let j=0;j<(p.ring===1?1:p.n%3);j++){const a=p.n+39*j,wx=p.x+(rnd(a+2)-.5)*CELL*1.4,wy=p.y+(rnd(a+5)-.5)*CELL*1.3;scenery.push([wy,()=>{const [xx,yy]=screen(wx,wy);branch(xx,yy,scale*(.72+rnd(a)*.52),p.hue)}])}
  if(!save.found.includes(p.id)){const [sx,sy]=screen(...p.star),pulse=m.matches?0:Math.sin(t*2+p.n)*3;scenery.push([p.star[1],()=>{dot(sx,sy,11*scale,3*scale,'#f7eb9c63');g.save();g.shadowBlur=13;g.shadowColor='hsl('+p.hue+' 90% 80%)';star(sx,sy-18*scale+pulse,10*scale,'hsl('+p.hue+' 84% 83%)');g.restore()}])}
  if(owned){scenery.push([p.y,()=>{dot(x,y,14*scale,5*scale,'#f1cc8b65');star(x,y-12*scale,8*scale,'#ffde93')}]);for(const d of save.plots[p.id].edits)scenery.push([d.y,()=>shapes(d)])}
 }
 if(goal){const[a,b]=screen(pos.x,pos.y),[x,y]=screen(...goal);g.save();g.setLineDash([3,6]);g.strokeStyle='#f7e7bdbc';g.lineWidth=1.2;g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.stroke();g.restore();star(x,y,6,'#f9edb5')}
 scenery.push([pos.y,()=>avatarDraw(t)]);scenery.sort((a,b)=>a[0]-b[0]).forEach(z=>z[1]());
 const vignette=g.createLinearGradient(0,0,0,h);vignette.addColorStop(0,'#0b213151');vignette.addColorStop(.23,'#122d3b00');vignette.addColorStop(.8,'#0a273000');vignette.addColorStop(1,'#0a212fb0');g.fillStyle=vignette;g.fillRect(0,0,w,h);
 }
 let momentum=[0,0];
 function tick(ms){if(!active)return;const dt=last?Math.min(.036,(ms-last)/1000):0;last=ms;walk=0;if(!dialog.open){
  let dx=v[0]+Number(held.has('d')||held.has('arrowright'))-Number(held.has('a')||held.has('arrowleft')),dy=v[1]+Number(held.has('s')||held.has('arrowdown'))-Number(held.has('w')||held.has('arrowup'));
  if(goal){const gx=goal[0]-pos.x,gy=goal[1]-pos.y,d=Math.hypot(gx,gy);if(d<6){pos.x=goal[0];pos.y=goal[1];goal=null;way=null;dx=dy=0;momentum=[0,0]}else{const f=limit(d/36,.26,1);dx=gx/d*f;dy=gy/d*f}}
  const speed=170, den=Math.max(1,Math.hypot(dx,dy)),blend=1-Math.exp(-dt*(dx||dy?10:18));
  momentum[0]+=(dx/den*speed-momentum[0])*blend;momentum[1]+=(dy/den*speed-momentum[1])*blend;
  const px=pos.x,py=pos.y,tx=pos.x+momentum[0]*dt,ty=pos.y+momentum[1]*dt;
  if(plotAt(tx,ty)){pos.x=tx;pos.y=ty;walk=Math.hypot(...momentum)>12?1:0}
  else{if(plotAt(tx,pos.y)){pos.x=tx;momentum[1]=0;walk=1}else if(plotAt(pos.x,ty)){pos.y=ty;momentum[0]=0;walk=1}else{momentum=[0,0];if((dx||dy)&&ms-edgeTick>4500){edgeTick=ms;tell('The edge of StarrDome. Turn back to explore.')}}}
  footsteps(Math.hypot(pos.x-px,pos.y-py),ms,.86);
  const p=plotAt(pos.x,pos.y);if(p&&p!==hub&&!save.found.includes(p.id)&&Math.hypot(pos.x-p.star[0],pos.y-p.star[1])<42){save.found.push(p.id);put();playSound('seed');tell('+1 frontier StarrSeed')}
  const f=m.matches?1:Math.min(1,dt*6);cam.x+=(pos.x-cam.x)*f;cam.y+=(pos.y-cam.y)*f;sync();
 }draw(m.matches?0:ms/1000);requestAnimationFrame(tick)}
 return {get active(){return active}};
}
