/**
 * No-op announcement service.
 * Remote announcement polling (services.levanteapp.com) has been removed.
 * All methods are stubs that resolve immediately without any network calls.
 */
class AnnouncementService {
  initialize(): void {}
  cleanup(): void {}
  async checkForAnnouncements(): Promise<null> { return null; }
  async markAsSeen(_announcementId: string, _category: string): Promise<void> {}
  async enablePrivacyConsent(_announcementId: string): Promise<void> {}
}

export const announcementService = new AnnouncementService();
