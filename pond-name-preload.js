const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("saveWord", (value) =>
  ipcRenderer.send("pond-name", value),
);
