const { execFile } = require("child_process");
const positions = String.raw`
Add-Type -ReferencedAssemblies Accessibility -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
using Accessibility;
public class Perches {
 [DllImport("user32.dll")] static extern IntPtr FindWindowEx(IntPtr p,IntPtr a,string c,string n);
 [DllImport("user32.dll")] static extern IntPtr SetThreadDpiAwarenessContext(IntPtr c);
 [DllImport("oleacc.dll")] static extern int AccessibleObjectFromWindow(IntPtr w,uint id,ref Guid g,[MarshalAs(UnmanagedType.Interface)] out IAccessible acc);
 public static void Read(){
 SetThreadDpiAwarenessContext((IntPtr)(-4));
 IntPtr z=IntPtr.Zero,p=FindWindowEx(z,z,"Progman",null),v=FindWindowEx(p,z,"SHELLDLL_DefView",null);
 if(v==z)return;
 IntPtr h=FindWindowEx(v,z,"SysListView32",null);
 Guid g=typeof(IAccessible).GUID; IAccessible a;
 if(h==z||AccessibleObjectFromWindow(h,0xfffffffc,ref g,out a)!=0)return;
 string[] folders=System.IO.Directory.GetDirectories(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory));
 for(int j=0;j<folders.Length;j++)folders[j]=System.IO.Path.GetFileName(folders[j]);
 Array.Sort(folders,StringComparer.OrdinalIgnoreCase);
 if(folders.Length>4)Array.Resize(ref folders,4);
 for(int i=1;i<=Math.Min(256,a.accChildCount);i++){
 try{int x,y,w,b;a.accLocation(out x,out y,out w,out b,i);
 if(w>0){
 string label=a.get_accName(i);
 int slot=Array.FindIndex(folders,name=>String.Equals(name,label,StringComparison.OrdinalIgnoreCase))+1;
 Console.WriteLine((x+w/2)+","+y+","+slot);
 }}catch{}
 }
 }
}
"@
if(Get-CimInstance Win32_Process -Filter "Name='rustyfiles.exe'" | Where-Object { $_.CommandLine -match '--dock' }) { 'rusty-dock' }
[Perches]::Read()

`;
function rustyPoints(displays) {
  const fs = require("fs"), path = require("path");
  const read = name => fs.readFileSync(path.join(process.env.APPDATA, "rustyfiles", name), "utf8");
  const settings = read("settings.toml");
  if (!/^dock_enabled = true/m.test(settings) || !/^shell_desktop_cover = true/m.test(settings)) return;
  const data = JSON.parse(read("desktop-layout.json"));
  if (!data.show_icons) return [];
  const points = [], seen = new Set();
  let matched = false;
  for (const display of [].concat(displays)) {
  const scale = display.scaleFactor;
  const key = Math.round(display.bounds.width*scale)+"x"+Math.round(display.bounds.height*scale)+"@"+Math.round(scale*100);
  const items = Object.values(data.layouts).find(m => m[key])?.[key]?.items;
  if (!items) continue;
  matched = true;
  // Rustyfiles uses a 128 by 115.2 DIP grid at the standard 48 icon size.
  const size = data.icon_size / 48;
  const names = fs.readdirSync(require("electron").app.getPath("desktop"),{withFileTypes:true})
    .filter(f=>f.isDirectory()).map(f=>f.name.toLowerCase()).sort().slice(0,4);
  for (const [name, pos] of Object.entries(items)) {
    if (pos.gone_ms || pos.col < 0 || pos.row < 0) continue;
    const slot = names.indexOf(name.toLowerCase().replace(/^u:/,""))+1;
    const x = ((pos.col + .5)*128*size + (pos.dx||0))*scale;
    const y = (pos.row*115.2*size + (pos.dy||0) + (slot ? 16.8 : 6)*size)*scale;
    if (slot && seen.has(slot)) continue;
    if (slot) seen.add(slot);
    points.push([Math.round(x)+(display.left||0),Math.round(y)+(display.top||0),slot,0]);
  }
  }
  if (matched) return points;
}
function icons(cb, display) {
  execFile(
    "powershell.exe",
    [
      "-NoProfile",
      "-NonInteractive",
      "-EncodedCommand",
      Buffer.from(positions, "utf16le").toString("base64"),
    ],
    { windowsHide: true, timeout: 10000 },
    (error, out) => {
      if (error) return;
      if (display && out.includes("rusty-dock")) {
        let points;
        try { points = rustyPoints(display); } catch {}
        if (points) return cb(points, true);
      }
      cb(
        out
          .trim()
          .split(/\r?\n/)
          .filter((v) => /^-?\d+,-?\d+,[0-4]$/.test(v))
          .map((v) => v.split(",").map(Number)),
      );
    },
  );
}
async function forecastAt({lat,lon}) {
  const res = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=weather_code,wind_speed_10m,wind_direction_10m,temperature_2m&daily=sunrise,sunset&timezone=auto&forecast_days=1`,
    { signal: AbortSignal.timeout(10000) },
  );
  if (!res.ok) throw Error("Forecast unavailable");
  const { current: c, daily, timezone } = await res.json();
  const n = c.weather_code;
  const weather =
    n >= 95
      ? "Storm"
      : n >= 85 || (n >= 71 && n <= 77)
        ? "Snow"
        : n >= 51
          ? "Rain"
          : n >= 45
            ? "Fog"
            : n >= 2
              ? "Cloudy"
              : "Clear";
  return {
    weather, timezone,
    temp: Math.round(c.temperature_2m),
    wind: c.wind_speed_10m,
    direction: c.wind_direction_10m,
    rise: daily.sunrise[0]?.slice(11,16),
    set: daily.sunset[0]?.slice(11,16),
    at: Date.now(),
  };
}
module.exports = { icons, forecastAt, rustyPoints };
