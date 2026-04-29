import type { Model } from '../../../../types/models';
import { getRendererLogger } from '@/services/logger';

const logger = getRendererLogger();

/**
 * Detect capabilities for a Copilot model by its ID.
 * Most Copilot models (GPT-4, Claude, Gemini) support tools and vision.
 */
function detectCapabilities(modelId: string): string[] {
  const id = modelId.toLowerCase();
  const caps: string[] = ['text'];

  // Models that support tool calling
  const supportsTools =
    id.includes('gpt-4') ||
    id.includes('gpt-4.1') ||
    id.includes('gpt-4o') ||
    id.includes('claude') ||
    id.includes('gemini') ||
    id.includes('o1') ||
    id.includes('o3') ||
    id.includes('o4') ||
    id.includes('codex');

  if (supportsTools) caps.push('tools');

  // Models that support vision
  const supportsVision =
    id.includes('gpt-4o') ||
    id.includes('gpt-4.1') ||
    id.includes('claude-3') ||
    id.includes('claude-haiku') ||
    id.includes('claude-sonnet') ||
    id.includes('claude-opus') ||
    id.includes('gemini');

  if (supportsVision) caps.push('vision');

  return caps;
}

/**
 * Fetch models from GitHub Copilot API using the stored session token.
 */
export async function fetchCopilotModels(): Promise<Model[]> {
  try {
    const models = await window.krnl.copilot.fetchModels();

    return models
      // Filter: only chat/completion models (exclude embedding, etc.)
      .filter((m: any) => {
        const caps: string[] = m.capabilities?.type ?? m.capabilities ?? [];
        if (Array.isArray(caps) && caps.length > 0) {
          return caps.some((c: string) =>
            c === 'chat' || c === 'conversation' || c === 'text-completion'
          );
        }
        // If no capability info, include by default
        return true;
      })
      .map((m: any): Model => ({
        id: m.id,
        name: m.name || m.id,
        provider: 'copilot',
        contextLength: m.context_window || m.context_length || 0,
        capabilities: detectCapabilities(m.id),
        isAvailable: true,
        userDefined: false,
      }));
  } catch (error) {
    logger.models?.warn('[Copilot] Failed to fetch models, using fallback', {
      error: error instanceof Error ? error.message : error,
    });
    // Fallback models with correct capabilities
    return [
      { id: 'gpt-4o', name: 'GPT-4o', provider: 'copilot', contextLength: 128000, capabilities: ['text', 'tools', 'vision'], isAvailable: true, userDefined: false },
      { id: 'gpt-4.1', name: 'GPT-4.1', provider: 'copilot', contextLength: 1000000, capabilities: ['text', 'tools', 'vision'], isAvailable: true, userDefined: false },
      { id: 'claude-sonnet-4-5', name: 'Claude Sonnet 4.5', provider: 'copilot', contextLength: 200000, capabilities: ['text', 'tools', 'vision'], isAvailable: true, userDefined: false },
      { id: 'claude-haiku-4-5', name: 'Claude Haiku 4.5', provider: 'copilot', contextLength: 200000, capabilities: ['text', 'tools', 'vision'], isAvailable: true, userDefined: false },
      { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', provider: 'copilot', contextLength: 1000000, capabilities: ['text', 'tools', 'vision'], isAvailable: true, userDefined: false },
      { id: 'o4-mini', name: 'o4-mini', provider: 'copilot', contextLength: 128000, capabilities: ['text', 'tools'], isAvailable: true, userDefined: false },
    ];
  }
}
