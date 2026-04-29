import { ipcMain, dialog, BrowserWindow } from 'electron';
import { projectService } from '../services/projectService';
import { CreateProjectInput, UpdateProjectInput } from '../../types/database';
import { getLogger } from '../services/logging';

const logger = getLogger();

export function setupProjectHandlers(): void {
  ipcMain.removeHandler('krnl/projects/create');
  ipcMain.handle('krnl/projects/create', async (_, input: CreateProjectInput) => {
    return await projectService.createProject(input);
  });

  ipcMain.removeHandler('krnl/projects/get');
  ipcMain.handle('krnl/projects/get', async (_, id: string) => {
    return await projectService.getProject(id);
  });

  ipcMain.removeHandler('krnl/projects/list');
  ipcMain.handle('krnl/projects/list', async () => {
    return await projectService.listProjects();
  });

  ipcMain.removeHandler('krnl/projects/update');
  ipcMain.handle('krnl/projects/update', async (_, input: UpdateProjectInput) => {
    return await projectService.updateProject(input);
  });

  ipcMain.removeHandler('krnl/projects/delete');
  ipcMain.handle('krnl/projects/delete', async (_, id: string) => {
    return await projectService.deleteProject(id);
  });

  ipcMain.removeHandler('krnl/projects/sessions');
  ipcMain.handle('krnl/projects/sessions', async (_, projectId: string) => {
    return await projectService.getProjectSessions(projectId);
  });

  ipcMain.removeHandler('krnl/projects/addFiles');
  ipcMain.handle('krnl/projects/addFiles', async (event, projectId: string) => {
    const win = BrowserWindow.fromWebContents(event.sender);

    const dialogOptions: Electron.OpenDialogOptions = {
      title: 'Add files to project',
      buttonLabel: 'Add',
      properties: ['openFile', 'multiSelections'],
    };

    const result = win && !win.isDestroyed()
      ? await dialog.showOpenDialog(win, dialogOptions)
      : await dialog.showOpenDialog(dialogOptions);

    if (result.canceled || result.filePaths.length === 0) {
      return { data: [], success: true };
    }

    return await projectService.addFilesToProject(projectId, result.filePaths);
  });

  logger.ipc.info('Project IPC handlers registered');
}
