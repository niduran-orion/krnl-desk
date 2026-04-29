import { ipcRenderer } from 'electron';
import type {
  CreateProjectInput,
  UpdateProjectInput,
  Project,
  ChatSession,
  DatabaseResult,
} from '../../types/database';

export const projectsApi = {
  create: (input: CreateProjectInput): Promise<DatabaseResult<Project>> =>
    ipcRenderer.invoke('krnl/projects/create', input),
  get: (id: string): Promise<DatabaseResult<Project | null>> =>
    ipcRenderer.invoke('krnl/projects/get', id),
  list: (): Promise<DatabaseResult<Project[]>> =>
    ipcRenderer.invoke('krnl/projects/list'),
  update: (input: UpdateProjectInput): Promise<DatabaseResult<Project>> =>
    ipcRenderer.invoke('krnl/projects/update', input),
  delete: (id: string): Promise<DatabaseResult<boolean>> =>
    ipcRenderer.invoke('krnl/projects/delete', id),
  getSessions: (projectId: string): Promise<DatabaseResult<ChatSession[]>> =>
    ipcRenderer.invoke('krnl/projects/sessions', projectId),
  addFiles: (projectId: string): Promise<DatabaseResult<string[]>> =>
    ipcRenderer.invoke('krnl/projects/addFiles', projectId),
};
