"use strict";
// Keep the value name and quoted executable path in sync with install.ps1.
const id = "com.hamam.wallpaper";
function loginMenu(app, refresh, exe = process.execPath) {
  return {
    label: "Start at login",
    enabled: app.isPackaged,
    type: "checkbox",
    checked: app.getLoginItemSettings({path:exe}).openAtLogin,
    click(item) {
      app.setLoginItemSettings({name:id, path:exe, openAtLogin:item.checked});
      refresh();
    }
  };
}
module.exports = {id,loginMenu};
