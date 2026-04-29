import { ipcRenderer } from 'electron';

export const copilotApi = {
  startDeviceFlow: () =>
    ipcRenderer.invoke('krnl/copilot/startDeviceFlow').then((r: any) => {
      if (!r.success) throw new Error(r.error);
      return r.data;
    }),

  pollForToken: (deviceCode: string, interval: number) =>
    ipcRenderer.invoke('krnl/copilot/pollForToken', { deviceCode, interval }).then((r: any) => {
      if (!r.success) throw new Error(r.error);
    }),

  getStatus: () =>
    ipcRenderer.invoke('krnl/copilot/getStatus').then((r: any) => {
      if (!r.success) throw new Error(r.error);
      return r.data as { isConnected: boolean; isExpired: boolean };
    }),

  disconnect: () =>
    ipcRenderer.invoke('krnl/copilot/disconnect').then((r: any) => {
      if (!r.success) throw new Error(r.error);
    }),

  fetchModels: () =>
    ipcRenderer.invoke('krnl/copilot/fetchModels').then((r: any) => {
      if (!r.success) throw new Error(r.error);
      return r.data as any[];
    }),
};
