import { ipcRenderer } from 'electron';
import { UIPreferences, PreferenceKey } from '../../types/preferences';

export const preferencesApi = {
  get: <K extends PreferenceKey>(key: K) =>
    ipcRenderer.invoke('krnl/preferences/get', key),

  set: <K extends PreferenceKey>(key: K, value: UIPreferences[K]) =>
    ipcRenderer.invoke('krnl/preferences/set', key, value),

  getAll: () =>
    ipcRenderer.invoke('krnl/preferences/getAll'),

  reset: () =>
    ipcRenderer.invoke('krnl/preferences/reset'),

  has: (key: PreferenceKey) =>
    ipcRenderer.invoke('krnl/preferences/has', key),

  delete: (key: PreferenceKey) =>
    ipcRenderer.invoke('krnl/preferences/delete', key),

  export: () =>
    ipcRenderer.invoke('krnl/preferences/export'),

  import: (preferences: Partial<UIPreferences>) =>
    ipcRenderer.invoke('krnl/preferences/import', preferences),

  info: () =>
    ipcRenderer.invoke('krnl/preferences/info')
};
