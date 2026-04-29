import { ipcRenderer } from 'electron';
import type { AnnouncementCategory } from '../../types/announcement';

export const announcementsApi = {
  /**
   * Check for new announcements
   */
  check: () => ipcRenderer.invoke('krnl/announcements/check'),

  /**
   * Mark an announcement as seen (per-category tracking)
   */
  markSeen: (id: string, category: AnnouncementCategory) =>
    ipcRenderer.invoke('krnl/announcements/mark-seen', id, category),

  /**
   * Enable privacy consent and mark announcement as seen
   */
  enablePrivacy: (id: string) => ipcRenderer.invoke('krnl/announcements/enable-privacy', id),
};
