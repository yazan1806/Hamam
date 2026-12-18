const {app,BrowserWindow}=require("electron");
const fs=require("node:fs");
app.whenReady().then(async()=>{
 const w=new BrowserWindow({show:false});
 await w.loadFile("index.html");
 const png=await w.webContents.executeJavaScript(`(()=>{
 setup({layout:{width:2048,height:1152,px:2560,py:1440,full:3640,top:335,bottom:1585},floor:1104,portrait:"Neighbourhood",count:24,tower:true,roof:"Zamalek",light:"Sunset",weather:"Clear"});
 now=2;draw(now);
 const out=document.createElement("canvas");out.width=spanW*2;out.height=H*2;
 const ctx=out.getContext("2d");ctx.imageSmoothingEnabled=false;ctx.scale(2,2);
 for(const canvas of [sky,live])ctx.drawImage(canvas,0,-skyTop);
 return out.toDataURL().split(",")[1];
 })()`);
 fs.writeFileSync("preview.png",Buffer.from(png,"base64"));
 app.quit();
}).catch(e=>{console.error(e);app.exit(1)});
