import { ipcRenderer } from 'electron';

export const settingsApi = {
  getSettings: () =>
    ipcRenderer.invoke('krnl/settings/get'),

  updateSettings: (settings: Record<string, any>) =>
    ipcRenderer.invoke('krnl/settings/update', settings),
};
