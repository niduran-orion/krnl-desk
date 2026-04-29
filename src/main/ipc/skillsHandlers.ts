import { ipcMain, dialog, BrowserWindow } from 'electron';
import { getLogger } from '../services/logging';
import { skillsService } from '../services/skillsService';
import type {
  SkillBundleResponse,
  InstallSkillOptions,
  UninstallSkillOptions,
  ListInstalledSkillsOptions,
  SetUserInvocableOptions,
} from '../../types/skills';

const logger = getLogger();

function ok<T>(data: T) {
  return { success: true as const, data };
}

function fail(error: unknown) {
  return {
    success: false as const,
    error: error instanceof Error ? error.message : String(error),
  };
}

export function setupSkillsHandlers(): void {
  ipcMain.removeHandler('krnl/skills:getCatalog');
  ipcMain.handle('krnl/skills:getCatalog', async () => {
    try {
      const data = await skillsService.getCatalog();
      return ok(data);
    } catch (error) {
      logger.ipc.error('Failed to fetch skills catalog', {
        error: error instanceof Error ? error.message : String(error),
      });
      return fail(error);
    }
  });

  ipcMain.removeHandler('krnl/skills:getCategories');
  ipcMain.handle('krnl/skills:getCategories', async () => {
    try {
      const data = await skillsService.getCategories();
      return ok(data);
    } catch (error) {
      logger.ipc.error('Failed to fetch skills categories', {
        error: error instanceof Error ? error.message : String(error),
      });
      return fail(error);
    }
  });

  ipcMain.removeHandler('krnl/skills:getBundle');
  ipcMain.handle('krnl/skills:getBundle', async (_, skillId: string) => {
    try {
      const data = await skillsService.getBundle(skillId);
      return ok(data);
    } catch (error) {
      logger.ipc.error('Failed to fetch skill bundle', {
        skillId,
        error: error instanceof Error ? error.message : String(error),
      });
      return fail(error);
    }
  });

  ipcMain.removeHandler('krnl/skills:install');
  ipcMain.handle('krnl/skills:install', async (_, payload: {
    bundle: SkillBundleResponse;
    options?: InstallSkillOptions;
  }) => {
    if (!payload?.bundle?.id) {
      return fail(new Error('Invalid install payload: bundle.id is required'));
    }
    try {
      const installed = await skillsService.installSkill(payload.bundle, payload.options);
      return ok(installed);
    } catch (error) {
      logger.ipc.error('Failed to install skill', {
        skillId: payload?.bundle?.id,
        scope: payload?.options?.scope,
        error: error instanceof Error ? error.message : String(error),
      });
      return fail(error);
    }
  });

  ipcMain.removeHandler('krnl/skills:installFromZip');
  ipcMain.handle('krnl/skills:installFromZip', async (_, payload: {
    zipPath: string;
    options?: InstallSkillOptions;
  }) => {
    if (!payload?.zipPath) {
      return fail(new Error('zipPath is required'));
    }

    if (payload.options?.scope === 'project' && !payload.options.projectId) {
      return fail(new Error('projectId is required when scope is "project"'));
    }

    try {
      const installed = await skillsService.installFromZip(payload.zipPath, payload.options);
      return ok(installed);
    } catch (error) {
      logger.ipc.error('Failed to install skill from zip', {
        zipPath: payload.zipPath,
        scope: payload.options?.scope,
        projectId: payload.options?.projectId,
        error: error instanceof Error ? error.message : String(error),
      });
      return fail(error);
    }
  });

  ipcMain.removeHandler('krnl/skills:installFromZipBuffer');
  ipcMain.handle('krnl/skills:installFromZipBuffer', async (_, payload: {
    buffer: ArrayBuffer;
    fileName: string;
    options?: InstallSkillOptions;
  }) => {
    if (!payload?.buffer) {
      return fail(new Error('buffer is required'));
    }

    const os = await import('node:os');
    const fs = await import('node:fs/promises');
    const path = await import('node:path');
    const tempPath = path.join(os.tmpdir(), `levante-drop-${Date.now()}-${payload.fileName || 'skill.zip'}`);

    try {
      await fs.writeFile(tempPath, Buffer.from(payload.buffer));
      const installed = await skillsService.installFromZip(tempPath, payload.options);
      return ok(installed);
    } catch (error) {
      logger.ipc.error('Failed to install skill from zip buffer', {
        error: error instanceof Error ? error.message : String(error),
      });
      return fail(error);
    } finally {
      await import('node:fs/promises').then((f) => f.rm(tempPath, { force: true }).catch(() => {}));
    }
  });

  ipcMain.removeHandler('krnl/skills:selectZipFile');
  ipcMain.handle('krnl/skills:selectZipFile', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);

    const dialogOptions: Electron.OpenDialogOptions = {
      title: 'Select Skill Package',
      buttonLabel: 'Select',
      filters: [{ name: 'Skill Packages', extensions: ['zip', 'skill'] }],
      properties: ['openFile'],
    };

    const result =
      win && !win.isDestroyed()
        ? await dialog.showOpenDialog(win, dialogOptions)
        : await dialog.showOpenDialog(dialogOptions);

    if (result.canceled || result.filePaths.length === 0) {
      return ok(null);
    }

    return ok(result.filePaths[0]);
  });

  ipcMain.removeHandler('krnl/skills:uninstall');
  ipcMain.handle('krnl/skills:uninstall', async (_, payload: {
    skillId: string;
    options: UninstallSkillOptions;
  }) => {
    if (!payload?.skillId) {
      return fail(new Error('Invalid uninstall payload: skillId is required'));
    }
    if (!payload?.options?.scope) {
      return fail(new Error('Invalid uninstall payload: options.scope is required'));
    }
    try {
      await skillsService.uninstallSkill(payload.skillId, payload.options);
      return ok(true);
    } catch (error) {
      logger.ipc.error('Failed to uninstall skill', {
        skillId: payload?.skillId,
        scope: payload?.options?.scope,
        error: error instanceof Error ? error.message : String(error),
      });
      return fail(error);
    }
  });

  ipcMain.removeHandler('krnl/skills:setUserInvocable');
  ipcMain.handle('krnl/skills:setUserInvocable', async (_, payload: {
    skillId: string;
    userInvocable: boolean;
    options: SetUserInvocableOptions;
  }) => {
    if (!payload?.skillId) {
      return fail(new Error('Invalid setUserInvocable payload: skillId is required'));
    }
    if (typeof payload?.userInvocable !== 'boolean') {
      return fail(new Error('Invalid setUserInvocable payload: userInvocable must be boolean'));
    }
    if (!payload?.options?.scope) {
      return fail(new Error('Invalid setUserInvocable payload: options.scope is required'));
    }
    if (payload.options.scope === 'project' && !payload.options.projectId) {
      return fail(new Error('projectId is required when scope is "project"'));
    }

    try {
      const data = await skillsService.setUserInvocable(
        payload.skillId,
        payload.userInvocable,
        payload.options
      );
      return ok(data);
    } catch (error) {
      logger.ipc.error('Failed to set skill user-invocable', {
        skillId: payload?.skillId,
        scope: payload?.options?.scope,
        projectId: payload?.options?.projectId,
        error: error instanceof Error ? error.message : String(error),
      });
      return fail(error);
    }
  });

  ipcMain.removeHandler('krnl/skills:listInstalled');
  ipcMain.handle('krnl/skills:listInstalled', async (_, payload?: {
    options?: ListInstalledSkillsOptions;
  }) => {
    const options = payload?.options ?? {};

    // Validate mode + projectId combination
    if (options.mode === 'project-merged' && !options.projectId) {
      return fail(new Error('projectId is required when mode is "project-merged"'));
    }

    try {
      const data = await skillsService.listInstalledSkills(options);
      return ok(data);
    } catch (error) {
      logger.ipc.error('Failed to list installed skills', {
        mode: options.mode,
        error: error instanceof Error ? error.message : String(error),
      });
      return fail(error);
    }
  });

  ipcMain.removeHandler('krnl/skills:isInstalled');
  ipcMain.handle('krnl/skills:isInstalled', async (_, skillId: string) => {
    try {
      const data = await skillsService.isInstalled(skillId);
      return ok(data);
    } catch (error) {
      logger.ipc.error('Failed to check if skill is installed', {
        skillId,
        error: error instanceof Error ? error.message : String(error),
      });
      return fail(error);
    }
  });

  logger.ipc.info('Skills IPC handlers registered');
}
