const {contextBridge,ipcRenderer}=require("electron");
contextBridge.exposeInMainWorld("weather",{
  locate:()=>ipcRenderer.invoke("location","detect"),
  search:q=>ipcRenderer.invoke("location","search",q),
  choose:i=>ipcRenderer.invoke("location","choose",i),
  offline:()=>ipcRenderer.invoke("location","offline")
});
