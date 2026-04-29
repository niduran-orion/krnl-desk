import { ipcMain } from 'electron';
import { getLogger } from '../services/logging';
import { getCopilotService } from '../services/subscription-oauth/CopilotDeviceFlowService';

const logger = getLogger();

export function setupCopilotHandlers(): void {
  ipcMain.removeHandler('krnl/copilot/startDeviceFlow');
  ipcMain.removeHandler('krnl/copilot/pollForToken');
  ipcMain.removeHandler('krnl/copilot/getStatus');
  ipcMain.removeHandler('krnl/copilot/disconnect');

  ipcMain.handle('krnl/copilot/startDeviceFlow', async () => {
    try {
      const copilot = getCopilotService();
      const data = await copilot.startDeviceFlow();
      return { success: true, data };
    } catch (error) {
      logger.oauth?.error('[Copilot IPC] startDeviceFlow failed', {
        error: error instanceof Error ? error.message : error,
      });
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle(
    'krnl/copilot/pollForToken',
    async (_, { deviceCode, interval }: { deviceCode: string; interval: number }) => {
      try {
        const copilot = getCopilotService();
        const githubToken = await copilot.pollForToken(deviceCode, interval);
        await copilot.saveTokens(githubToken);
        return { success: true };
      } catch (error) {
        logger.oauth?.error('[Copilot IPC] pollForToken failed', {
          error: error instanceof Error ? error.message : error,
        });
        return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
      }
    }
  );

  ipcMain.handle('krnl/copilot/getStatus', async () => {
    try {
      const copilot = getCopilotService();
      const status = await copilot.getStatus();
      return { success: true, data: status };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('krnl/copilot/disconnect', async () => {
    try {
      const copilot = getCopilotService();
      await copilot.disconnect();
      return { success: true };
    } catch (error) {
      logger.oauth?.error('[Copilot IPC] disconnect failed', {
        error: error instanceof Error ? error.message : error,
      });
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('krnl/copilot/fetchModels', async () => {
    try {
      const copilot = getCopilotService();
      const accessToken = await copilot.getValidAccessToken();

      const response = await fetch('https://api.githubcopilot.com/models', {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'editor-version': 'vscode/1.99.0',
          'editor-plugin-version': 'copilot/1.0.0',
          'user-agent': 'GithubCopilot/1.0.0',
          'copilot-integration-id': 'vscode-chat',
        },
      });

      if (!response.ok) {
        throw new Error(`Copilot models fetch failed: ${response.status}`);
      }

      const data = await response.json() as any;
      const models = (data.data || data.models || []) as any[];

      return { success: true, data: models };
    } catch (error) {
      logger.oauth?.error('[Copilot IPC] fetchModels failed', {
        error: error instanceof Error ? error.message : error,
      });
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });
}
