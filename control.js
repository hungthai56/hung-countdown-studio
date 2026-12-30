const $=id=>document.getElementById(id);
let state=null,dirty=false,busy=false,lastFrame=0;
const video=$('previewVideo'),presentation=LuxuryCountdown.mount($('preview'));
let src='',ready=false,attempt=0,previewRun={phase:'idle',target:0},testCfg=null,testMedia=null,previewMessage='Chưa chạy thử';
const fields=['target','monitor','title','year','brand','subtitle','volume','fit','loop','beepEnabled','beepVolume'];
const checkboxFields=new Set(['loop','beepEnabled']);
function form(){return Object.fromEntries(fields.map(k=>[k,checkboxFields.has(k)?$(k).checked:$(k).value]));}
function syncFields(s){
 const c=s.cfg,key=s.monitors.map(d=>d.id+':'+d.name+':'+d.width+':'+d.height).join('|');
 if($('monitor').dataset.key!==key){$('monitor').replaceChildren(...s.monitors.map(d=>{const o=document.createElement('option');o.value=d.id;o.textContent=d.name+' · '+d.width+'×'+d.height+(d.primary?' (chính)':'');return o;}));$('monitor').dataset.key=key;}
 for(const k of fields){if(checkboxFields.has(k))$(k).checked=!!c[k];else $(k).value=c[k];}
 $('vol').textContent=c.volume+'%';$('beepVol').textContent=c.beepVolume+'%';
}
function programActive(){return ['live','video'].includes(state?.run.phase);}
function previewActive(){return ['live','video'].includes(previewRun.phase);}
function currentCfg(){return {...state.cfg,...(dirty?form():{}),volume:Number(dirty?$('volume').value:state.cfg.volume),beepVolume:Number(dirty?$('beepVolume').value:state.cfg.beepVolume)};}
function previewStop(message='Đã đặt lại Preview'){
 attempt++;previewRun={phase:'idle',target:0};testCfg=null;testMedia=null;previewMessage=message;video.pause();video.classList.remove('visible');try{video.currentTime=0;}catch{}refresh();
}
function loadPreview(s){
 video.muted=!!s.opened;
 if(src!==s.media.video){
  previewStop('Đang nạp video Preview');src=s.media.video;ready=false;
  if(src){video.src=src;video.load();}else{video.removeAttribute('src');video.load();previewMessage='Có thể thử không cần video';}
 }
 if(!previewActive()){video.volume=Math.max(0,Math.min(1,Number(s.cfg.volume)/100));video.loop=s.cfg.loop;video.style.objectFit=s.cfg.fit;}
}
video.addEventListener('canplay',()=>{if(src&&video.readyState>=3){ready=true;if(!previewActive())previewMessage='Video Preview sẵn sàng';refresh();}});
video.addEventListener('playing',()=>{if(previewRun.phase==='video'){video.classList.add('visible');previewMessage='Đang phát video thử';refresh();}});
video.addEventListener('ended',()=>{if(previewRun.phase==='video')finishPreview('Video thử đã kết thúc');});
video.addEventListener('error',()=>{ready=false;if(src){if(previewActive()&&previewRun.phase==='video')finishPreview('Không phát được video thử');else{previewMessage='Video Preview không đọc được';refresh();}}});
function finishPreview(message){attempt++;previewRun={...previewRun,phase:'done'};video.pause();video.classList.remove('visible');previewMessage=message;refresh();}
function previewVideo(){
 if(!state)return;
 if(!testCfg){testCfg=currentCfg();testMedia={...state.media};}
 if(!src||!ready){finishPreview(src?'Video chưa sẵn sàng · Happy New Year':'Kết thúc đếm ngược · Happy New Year');return;}
 previewRun={...previewRun,phase:'video'};previewMessage='Đang mở video thử';video.muted=state.opened;video.volume=Math.max(0,Math.min(1,testCfg.volume/100));video.loop=!!testCfg.loop;video.style.objectFit=testCfg.fit;
 const id=++attempt;video.pause();try{video.currentTime=0;}catch{}video.play().catch(()=>{if(attempt===id&&previewRun.phase==='video')finishPreview('Không phát được video thử');});refresh();
}
function startPreview(){if(!state)return;previewStop();testCfg=currentCfg();testMedia={...state.media};previewRun={phase:'live',target:Date.now()+20000};previewMessage='Đang chạy thử độc lập';refresh();}
function refresh(){
 if(!state)return;const s=state,a=programActive(),p=previewActive(),locked=a||p;
 $('previewStatus').textContent=previewMessage+(s.opened&&p?' · Tắt tiếng':'');
 $('previewPhase').textContent={idle:'STANDBY',live:'TEST',video:'VIDEO',done:'FINISHED'}[previewRun.phase];
 $('previewPhase').classList.toggle('live',p);
 $('phase').textContent=!s.opened?'OFFLINE':({idle:'READY',live:s.run.test?'TEST ON AIR':'LIVE',video:'VIDEO',done:'FINISHED'}[s.run.phase]);
 $('phase').classList.toggle('live',s.opened&&a);
 $('status').textContent=s.run.message;
 $('programRate').textContent=s.opened?'~4 FPS':'OFFLINE';
 if(!s.opened){lastFrame=0;$('programFrame').hidden=true;$('programFrame').removeAttribute('src');$('programEmpty').hidden=false;$('programHint').textContent='Chưa mở màn hình trình chiếu';}
 for(const k of fields)$(k).disabled=locked||busy;
 for(const b of document.querySelectorAll('[data-pick],[data-clear]'))b.disabled=locked||busy;
 $('save').disabled=locked||busy;
 $('open').disabled=a||s.opened||busy;$('close').disabled=!s.opened||busy;
 $('test').disabled=p||busy;$('previewPlay').disabled=p||busy||!ready;$('previewStop').disabled=previewRun.phase==='idle';
 $('programTest').disabled=a||busy||!s.opened;$('start').disabled=a||busy||!s.opened||!s.run.ready;
 $('play').disabled=busy||!s.opened||!s.run.ready||s.run.phase==='video';
 $('stop').disabled=busy||!s.opened;
}
function paint(s){state=s;if(!dirty)syncFields(s);for(const k of ['video','background','logo']){const el=$(k+'Path');el.textContent=s.cfg[k]||({video:'Chưa chọn',background:'Mặc định',logo:'Không có'}[k]);el.title=s.cfg[k]||'';}loadPreview(s);refresh();render();}
function render(){
 const now=Date.now(),n=new Date(now);$('clock').textContent=n.toLocaleTimeString('vi-VN',{hour12:false});$('date').textContent=n.toLocaleDateString('vi-VN');if(!state)return;
 if(previewRun.phase==='live'&&now>=previewRun.target)previewVideo();
 const cfg=testCfg||currentCfg(),media=testMedia||state.media;
 const target=previewRun.phase==='live'?previewRun.target:new Date(cfg.target).getTime();
 presentation.update({cfg,media,run:previewRun},target,!state.opened,now);
 if(state.opened&&(!lastFrame||now-lastFrame>2200)){$('programFrame').hidden=true;$('programEmpty').hidden=false;$('programHint').textContent='Đang nhận hình Program…';}
}
async function action(fn){if(busy||!state)return;busy=true;$('error').textContent='';refresh();try{const s=await fn();if(s)paint(s);}catch(e){$('error').textContent=e.message.replace(/^Error invoking remote method '[^']+': Error: /,'');}finally{busy=false;refresh();}}
async function save(){const s=await studio.configure(form());dirty=false;paint(s);return s;}
for(const k of fields)$(k).addEventListener('input',()=>{dirty=true;$('vol').textContent=$('volume').value+'%';$('beepVol').textContent=$('beepVolume').value+'%';});
$('save').onclick=()=>action(save);
for(const b of document.querySelectorAll('[data-pick]'))b.onclick=()=>action(()=>studio.choose(b.dataset.pick));
for(const b of document.querySelectorAll('[data-clear]'))b.onclick=()=>action(()=>studio.clear(b.dataset.clear));
$('test').onclick=startPreview;$('previewPlay').onclick=()=>{previewStop();previewVideo();};$('previewStop').onclick=()=>previewStop();
for(const [id,cmd] of [['open','open'],['close','close'],['programTest','test'],['start','start'],['play','play'],['stop','stop']])$(id).onclick=()=>action(async()=>{if(dirty&&['open','start','test','play'].includes(cmd)&&!programActive()){if(previewActive())throw Error('Dừng Preview để lưu cấu hình trước khi phát Program.');await save();}return studio.command(cmd);});
window.addEventListener('keydown',e=>{if(e.key==='F10'&&!e.repeat){e.preventDefault();if(!$('play').disabled)$('play').click();}});
studio.onProgramFrame(frame=>{if(!state?.opened)return;lastFrame=Date.now();$('programFrame').src=frame;$('programFrame').hidden=false;$('programEmpty').hidden=true;});
studio.onState(paint);studio.get().then(paint).catch(e=>$('error').textContent=e.message);setInterval(render,50);
