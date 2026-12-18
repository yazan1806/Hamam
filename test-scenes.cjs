const {app,BrowserWindow}=require("electron");
const {plan}=require("./displays");
app.whenReady().then(async()=>{
 const w=new BrowserWindow({show:false,webPreferences:{backgroundThrottling:false}});
 await w.loadFile("index.html");
 for(const [width,height,scaleFactor] of [[1280,720,1],[1080,1920,1.5],[768,1366,1.5],[3440,1440,1],[3840,2160,2],[1024,768,1.25]]){
  const bounds={x:0,y:0,width:width/scaleFactor,height:height/scaleFactor};
  const [surface]=plan([{bounds,workArea:bounds,scaleFactor,rect:{x:0,y:0,width,height},id:1}],1);
  await w.webContents.executeJavaScript(`(()=>{
   const {layout,floor}=${JSON.stringify(surface)};
   setup({layout,floor,portrait:"Neighbourhood",count:32,tower:true,roof:"Zamalek",light:"Local clock",weather:"Rain"});
   if(birds.length!==32||birds.some(b=>!(b.x>0&&b.x<W&&b.y>0&&b.y<H)))throw Error("bad perch");
   demo=true;demoStart=now;
   for(let j=0;j<200;j++){now+=.1;update(.1);if(j%20===0)draw(now);}
   demo=false;
   for(let j=0;j<60;j++){now+=.1;update(.1);}
   draw(now);if(birds.some(b=>!Number.isFinite(b.x+b.y)))throw Error("bad flight");
  })()`);
  console.log("PASS",width,height,scaleFactor);
 }
 app.quit();
}).catch(e=>{console.error(e);app.exit(1)});
