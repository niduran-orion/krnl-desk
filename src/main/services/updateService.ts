/**
 * No-op update service.
 * Auto-update (electron-updater, update-electron-app) has been removed.
 * No outbound connections to update.electronjs.org or GitHub Releases.
 */
class UpdateService {
  initialize(): void {}
  async checkForUpdates(): Promise<void> {}
}

export const updateService = new UpdateService();
