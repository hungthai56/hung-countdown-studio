const $=id=>document.getElementById(id);
let state=null,dirty=false,busy=false;
const fields=['target','monitor','title','year','brand','subtitle','volume','fit','loop'];
function form(){return Object.fromEntries(fields.map(k=>[k,k==='loop'?$(k).checked:$(k).value]));}
function syncFields(s){const c=s.cfg;const key=s.monitors.map(d=>d.id+':'+d.name+':'+d.width+':'+d.height).join('|');
 if($('monitor').dataset.key!==key){$('monitor').replaceChildren(...s.monitors.map(d=>{let o=document.createElement('option');o.value=d.id;o.textContent=d.name+' · '+d.width+'×'+d.height+(d.primary?' (chính)':'');return o;}));$('monitor').dataset.key=key;}
 for(const k of fields){if(k==='loop')$(k).checked=c[k];else $(k).value=c[k];}
 $('vol').textContent=c.volume+'%';
}
function active(){return ['live','video'].includes(state?.run.phase);}
function paint(s){state=s;if(!dirty)syncFields(s);
 for(const k of ['video','background','logo']){const p=$(k+'Path');p.textContent=s.cfg[k]||({video:'Chưa chọn',background:'Mặc định',logo:'Không có'}[k]);p.title=s.cfg[k]||'';}
 $('status').textContent=s.run.message;
 $('phase').textContent={idle:'STANDBY',live:s.run.test?'TEST':'LIVE',video:'VIDEO',done:'FINISHED'}[s.run.phase];
 $('phase').classList.toggle('live',active());
 const a=active();for(const k of fields)$(k).disabled=a;
 for(const b of document.querySelectorAll('[data-pick],[data-clear]'))b.disabled=a||busy;
 $('save').disabled=a||busy;$('open').disabled=s.opened||busy;$('close').disabled=!s.opened||busy;
 $('test').disabled=a||busy||!s.opened||!s.run.ready;$('start').disabled=$('test').disabled;
 $('play').disabled=busy||!s.opened||!s.run.ready||['video','done'].includes(s.run.phase);
 $('stop').disabled=busy||!s.opened;
 render();
}
function time(s){return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':');}
function render(){const n=new Date();$('clock').textContent=n.toLocaleTimeString('vi-VN',{hour12:false});$('date').textContent=n.toLocaleDateString('vi-VN');if(!state)return;const {run,cfg,media}=state;
 const target=run.phase==='live'?run.target:new Date(dirty?$('target').value:cfg.target).getTime();const sec=Number.isFinite(target)?Math.max(0,Math.ceil((target-n.getTime())/1000)):0;
 const final=run.phase==='live'&&sec<=15&&sec>0;const done=['video','done'].includes(run.phase);
 $('preview').classList.toggle('final',final);$('preview').classList.toggle('finished',done);
 $('previewBrand').textContent=cfg.brand;$('previewTitle').textContent=done?'HAPPY NEW YEAR':cfg.title;$('previewYear').textContent=cfg.year;
 $('previewTime').textContent=done?(run.phase==='video'?'VIDEO':''):final?String(sec):time(sec);$('previewSub').textContent=cfg.subtitle;
 $('preview').style.backgroundImage=media.background?'linear-gradient(#0002,#0005),url("'+media.background+'")':'';
 const l=$('previewLogo');if(media.logo){if(l.getAttribute('src')!==media.logo)l.src=media.logo;l.hidden=false;}else{l.hidden=true;l.removeAttribute('src');}
}
async function action(fn){if(busy)return;busy=true;$('error').textContent='';if(state)paint(state);try{const s=await fn();if(s)paint(s);}catch(e){$('error').textContent=e.message.replace(/^Error invoking remote method '[^']+': Error: /,'');}finally{busy=false;if(state)paint(state);}}
async function save(){const s=await studio.configure(form());dirty=false;paint(s);return s;}
for(const k of fields)$(k).addEventListener('input',()=>{dirty=true;$('vol').textContent=$('volume').value+'%';});
$('save').onclick=()=>action(save);
for(const b of document.querySelectorAll('[data-pick]'))b.onclick=()=>action(()=>studio.choose(b.dataset.pick));
for(const b of document.querySelectorAll('[data-clear]'))b.onclick=()=>action(()=>studio.clear(b.dataset.clear));
for(const cmd of ['open','close','test','start','play','stop'])$(cmd).onclick=()=>action(async()=>{if(dirty&&['open','start','test'].includes(cmd))await save();return studio.command(cmd);});
window.addEventListener('keydown',e=>{if(e.key==='F10'&&!e.repeat){e.preventDefault();if(!$('play').disabled)$('play').click();}});
studio.onState(paint);studio.get().then(paint).catch(e=>$('error').textContent=e.message);setInterval(render,80);
