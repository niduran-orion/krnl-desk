import type { Model } from '../../../../types/models';
import { getRendererLogger } from '@/services/logger';

const logger = getRendererLogger();

/**
 * Fetch models from an OpenAI-compatible endpoint (/v1/models).
 */
export async function fetchOpenAICompatibleModels(baseUrl: string, apiKey?: string): Promise<Model[]> {
  try {
    // Ensure the base URL has /v1 suffix
    const cleanBase = baseUrl.replace(/\/$/, '');
    const modelsUrl = cleanBase.endsWith('/v1')
      ? `${cleanBase}/models`
      : `${cleanBase}/v1/models`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (apiKey) {
      headers['Authorization'] = `Bearer ${apiKey}`;
    }

    const response = await fetch(modelsUrl, { headers });

    if (!response.ok) {
      throw new Error(`Models fetch failed: ${response.status}`);
    }

    const data = await response.json() as any;
    const models = (data.data || data.models || []) as any[];

    return models.map((m: any): Model => ({
      id: m.id,
      name: m.name || m.id,
      provider: 'openai-compatible',
      contextLength: m.context_length || m.context_window || 0,
      // Assume tools by default for OpenAI-compatible endpoints
      capabilities: ['text', 'tools'],
      isAvailable: true,
      userDefined: false,
    }));
  } catch (error) {
    logger.models?.warn('[OpenAI-Compatible] Failed to fetch models', {
      baseUrl,
      error: error instanceof Error ? error.message : error,
    });
    return [];
  }
}
