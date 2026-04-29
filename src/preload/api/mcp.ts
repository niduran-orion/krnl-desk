import { ipcRenderer } from 'electron';
import type { MCPServerConfig, MCPConfiguration, MCPToolCall } from '../types';

export const mcpApi = {
  connectServer: (config: MCPServerConfig) =>
    ipcRenderer.invoke('krnl/mcp/connect-server', config),

  disconnectServer: (serverId: string) =>
    ipcRenderer.invoke('krnl/mcp/disconnect-server', serverId),

  enableServer: (serverId: string) =>
    ipcRenderer.invoke('krnl/mcp/enable-server', serverId),

  disableServer: (serverId: string) =>
    ipcRenderer.invoke('krnl/mcp/disable-server', serverId),

  listTools: (serverId: string) =>
    ipcRenderer.invoke('krnl/mcp/list-tools', serverId),

  callTool: (serverId: string, toolCall: MCPToolCall) =>
    ipcRenderer.invoke('krnl/mcp/call-tool', serverId, toolCall),

  connectionStatus: (serverId?: string) =>
    ipcRenderer.invoke('krnl/mcp/connection-status', serverId),

  loadConfiguration: () =>
    ipcRenderer.invoke('krnl/mcp/load-configuration'),

  refreshConfiguration: () =>
    ipcRenderer.invoke('krnl/mcp/refresh-configuration'),

  saveConfiguration: (config: MCPConfiguration) =>
    ipcRenderer.invoke('krnl/mcp/save-configuration', config),

  addServer: (config: MCPServerConfig) =>
    ipcRenderer.invoke('krnl/mcp/add-server', config),

  removeServer: (serverId: string) =>
    ipcRenderer.invoke('krnl/mcp/remove-server', serverId),

  updateServer: (serverId: string, config: Partial<Omit<MCPServerConfig, 'id'>>) =>
    ipcRenderer.invoke('krnl/mcp/update-server', serverId, config),

  getServer: (serverId: string) =>
    ipcRenderer.invoke('krnl/mcp/get-server', serverId),

  listServers: () =>
    ipcRenderer.invoke('krnl/mcp/list-servers'),

  testConnection: (config: MCPServerConfig) =>
    ipcRenderer.invoke('krnl/mcp/test-connection', config),

  importConfiguration: (config: MCPConfiguration) =>
    ipcRenderer.invoke('krnl/mcp/import-configuration', config),

  exportConfiguration: () =>
    ipcRenderer.invoke('krnl/mcp/export-configuration'),

  getConfigPath: () =>
    ipcRenderer.invoke('krnl/mcp/get-config-path'),

  getRegistry: () =>
    ipcRenderer.invoke('krnl/mcp/get-registry'),

  validatePackage: (packageName: string) =>
    ipcRenderer.invoke('krnl/mcp/validate-package', packageName),

  cleanupDeprecated: () =>
    ipcRenderer.invoke('krnl/mcp/cleanup-deprecated'),

  healthReport: () =>
    ipcRenderer.invoke('krnl/mcp/health-report'),

  unhealthyServers: () =>
    ipcRenderer.invoke('krnl/mcp/unhealthy-servers'),

  serverHealth: (serverId: string) =>
    ipcRenderer.invoke('krnl/mcp/server-health', serverId),

  resetServerHealth: (serverId: string) =>
    ipcRenderer.invoke('krnl/mcp/reset-server-health', serverId),

  extractConfig: (text: string) =>
    ipcRenderer.invoke('krnl/mcp/extract-config', text),

  checkStructuredOutputSupport: () =>
    ipcRenderer.invoke('krnl/mcp/check-structured-output-support'),

  verifyPackage: (packageName: string) =>
    ipcRenderer.invoke('krnl/mcp/verify-package', packageName),

  // Runtime management
  getRuntimes: () =>
    ipcRenderer.invoke('krnl/mcp/get-runtimes'),

  cleanupRuntimes: () =>
    ipcRenderer.invoke('krnl/mcp/cleanup-runtimes'),

  installRuntime: (type: string, version: string) =>
    ipcRenderer.invoke('krnl/mcp/install-runtime', { type, version }),

  // Provider management
  providers: {
    list: () =>
      ipcRenderer.invoke('krnl/mcp/providers/list'),

    sync: (providerId: string) =>
      ipcRenderer.invoke('krnl/mcp/providers/sync', providerId),

    syncAll: () =>
      ipcRenderer.invoke('krnl/mcp/providers/sync-all'),

    getEntries: (providerId: string) =>
      ipcRenderer.invoke('krnl/mcp/providers/get-entries', providerId),

    getAllEntries: () =>
      ipcRenderer.invoke('krnl/mcp/providers/get-all-entries'),

    getEntry: (serverId: string) =>
      ipcRenderer.invoke('krnl/mcp/providers/get-entry', serverId)
  },

  // Resource methods
  listResources: (serverId: string) =>
    ipcRenderer.invoke('krnl/mcp/list-resources', serverId),

  readResource: (serverId: string, uri: string) =>
    ipcRenderer.invoke('krnl/mcp/read-resource', serverId, uri),

  // Prompt methods
  listPrompts: (serverId: string) =>
    ipcRenderer.invoke('krnl/mcp/list-prompts', serverId),

  getPrompt: (serverId: string, name: string, args?: Record<string, any>) =>
    ipcRenderer.invoke('krnl/mcp/get-prompt', serverId, name, args),

  // Tools management
  getToolsCache: () =>
    ipcRenderer.invoke('krnl/mcp/get-tools-cache'),

  getDisabledTools: () =>
    ipcRenderer.invoke('krnl/mcp/get-disabled-tools'),

  setDisabledTools: (serverId: string, toolNames: string[]) =>
    ipcRenderer.invoke('krnl/mcp/set-disabled-tools', serverId, toolNames),

  toggleTool: (serverId: string, toolName: string, enabled: boolean) =>
    ipcRenderer.invoke('krnl/mcp/toggle-tool', serverId, toolName, enabled),

  toggleAllTools: (serverId: string, enabled: boolean) =>
    ipcRenderer.invoke('krnl/mcp/toggle-all-tools', serverId, enabled),

  clearServerTools: (serverId: string) =>
    ipcRenderer.invoke('krnl/mcp/clear-server-tools', serverId),

  // Event listeners
  onToolsUpdated: (
    callback: (data: { serverId: string; tools: any[] }) => void
  ) => {
    const handler = (_event: any, data: any) => callback(data);
    ipcRenderer.on('krnl/mcp/tools-updated', handler);

    return () => {
      ipcRenderer.removeListener('krnl/mcp/tools-updated', handler);
    };
  },
};
