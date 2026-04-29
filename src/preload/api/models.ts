import { ipcRenderer } from 'electron';

export const modelsApi = {
  fetchOpenRouter: (apiKey?: string) =>
    ipcRenderer.invoke('krnl/models/openrouter', apiKey),
  fetchGateway: (apiKey: string, baseUrl?: string) =>
    ipcRenderer.invoke('krnl/models/gateway', apiKey, baseUrl),
  fetchLocal: (endpoint: string) =>
    ipcRenderer.invoke('krnl/models/local', endpoint),
  fetchOpenAI: (
    params:
      | string
      | { apiKey?: string; authMode?: 'api-key' | 'oauth'; organizationId?: string }
  ) =>
    ipcRenderer.invoke('krnl/models/openai', params),
  fetchGoogle: (apiKey: string) =>
    ipcRenderer.invoke('krnl/models/google', apiKey),
  fetchAnthropic: (params: { apiKey?: string; authMode?: 'api-key' | 'oauth' }) =>
    ipcRenderer.invoke('krnl/models/anthropic', params),
  fetchGroq: (apiKey: string) =>
    ipcRenderer.invoke('krnl/models/groq', apiKey),
  fetchXAI: (apiKey: string) =>
    ipcRenderer.invoke('krnl/models/xai', apiKey),
  fetchHuggingFace: (apiKey: string) =>
    ipcRenderer.invoke('krnl/models/huggingface', apiKey),
  validateHuggingFaceModel: (modelId: string, inferenceProvider: string) =>
    ipcRenderer.invoke('krnl/models/huggingface/validate', modelId, inferenceProvider),
  // Levante Platform uses OAuth tokens instead of API keys
  // baseUrl is optional - defaults to https://platform.levante.ai
  fetchLevantePlatform: (baseUrl?: string) =>
    ipcRenderer.invoke('krnl/models/levante-platform', baseUrl),
};
