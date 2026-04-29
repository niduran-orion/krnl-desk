/**
 * Environment defaults for Krnl (enterprise fork).
 * Platform and services URLs are configured via environment variables.
 * No hardcoded external URLs — set KRNL_PLATFORM_URL and KRNL_SERVICES_HOST in your .env
 *
 * NOTE: this file is shared between main (Node) and renderer (browser).
 * Do NOT use process.env here — use import.meta.env for Vite renderer compatibility,
 * or keep plain string defaults only.
 */

// In the renderer, Vite exposes env vars via import.meta.env.
// In the main process, envConfig.ts reads process.env directly.
// This file only provides static fallback defaults (no runtime env access).
export const ENV_DEFAULTS = {
  production: {
    KRNL_PLATFORM_URL: '',
    KRNL_SERVICES_HOST: '',
    // Legacy aliases kept for code references during transition
    LEVANTE_PLATFORM_URL: '',
    LEVANTE_SERVICES_HOST: '',
  },
  development: {
    KRNL_PLATFORM_URL: 'http://localhost:5180',
    KRNL_SERVICES_HOST: 'http://localhost:5180',
    // Legacy aliases
    LEVANTE_PLATFORM_URL: 'http://localhost:5180',
    LEVANTE_SERVICES_HOST: 'http://localhost:5180',
  },
} as const;
