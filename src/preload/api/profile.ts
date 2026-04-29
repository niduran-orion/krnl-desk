import { ipcRenderer } from 'electron';
import type { UserProfile } from '../types';

export const profileApi = {
  get: () =>
    ipcRenderer.invoke('krnl/profile/get'),

  update: (updates: Partial<UserProfile>) =>
    ipcRenderer.invoke('krnl/profile/update', updates),

  getPath: () =>
    ipcRenderer.invoke('krnl/profile/get-path'),

  openDirectory: () =>
    ipcRenderer.invoke('krnl/profile/open-directory'),

  getDirectoryInfo: () =>
    ipcRenderer.invoke('krnl/profile/get-directory-info')
};
