"use strict";
const {app,dialog}=require("electron");
if(process.platform!=="win32" || !app.requestSingleInstanceLock())app.quit();
else app.whenReady().then(()=>require("./main")(app.getVersion())).catch(error=>{
  dialog.showErrorBox("Hamam could not start",error.message);
  app.quit();
});
