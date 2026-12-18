"use strict";
// Exercise the actual tray callback on a disposable install only.
const {app}=require("electron");
const assert=require("node:assert/strict");
const {id,loginMenu}=require("./login");
app.whenReady().then(()=>{
  const path=require("node:path").join(process.env.LOCALAPPDATA,"Programs","HamamWallpaper","HamamWallpaper.exe");
  assert.equal(process.env.HAMAM_TEST_TEMP_INSTALL,"yes");
  assert.ok(require("node:fs").existsSync(path));
  app.setAppUserModelId(id);
  const menu=()=>loginMenu(app,()=>{},path);
  const before=process.argv[2]==="on";
  assert.equal(menu().checked,before);
  menu().click({checked:!before});
  assert.equal(menu().checked,!before);
  console.log("PASS login menu",before,"->",!before);
  app.quit();
}).catch(e=>{console.error(e);app.exit(1)});
