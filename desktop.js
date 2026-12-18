const { execFile } = require("child_process");
module.exports = function attach(win, layout, done) {
  const h = win.getNativeWindowHandle().readBigUInt64LE();
  const script = `
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public class DesktopHost {
 [DllImport("user32.dll")] static extern IntPtr FindWindow(string c,string n);
 [DllImport("user32.dll")] static extern IntPtr FindWindowEx(IntPtr p,IntPtr a,string c,string n);
 [DllImport("user32.dll")] static extern IntPtr SendMessageTimeout(IntPtr w,int m,IntPtr a,IntPtr b,int f,int t,out IntPtr result);
 [DllImport("user32.dll")] static extern IntPtr SetParent(IntPtr w,IntPtr p);
 [DllImport("user32.dll")] static extern IntPtr GetParent(IntPtr w);
 [DllImport("user32.dll")] static extern int GetWindowLong(IntPtr w,int i);
 [DllImport("user32.dll")] static extern int SetWindowLong(IntPtr w,int i,int v);
 [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr w,IntPtr after,int x,int y,int width,int height,int flags);
 [DllImport("user32.dll")] static extern IntPtr SetThreadDpiAwarenessContext(IntPtr ctx);
 [DllImport("user32.dll")] static extern bool ScreenToClient(IntPtr w,ref Point p);
 [DllImport("user32.dll")] static extern int GetSystemMetrics(int i);
 struct Point {public int x,y;}
 public static string Attach(IntPtr w){
 var z=IntPtr.Zero;var prog=FindWindow("Progman",null);IntPtr result;
 if(prog==z)return "Shell unavailable";
 SendMessageTimeout(prog,0x52c,(IntPtr)13,(IntPtr)1,2,1000,out result);
 SetThreadDpiAwarenessContext((IntPtr)(-4));
 IntPtr parent=z,after=(IntPtr)1;
 var view=FindWindowEx(prog,z,"SHELLDLL_DefView",null);
 if(view!=z && FindWindowEx(prog,z,"WorkerW",null)!=z){parent=prog;after=view;}
 else {
 var a=z;
 while((a=FindWindowEx(z,a,null,null))!=z){
 if(FindWindowEx(a,z,"SHELLDLL_DefView",null)!=z){parent=FindWindowEx(z,a,"WorkerW",null);break;}
 }}
 if(parent!=z){
 int style=GetWindowLong(w,-16);
 SetWindowLong(w,-16,(style&0x7fffffff)|0x40000000);
 SetParent(w,parent);
 if(GetParent(w)==parent){
 Point p=new Point();p.x=${layout.x};p.y=${layout.y-layout.top};ScreenToClient(parent,ref p);
 SetWindowPos(w,after,p.x,p.y,${layout.full},${layout.top + layout.bottom},0x70);
 return parent==prog?"WorkerW (Progman child)":"WorkerW";
 }
 SetWindowLong(w,-16,style);
 }
 SetWindowPos(w,(IntPtr)1,${layout.x},${layout.y-layout.top},${layout.full},${layout.top + layout.bottom},16);
 return "Fallback";
 }
}
'@
[DesktopHost]::Attach([IntPtr][long]${h})`;
  execFile(
    "powershell.exe",
    [
      "-NoProfile",
      "-NonInteractive",
      "-EncodedCommand",
      Buffer.from(script, "utf16le").toString("base64"),
    ],
    { windowsHide: true, timeout: 14000 },
    (err, out) =>
      done(err ? "Fallback " + err.message.slice(0, 120) : out.trim()),
  );
};
