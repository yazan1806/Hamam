"use strict";
const {app, BrowserWindow, ipcMain} = require("electron");
const assert = require("node:assert/strict");
const path = require("node:path");
app.whenReady().then(async()=>{
  const window = new BrowserWindow({show:false,webPreferences:{
    sandbox:true,contextIsolation:true,nodeIntegration:false,
    preload:path.join(__dirname,"location-preload.js")
  }});
  let chosen = null;
  ipcMain.handle("location",(_event,action,value)=>{
    if(action==="detect")return [];
    if(action==="search" && value==="Paris")return ["Paris, France","Paris, Texas, United States"];
    if(action==="choose")chosen=value;
    return null;
  });
  await window.loadFile("location.html");
  const label = await window.webContents.executeJavaScript(`(async()=>{
    await run(true);
    if(!get("#msg").textContent.includes("enter your city"))throw Error("Missing fallback");
    get("input").value="Paris";
    await run(false);
    const button=get("#results").children[1];
    await weather.choose(1);
    return button.textContent;
  })()`);
  assert.equal(chosen,1);
  assert.match(label,/Texas/);
  console.log("PASS denied location and manual city selection");
  app.quit();
}).catch(e=>{console.error(e);app.exit(1)});
