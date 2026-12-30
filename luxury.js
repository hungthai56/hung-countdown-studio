/* Shared, offline presentation and countdown chime. No network or font dependency. */
(function(root){
'use strict';
function secondsAt(target,now){return Number.isFinite(target)?Math.max(0,Math.ceil((target-now)/1000)):0;}
function cueFor(run,now){const n=secondsAt(run.target,now);return run.phase==='live'&&n>=1&&n<=15?n:null;}
function createSound(){
 let ctx=null,master=null,lastKey='',pending=false,enabled=false;
 function prepare(){
  try{
   if(!ctx){const AC=root.AudioContext||root.webkitAudioContext;if(!AC)return;ctx=new AC();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);}
   if(ctx.state==='suspended'&&!pending){pending=true;ctx.resume().catch(()=>{}).finally(()=>{pending=false;});}
  }catch{}
 }
 function mute(){if(ctx&&master){master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setValueAtTime(0,ctx.currentTime);}}
 function tone(n,volume){
  if(!ctx||ctx.state!=='running'||!master)return;
  const t=ctx.currentTime+.012, duration=n<=3?.20:.14;
  const level=Math.max(0,Math.min(1,volume/100))*.36;
  master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setValueAtTime(level,ctx.currentTime);
  for(const [ratio,weight] of [[1,.8],[2,.15]]){
   const osc=ctx.createOscillator(),env=ctx.createGain();
   osc.type='sine';osc.frequency.value=(n===1?1046.5:n<=3?880:659.25)*ratio;
   env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(weight,t+.008);
   env.gain.exponentialRampToValueAtTime(.0001,t+duration);
   osc.connect(env);env.connect(master);osc.start(t);osc.stop(t+duration+.015);
   osc.onended=()=>{osc.disconnect();env.disconnect();};
  }
 }
 return {update(run,now,allow,volume){
  const live=run.phase==='live';
  if(!live||!allow||volume<=0){if(enabled)mute();enabled=false;if(!live)lastKey='';return;}
  enabled=true;prepare();
  const n=cueFor(run,now);if(n===null)return;
  const key=run.target+':'+n;
  if(key===lastKey)return;
  // Do not replay old ticks after a stall or audio device resume.
  if(ctx?.state!=='running')return;
  lastKey=key;tone(n,volume);
 }};
}
function mount(host){
 host.classList.add('luxury-host');
 const layer=document.createElement('div');layer.className='luxury-stage';
 layer.innerHTML='<div class="lux-bg"></div><div class="lux-vignette"></div><div class="lux-grain"></div><div class="lux-orbit orbit-a"></div><div class="lux-orbit orbit-b"></div><div class="lux-frame"></div><div class="lux-brand"><img class="lux-logo" hidden alt=""><span data-part="brand"></span></div><div class="lux-normal"><div class="lux-kicker"><i></i><span data-part="title"></span><i></i></div><div class="lux-year" data-part="year"></div><div class="lux-clock">'+['HOURS','MINUTES','SECONDS'].map((label,i)=>'<div class="lux-unit"><span class="lux-digit" data-digit="'+i+'">00</span><span class="lux-unit-label">'+label+'</span></div>'+(i<2?'<span class="lux-colon">:</span>':'')).join('')+'</div></div><div class="lux-final" hidden><div class="lux-kicker"><i></i><span>THE FINAL COUNTDOWN</span><i></i></div><div class="lux-dial"><svg viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="189" class="lux-dial-outer"/><circle cx="200" cy="200" r="172" class="lux-dial-ticks"/><circle cx="200" cy="200" r="183" class="lux-dial-track"/><circle cx="200" cy="200" r="183" pathLength="100" class="lux-dial-progress" transform="rotate(-90 200 200)"/></svg><span class="lux-hero">15</span></div><div class="lux-final-caption">MAKE EVERY SECOND COUNT</div></div><div class="lux-happy" hidden><div class="lux-kicker"><i></i><span>A NEW BEGINNING</span><i></i></div><div class="lux-greeting">Happy New Year</div><div class="lux-year" data-part="happyYear"></div></div><div class="lux-footer"><i></i><span data-part="subtitle"></span><i></i></div>';
 host.insertBefore(layer,host.firstChild);
 const q=s=>layer.querySelector(s),parts={};for(const k of ['brand','title','year','happyYear','subtitle'])parts[k]=q('[data-part="'+k+'"]');
 const digits=[...layer.querySelectorAll('[data-digit]')],normal=q('.lux-normal'),final=q('.lux-final'),happy=q('.lux-happy'),hero=q('.lux-hero'),progress=q('.lux-dial-progress'),bg=q('.lux-bg'),logo=q('.lux-logo');
 const sound=createSound();let lastNumber=-1,lastTarget=0,background='',logoSrc='',lastScene='';
 function setText(el,value){const s=String(value??'');if(el.textContent!==s)el.textContent=s;}
 return {update(state,target,audible,now=Date.now()){
  if(!state)return;const {cfg,media,run}=state;
  for(const k of ['brand','title','year','subtitle'])setText(parts[k],cfg[k]);setText(parts.happyYear,cfg.year);
  if(background!==media.background){background=media.background;bg.style.backgroundImage=background?'url("'+background.replace(/"/g,'%22')+'")':'';layer.classList.toggle('custom-bg',!!background);}
  if(logoSrc!==media.logo){logoSrc=media.logo;logo.hidden=!logoSrc;if(logoSrc)logo.src=logoSrc;else logo.removeAttribute('src');}
  const s=secondsAt(target,now);
  const scene=['video','done'].includes(run.phase)||(run.phase==='live'&&s===0)?'happy':run.phase==='live'&&s<=15?'final':'normal';
  if(scene!==lastScene){normal.hidden=scene!=='normal';final.hidden=scene!=='final';happy.hidden=scene!=='happy';layer.dataset.scene=scene;lastScene=scene;lastNumber=-1;}
  if(lastTarget!==run.target){lastTarget=run.target;lastNumber=-1;}
  if(scene==='normal'){const values=[Math.floor(s/3600),Math.floor(s/60)%60,s%60];digits.forEach((d,i)=>setText(d,String(values[i]).padStart(2,'0')));}
  if(scene==='final'){
   const ratio=Math.max(0,Math.min(1,(target-now)/15000));progress.style.strokeDashoffset=String(100*(1-ratio));layer.classList.toggle('final-three',s<=3);
   if(lastNumber!==s){lastNumber=s;setText(hero,s);hero.classList.remove('lux-enter');void hero.offsetWidth;hero.classList.add('lux-enter');}
  }else layer.classList.remove('final-three');
  sound.update(run,now,audible&&cfg.beepEnabled!==false,Number.isFinite(Number(cfg.beepVolume))?Number(cfg.beepVolume):75);
 }};
}
if(typeof module!=='undefined'&&module.exports)module.exports={secondsAt,cueFor};
else root.LuxuryCountdown={mount};
})(typeof globalThis!=='undefined'?globalThis:this);
