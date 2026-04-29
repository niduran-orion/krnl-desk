import { ipcRenderer } from 'electron';
import type {
  SkillBundleResponse,
  SkillsCatalogResponse,
  SkillCategory,
  InstalledSkill,
  IPCResult,
  InstallSkillOptions,
  UninstallSkillOptions,
  ListInstalledSkillsOptions,
  SetUserInvocableOptions,
} from '../../types/skills';

export const skillsApi = {
  getCatalog: (): Promise<IPCResult<SkillsCatalogResponse>> =>
    ipcRenderer.invoke('krnl/skills:getCatalog'),

  getCategories: (): Promise<IPCResult<{ categories: SkillCategory[] }>> =>
    ipcRenderer.invoke('krnl/skills:getCategories'),

  getBundle: (skillId: string): Promise<IPCResult<SkillBundleResponse>> =>
    ipcRenderer.invoke('krnl/skills:getBundle', skillId),

  install: (bundle: SkillBundleResponse, options?: InstallSkillOptions): Promise<IPCResult<InstalledSkill>> =>
    ipcRenderer.invoke('krnl/skills:install', { bundle, options }),

  uninstall: (skillId: string, options: UninstallSkillOptions): Promise<IPCResult<boolean>> =>
    ipcRenderer.invoke('krnl/skills:uninstall', { skillId, options }),

  listInstalled: (options?: ListInstalledSkillsOptions): Promise<IPCResult<InstalledSkill[]>> =>
    ipcRenderer.invoke('krnl/skills:listInstalled', { options }),

  isInstalled: (skillId: string): Promise<IPCResult<boolean>> =>
    ipcRenderer.invoke('krnl/skills:isInstalled', skillId),

  setUserInvocable: (
    skillId: string,
    userInvocable: boolean,
    options: SetUserInvocableOptions
  ): Promise<IPCResult<InstalledSkill>> =>
    ipcRenderer.invoke('krnl/skills:setUserInvocable', { skillId, userInvocable, options }),

  installFromZip: (
    zipPath: string,
    options?: InstallSkillOptions
  ): Promise<IPCResult<InstalledSkill>> =>
    ipcRenderer.invoke('krnl/skills:installFromZip', { zipPath, options }),

  installFromZipBuffer: (
    buffer: ArrayBuffer,
    fileName: string,
    options?: InstallSkillOptions
  ): Promise<IPCResult<InstalledSkill>> =>
    ipcRenderer.invoke('krnl/skills:installFromZipBuffer', { buffer, fileName, options }),

  selectZipFile: (): Promise<IPCResult<string | null>> =>
    ipcRenderer.invoke('krnl/skills:selectZipFile'),
};
