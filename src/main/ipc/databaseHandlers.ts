import { ipcMain } from "electron";
import { chatService } from "../services/chatService";
import { databaseService } from "../services/databaseService";
import { titleGenerationService } from "../services/titleGenerationService";
import {
  CreateChatSessionInput,
  CreateMessageInput,
  UpdateChatSessionInput,
  UpdateMessageInput,
  GetMessagesQuery,
  GetChatSessionsQuery,
} from "../../types/database";
import { getLogger } from '../services/logging';

const logger = getLogger();

export function setupDatabaseHandlers() {
  // Database health check
  ipcMain.removeHandler("krnl/db/health");
  ipcMain.handle("krnl/db/health", async () => {
    try {
      const isHealthy = await databaseService.healthCheck();
      const info = databaseService.getDatabaseInfo();

      return {
        success: true,
        data: {
          healthy: isHealthy,
          ...info,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  });

  // Chat Sessions
  ipcMain.removeHandler("krnl/db/sessions/create");
  ipcMain.handle(
    "krnl/db/sessions/create",
    async (_, input: CreateChatSessionInput) => {
      return await chatService.createSession(input);
    }
  );

  ipcMain.removeHandler("krnl/db/sessions/get");
  ipcMain.handle("krnl/db/sessions/get", async (_, id: string) => {
    return await chatService.getSession(id);
  });

  ipcMain.removeHandler("krnl/db/sessions/list");
  ipcMain.handle(
    "krnl/db/sessions/list",
    async (_, query: GetChatSessionsQuery) => {
      return await chatService.getSessions(query);
    }
  );

  ipcMain.removeHandler("krnl/db/sessions/update");
  ipcMain.handle(
    "krnl/db/sessions/update",
    async (_, input: UpdateChatSessionInput) => {
      return await chatService.updateSession(input);
    }
  );

  ipcMain.removeHandler("krnl/db/sessions/delete");
  ipcMain.handle("krnl/db/sessions/delete", async (_, id: string) => {
    return await chatService.deleteSession(id);
  });

  // Messages
  ipcMain.removeHandler("krnl/db/messages/create");
  ipcMain.handle(
    "krnl/db/messages/create",
    async (_, input: CreateMessageInput) => {
      return await chatService.createMessage(input);
    }
  );

  ipcMain.removeHandler("krnl/db/messages/list");
  ipcMain.handle(
    "krnl/db/messages/list",
    async (_, query: GetMessagesQuery) => {
      return await chatService.getMessages(query);
    }
  );

  ipcMain.removeHandler("krnl/db/messages/search");
  ipcMain.handle(
    "krnl/db/messages/search",
    async (_, searchQuery: string, sessionId?: string, limit?: number) => {
      return await chatService.searchMessages(searchQuery, sessionId, limit);
    }
  );

  // Update message
  ipcMain.removeHandler("krnl/db/messages/update");
  ipcMain.handle(
    "krnl/db/messages/update",
    async (_, input: UpdateMessageInput) => {
      return await chatService.updateMessage(input);
    }
  );

  // Delete messages after timestamp
  ipcMain.removeHandler("krnl/db/messages/deleteAfter");
  ipcMain.handle(
    "krnl/db/messages/deleteAfter",
    async (_, sessionId: string, afterTimestamp: number) => {
      return await chatService.deleteMessagesAfter(sessionId, afterTimestamp);
    }
  );

  // Title generation
  ipcMain.removeHandler("krnl/db/generateTitle");
  ipcMain.handle("krnl/db/generateTitle", async (_, message: string, modelId?: string) => {
    try {
      const title = await titleGenerationService.generateTitle(message, modelId);
      return {
        success: true,
        data: title,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  });

  logger.ipc.info('Database IPC handlers registered');
}
