const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("hamam", {
  flight: () => ipcRenderer.send("flight"),
  ready: () => ipcRenderer.send("ready"),
  ping: (n, status, formation, beat) =>
    ipcRenderer.send("ping", n, status, formation, beat),
  on: (fn) =>
    ipcRenderer.on("event", (_, type, value) => {
      if (
        [
          "pondBeat",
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
