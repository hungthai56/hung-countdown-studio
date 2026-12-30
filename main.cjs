const {app,BrowserWindow,ipcMain,screen,dialog,powerSaveBlocker}=require('electron');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {secondsLeft}=require('./countdown.cjs');
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
let control=null,output=null,blocker=null,timer=null,previewReady=false,monitorTimer=null,capturing=false;
function hasOutput(){return !!output&&!output.isDestroyed();}
function mediaReady(){return hasOutput()?run.ready:previewReady;}
function idleMessage(){if(!cfg.video)return 'Có thể chạy thử không cần video.';return mediaReady()?'Video sẵn sàng. Có thể chạy thử.':'Đang nạp video…';}
let cfg={target:'2027-01-01T00:00:00',title:'COUNTDOWN TO',brand:'GOLDEN LOTUS GRAND',year:'2027',subtitle:'GOODBYE 2026 · CHEERS TO 2027',video:'',background:'',logo:'',volume:100,beepEnabled:true,beepVolume:75,fit:'contain',loop:false,monitor:''};
let run={phase:'idle',target:0,test:false,ready:false,message:'Có thể chạy thử ngay trong khung xem trước.'};
const configPath=()=>path.join(app.getPath('userData'),'settings.json');
const allowed={video:['.mp4','.webm','.m4v','.mov'],background:['.jpg','.jpeg','.png','.webp'],logo:['.png','.jpg','.jpeg','.webp']};
function validFile(p,k){try{return typeof p==='string'&&allowed[k].includes(path.extname(p).toLowerCase())&&fs.statSync(p).isFile();}catch{return false;}}
function url(p,k){return validFile(p,k)?pathToFileURL(p).href:'';}
function monitors(){return screen.getAllDisplays().map(d=>({id:String(d.id),name:d.label||'Màn hình '+d.id,primary:d.id===screen.getPrimaryDisplay().id,width:d.size.width,height:d.size.height}));}
function snapshot(){return {cfg:{...cfg},run:{...run},opened:hasOutput(),previewReady,mediaReady:mediaReady(),monitors:monitors(),media:{video:url(cfg.video,'video'),background:url(cfg.background,'background'),logo:url(cfg.logo,'logo')}};}
function send(){for(const w of [control,output])if(w&&!w.isDestroyed()&&!w.webContents.isDestroyed())w.webContents.send('state',snapshot());}
async function captureProgram(){
 const w=output,c=control;if(capturing||!w||w.isDestroyed()||!c||c.isDestroyed()||!w.isVisible()||c.isMinimized())return;
 capturing=true;try{const img=await w.webContents.capturePage();if(output!==w||control!==c||w.isDestroyed()||c.isDestroyed()||img.isEmpty())return;const frame=img.resize({width:Math.min(640,img.getSize().width),quality:'good'}).toJPEG(72);c.webContents.send('program-frame','data:image/jpeg;base64,'+frame.toString('base64'));}catch{}finally{capturing=false;}
}
function save(){fs.writeFileSync(configPath(),JSON.stringify(cfg,null,2));}
function active(){return run.phase==='live'||run.phase==='video';}
function preventSleep(){if(blocker===null)blocker=powerSaveBlocker.start('prevent-display-sleep');}
function releaseSleep(){if(blocker!==null){if(powerSaveBlocker.isStarted(blocker))powerSaveBlocker.stop(blocker);blocker=null;}}
function stop(message='Đã dừng. Sẵn sàng chạy lại.'){run={...run,phase:'idle',target:0,test:false,message};send();}
function play(){if(run.phase==='video')return;if(!validFile(cfg.video,'video')||!mediaReady()){run={...run,phase:'done',message:cfg.video?'Video chưa sẵn sàng. Hiển thị lời chúc dự phòng.':'Đã kết thúc đếm ngược.'};send();return;}run={...run,phase:'video',message:'Đang kích hoạt video.'};send();}
function winOptions(){return {backgroundColor:'#090f1d',webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,backgroundThrottling:false}};}
function secure(w){w.webContents.setWindowOpenHandler(()=>({action:'deny'}));w.webContents.on('will-navigate',e=>e.preventDefault());}
function createControl(){control=new BrowserWindow({...winOptions(),width:1400,height:900,minWidth:900,minHeight:680,autoHideMenuBar:true,title:'Hung Countdown Studio'});secure(control);control.loadFile('control.html');control.on('closed',()=>{control=null;if(output&&!output.isDestroyed())output.close();app.quit();});}
function openOutput(){
 if(active())throw Error('Dừng phiên chạy thử trước khi mở màn hình.');
 if(output&&!output.isDestroyed()){output.focus();return;}
 const all=screen.getAllDisplays();const d=all.find(x=>String(x.id)===cfg.monitor)||all.find(x=>x.id!==screen.getPrimaryDisplay().id)||screen.getPrimaryDisplay();
 run={phase:'idle',target:0,test:false,ready:false,message:cfg.video?'Đang nạp video trên màn hình trình chiếu…':'Màn hình đã mở. Có thể chạy thử không cần video.'};
 const w=new BrowserWindow({...winOptions(),...d.bounds,show:false,frame:false,skipTaskbar:true,resizable:false,fullscreenable:true,alwaysOnTop:true,focusable:true,title:'Countdown Output'});
 output=w;secure(w);preventSleep();
 w.once('ready-to-show',()=>{if(w.isDestroyed())return;w.setBounds(d.bounds);w.setFullScreen(true);w.show();if(d.id!==screen.getPrimaryDisplay().id&&control&&!control.isDestroyed())control.focus();});
 w.webContents.on('before-input-event',(e,input)=>{if(input.type!=='keyDown'||input.isAutoRepeat)return;if(input.key==='Escape'){e.preventDefault();w.close();}else if(input.key==='F10'&&run.ready){e.preventDefault();play();}});
 w.webContents.on('render-process-gone',()=>{if(!w.isDestroyed())w.close();});
 w.on('closed',()=>{if(output!==w)return;output=null;releaseSleep();run={phase:'idle',target:0,test:false,ready:false,message:'Màn hình ngoài đã đóng. '+idleMessage()};send();});
 w.loadFile('display.html').catch(()=>{if(!w.isDestroyed())w.close();});send();
}
function checkControl(e){if(!control||e.sender!==control.webContents)throw Error('Không được phép.');}
function register(){
 ipcMain.handle('get-state',e=>{if(e.sender!==control?.webContents&&e.sender!==output?.webContents)throw Error('Denied');return snapshot();});
 ipcMain.handle('choose',async(e,k)=>{checkControl(e);if(active()||!allowed[k])return snapshot();const r=await dialog.showOpenDialog(control,{properties:['openFile'],filters:[{name:k==='video'?'Video':'Hình ảnh',extensions:allowed[k].map(x=>x.slice(1))}]});if(!r.canceled&&validFile(r.filePaths[0],k)){if(k==='video'&&cfg.video!==r.filePaths[0]){run.ready=false;previewReady=false;run.message='Đang nạp video…';}cfg[k]=r.filePaths[0];save();send();}return snapshot();});
 ipcMain.handle('configure',(e,p)=>{checkControl(e);if(active())throw Error('Dừng chương trình trước khi thay đổi cài đặt.');
 const target=new Date(p.target).getTime();if(!Number.isFinite(target))throw Error('Ngày giờ không hợp lệ.');
 const oldMonitor=cfg.monitor;
 for(const k of ['target','title','brand','year','subtitle'])if(typeof p[k]==='string')cfg[k]=p[k].slice(0,200);
 cfg.volume=Math.max(0,Math.min(100,Number(p.volume)||0));cfg.fit=p.fit==='cover'?'cover':'contain';cfg.loop=!!p.loop;cfg.beepEnabled=p.beepEnabled!==false;cfg.beepVolume=Number.isFinite(Number(p.beepVolume))?Math.max(0,Math.min(100,Number(p.beepVolume))):75;
 if(monitors().some(d=>d.id===String(p.monitor)))cfg.monitor=String(p.monitor);
 if(oldMonitor!==cfg.monitor&&output&&!output.isDestroyed())output.close();
 save();send();return snapshot();});
 ipcMain.handle('clear-media',(e,k)=>{checkControl(e);if(active()||!allowed[k])return snapshot();cfg[k]='';if(k==='video'){run.ready=false;previewReady=false;run.message='Có thể chạy thử không cần video.';}save();send();return snapshot();});
 ipcMain.handle('command',(e,cmd)=>{checkControl(e);switch(cmd){
 case 'open':openOutput();break;
 case 'close':if(output&&!output.isDestroyed())output.close();break;
 case 'stop':stop();break;
 case 'play':if(!hasOutput())throw Error('Mở màn hình Program trước.');if(!mediaReady()||!validFile(cfg.video,'video'))throw Error('Hãy chọn video và chờ báo sẵn sàng.');play();break;
 case 'start':case 'test':{
 if(active())throw Error('Chương trình đang chạy.');
 if(!hasOutput())throw Error('Mở màn hình Program trước.');
 if(cmd==='start'&&(!hasOutput()||!run.ready||!validFile(cfg.video,'video')))throw Error('Để phát chính thức, hãy mở màn hình và chờ Video sẵn sàng.');
 const target=cmd==='test'?Date.now()+20000:new Date(cfg.target).getTime();
 if(!Number.isFinite(target)||target<=Date.now())throw Error('Thời điểm kết thúc phải ở tương lai.');
 run={...run,phase:'live',target,test:cmd==='test',message:cmd==='test'?(hasOutput()?'Đang chạy thử trên màn hình ngoài.':'Đang chạy thử trong khung xem trước.'):'ĐANG PHÁT TRỰC TIẾP'};send();break;}
 default:throw Error('Lệnh không hợp lệ.');
 }return snapshot();});
 ipcMain.on('media-status',(e,status)=>{
 const fromPreview=e.sender===control?.webContents,fromOutput=e.sender===output?.webContents;
 if((!fromPreview&&!fromOutput)||!status||!status.url||status.url!==url(cfg.video,'video'))return;
 const authoritative=hasOutput()?fromOutput:fromPreview;
 if(['ready','loading','error'].includes(status.type)){
  if(fromPreview)previewReady=status.type==='ready';else run.ready=status.type==='ready';
 }
 if(authoritative){
  if(status.type==='ready'&&run.phase==='idle')run.message=idleMessage();
  if(status.type==='loading'&&run.phase==='idle')run.message='Đang nạp video…';
  if(status.type==='playing'&&run.phase==='video')run.message='Đang phát video.';
  if(status.type==='ended'&&run.phase==='video'){run.phase='done';run.message='Video đã kết thúc.';}
  if(status.type==='error'){if(run.phase==='video')run.phase='done';run.message='Không thể phát video. Hãy thử MP4 H.264 + AAC.';}
 }
 send();
 });
}
if(!app.requestSingleInstanceLock())app.quit();else{
 app.on('second-instance',()=>{if(control){if(control.isMinimized())control.restore();control.focus();}});
 app.whenReady().then(()=>{try{cfg={...cfg,...JSON.parse(fs.readFileSync(configPath(),'utf8'))};}catch{}
 if(!monitors().some(d=>d.id===cfg.monitor))cfg.monitor=(monitors().find(d=>!d.primary)||monitors()[0]).id;
 register();createControl();monitorTimer=setInterval(captureProgram,250);timer=setInterval(()=>{if(run.phase==='live'&&secondsLeft(run.target)===0)play();},25);
 screen.on('display-added',send);screen.on('display-removed',()=>{if(output&&!output.isDestroyed())output.close();send();});
 });
 app.on('before-quit',()=>{clearInterval(timer);clearInterval(monitorTimer);releaseSleep();});
 app.on('window-all-closed',()=>app.quit());
}
