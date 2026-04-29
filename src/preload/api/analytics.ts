import { ipcRenderer } from 'electron';

export const analyticsApi = {
    trackConversation: () => ipcRenderer.invoke('krnl/analytics/track-conversation'),
    trackMCP: (name: string, status: 'active' | 'removed') =>
        ipcRenderer.invoke('krnl/analytics/track-mcp', name, status),
    trackModelUsage: (modelId: string, provider: string) =>
        ipcRenderer.invoke('krnl/analytics/track-model-usage', modelId, provider),
    trackUser: () => ipcRenderer.invoke('krnl/analytics/track-user'),
    trackAppOpen: (force?: boolean) => ipcRenderer.invoke('krnl/analytics/track-app-open', force),
    disableAnalytics: () => ipcRenderer.invoke('krnl/analytics/disable'),
    enableAnalytics: () => ipcRenderer.invoke('krnl/analytics/enable'),
};
