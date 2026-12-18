"use strict";
const fs=require("node:fs"),path=require("node:path"),os=require("node:os");
const {execFileSync}=require("node:child_process");
const crypto=require("node:crypto");
async function build(){
 const {packager}=await import("@electron/packager");
 const arch=process.argv[2]||"x64";
 if(!["x64","arm64"].includes(arch))throw Error("Choose x64 or arm64");
 const stage=fs.mkdtempSync(path.join(os.tmpdir(),"hamam-build-"));
 const out=path.resolve("dist");
 try{
  for(const name of ["updater.js","apply-update.ps1","update-public.pem","boot.js","desktop.js","displays.js","environment.js","garden.js","pond-name.html","pond-name.js","pond-name-preload.js","koi.js","pond-game.html","pond-game.js","flock.js","index.html","life.js","location.html","location.js","location-preload.js","location-ui.js","login.js","main.js","music.js","neighbourhood.js","package.json","pigeon.ico","power.js","preload.js","scene.js","world.js"])
   fs.copyFileSync(name,path.join(stage,name));
  const [folder]=await packager({dir:stage,out,arch,platform:"win32",name:"HamamWallpaper",win32metadata:{ProductName:"Hamam",FileDescription:"Hamam live wallpaper"},icon:path.resolve("pigeon.ico"),overwrite:true,prune:false,asar:true,electronVersion:require("electron/package.json").version});
  for(const name of ["PRIVACY.md","CODE_SIGNING.md"])
    fs.copyFileSync(name,path.join(folder,name));
  fs.copyFileSync("LICENSE",path.join(folder,"LICENSE-Hamam.txt"));
  const archive=path.join(out,"Hamam-win-"+arch+".zip");
  execFileSync("tar.exe",["-a","-cf",archive,"-C",folder,"."]);
  const hash=crypto.createHash("sha256").update(fs.readFileSync(archive)).digest("hex");
  fs.writeFileSync(archive+".sha256",hash+"  "+path.basename(archive)+"\n");
  console.log(archive,hash);
 } finally {fs.rmSync(stage,{recursive:true,force:true});}
}
build().catch(e=>{console.error(e);process.exitCode=1});
