const { app, BrowserWindow } = require("electron");
app
  .whenReady()
  .then(async () => {
    const w = new BrowserWindow({
      show: false,
      width: 1040,
      height: 550,
      webPreferences: { backgroundThrottling: false },
    });
    await w.loadFile("index.html");
    for (const [width, height, full, top, bottom] of [
      [1280, 720, 1280, 0, 720],
      [720, 1280, 720, 0, 1280],
      [2560, 1440, 3640, 335, 1585],
    ]) {
      await w.webContents
        .executeJavaScript(
          `(()=>{
 const layout={width:${width},height:${height},full:${full},top:${top},bottom:${bottom},px:${width},py:${height}};
 for(const wallpaper of ["Koi","Living pond"]){
 setup({layout,pondId:'render-test',floor:layout.height,portrait:"Neighbourhood",count:16,tower:true,roof:"Zamalek",light:"Day",weather:"Clear",wallpaper,fishCount:16,puffer:true});
 tick();clearTimeout(timer);
 if(pondCanvas.hidden||pondCanvas.width!==spanW||pondCanvas.height!==spanH)throw Error("layout");
 pondScene.feed(now);
 for(let i=0;i<60;i++){
 now+=.04;pondScene.mouse(i*4,50,now);
 pondScene.frame(now,.04,16,true,i<20?null:i*1.1)
 }
 if(!pondCanvas.getContext("2d").getImageData(spanW-2,spanH-2,1,1).data[3])throw Error("empty pond");
 if(sky.width>1||live.width>1)throw Error("hidden buffers");
 }
 const preview=layout.top&&processPreview?pondCanvas.toDataURL():null;
 setup({...cfg,eco:true,light:"Night",weather:"Rain"});
 tick();clearTimeout(timer);
 if(W!==Math.round(layout.width/4))throw Error("resolution");
 setup({...cfg,wallpaper:"Rooftops"});tick();clearTimeout(timer);
 if(!pondCanvas.hidden||birds.length!==16)throw Error("switch back");
 return preview;
 })()`.replace("processPreview", String(!!process.env.KOI_PREVIEW)),
        )
        .then((data) => {
          if (data)
            require("fs").writeFileSync(
              "dist/koi-check.png",
              Buffer.from(data.split(",")[1], "base64"),
            );
        });
      console.log("Pond OK", width, height, full);
    }
    const { screen } = require("electron");
    const { plan } = require("./displays");
    const monitors = screen
      .getAllDisplays()
      .map((d) => ({ ...d, rect: screen.dipToScreenRect(null, d.bounds) }));
    for (const surface of plan(
      monitors,
      screen.getPrimaryDisplay().id,
      "auto",
    )) {
      const layout = surface.layout;
      await w.webContents.executeJavaScript(`(()=>{
        const layout=${JSON.stringify(layout)};
        const pondId="test-"+Date.now(),key="garden-1-"+pondId;
        const options={...cfg,layout,eco:true,pondId,wallpaper:"Living pond",light:"Night",weather:"Rain"};
        setup(options);tick();clearTimeout(timer);
        const api=gardenLife({config:()=>options,w:spanW,h:spanH,split:W,top:skyTop,depth:H,ripple:()=>{}});
        const f={x:W/2,y:H/2+skyTop,i:0,angle:0};
        api.eat(f);
        const saved=JSON.parse(localStorage.getItem(key));
        if(saved.fish[0].meals!==1||saved.fish[0].bond!==6)throw Error("feeding");
        for(let i=0;i<17;i++)api.motion(f.x+35*cos(i*pi/8),f.y+35*sin(i*pi/8),i*.11);
        const p={x:f.x+20,y:f.y,t:1.8};
        if(api.steer(f,[f],p,1.9,.05,null)[2]!==4)throw Error("circle");
        for(let i=0;i<7;i++)api.motion(f.x+(i%2)*55,f.y,2+i*.11);
        if(api.steer(f,[f],p,2.8,.05,null)[1]!==85)throw Error("shake");
        for(let i=0;i<40;i++){
          now+=.08;pondScene.mouse(W*.5+(spanW-W*.55)*i/40,skyTop+H*.5,now);
          pondScene.frame(now,.08,24,true,null);
        }
        const g=pondCanvas.getContext("2d");
        for(const [x,y] of [[W/2,skyTop+H/2],[spanW-5,5],[spanW-5,spanH-5]]){
          const rgb=g.getImageData(x,y,1,1).data;
          if(rgb[0]+rgb[1]+rgb[2]===0)throw Error("Blank display");
        }
        pondScene.dispose();localStorage.removeItem(key);
      })()`);
      console.log(
        "Detected display test, pond gestures and feeding OK",
        layout,
      );
    }
    await w.loadFile("pond-game.html");
    await w.webContents.executeJavaScript(
      'onclick();loop(400);if(phase!=="play"||!shoal.length)throw Error("game")',
    );
    console.log("Game OK");
    app.quit();
  })
  .catch((e) => {
    console.error(e);
    app.exit(1);
  });
