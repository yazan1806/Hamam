const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("hamam", {
  flight: () => ipcRenderer.send("flight"),
  ready: () => ipcRenderer.send("ready"),
  ping: (n, status, formation) =>
    ipcRenderer.send("ping", n, status, formation),
  on: (fn) =>
    ipcRenderer.on("event", (_, type, value) => {
      if (
        [
          "flight",
          "mouse",
          "config",
          "lap",
          "seeds",
          "cat",
          "clock",
          "icons",
          "extra",
        ].includes(type)
      )
        fn(type, value);
    }),
});
