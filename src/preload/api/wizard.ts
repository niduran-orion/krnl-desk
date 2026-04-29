import { ipcRenderer } from 'electron';
import type { WizardCompletionData, ProviderValidationConfig } from '../types';

export const wizardApi = {
  checkStatus: () =>
    ipcRenderer.invoke('krnl/wizard/check-status'),

  start: () =>
    ipcRenderer.invoke('krnl/wizard/start'),

  complete: (data: WizardCompletionData) =>
    ipcRenderer.invoke('krnl/wizard/complete', data),

  reset: () =>
    ipcRenderer.invoke('krnl/wizard/reset'),

  validateProvider: (config: ProviderValidationConfig) =>
    ipcRenderer.invoke('krnl/wizard/validate-provider', config)
};
