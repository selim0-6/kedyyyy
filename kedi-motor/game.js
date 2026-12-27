(()=> {
const CAT="assets/kedi.webp";
const COUPLE="assets/motorcular.webp";
document.getElementById('coupleHero').src=COUPLE;
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
let W=innerWidth,H=innerHeight,DPR=1,ground=0,scale=1;
function resize(){W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0);ground=H*.76;scale=Math.min(W/900,H/600);}
addEventListener('resize',resize);resize();
const cat=new Image();cat.src=CAT;
const bg=new Image();bg.src=COUPLE;
let state='menu',last=0,world=0,speed=0,dist=0,coins=0,score=0,best=(()=>{try{return +localStorage.getItem('catMotoBest')||0}catch(e){return 0}})(),tilt=0,air=0,vy=0,jump=0,shake=0,spawn=0,coinSpawn=0,obstacles=[],tokens=[],particles=[],soundOn=true,audio=null;
const keys={gas:false,brake:false,leanL:false,leanR:false,jump:false,nitro:false};
let lives=3,inv=0,combo=0,bonus=0,nitro=50,level=1,z=1,VW=W;
const $=id=>document.getElementById(id);
function audioBeep(freq=440,dur=.07,type='sine',vol=.035){if(!soundOn)return;try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();let o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=freq;g.gain.value=vol;o.connect(g);g.connect(audio.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+dur);o.stop(audio.currentTime+dur)}catch(e){}}
function toast(t){$('toast').textContent=t;$('toast').style.opacity=1;clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').style.opacity=0,1300)}
function reset(){world=0;speed=0;dist=0;coins=0;score=0;tilt=0;air=0;vy=0;jump=0;shake=0;spawn=1.5;coinSpawn=1;lives=3;inv=0;combo=0;bonus=0;nitro=50;level=1;obstacles=[];tokens=[];particles=[];Object.keys(keys).forEach(k=>keys[k]=false);updateHud()}
function start(){reset();state='play';$('menu').classList.add('hidden');$('over').classList.add('hidden');$('pausePanel').classList.add('hidden');$('hud').classList.remove('hidden');$('controls').classList.remove('hidden');last=performance.now();audioBeep(600,.12)}
function pause(){if(state==='play'){state='pause';$('pausePanel').classList.remove('hidden');clearKeys()}else if(state==='pause'){state='play';$('pausePanel').classList.add('hidden');last=performance.now()}}
function clearKeys(){Object.keys(keys).forEach(k=>keys[k]=false);document.querySelectorAll('.control').forEach(b=>b.classList.remove('active'))}
function end(){if(state!=='play')return;state='over';clearKeys();best=Math.max(best,Math.floor(dist));try{localStorage.setItem('catMotoBest',best)}catch(e){}$('finalDist').textContent=Math.floor(dist)+' m';$('finalCoins').textContent=coins;$('best').textContent=best+' m';$('result').textContent=coins>=10?'Kedi bugün iyi ganimet topladı!':'Bir dahaki sefere biraz daha dengeli sür!';$('over').classList.remove('hidden');audioBeep(110,.4,'sawtooth',.06)}
function updateHud(){$('speed').textContent=Math.round(speed*1.35);$('distance').textContent=Math.floor(dist)+' m';$('coins').textContent=coins;$('lives').textContent='❤'.repeat(lives)||'–';$('score').textContent=Math.floor(dist)+coins*20+bonus;$('nitro').textContent='%'+Math.round(nitro)}
function spawnObstacle(){let r=Math.random(),type=r<.4?'cone':r<.75?'box':'ramp';obstacles.push({x:VW+100,type,w:type==='cone'?42:type==='box'?54:110,h:type==='cone'?48:type==='box'?54:30});spawn=Math.max(.95,1.9-level*.12)+Math.random()*.8}
function spawnCoins(){let x=VW+300,n=5+Math.floor(Math.random()*4),y=ground-70-Math.random()*60;for(let i=0;i<n;i++)tokens.push({x:x+i*43,y:y-Math.sin(i/(n-1)*Math.PI)*60,t:0,got:false});coinSpawn=2+Math.random()*1.5}
function hit(x,y){if(inv>0)return;lives--;inv=1.5;combo=0;shake=.45;speed*=.55;burst(x,y,'#ff5e83');audioBeep(130,.2,'square');toast(lives?'Çarptın! '+lives+' can kaldı':'Son can gitti!');updateHud();if(lives<=0)end()}
function burst(x,y,color){for(let i=0;i<12;i++)particles.push({x,y,vx:(Math.random()-.5)*240,vy:(Math.random()-.7)*220,life:.55,color})}
function update(dt){
 if(state!=='play')return;
 let boost=keys.nitro&&nitro>0;
 if(keys.gas||boost)speed+=(boost?1900:1240)*dt/100;   // 4 kat hızlı gaz
 if(keys.brake)speed-=900*dt/100;
 speed-=speed*((keys.gas||boost)?.05:.2)*dt;speed=Math.max(0,Math.min(boost?200:Math.max(160,speed-40*dt),speed));
 nitro=boost?Math.max(0,nitro-28*dt):Math.min(100,nitro+2*dt);
 let target=(keys.leanR?1:0)-(keys.leanL?1:0);tilt+=(target-tilt)*Math.min(1,dt*5);
 let v=speed*4;world+=v*dt;dist+=v*dt*.075;inv-=dt;
 let lv=1+Math.floor(dist/500);if(lv>level){level=lv;bonus+=100;toast('Seviye '+lv+'! +100');audioBeep(990,.2)}
 spawn-=dt;coinSpawn-=dt;
 if(spawn<=0&&speed>22)spawnObstacle();if(coinSpawn<=0&&speed>15)spawnCoins();
 if(keys.jump&&!air){air=1;vy=520;audioBeep(500,.08)}
 let riderX=VW*.24;
 if(air){jump+=vy*dt;vy-=1300*dt;if(jump<=0){jump=0;air=0;vy=0;burst(riderX,ground-10,'#ffffff');if(Math.abs(tilt)>.75)hit(riderX,ground-40)}}
 for(const o of obstacles){o.x-=v*dt;
  if(o.x<riderX+55&&o.x+o.w>riderX-55){
   if(o.type==='ramp'){if(!o.done&&!air&&speed>30){o.done=true;air=1;vy=680;bonus+=50;toast('Uçuş! +50');audioBeep(720,.15)}}
   else if(!o.done&&jump<o.h-8){o.done=true;hit(riderX,ground-40)}}
  if(!o.done&&!o.passed&&o.type!=='ramp'&&o.x+o.w<riderX-55){o.passed=true;combo++;bonus+=25*combo;toast('Kombo x'+combo+'  +'+25*combo)}}
 obstacles=obstacles.filter(o=>o.x>-150);
 tokens.forEach(t=>{t.x-=v*dt;t.t+=dt;if(Math.abs(t.x-riderX)<60&&Math.abs(t.y-(ground-80-jump))<80){t.got=true;coins++;nitro=Math.min(100,nitro+6);burst(t.x,t.y,'#ffe36e');audioBeep(850,.06)}});tokens=tokens.filter(t=>t.x>-50&&!t.got);
 particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=400*dt;p.life-=dt});particles=particles.filter(p=>p.life>0);
 if(shake>0)shake-=dt;
 updateHud();
}
function rounded(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function drawBackground(){
 ctx.fillStyle='#58a9e8';ctx.fillRect(0,0,W,H);
 if(bg.complete&&bg.naturalWidth){let k=Math.max(W*1.04/bg.naturalWidth,ground/bg.naturalHeight),bw=bg.naturalWidth*k,bh=bg.naturalHeight*k,sway=Math.sin(world*.0012)*W*.015;
  ctx.drawImage(bg,(W-bw)/2+sway,0,bw,bh)}
 let dusk=(1-Math.cos(dist/600))/2;ctx.fillStyle='rgba(255,100,60,'+dusk*.28+')';ctx.fillRect(0,0,W,ground);
 ctx.fillStyle='#343a46';ctx.fillRect(0,ground-8,W,H-ground+8);
 ctx.fillStyle='#ff5e83';ctx.fillRect(0,ground-8,W,5);
 ctx.fillStyle='#f6e8b6';for(let i=-1;i<W/120+1;i++)ctx.fillRect(i*120-(world%120),ground+45,60,6);
 if(speed>100){ctx.fillStyle='rgba(255,255,255,'+(speed-100)/250+')';for(let i=0;i<14;i++){let x=W-((world*2.3+i*233)%(W+200));ctx.fillRect(x,(i*97)%ground,90,2)}}
}
function drawBike(x,y){
 ctx.save();ctx.translate(x,y);ctx.rotate(tilt*.25);
 // shadow
 ctx.fillStyle='#17202b44';ctx.beginPath();ctx.ellipse(4,12,83,12,0,0,Math.PI*2);ctx.fill();
 // wheels
 for(let wx of [-48,48]){ctx.fillStyle='#141a22';ctx.beginPath();ctx.arc(wx,0,25,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#9ca9b4';ctx.lineWidth=4;ctx.beginPath();ctx.arc(wx,0,16,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#e4e9ed';ctx.lineWidth=2;for(let a=0;a<6;a++){ctx.beginPath();ctx.moveTo(wx,0);ctx.lineTo(wx+Math.cos(a*Math.PI/3)*15,Math.sin(a*Math.PI/3)*15);ctx.stroke()}}
 // chassis
 ctx.strokeStyle='#e6e9ed';ctx.lineWidth=8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-48,-2);ctx.lineTo(-17,-38);ctx.lineTo(26,-33);ctx.lineTo(48,0);ctx.moveTo(-17,-38);ctx.lineTo(5,0);ctx.lineTo(-48,-2);ctx.stroke();
 rounded(-18,-49,55,20,8,'#e63355');rounded(16,-36,29,11,5,'#232d3b');rounded(-38,-49,26,9,4,'#171e2a');
 // rider torso and arms
 ctx.strokeStyle='#202b3a';ctx.lineWidth=18;ctx.beginPath();ctx.moveTo(-2,-90);ctx.lineTo(22,-55);ctx.stroke();
 ctx.strokeStyle='#d9dce2';ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(2,-82);ctx.lineTo(36,-55);ctx.stroke();
 ctx.strokeStyle='#d7a17c';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(4,-80);ctx.lineTo(39,-54);ctx.stroke();
 // cat neck
 ctx.fillStyle='#fff';ctx.fillRect(-17,-105,26,20);
 // kedi yüzü, fotoğraftan kulaklarıyla kesilmiş
 if(cat.complete&&cat.naturalWidth){const k=cat.naturalWidth/997;ctx.save();ctx.translate(-2,-138);ctx.scale(.155,.155);ctx.translate(-625,-560);
  ctx.beginPath();ctx.moveTo(380,108);ctx.bezierCurveTo(440,170,510,270,548,350);ctx.quadraticCurveTo(660,335,770,372);ctx.quadraticCurveTo(860,270,950,192);ctx.quadraticCurveTo(930,330,875,450);ctx.quadraticCurveTo(930,580,895,700);ctx.quadraticCurveTo(850,900,690,955);ctx.quadraticCurveTo(440,950,330,720);ctx.quadraticCurveTo(290,600,310,500);ctx.quadraticCurveTo(320,440,345,420);ctx.quadraticCurveTo(315,250,380,108);ctx.closePath();
  ctx.lineWidth=22;ctx.strokeStyle='#fff';ctx.stroke();ctx.clip();ctx.drawImage(cat,0,0,cat.naturalWidth/k,cat.naturalHeight/k);ctx.restore()}
 // headlight
 ctx.fillStyle='#fff4b0';ctx.beginPath();ctx.arc(48,-21,7,0,Math.PI*2);ctx.fill();
 ctx.restore();
}
function draw(){
 z=Math.min(1,Math.max(.55,W/760,0));if(H<500)z=Math.min(z,H/520);VW=W/z;
 ctx.save();if(shake>0)ctx.translate((Math.random()-.5)*10,(Math.random()-.5)*9);
 drawBackground();
 ctx.translate(0,ground);ctx.scale(z,z);ctx.translate(0,-ground);
 for(const o of obstacles){const g=ground;ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.beginPath();
  if(o.type==='cone'){ctx.fillStyle='#ff6a2b';ctx.moveTo(o.x,g);ctx.lineTo(o.x+21,g-o.h);ctx.lineTo(o.x+42,g)}
  else if(o.type==='box'){ctx.fillStyle='#d93655';ctx.roundRect(o.x,g-54,54,54,8)}
  else{ctx.fillStyle='#c8ff4d';ctx.moveTo(o.x,g);ctx.lineTo(o.x+o.w,g-30);ctx.lineTo(o.x+o.w,g)}
  ctx.closePath();ctx.fill();ctx.stroke();if(o.type==='box'){ctx.fillStyle='#fff';ctx.font='900 30px Arial';ctx.textAlign='center';ctx.fillText('!',o.x+27,g-16)}}
 tokens.forEach(t=>{ctx.fillStyle='#ffd84f';ctx.strokeStyle='#7a4b0c';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(t.x,t.y,4+10*Math.abs(Math.cos(t.t*4)),14,0,0,7);ctx.fill();ctx.stroke()});
 const x=VW*.24;
 if(keys.nitro&&nitro>0&&state==='play'){for(let i=0;i<3;i++){ctx.fillStyle=['#ff5e2b','#ffb52b','#fff4b0'][i];ctx.beginPath();ctx.moveTo(x-55,ground-48-jump+i*4);ctx.lineTo(x-150+i*30+Math.random()*20,ground-36-jump);ctx.lineTo(x-55,ground-24-jump-i*4);ctx.fill()}}
 if(!(inv>0&&Math.floor(inv*10)%2))drawBike(x,ground-25-jump);
 particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life*2);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,4,0,7);ctx.fill();ctx.globalAlpha=1});
 ctx.restore();
}
function loop(now){let dt=Math.min((now-last)/1000||0,.033);last=now;update(dt);draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop);
document.querySelectorAll('.control').forEach(btn=>{
 const k=btn.dataset.key;
 const down=e=>{e.preventDefault();keys[k]=true;btn.classList.add('active');};
 const up=e=>{e.preventDefault();keys[k]=false;btn.classList.remove('active')};
 btn.addEventListener('pointerdown',down);['pointerup','pointercancel','pointerleave'].forEach(ev=>btn.addEventListener(ev,up));
});
addEventListener('keydown',e=>{let map={ArrowUp:'gas',KeyW:'gas',ArrowDown:'brake',KeyS:'brake',ArrowLeft:'leanL',KeyA:'leanL',ArrowRight:'leanR',KeyD:'leanR',Space:'jump',ShiftLeft:'nitro',ShiftRight:'nitro',KeyN:'nitro'};if(map[e.code]){e.preventDefault();keys[map[e.code]]=true}if(e.code==='Escape'||e.code==='KeyP')pause()});
addEventListener('keyup',e=>{let map={ArrowUp:'gas',KeyW:'gas',ArrowDown:'brake',KeyS:'brake',ArrowLeft:'leanL',KeyA:'leanL',ArrowRight:'leanR',KeyD:'leanR',Space:'jump',ShiftLeft:'nitro',ShiftRight:'nitro',KeyN:'nitro'};if(map[e.code])keys[map[e.code]]=false});
$('start').onclick=start;$('again').onclick=start;$('resume').onclick=pause;$('pause').onclick=pause;$('restartPause').onclick=start;
$('home').onclick=()=>{state='menu';$('over').classList.add('hidden');$('menu').classList.remove('hidden');$('hud').classList.remove('hidden');$('controls').classList.remove('hidden')};
$('sound').onclick=()=>{soundOn=!soundOn;$('sound').textContent=soundOn?'♫':'🔇';toast(soundOn?'Ses açık':'Ses kapalı')};
$('how').onclick=()=>{$('howText').classList.toggle('hidden')};
})();
