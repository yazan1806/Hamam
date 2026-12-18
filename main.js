"use strict";
const {
  app,
  screen,
  Menu,
  Tray,
  BrowserWindow,
  session,
  desktopCapturer,
  powerMonitor,
  ipcMain,
  shell,
} = require("electron");
const path = require("path"),
  fs = require("fs"),
  attach = require("./desktop");
module.exports = function start(version, started) {
  const {id,loginMenu}=require("./login");
  app.setAppUserModelId(id);
  Menu.setApplicationMenu(null);
  const file = (name) => path.join(app.getPath("userData"), name);
  function log(msg) {
    try {
      let p = file("performance.txt");
      if (fs.existsSync(p) && fs.statSync(p).size > 50000)
        fs.writeFileSync(p, "");
      fs.appendFileSync(p, new Date().toISOString() + " " + msg + "\n");
    } catch {}
  }
  let settings = {
    wallpaper:"Rooftops", fishCount:10, puffer:true,
    autoUpdate: true,
    count: 16,
    music: false,
    light: "Local clock",
    weather: "Live",
    icons: false,
    kite: false,
    extras: true,
    tower: true,
    panorama: true,
    portrait: "Neighbourhood",
    roof: "Zamalek",
    battery: "On battery",
  };
  try {
    Object.assign(settings, JSON.parse(fs.readFileSync(file("settings.json"))));
  } catch {}
  let tray = new Tray(path.join(app.getAppPath(), "pigeon.ico")),
    status = "off",
    method = "Starting",
    formation = "",
    demo = false,
    sleep = false,
    ready = false,
    first = true,
    lastPing = Date.now(),
    frames = -1,
    locked = false,
    suspended = false,
    displayOff = false;
  const {plan, localPoints} = require("./displays");
  function surfaces() {
    const displays = screen.getAllDisplays().map(d => ({
      ...d, rect: screen.dipToScreenRect(null,d.bounds)
    }));
    return plan(displays,screen.getPrimaryDisplay().id,
      settings.panorama ? (settings.displays || "auto") : "primary");
  }
  let plans = surfaces();
  const others = new Map();
  const environment = require("./environment");
  const locations = require("./location");
  let picker, choices=[], forecast=null, iconPoints=[], lastFetch=0;
  const saveSettings=()=>fs.writeFileSync(file("settings.json"),JSON.stringify(settings));
  function chooseLocation(){
    if(picker){picker.focus();return;}
    picker=new BrowserWindow({width:535,height:590,minWidth:400,minHeight:420,
      backgroundColor:"#171931",icon:path.join(__dirname,"pigeon.ico"),
      webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,
        preload:path.join(__dirname,"location-preload.js")}});
    picker.webContents.setWindowOpenHandler(()=>({action:"deny"}));
    picker.webContents.on("will-navigate",e=>e.preventDefault());
    picker.on("closed",()=>{picker=null;choices=[];});
    picker.loadFile(path.join(__dirname,"location.html"));
  }
  ipcMain.handle("location",async(e,action,value)=>{
    if(!picker || e.sender!==picker.webContents)return null;
    let place=null;
    if(action==="search"){
      const list=await locations.search(value);
      if(e.sender!==picker?.webContents)return null;
      choices=list;return list.map(p=>p.label);
    }
    if(action==="detect"){
      try{place=await locations.locate();}catch{return [];}
    } else if(action==="choose" && Number.isInteger(value) && choices[value]){
      place=choices[value];
    } else if(action!=="offline")return [];
    if(e.sender!==picker?.webContents)return null;
    settings.location=place;
    settings.weather=place?"Live":"Clear";
    settings.light="Local clock";
    saveSettings();picker.close();
    forecast=null;lastFetch=0;
    config();menu();refresh();
    return null;
  });
  async function refresh(){
    const place=settings.location;
    if(!place || sleep || Date.now()-lastFetch<300000)return;
    if(settings.weather!=="Live" && settings.light!=="Local clock")return;
    lastFetch=Date.now();
    try{
      const data=await environment.forecastAt(place);
      if(settings.location!==place)return;
      new Intl.DateTimeFormat("en",{timeZone:data.timezone});
      forecast=data;
    }catch{
      if(forecast && Date.now()-forecast.at>3600000)forecast=null;
      log("Weather offline");
    }
    config();menu();
  }
  let rustyActive = false;
  function perchDisplays() {
    return screen.getAllDisplays().map(d => {
      const r = screen.dipToScreenRect(null, d.bounds);
      return { bounds:d.bounds, scaleFactor:d.scaleFactor, left:r.x, top:r.y };
    });
  }
  function followFolders() {
    if (pondActive() || !rustyActive || sleep || !settings.icons) return;
    try {
      const points = environment.rustyPoints(perchDisplays());
      if (points && JSON.stringify(points) !== JSON.stringify(iconPoints)) {
        iconPoints = points;
        send("icons", points);
      }
    } catch {} // Retry next poll if Rustyfiles is replacing the layout.
  }
  function pondActive(){return ["Living pond","Koi"].includes(settings.wallpaper)}
  function readIcons() {
    if(pondActive())return;
    if (!sleep && settings.icons)
      environment.icons((points, rusty = false) => {
        rustyActive = rusty;
        iconPoints = points;
        send("icons", points);
        log(
          "Desktop perches " +
            points.length +
            " · folder pigeons " +
            points.filter((p) => p[2]).length,
        );
      }, perchDisplays());
  }

  function createWindow(bounds) {
  const win = new BrowserWindow({
    ...bounds,
    frame: false,
    thickFrame: false,
    roundedCorners: false,
    hasShadow: false,
    show: false,
    focusable: false,
    skipTaskbar: true,
    resizable: false,
    enableLargerThanScreen: true,
    backgroundColor: "#f78b76",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
      autoplayPolicy: "no-user-gesture-required",
    },
  });
  win.setIgnoreMouseEvents(true);
  win.on("focus", () => win.blur());
  const wc = win.webContents;
  wc.setWindowOpenHandler(() => ({ action: "deny" }));
  wc.on("will-navigate", (e) => e.preventDefault());
  wc.on("console-message", (e) => {
    if (e.level === "error" || e.level === "warning")
      log(e.message.slice(0, 200));
  });
  return win;
  }
  const win = createWindow(plans[0].bounds), wc = win.webContents;
  session.defaultSession.setDisplayMediaRequestHandler(async (req, cb) => {
    if (!settings.music || req.frame !== wc.mainFrame || sleep) return cb({});
    try {
      let sources = await desktopCapturer.getSources({
        types: ["screen"],
        thumbnailSize: { width: 0, height: 0 },
      });
      cb(sources.length ? { video: sources[0], audio: "loopback" } : {});
    } catch {
      cb({});
    }
  });
  function deliver(target, surface, type, value) {
    if (target.isDestroyed()) return;
    if (type === "mouse") {
      const {x,y} = surface.layout;
      value = {x:value.x-x,y:value.y-y};
    }
    if (type === "icons") value = localPoints(surface,value);
    if (type === "config") value = {
      ...settings, pondId:target===win?"main":surface.id,forecast, demo, sleep, layout:surface.layout, floor:surface.floor,
      music: settings.music && target === win,
      iconPoints: !pondActive()&&settings.icons ? localPoints(surface,iconPoints) : [],
      save: settings.battery === "Always" ||
        (settings.battery === "On battery" && powerMonitor.isOnBatteryPower())
    };
    target.webContents.send("event",type,value);
  }
  function send(type,value) {
    if (ready) deliver(win,plans[0],type,value);
    for(const entry of others.values()) if(entry.ready)
      deliver(entry.win,entry.surface,type,value);
  }
  function config() { send("config"); }
  function set(k, v) {
    if(k==="weather" && v==="Live" && !settings.location)return chooseLocation();
    settings[k] = v;
    if (k === "icons" && v || k==="wallpaper"&&!pondActive()) readIcons();
    if (k === "weather" || k === "light") refresh();
    fs.writeFileSync(file("settings.json"), JSON.stringify(settings));
    config();
    menu();
  }
  function options(label, k, list) {
    return {
      label,
      submenu: list.map((v) => ({
        label: String(v),
        type: "radio",
        checked: v === settings[k],
        click: () => set(k, v),
      })),
    };
  }
  const updates = require("./updater").controller(app,settings,saveSettings,menu,()=>sleep || !!picker,log);
  let wordWindow;
  function editWord(){
    if(wordWindow){wordWindow.focus();return}
    wordWindow=new BrowserWindow({title:"Pond dance",width:380,height:230,resizable:false,webPreferences:{preload:path.join(__dirname,"pond-name-preload.js"),sandbox:true,contextIsolation:true,nodeIntegration:false}});
    wordWindow.on("closed",()=>{wordWindow=null});
    wordWindow.loadFile("pond-name.html",{query:{word:settings.danceWord||"HAMAM"}});
  }
  ipcMain.on("pond-name",(e,word)=>{
    if(e.sender!==wordWindow?.webContents||typeof word!=="string")return;
    set("danceWord",Array.from(word.trim()).slice(0,8).join("")||"HAMAM");wordWindow.close();
  });
  function toggles(label,items){
    return {label,submenu:Object.entries(items).map(([k,label])=>({label,type:"checkbox",checked:settings[k]!==false,click:()=>set(k,settings[k]===false)}))};
  }
  let game;
  function playPond(){
    if(game){game.focus();return;}
    game=new BrowserWindow({title:"Koi · Tide Chase",width:1080,height:720,minWidth:540,minHeight:400,backgroundColor:"#149eac",webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false}});
    game.on("closed",()=>{game=null});
    game.loadFile("pond-game.html");
  }
  function menu() {
    const koi=pondActive(),garden=settings.wallpaper==="Living pond";
    tray.setToolTip("Hamam · " + status + " · " + (garden?"Living pond":koi?"Classic Koi":formation || settings.roof));
    tray.setContextMenu(
      Menu.buildFromTemplate([
        {label:"Wallpaper",submenu:[["Rooftops","Rooftops"],["Classic Koi","Koi"],["Living pond","Living pond"]].map(([label,value])=>({label,type:"radio",checked:settings.wallpaper===value,click:()=>set("wallpaper",value)}))},
        ...(garden?[toggles("Fish and gestures",{personalities:"Personalities",babies:"Baby koi",schools:"Schools",memory:"Growth and friendship",gestures:"Cursor gestures",labels:"Hover labels",golden:"Golden visitor"}),
          toggles("Wildlife",{frogs:"Frogs",dragonflies:"Dragonflies",turtles:"Turtles",snails:"Snails",crab:"Crab"}),
          toggles("Garden",{stones:"Mossy stones",bridge:"Wooden bridge",waterfall:"Waterfall and bamboo",dayCycle:"Local sunlight",seasons:"Seasonal leaves and petals",rain:"Weather ripples",glow:"Night jellyfish and plankton"}),
          toggles("Choreography",{hearts:"Hearts",spirals:"Spirals",waves:"Waves",letters:"Name",lights:"Flower pulses and water lights"}),
          {label:"Dance name · "+(settings.danceWord||"HAMAM"),click:editWord}]:[]),
        ...(koi?[{label:"Performance mode",type:"checkbox",checked:!!settings.eco,click:()=>set("eco",!settings.eco)}]:[]),
        ...(koi?[
          {label:"Feed the fish",click:()=>send("seeds")},
          options("How many fish","fishCount",[6,10,16,24]),
          {label:"Pufferfish",type:"checkbox",checked:settings.puffer,click:()=>set("puffer",!settings.puffer)},
          {label:"Play Tide Chase",click:playPond}
        ]:[]),
        {
          label: "Music · " + status,
          enabled: status === "no permission",
          click: () =>
            shell.openExternal(
              "ms-settings:privacy-graphicsCaptureProgrammatic",
            ),
        },
        {
          visible:!koi, label: "Dance on tower hover",
          type: "checkbox",
          checked: settings.tower,
          click: () => set("tower", !settings.tower),
        },
        {
          label: koi ? "Dance to music" : settings.tower ? "Sync dances to music" : "Fly to my music",
          type: "checkbox",
          checked: settings.music,
          click: () => set("music", !settings.music),
        },
        {
          label: koi ? "Demo dance" : "Demo flight" + (formation ? " · " + formation : ""),
          type: "checkbox",
          checked: demo,
          click: () => {
            demo = !demo;
            config();
            menu();
          },
        },
        { type: "separator" },
        {
          label: "Displays (" + screen.getAllDisplays().length + " detected)",
          submenu: [["auto","Automatic panorama"],["separate","Separate scenes"],["primary","Primary only"]]
            .map(([key,label])=>({label,type:"radio",
              checked:(settings.panorama ? settings.displays || "auto" : "primary") === key,
              click:()=>{settings.panorama=true;set("displays",key);mount();}
            })),
        },
        {
          visible:!koi||garden,label: "Sky and weather",
          submenu: [
            {label: "Location · "+(settings.location?.label || "Choose city"),click:chooseLocation},
            {
              label: forecast
                ? forecast.weather +
                  " · " +
                  forecast.temp +
                  " °C · " +
                  forecast.wind +
                  " km/h · " +
                  forecast.rise +
                  " / " +
                  forecast.set
                : settings.location ? "Offline or updating" : "Using system time",
              enabled: false,
            },
            options("Light", "light", [
              "Local clock",
              "Sunrise",
              "Day",
              "Sunset",
              "Night",
            ]),
            options("Weather", "weather", [
              "Live",
              "Clear",
              "Cloudy",
              "Rain",
              "Fog",
              "Storm",
              "Snow",
              "Wind",
            ]),
            {
              label: "Weather by Open-Meteo",
              click: () => shell.openExternal("https://open-meteo.com/"),
            },
          ],
        },
        ...(koi?[]:[{
          label: "Rooftop life",
          submenu: [
            ...[
              ["icons", "Perch on desktop icons"],
              ["kite", "Fly kite with cursor"],
              ["extras", "Automatic surprises"],
            ].map(([key, label]) => ({
              label,
              type: "checkbox",
              checked: settings[key],
              click: () => set(key, !settings[key]),
            })),
            { type: "separator" },
            ...[
              "HAMAM",
              "Fireworks",
              "Balloon",
              "Golden pigeon",
              "Visit icon",
              "Build nest",
              "Cat visitor",
              "Head perch",
              "Feather game",
              "Tail chase",
              "Nap",
            ].map((label) => ({
              label,
              click: () => {
                if (label === "Visit icon" && !settings.icons)
                  set("icons", true);
                send("extra", label);
              },
            })),
          ],
        },
        options("Portrait scene", "portrait", [
          "Neighbourhood",
          "Original rooftop",
        ]),
        options("Rooftop", "roof", ["Zamalek", "Giza"]),
        {
          label: "Throw seeds",
          enabled: !formation,
          click: () => send("seeds"),
        },
        {
          label: "Send them for a lap",
          enabled: !formation,
          click: () => send("lap"),
        },
        { label: "Send cat across", click: () => send("cat") },
        options("How many pigeons", "count", [8, 16, 24, 32]),
        ]),
        options("Battery saver", "battery", ["On battery", "Always", "Never"]),
        loginMenu(app, menu),
        ...(updates ? [updates()] : []),
        { type: "separator" },
        { label: "Hamam " + version + " · " + method, enabled: false },
        { label: "Quit", click: () => app.quit() },
      ]),
    );
  }
  function place(target, surface, primary) {
    attach(target,surface.layout,result=>{
      if(target.isDestroyed() || !plans.includes(surface)) return;
      log(version+" "+result+" "+JSON.stringify(surface.layout));
      if(!result.startsWith("WorkerW")) {
        if(primary) {method="Waiting for Explorer";menu();}
        setTimeout(()=>{if(!target.isDestroyed() && plans.includes(surface))place(target,surface,primary);},5000);
        return;
      }
      target.showInactive();
      target.setIgnoreMouseEvents(true);
      if(primary) {method=plans.length+" scene(s)";menu();}
      config();
    });
  }
  function mount() {
    const next=surfaces();
    if(!next.length)return;
    plans=next;

    for(const entry of others.values())entry.win.destroy();
    others.clear();
    for(const surface of plans.slice(1)){
      const child=createWindow(surface.bounds);
      const entry={win:child,surface,ready:false,lastPing:Date.now()};
      others.set(child.webContents,entry);
      child.webContents.on("render-process-gone",()=>{
        entry.ready=false;
        if(!child.isDestroyed())child.reload();
      });
      child.loadFile(path.join(__dirname,"index.html"));
    }
    config();
    place(win,plans[0],true);
    readIcons();
  }
  function suspend() {
    sleep = locked || suspended || displayOff || !win.isVisible();
    if (!sleep) {
      send("clock");
      if (Date.now() - lastFetch > 900000) refresh();
    }
    lastPing = Date.now();
    for(const entry of others.values())entry.lastPing=lastPing;
    config();
  }
  for (let k of [
    "lock-screen",
    "unlock-screen",
    "suspend",
    "resume",
    "on-ac",
    "on-battery",
  ])
    powerMonitor.on(k, () => {
      if (k.endsWith("screen")) locked = k === "lock-screen";
      if (k === "suspend" || k === "resume") suspended = k === "suspend";
      suspend();
    });
  require("./power")(win, (off) => {
    displayOff = off;
    log("Display " + (off ? "asleep" : "awake"));
    suspend();
  });
  wc.on("did-fail-load", (_, code, reason) =>
    log("Load failure " + code + " " + reason),
  );
  win.on("hide", suspend);
  win.on("show", suspend);
  let remount;
  for (const event of [
    "display-metrics-changed",
    "display-added",
    "display-removed",
  ])
    screen.on(event, () => {
      clearTimeout(remount);
      remount = setTimeout(() => {
        config();
        if (method.startsWith("Fallback"))
          win.setBounds(screen.getPrimaryDisplay().bounds);
        mount();
      }, 350);
    });
  ipcMain.on("ready", (e) => {
    const entry=others.get(e.sender);
    if(entry){
      entry.ready=true;
      entry.lastPing=Date.now();
      deliver(entry.win,entry.surface,"config");
      place(entry.win,entry.surface,false);
      return;
    }
    if (e.sender !== wc) return;
    ready = true;
    frames = -1;
    lastPing = Date.now();
    config();
    if (first) {
      first = false;
      mount();
    }
  });
  ipcMain.on("flight",e=>{
    if(e.sender!==wc && !others.has(e.sender))return;
    if(e.sender!==wc && ready)deliver(win,plans[0],"flight");
    for(const entry of others.values())if(entry.ready && entry.win.webContents!==e.sender)
      deliver(entry.win,entry.surface,"flight");
  });
  ipcMain.on("ping", (e, n, s, f, beat) => {
    const entry=others.get(e.sender);
    if(entry){entry.lastPing=Date.now();return;}
    if (e.sender !== wc) return;
    if(pondActive())for(const entry of others.values())if(entry.ready)deliver(entry.win,entry.surface,"pondBeat",beat);
    if (n > 0 && n !== frames) {
      lastPing = Date.now();
      frames = n;
      if (started) {
        started();
        started = null;
      }
    }
    if (status !== s || formation !== f) {
      status = s;
      formation = f;
      menu();
      log(status + " " + formation);
    }
  });
  function reload() {
    ready = false;
    lastPing = Date.now();
    log("Renderer recovery");
    win.reload();
  }
  wc.on("render-process-gone", () => {
    if (!win.isDestroyed()) reload();
  });
  let prev = {};
  setInterval(() => {
    if (sleep || !ready) return;
    let p = screen.getCursorScreenPoint();
    if (p.x !== prev.x || p.y !== prev.y) {
      send("mouse", screen.dipToScreenPoint(p));
      prev = p;
    }
  }, 110);
  setInterval(() => {
    if (!sleep && Date.now() - lastPing > 20000) reload();
    for(const entry of others.values())if(!sleep && Date.now()-entry.lastPing>25000 && !entry.win.isDestroyed()){
      entry.lastPing=Date.now();entry.ready=false;entry.win.reload();
    }
  }, 3000);
  setInterval(() => {
    if (!sleep)
      log(
        (formation || "calm") +
          " CPU " +
          app
            .getAppMetrics()
            .reduce((s, m) => s + m.cpu.percentCPUUsage, 0)
            .toFixed(2) +
          "%",
      );
  }, 15000);
  refresh();
  setInterval(refresh, 900000);
  setInterval(readIcons, 300000);
  let refreshPerches;
  try {
    fs.watch(path.join(process.env.APPDATA, "rustyfiles"), (_, file) => {
      if (!["desktop-layout.json", "settings.toml"].includes(file)) return;
      clearTimeout(refreshPerches);
      refreshPerches = rustyActive && file === "desktop-layout.json"
        ? setTimeout(followFolders, 60) : setTimeout(readIcons, 700);
    }).unref();
  } catch {}
  setInterval(followFolders, 2500);
  setTimeout(readIcons, 15000);
  setInterval(() => {
    if (!sleep) send("clock");
  }, 60000);
  if(settings.location === undefined) chooseLocation();
  app.getAppMetrics();
  menu();
  win.loadFile(path.join(__dirname, "index.html"));
};
