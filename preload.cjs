const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('studio',{
 get:()=>ipcRenderer.invoke('get-state'),
 onState:fn=>{ipcRenderer.on('state',(_e,s)=>fn(s));},
 onProgramFrame:fn=>{ipcRenderer.on('program-frame',(_e,s)=>fn(s));},
 choose:k=>ipcRenderer.invoke('choose',k),
 clear:k=>ipcRenderer.invoke('clear-media',k),
 configure:p=>ipcRenderer.invoke('configure',p),
 command:c=>ipcRenderer.invoke('command',c),
 report:s=>ipcRenderer.send('media-status',s)
});
