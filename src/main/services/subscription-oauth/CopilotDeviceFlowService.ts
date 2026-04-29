// src/main/services/subscription-oauth/CopilotDeviceFlowService.ts
//
// GitHub Copilot no usa Authorization Code + PKCE como Anthropic/OpenAI.
// Usa Device Flow (RFC 8628): el usuario ve un código en pantalla y lo introduce
// en github.com/login/device — igual que hace OpenCode con /connect.
//
// Este servicio gestiona todo ese flujo de forma nativa en Levante.

import { shell } from 'electron';
import { OAuthTokenStore } from '../oauth/OAuthTokenStore';
import { preferencesService } from '../preferencesService';
import { getLogger } from '../logging';
import { getProviderConfig } from './providers';

const logger = getLogger();
const TOKEN_STORE_SERVER_ID = 'github-copilot-subscription';

export interface DeviceCodeResponse {
  device_code: string;
  user_code: string;       // Ej: "B466-C720" — lo que muestra al usuario
  verification_uri: string; // "https://github.com/login/device"
  expires_in: number;
  interval: number;        // Segundos entre polls al tokenEndpoint
}

export interface CopilotTokenInfo {
  githubToken: string;    // Token de GitHub OAuth (gho_xxx)
  copilotToken: string;   // Token de sesión de Copilot (efímero, expira ~30min)
  copilotTokenExpiresAt: number;
}

export class CopilotDeviceFlowService {
  private tokenStore = new OAuthTokenStore(preferencesService);
  private config = getProviderConfig('copilot');

  // ── Paso 1: Solicitar device code ────────────────────────────────────────
  async startDeviceFlow(): Promise<DeviceCodeResponse> {
    logger.oauth?.info('[Copilot] Starting device flow');

    const response = await fetch(this.config.deviceCodeEndpoint!, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: this.config.clientId,
        scope: this.config.scopes,
      }),
    });

    if (!response.ok) {
      throw new Error(`Device code request failed (${response.status})`);
    }

    const data = await response.json() as DeviceCodeResponse;

    // Abrir github.com/login/device automáticamente en el navegador
    await shell.openExternal(data.verification_uri);

    logger.oauth?.info('[Copilot] Device flow started', {
      userCode: data.user_code,
      verificationUri: data.verification_uri,
      expiresIn: data.expires_in,
    });

    return data;
  }

  // ── Paso 2: Hacer polling hasta que el usuario autorice ──────────────────
  async pollForToken(deviceCode: string, interval: number): Promise<string> {
    logger.oauth?.info('[Copilot] Polling for GitHub token...');

    const pollInterval = Math.max(interval, 5) * 1000;
    const maxAttempts = 60; // ~5 minutos máximo

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      await new Promise(resolve => setTimeout(resolve, pollInterval));

      const response = await fetch(this.config.tokenEndpoint, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          client_id: this.config.clientId,
          device_code: deviceCode,
          grant_type: 'urn:ietf:params:oauth:grant-type:device_code',
        }),
      });

      const data = await response.json() as any;

      if (data.access_token) {
        logger.oauth?.info('[Copilot] GitHub token obtained');
        return data.access_token;
      }

      if (data.error === 'authorization_pending') {
        continue; // El usuario todavía no ha autorizado, seguimos esperando
      }

      if (data.error === 'slow_down') {
        await new Promise(resolve => setTimeout(resolve, 5000));
        continue;
      }

      // Cualquier otro error es fatal
      throw new Error(`Device flow error: ${data.error} - ${data.error_description || ''}`);
    }

    throw new Error('Device flow timed out. Please try again.');
  }

  // ── Paso 3: Intercambiar token de GitHub por token de sesión de Copilot ──
  async getCopilotSessionToken(githubToken: string): Promise<{ token: string; expiresAt: number }> {
    logger.oauth?.info('[Copilot] Exchanging GitHub token for Copilot session token');

    const response = await fetch('https://api.github.com/copilot_internal/v2/token', {
      headers: {
        'Authorization': `token ${githubToken}`,
        'Accept': 'application/json',
        ...this.config.oauthApiHeaders,
      },
    });

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new Error(`Copilot token exchange failed (${response.status}): ${body}`);
    }

    const data = await response.json() as { token: string; expires_at: number };

    return {
      token: data.token,
      expiresAt: data.expires_at * 1000, // Convertir a ms
    };
  }

  // ── Guardar tokens en el keychain ────────────────────────────────────────
  async saveTokens(githubToken: string): Promise<void> {
    await this.tokenStore.saveTokens(TOKEN_STORE_SERVER_ID, {
      accessToken: githubToken,
      refreshToken: githubToken, // GitHub tokens no tienen refresh, reutilizamos el mismo
      expiresAt: Date.now() + (365 * 24 * 60 * 60 * 1000), // 1 año (GitHub tokens no expiran por defecto)
      tokenType: 'Bearer',
      scope: this.config.scopes,
    });

    logger.oauth?.info('[Copilot] Tokens saved to keychain');
  }

  // ── Obtener token válido para hacer requests ─────────────────────────────
  // Los tokens de sesión de Copilot expiran ~30min, así que los renovamos automáticamente.
  private cachedCopilotToken?: { token: string; expiresAt: number };

  async getValidAccessToken(): Promise<string> {
    // Si el token de sesión todavía es válido (con 5min de margen), lo devolvemos
    if (
      this.cachedCopilotToken &&
      this.cachedCopilotToken.expiresAt > Date.now() + 5 * 60 * 1000
    ) {
      return this.cachedCopilotToken.token;
    }

    // Obtener el GitHub token guardado
    const stored = await this.tokenStore.getTokens(TOKEN_STORE_SERVER_ID);
    if (!stored?.accessToken) {
      throw new Error('GitHub Copilot not connected. Please connect your account in Settings > Models.');
    }

    // Renovar el token de sesión de Copilot
    const { token, expiresAt } = await this.getCopilotSessionToken(stored.accessToken);
    this.cachedCopilotToken = { token, expiresAt };

    logger.oauth?.info('[Copilot] Session token refreshed', {
      expiresAt: new Date(expiresAt).toISOString(),
    });

    return token;
  }

  // ── Estado de la conexión ────────────────────────────────────────────────
  async getStatus(): Promise<{ isConnected: boolean; isExpired: boolean }> {
    const stored = await this.tokenStore.getTokens(TOKEN_STORE_SERVER_ID);
    return {
      isConnected: !!stored?.accessToken,
      isExpired: false, // GitHub tokens no expiran por defecto
    };
  }

  // ── Desconectar / revocar ────────────────────────────────────────────────
  async disconnect(): Promise<void> {
    await this.tokenStore.deleteTokens(TOKEN_STORE_SERVER_ID);
    this.cachedCopilotToken = undefined;
    logger.oauth?.info('[Copilot] Disconnected');
  }
}

// Singleton
let instance: CopilotDeviceFlowService | null = null;

export function getCopilotService(): CopilotDeviceFlowService {
  if (!instance) {
    instance = new CopilotDeviceFlowService();
  }
  return instance;
}
