/**
 * Preload API for Levante Platform operations
 * Exposes window.krnl.platform.*
 */

import { ipcRenderer } from 'electron';

export const platformApi = {
  login: (baseUrl?: string) =>
    ipcRenderer.invoke('krnl/platform/login', baseUrl),

  logout: () =>
    ipcRenderer.invoke('krnl/platform/logout'),

  getStatus: () =>
    ipcRenderer.invoke('krnl/platform/status'),

  getModels: (payload?: { baseUrl?: string; reason?: string } | string) =>
    ipcRenderer.invoke('krnl/platform/models', payload),

  getOrgId: (): Promise<{ success: boolean; data?: string }> =>
    ipcRenderer.invoke('krnl/platform/org-id'),
};
