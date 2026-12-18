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
 setup({layout,floor:layout.height,portrait:"Neighbourhood",count:16,tower:true,roof:"Zamalek",light:"Day",weather:"Clear",wallpaper:"Koi",fishCount:16,puffer:true});
 tick();clearTimeout(timer);
 if(pondCanvas.hidden||pondCanvas.width!==spanW||pondCanvas.height!==spanH)throw Error("layout");
 pondScene.feed(now);
 for(let i=0;i<60;i++){
 now+=.04;pondScene.mouse(i*4,50,now);
 pondScene.frame(now,.04,16,true,i<20?null:i/10)
 }
 if(!pondCanvas.getContext("2d").getImageData(spanW-2,spanH-2,1,1).data[3])throw Error("empty pond");
 if(layout.top&&processPreview)return pondCanvas.toDataURL();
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
