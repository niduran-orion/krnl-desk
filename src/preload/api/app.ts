import { ipcRenderer } from 'electron';
import type { DeepLinkAction } from '../types';

export const appApi = {
  getVersion: () => ipcRenderer.invoke('krnl/app/version'),
  getPlatform: () => ipcRenderer.invoke('krnl/app/platform'),
  getSystemTheme: () => ipcRenderer.invoke('krnl/app/theme'),
  onSystemThemeChanged: (callback: (theme: { shouldUseDarkColors: boolean; themeSource: string }) => void) => {
    const listener = (_event: any, theme: { shouldUseDarkColors: boolean; themeSource: string }) => {
      callback(theme);
    };
    ipcRenderer.on('krnl/app/theme-changed', listener);

    // Return cleanup function
    return () => {
      ipcRenderer.removeListener('krnl/app/theme-changed', listener);
    };
  },

  checkForUpdates: () => ipcRenderer.invoke('krnl/app/check-for-updates'),

  openExternal: (url: string) => ipcRenderer.invoke('krnl/app/open-external', url),

  onDeepLink: (callback: (action: DeepLinkAction) => void) => {
    const listener = (_event: any, action: DeepLinkAction) => {
      callback(action);
    };
    ipcRenderer.on('krnl/deep-link/action', listener);

    // Return cleanup function
    return () => {
      ipcRenderer.removeListener('krnl/deep-link/action', listener);
    };
  },

  // OAuth callback server
  oauth: {
    // ========================================
    // MCP OAuth Methods
    // ========================================

    // Authorize OAuth flow
    authorize: (params: {
      serverId: string;
      mcpServerUrl: string;
      scopes?: string[];
      clientId?: string;
      wwwAuthHeader?: string;
    }) =>
      ipcRenderer.invoke('krnl/oauth/authorize', params) as Promise<{
        success: boolean;
        error?: string;
        tokens?: {
          expiresAt: number;
          scope?: string;
        };
      }>,

    // Disconnect and revoke
    disconnect: (params: { serverId: string; revokeTokens?: boolean }) =>
      ipcRenderer.invoke('krnl/oauth/disconnect', params) as Promise<{
        success: boolean;
        error?: string;
      }>,

    // Get status
    status: (params: { serverId: string }) =>
      ipcRenderer.invoke('krnl/oauth/status', params) as Promise<{
        success: boolean;
        data?: {
          hasConfig: boolean;
          hasTokens: boolean;
          isTokenValid: boolean;
          expiresAt?: number;
          scopes?: string[];
          authServerId?: string;
        };
        error?: string;
      }>,

    // Refresh token
    refresh: (params: { serverId: string }) =>
      ipcRenderer.invoke('krnl/oauth/refresh', params) as Promise<{
        success: boolean;
        error?: string;
        tokens?: {
          expiresAt: number;
          scope?: string;
        };
      }>,

    // List OAuth servers
    list: () =>
      ipcRenderer.invoke('krnl/oauth/list') as Promise<{
        success: boolean;
        data?: Array<{
          serverId: string;
          hasConfig: boolean;
          hasTokens: boolean;
          isTokenValid: boolean;
        }>;
        error?: string;
      }>,

    // Cleanup all OAuth credentials for a removed server
    cleanup: (params: { serverId: string }) =>
      ipcRenderer.invoke('krnl/oauth/cleanup', params) as Promise<{
        success: boolean;
        error?: string;
      }>,

    // Listen for OAuth required events triggered by 401 responses
    onOAuthRequired: (
      callback: (data: {
        serverId: string;
        mcpServerUrl: string;
        wwwAuth: string;
      }) => void
    ) => {
      const handler = (_event: any, data: any) => callback(data);
      ipcRenderer.on('krnl/oauth/required', handler);

      return () => {
        ipcRenderer.removeListener('krnl/oauth/required', handler);
      };
    },

    // Listen for credentials expiration events
    onCredentialsExpired: (
      callback: (data: {
        serverId: string;
        reason: 'client_secret_expired' | 'registration_revoked';
        timestamp: number;
      }) => void
    ) => {
      const handler = (_event: any, data: any) => callback(data);
      ipcRenderer.on('krnl/oauth/credentials-expired', handler);

      return () => {
        ipcRenderer.removeListener('krnl/oauth/credentials-expired', handler);
      };
    },

    // ========================================
    // OpenRouter OAuth Methods
    // ========================================

    // Start local OAuth callback server
    startServer: () => ipcRenderer.invoke('krnl/oauth/start-server'),

    // Stop OAuth callback server
    stopServer: () => ipcRenderer.invoke('krnl/oauth/stop-server'),

    // Listen for OAuth callbacks
    onCallback: (callback: (data: { success: boolean; provider?: string; code?: string; error?: string }) => void) => {
      const listener = (_event: any, data: any) => {
        callback(data);
      };
      ipcRenderer.on('krnl/oauth/callback', listener);

      // Return cleanup function
      return () => {
        ipcRenderer.removeListener('krnl/oauth/callback', listener);
      };
    },
  },
};
