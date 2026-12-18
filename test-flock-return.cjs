const {app,BrowserWindow}=require('electron');
app.whenReady().then(async()=>{
 const w=new BrowserWindow({show:false,frame:false,width:2048,height:1152,enableLargerThanScreen:true});
 await w.loadFile('index.html');
 console.log(await w.webContents.executeJavaScript(`(()=>{
 setup({roof:'Zamalek',floor:1104,layout:{px:2560,py:1440,width:2048,height:1152,full:3640,top:335,bottom:1585},tower:true,count:24,icons:true,iconPoints:[[210,130,1],[350,130,2],[490,130,3],[630,130,4]]});
 huntAfter=Infinity;
 let bad=0,miss=0;
 for(let j=0;j<20;j++){
 hoverStart=clockBeat;
 for(let i=0;i<420;i++){
 now+=.05;clockBeat+=.1;update(.05);
 if(birds.some(b=>!Number.isFinite(b.x+b.y)))bad++;
 if(i%40===0)draw(now);
 }
 if(birds.length!==28||birds.some(b=>b.mode!=='rest'||b.x!==b.home.x||b.y!==b.home.y))miss++;
 }
 for(const s of sprites)s.getContext('2d').clearRect(0,0,32,32);
 now+=6;update(.05);draw(now);
 const blank=sprites.filter(s=>!s.getContext('2d').getImageData(0,0,32,32).data.some(Boolean)).length;
 if(bad||miss||blank||birds.length!==28)throw Error(JSON.stringify({bad,miss,blank,n:birds.length}));
 return "PASS 20 dances and sprite recovery";
 })()`));app.quit()
}).catch(e=>{console.error(e);app.exit(1)});
