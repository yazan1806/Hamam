// Listen for Windows display-power broadcasts without polling or a native Node module.
const { spawn } = require("child_process");
module.exports = function monitor(win, onPower) {
  const script = `
Add-Type -ReferencedAssemblies System.Windows.Forms -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
using System.Windows.Forms;
public class PowerWindow:NativeWindow {
 [DllImport("user32.dll")] static extern IntPtr RegisterPowerSettingNotification(IntPtr h,ref Guid g,int f);
 [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr w,IntPtr after,int x,int y,int width,int height,int flags);
 [DllImport("user32.dll")] static extern IntPtr GetParent(IntPtr w);
 [DllImport("user32.dll")] static extern bool IsWindow(IntPtr w);
 static Guid display=new Guid("6FE69556-704A-47A0-8F24-C28D936FDA47");
 public PowerWindow(IntPtr w){
 CreateHandle(new CreateParams());
 RegisterPowerSettingNotification(Handle,ref display,0);
 Timer timer=new Timer();timer.Interval=2500;
 timer.Tick+=delegate {
 if(!IsWindow(w))Application.ExitThread();
 else if(GetParent(w)==IntPtr.Zero)SetWindowPos(w,(IntPtr)1,0,0,0,0,19);
 };
 timer.Start();
 }
 protected override void WndProc(ref Message m){
 if(m.Msg==0x218 && m.WParam.ToInt32()==0x8013 && (Guid)Marshal.PtrToStructure(m.LParam,typeof(Guid))==display){
 Console.WriteLine(Marshal.ReadInt32(m.LParam,20)==0?"off":"on");
 }
 base.WndProc(ref m);
 }
 public static void Run(IntPtr w){var h=new PowerWindow(w); Application.Run();GC.KeepAlive(h);}
}
'@
[PowerWindow]::Run([IntPtr][long]${win.getNativeWindowHandle().readBigUInt64LE()})`;
  const proc = spawn(
    "powershell.exe",
    [
      "-NoProfile",
      "-NonInteractive",
      "-EncodedCommand",
      Buffer.from(script, "utf16le").toString("base64"),
    ],
    { windowsHide: true },
  );
  require("readline")
    .createInterface({ input: proc.stdout })
    .on("line", (line) => onPower(line === "off"));
  proc.on("error", (e) => console.warn(e.message));
  proc.stderr.resume();
  win.once("closed", () => proc.kill());
};
