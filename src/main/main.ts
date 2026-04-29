// Fix PATH for packaged macOS/Linux apps - must be first import
// Safe on Windows (no-op), required for macOS/Linux GUI apps
import fixPath from "fix-path";
fixPath();

import { app, BrowserWindow, protocol } from "electron";
import { join } from "path";
import { config } from "dotenv";
import { initializeLogger } from "./services/logging";
import { deepLinkService } from "./services/deepLinkService";
import { oauthCallbackServer } from "./services/oauthCallbackServer";
import { createApplicationMenu } from "./menu";
import { widgetProxyService } from "./services/widgetProxy";

// Lifecycle modules
import { initializeServices, registerIPCHandlers } from "./lifecycle/initialization";
import { createMainWindow } from "./lifecycle/window";
import { registerAppEvents, setupDeepLinkHandling } from "./lifecycle/events";
import { setupLogViewerHandlers } from "./ipc/logViewerHandlers";

// Load environment variables
config({ path: join(__dirname, "../../.env.local") });
config({ path: join(__dirname, "../../.env") });

// Set app.name before app.whenReady() so safeStorage (Chromium keychain)
// registers the entry as "Krnl Safe Storage" instead of "Chromium Safe Storage",
// preventing repeated keychain password prompts.
app.name = "Krnl";

// Register krnl-fs scheme as privileged (must be before app.whenReady)
protocol.registerSchemesAsPrivileged([
  {
    scheme: "krnl-fs",
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
  {
    scheme: "levante-fs",
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
]);

// Initialize logger
initializeLogger();

// Register custom protocol for deep linking
if (process.defaultApp) {
  // Development mode
  if (process.argv.length >= 2) {
    app.setAsDefaultProtocolClient("krnl", process.execPath, [
      join(__dirname, "../../"),
    ]);
  }
} else {
  // Production mode
  app.setAsDefaultProtocolClient("krnl");
}

// Keep global reference to main window
let mainWindow: BrowserWindow | null = null;

// App ready event
app.whenReady().then(async () => {
  try {
    // Start widget proxy HTTP server for serving widget HTML with permissive CSP
    await widgetProxyService.start();

    // Initialize all services
    await initializeServices();

    // Register all IPC handlers
    await registerIPCHandlers(() => mainWindow);

    // Create main window
    mainWindow = createMainWindow();

    // Register log viewer handlers (requires mainWindow instance)
    setupLogViewerHandlers(mainWindow);

    // Create application menu
    createApplicationMenu(mainWindow);

    // Register main window with services
    deepLinkService.setMainWindow(mainWindow);
    oauthCallbackServer.setMainWindow(mainWindow);

    // Register app event handlers
    registerAppEvents(() => mainWindow);

    // Setup deep link handling (Windows/Linux)
    setupDeepLinkHandling();
  } catch (error) {
    console.error('Fatal error during app initialization:', error);
    // Show error dialog and quit
    const { dialog } = await import('electron');
    dialog.showErrorBox(
      'Initialization Error',
      `Failed to start the application:\n\n${error instanceof Error ? error.message : String(error)}`
    );
    app.quit();
  }
});
