const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('host',Object.fromEntries(['load','save','restore','fullscreen','exportFile'].map(k=>[k,(...args)=>ipcRenderer.invoke(k,...args)])))
