import { ipcRenderer } from 'electron';

export const debugApi = {
  directoryInfo: () =>
    ipcRenderer.invoke('krnl/debug/directory-info'),

  serviceHealth: () =>
    ipcRenderer.invoke('krnl/debug/service-health'),

  listFiles: () =>
    ipcRenderer.invoke('krnl/debug/list-files')
};
