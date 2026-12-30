const $=id=>document.getElementById(id);
const video=$('video');let state=null,src='',lastPhase='',lastNumber=-1,attempt=0;
function report(type){studio.report({type,url:src});}
video.addEventListener('canplay',()=>{if(src&&video.readyState>=3)report('ready');});
video.addEventListener('playing',()=>{if(state?.run.phase==='video'){video.classList.add('visible');report('playing');}});
video.addEventListener('ended',()=>{video.classList.remove('visible');report('ended');});
video.addEventListener('error',()=>{if(src){video.classList.remove('visible');report('error');}});
function format(s){return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':');}
function show(name){$('normal').hidden=name!=='normal';$('final').hidden=name!=='final';$('happy').hidden=name!=='happy';}
function startVideo(){const id=++attempt;video.classList.remove('visible');if(!src){report('error');return;}video.play().catch(()=>{if(id===attempt&&state?.run.phase==='video'){video.classList.remove('visible');report('error');}});}
function apply(s){state=s;const {cfg,media,run}=s;for(const k of ['brand','title','year','subtitle'])$(k).textContent=cfg[k];$('happyYear').textContent=cfg.year;
 const l=$('logo');if(media.logo){if(l.getAttribute('src')!==media.logo)l.src=media.logo;l.hidden=false;}else{l.hidden=true;l.removeAttribute('src');}
 $('stage').style.backgroundImage=media.background?'linear-gradient(#0002,#0005),url("'+media.background+'")':'';
 video.volume=cfg.volume/100;video.loop=cfg.loop;video.style.objectFit=cfg.fit;
 if(src!==media.video){src=media.video;attempt++;video.pause();video.classList.remove('visible');if(src){video.src=src;report('loading');video.load();}else{video.removeAttribute('src');video.load();}}
 if(run.phase!==lastPhase){if(run.phase==='video'){show('happy');startVideo();}else{attempt++;video.pause();video.classList.remove('visible');try{video.currentTime=0;}catch{}lastNumber=-1;}lastPhase=run.phase;}
 render();
}
function render(){if(!state)return;const {cfg,run}=state;const target=run.phase==='live'?run.target:new Date(cfg.target).getTime();const diff=target-Date.now();const sec=Number.isFinite(diff)?Math.max(0,Math.ceil(diff/1000)):0;
 if(run.phase==='video'||run.phase==='done'||(run.phase==='live'&&diff<=0)){show('happy');return;}
 if(run.phase==='live'&&sec<=15){show('final');$('ring').style.setProperty('--progress',Math.max(0,Math.min(1,diff/15000))*360+'deg');
 if(lastNumber!==sec){const b=$('big');b.textContent=sec;lastNumber=sec;b.classList.remove('pulse');void b.offsetWidth;b.classList.add('pulse');}}
 else{show('normal');$('digits').textContent=format(sec);}
}
studio.onState(apply);studio.get().then(apply);function tick(){render();requestAnimationFrame(tick);}requestAnimationFrame(tick);
