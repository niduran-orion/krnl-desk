/**
 * Tasks API
 *
 * Preload API for background task management.
 */

import { ipcRenderer } from 'electron';

export const tasksApi = {
  list: (filter?: { status?: string }) =>
    ipcRenderer.invoke('krnl/tasks:list', filter),

  get: (taskId: string) =>
    ipcRenderer.invoke('krnl/tasks:get', taskId),

  getOutput: (taskId: string, options?: { includeTimestamps?: boolean; tail?: number }) =>
    ipcRenderer.invoke('krnl/tasks:getOutput', taskId, options),

  wait: (taskId: string, options?: { timeoutMs?: number }) =>
    ipcRenderer.invoke('krnl/tasks:wait', taskId, options),

  kill: (taskId: string) =>
    ipcRenderer.invoke('krnl/tasks:kill', taskId),

  stats: () =>
    ipcRenderer.invoke('krnl/tasks:stats'),

  cleanup: (maxAgeMs?: number) =>
    ipcRenderer.invoke('krnl/tasks:cleanup', maxAgeMs),

  // Evento push: el main process notifica cuando se detecta un puerto
  onPortDetected: (
    callback: (data: { taskId: string; port: number; command: string; description?: string }) => void
  ): (() => void) => {
    const handler = (_: Electron.IpcRendererEvent, data: { taskId: string; port: number; command: string; description?: string }) => {
      callback(data);
    };
    ipcRenderer.on('krnl/tasks:portDetected', handler);
    return () => ipcRenderer.removeListener('krnl/tasks:portDetected', handler);
  },
};
