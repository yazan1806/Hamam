const {app,BrowserWindow}=require('electron');
app.whenReady().then(async()=>{
 const w=new BrowserWindow({show:false,frame:false,width:2048,height:1152,enableLargerThanScreen:true});
 await w.loadFile('index.html');
 console.log(await w.webContents.executeJavaScript(`(()=>{
 setup({roof:'Zamalek',floor:1104,layout:{px:2560,py:1440,width:2048,height:1152,full:3640,top:335,bottom:1585},tower:true,count:24,icons:true,iconPoints:[[210,130,1],[350,130,2],[490,130,3],[630,130,4]]});
 huntAfter=Infinity;
 const bird=birds[24], other=birds[25], ox=other.x;
 function moveFolder(x,y){cfg.iconPoints[0]=[x,y,1,0];syncFolders(cfg);if(birds[24]!==bird)throw Error('identity')}
 function advance(n){while(n--){now+=.05;clockBeat+=.1;update(.05);draw(now)}}
 function verify(){if(bird.mode!=='rest'||bird.x!==bird.home.x||bird.y!==bird.home.y)throw Error('landing')}
 moveFolder(560,165);advance(3);
 if(bird.mode!=='return'||bird.x===bird.home.x||other.x!==ox)throw Error('flight');
 moveFolder(880,309);advance(40);verify();
 moveFolder(240,21);advance(40);verify();
 hoverStart=clockBeat;advance(15);moveFolder(2800,-120);
 if(bird.mode!=='dance')throw Error('dance interrupted');
 advance(420);verify();
 moveFolder(560,1320);advance(40);verify();
 return 'PASS: flight, retarget, top, dance, portrait, bottom';
 })()`));app.quit()
}).catch(e=>{console.error(e);app.exit(1)});
