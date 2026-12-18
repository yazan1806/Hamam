"use strict";
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const {pipeline} = require("node:stream/promises");
const {Transform} = require("node:stream");

const feed = "https://github.com/yazan1806/Hamam/releases";
const publicKey = fs.readFileSync(path.join(__dirname,"update-public.pem"));
function parts(v) {
  if(typeof v!=="string" || !/^(0|[1-9]\d{0,5})(\.(0|[1-9]\d{0,5})){2}$/.test(v))
    throw Error("Invalid stable version");
  return v.split(".").map(Number);
}
function selectUpdate(envelope, current, arch, key=publicKey) {
  const bytes=Buffer.from(envelope.payload,"base64");
  if(!crypto.verify("sha256",bytes,{key,dsaEncoding:"ieee-p1363"},Buffer.from(envelope.signature,"base64")))
    throw Error("Update signature rejected");
  const release=JSON.parse(bytes.toString("utf8"));
  if(release.app!=="com.hamam.wallpaper" || !["x64","arm64"].includes(arch))
    throw Error("Unexpected application or CPU");
  const next=parts(release.version), before=parts(current);
  const index=next.findIndex((v,i)=>v!==before[i]);
  if(index<0 || next[index]<before[index])return null;
  const asset=release[arch];
  if(!asset || !Number.isSafeInteger(asset.size) || asset.size<1 || asset.size>536870912 ||
      typeof asset.sha256!=="string" || !/^[a-f0-9]{64}$/i.test(asset.sha256))throw Error("Invalid asset");
  return {version:release.version,arch,size:asset.size,digest:asset.sha256.toLowerCase(),
    url:feed+"/download/v"+release.version+"/Hamam-win-"+arch+".zip"};
}
async function request(url,signal) {
  const res=await fetch(url,{signal,cache:"no-store"});
  if(!res.ok || !res.url.startsWith("https://"))throw Error("Update service unavailable");
  return res;
}
async function latest(current,arch,signal) {
  const response=await request(feed+"/latest/download/updates.json",signal);
  let body="";
  for await (const chunk of response.body) {
    body+=Buffer.from(chunk).toString("ascii");
    if(body.length>16384)throw Error("Oversized update manifest");
  }
  return selectUpdate(JSON.parse(body),current,arch);
}
async function download(body,file,update,signal) {
  let total=0;
  const hash=crypto.createHash("sha256");
  const check=new Transform({transform(chunk,_,done){
    total+=chunk.length;
    if(total>update.size)return done(Error("Oversized download"));
    hash.update(chunk);
    done(null,chunk);
  }});
  await pipeline(body,check,fs.createWriteStream(file,{flags:"wx"}),{signal});
  if(total!==update.size || hash.digest("hex")!==update.digest)throw Error("Corrupt download");
}
function startWorker(app,dir,update) {
  const helper=path.join(dir,"apply-update.ps1");
  fs.copyFileSync(path.join(__dirname,"apply-update.ps1"),helper);
  const ps=path.join(process.env.SystemRoot,"System32","WindowsPowerShell","v1.0","powershell.exe");
  process.chdir(process.env.TEMP);
  app.relaunch({execPath:ps,args:["-WindowStyle","Hidden","-NoProfile","-NonInteractive",
    "-ExecutionPolicy","RemoteSigned","-File",helper,"-Digest",update.digest,
    "-Version",update.version,"-Architecture",update.arch,"-Automatic"]});
}
function controller(app,settings,save,refresh,blocked,log){
  const root=path.join(process.env.LOCALAPPDATA,"Programs");
  const expected=path.join(root,"HamamWallpaper","HamamWallpaper.exe");
  if(!app.isPackaged || process.execPath.toLowerCase()!==expected.toLowerCase() ||
      !fs.existsSync(path.join(path.dirname(expected),".hamam-install")))return null;
  let busy=false, quitting=false, status="Check for updates", cancel;
  const retryFile=path.join(path.dirname(expected),".last-update-attempt");
  function show(label){status=label;if(!quitting)refresh();}
  app.on("before-quit",()=>{quitting=true;cancel?.abort();});
  async function check(manual=false){
    if(busy || quitting || (!manual && (!settings.autoUpdate || blocked())))return;
    // A failed handoff returns to this installation. Avoid a restart loop.
    if(!manual && fs.existsSync(retryFile) && Date.now()-fs.statSync(retryFile).mtimeMs<3600000){
      show("Last update did not finish · Retry");
      return;
    }
    busy=true;
    cancel=new AbortController();
    const allowed=()=>!quitting && !cancel.signal.aborted && (manual || settings.autoUpdate) && !blocked();
    let dir;
    try{
      show("Checking for updates…");
      const update=await latest(app.getVersion(),process.arch,AbortSignal.any([cancel.signal,AbortSignal.timeout(30000)]));
      if(!update){show("Up to date · Check again");return;}
      if(!allowed()){show("Check again when setup is closed");return;}
      show("Downloading "+update.version+"…");
      dir=fs.mkdtempSync(path.join(root,"Hamam-update-"));
      const signal=AbortSignal.any([cancel.signal,AbortSignal.timeout(600000)]);
      const res=await request(update.url,signal);
      await download(res.body,path.join(dir,"package.zip"),update,signal);
      show("Preparing "+update.version+"…");
      if(!allowed()){show("Check for updates");return;}
      fs.writeFileSync(retryFile,update.version);
      startWorker(app,dir,update);
      dir=null; // Worker takes ownership after successful staging.
      quitting=true;
      app.quit();
    }catch(error){
      log("Update: "+error.message.slice(0,100));
      show(cancel.signal.aborted?"Check for updates":"Update unavailable · Retry");
    }finally{
      if(dir && path.dirname(dir)===root && !fs.existsSync(path.join(dir,"previous")))
        try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:3});}catch{log("Update staging cleanup deferred");}
      busy=false;cancel=null;
      if(!quitting)refresh();
    }
  }
  setTimeout(()=>check(),60000).unref();
  setInterval(()=>check(),6*60*60*1000).unref();
  return ()=>({label:"Updates",submenu:[
    {label:"Automatic updates",type:"checkbox",checked:settings.autoUpdate,click:item=>{
      settings.autoUpdate=item.checked;save();
      if(!item.checked)cancel?.abort();
      refresh();
      if(item.checked)check();
    }},
    {label:status,enabled:!busy,click:()=>check(true)}
  ]});
}
module.exports={selectUpdate,download,latest,controller};
