// src/main/services/ai/providerResolver.ts
// 
// CAMBIO: Añadir el case 'copilot' en configureProvider() y la función configureCopilot().
// Pegar esto en el switch de configureProvider y añadir la función al final del archivo.

// ── 1. En el switch de configureProvider(), añadir ANTES del default: ─────

/*
    case "copilot":
      return await configureCopilot(provider, modelId);
*/

// ── 2. Añadir esta función al final del archivo ───────────────────────────

/**
 * Configure GitHub Copilot provider
 * Uses Device Flow OAuth — tokens de sesión se renuevan automáticamente cada ~30min.
 */
async function configureCopilot(provider: ProviderConfig, modelId: string): Promise<LanguageModel> {
  const { getCopilotService } = await import('../subscription-oauth/CopilotDeviceFlowService');
  const copilot = getCopilotService();

  logger.aiSdk.info('[Copilot] Configuring provider', { modelId });

  // createOpenAICompatible con fetch interceptado para inyectar el token de Copilot
  const copilotProvider = createOpenAICompatible({
    name: 'copilot',
    baseURL: 'https://api.githubcopilot.com',
    apiKey: 'copilot-placeholder', // Se sobreescribe en el fetch interceptado
    fetch: async (input: RequestInfo | URL, init?: RequestInit) => {
      const accessToken = await copilot.getValidAccessToken();

      const headers = new Headers(init?.headers);
      headers.set('Authorization', `Bearer ${accessToken}`);
      // Headers requeridos por la API de Copilot
      headers.set('editor-version', 'vscode/1.99.0');
      headers.set('editor-plugin-version', 'copilot/1.0.0');
      headers.set('user-agent', 'GithubCopilot/1.0.0');
      headers.set('copilot-integration-id', 'vscode-chat');

      const reqUrl =
        typeof input === 'string'
          ? input
          : input instanceof URL
            ? input.toString()
            : (input as Request).url;

      logger.aiSdk.debug('[Copilot] Request', { url: reqUrl });

      const response = await fetch(input, { ...init, headers });

      if (!response.ok) {
        const cloned = response.clone();
        const body = await cloned.text().catch(() => '');
        logger.aiSdk.error('[Copilot] Request failed', {
          status: response.status,
          body: body.substring(0, 500),
          url: reqUrl,
        });
      }

      return response;
    },
  });

  return copilotProvider(modelId);
}
