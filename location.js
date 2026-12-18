"use strict";
const {execFile}=require("child_process");
const {promisify}=require("util");
function place(label,latitude,longitude) {
  if(!Number.isFinite(latitude)||Math.abs(latitude)>90||
     !Number.isFinite(longitude)||Math.abs(longitude)>180) throw Error("Invalid coordinates");
  return {label,lat:Number(latitude.toFixed(2)),lon:Number(longitude.toFixed(2))};
}
async function locate(){
  const script = `
    $ErrorActionPreference='Stop'
    Add-Type -AssemblyName System.Device
    $watch=New-Object System.Device.Location.GeoCoordinateWatcher
    try {
      $null=$watch.TryStart($false,[TimeSpan]::FromSeconds(10))
      $loc=$watch.Position.Location
      if($loc.IsUnknown -or $watch.Permission -ne 'Granted'){exit 1}
      ConvertTo-Json -Compress @($loc.Latitude,$loc.Longitude)
    } finally { $watch.Dispose() }`;
  const result=await promisify(execFile)("powershell.exe",
    ["-NoProfile","-NonInteractive","-Command",script],{windowsHide:true,timeout:14000});
  return place("Windows location",...JSON.parse(result.stdout));
}
async function search(query){
  if(typeof query!=="string"||query.trim().length<2||query.length>100)return [];
  const url=new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.search=new URLSearchParams({name:query.trim(),count:8,format:"json"});
  const res=await fetch(url,{signal:AbortSignal.timeout(10000)});
  if(!res.ok)throw Error("Search unavailable");
  return ((await res.json()).results||[]).map(r=>place(
    [...new Set([r.name,r.admin1,r.country].filter(Boolean))].join(", "),r.latitude,r.longitude));
}
module.exports={place,locate,search};
