import { ipcRenderer } from 'electron';
import {
  CreateChatSessionInput,
  CreateMessageInput,
  UpdateChatSessionInput,
  UpdateMessageInput,
  GetMessagesQuery,
  GetChatSessionsQuery,
  DatabaseResult,
  PaginatedResult,
  ChatSession,
  Message
} from '../../types/database';

export const databaseApi = {
  health: () => ipcRenderer.invoke('krnl/db/health'),

  sessions: {
    create: (input: CreateChatSessionInput) =>
      ipcRenderer.invoke('krnl/db/sessions/create', input),

    get: (id: string) =>
      ipcRenderer.invoke('krnl/db/sessions/get', id),

    list: (query?: GetChatSessionsQuery) =>
      ipcRenderer.invoke('krnl/db/sessions/list', query || {}),

    update: (input: UpdateChatSessionInput) =>
      ipcRenderer.invoke('krnl/db/sessions/update', input),

    delete: (id: string) =>
      ipcRenderer.invoke('krnl/db/sessions/delete', id)
  },

  messages: {
    create: (input: CreateMessageInput) =>
      ipcRenderer.invoke('krnl/db/messages/create', input),

    list: (query: GetMessagesQuery) =>
      ipcRenderer.invoke('krnl/db/messages/list', query),

    search: (searchQuery: string, sessionId?: string, limit?: number) =>
      ipcRenderer.invoke('krnl/db/messages/search', searchQuery, sessionId, limit),

    update: (input: UpdateMessageInput) =>
      ipcRenderer.invoke('krnl/db/messages/update', input),

    deleteAfter: (sessionId: string, afterTimestamp: number) =>
      ipcRenderer.invoke('krnl/db/messages/deleteAfter', sessionId, afterTimestamp)
  },

  generateTitle: (message: string, modelId?: string) =>
    ipcRenderer.invoke('krnl/db/generateTitle', message, modelId)
};
