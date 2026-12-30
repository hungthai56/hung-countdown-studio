const $=id=>document.getElementById(id);
const video=$('video'),presentation=LuxuryCountdown.mount($('stage'));let state=null,src='',lastPhase='',attempt=0;
function report(type){studio.report({type,url:src});}
video.addEventListener('canplay',()=>{if(src&&video.readyState>=3)report('ready');});
video.addEventListener('playing',()=>{if(state?.run.phase==='video'){video.classList.add('visible');report('playing');}});
video.addEventListener('ended',()=>{video.classList.remove('visible');report('ended');});
video.addEventListener('error',()=>{if(src){video.classList.remove('visible');report('error');}});
function startVideo(){const id=++attempt;video.classList.remove('visible');if(!src){report('error');return;}video.play().catch(()=>{if(id===attempt&&state?.run.phase==='video'){video.classList.remove('visible');report('error');}});}
function apply(s){state=s;const {cfg,media,run}=s;
 video.volume=cfg.volume/100;video.loop=cfg.loop;video.style.objectFit=cfg.fit;
 if(src!==media.video){src=media.video;attempt++;video.pause();video.classList.remove('visible');if(src){video.src=src;report('loading');video.load();}else{video.removeAttribute('src');video.load();}}
 if(run.phase!==lastPhase){if(run.phase==='video'){startVideo();}else{attempt++;video.pause();video.classList.remove('visible');try{video.currentTime=0;}catch{}}lastPhase=run.phase;}
 render();
}
function render(){if(!state)return;const {cfg,run}=state;const target=run.phase==='live'?run.target:new Date(cfg.target).getTime();presentation.update(state,target,true);}
studio.onState(apply);studio.get().then(apply);function tick(){render();requestAnimationFrame(tick);}requestAnimationFrame(tick);
