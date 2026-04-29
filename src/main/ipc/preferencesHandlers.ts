import { ipcMain } from 'electron';
import { preferencesService } from '../services/preferencesService';
import { PreferenceKey, UIPreferences } from '../../types/preferences';
import { getLogger, setLogTimezone } from '../services/logging';

const logger = getLogger();

export function setupPreferencesHandlers() {
  // Get single preference
  ipcMain.removeHandler('krnl/preferences/get');
  ipcMain.handle('krnl/preferences/get', (_, key: PreferenceKey) => {
    try {
      const value = preferencesService.get(key);
      return {
        success: true,
        data: value
      };
    } catch (error) {
      logger.ipc.error('Failed to get preference', { key, error: error instanceof Error ? error.message : error });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  });

  // Set single preference
  ipcMain.removeHandler('krnl/preferences/set');
  ipcMain.handle('krnl/preferences/set', (_, key: PreferenceKey, value: any) => {
    try {
      preferencesService.set(key, value);

      // Update log timezone when timezone preference changes
      if (key === 'timezone' && typeof value === 'string') {
        setLogTimezone(value);
        logger.preferences.info('Log timezone updated', { timezone: value });
      }

      return {
        success: true,
        data: value
      };
    } catch (error) {
      logger.ipc.error('Failed to set preference', { key, error: error instanceof Error ? error.message : error });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  });

  // Get all preferences
  ipcMain.removeHandler('krnl/preferences/getAll');
  ipcMain.handle('krnl/preferences/getAll', () => {
    try {
      const preferences = preferencesService.getAll();
      return {
        success: true,
        data: preferences
      };
    } catch (error) {
      logger.ipc.error('Failed to get all preferences', { error: error instanceof Error ? error.message : error });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  });

  // Reset all preferences
  ipcMain.removeHandler('krnl/preferences/reset');
  ipcMain.handle('krnl/preferences/reset', () => {
    try {
      preferencesService.reset();
      const preferences = preferencesService.getAll();
      return {
        success: true,
        data: preferences
      };
    } catch (error) {
      logger.ipc.error('Failed to reset preferences', { error: error instanceof Error ? error.message : error });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  });

  // Check if preference exists
  ipcMain.removeHandler('krnl/preferences/has');
  ipcMain.handle('krnl/preferences/has', (_, key: PreferenceKey) => {
    try {
      const exists = preferencesService.has(key);
      return {
        success: true,
        data: exists
      };
    } catch (error) {
      logger.ipc.error('Failed to check preference', { key, error: error instanceof Error ? error.message : error });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  });

  // Delete preference
  ipcMain.removeHandler('krnl/preferences/delete');
  ipcMain.handle('krnl/preferences/delete', (_, key: PreferenceKey) => {
    try {
      preferencesService.delete(key);
      return {
        success: true,
        data: true
      };
    } catch (error) {
      logger.ipc.error('Failed to delete preference', { key, error: error instanceof Error ? error.message : error });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  });

  // Export preferences
  ipcMain.removeHandler('krnl/preferences/export');
  ipcMain.handle('krnl/preferences/export', () => {
    try {
      const preferences = preferencesService.export();
      return {
        success: true,
        data: preferences
      };
    } catch (error) {
      logger.ipc.error('Failed to export preferences', { error: error instanceof Error ? error.message : error });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  });

  // Import preferences
  ipcMain.removeHandler('krnl/preferences/import');
  ipcMain.handle('krnl/preferences/import', (_, preferences: Partial<UIPreferences>) => {
    try {
      preferencesService.import(preferences);
      const updatedPreferences = preferencesService.getAll();
      return {
        success: true,
        data: updatedPreferences
      };
    } catch (error) {
      logger.ipc.error('Failed to import preferences', { preferencesKeys: Object.keys(preferences), error: error instanceof Error ? error.message : error });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  });

  // Get store info (for debugging)
  ipcMain.removeHandler('krnl/preferences/info');
  ipcMain.handle('krnl/preferences/info', () => {
    try {
      const info = {
        path: preferencesService.getStorePath(),
        size: preferencesService.getStoreSize()
      };
      return {
        success: true,
        data: info
      };
    } catch (error) {
      logger.ipc.error('Failed to get store info', { error: error instanceof Error ? error.message : error });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  });

  logger.ipc.info('Preferences IPC handlers registered');
}
