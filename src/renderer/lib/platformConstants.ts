import { ENV_DEFAULTS } from '../../shared/envDefaults';

/**
 * Krnl Platform base URL.
 * Configure via KRNL_PLATFORM_URL environment variable.
 * No hardcoded external URLs for enterprise deployment.
 */
export const KRNL_PLATFORM_URL: string = import.meta.env.DEV
  ? ENV_DEFAULTS.development.KRNL_PLATFORM_URL
  : ENV_DEFAULTS.production.KRNL_PLATFORM_URL;

/** @deprecated use KRNL_PLATFORM_URL */
export const LEVANTE_PLATFORM_URL = KRNL_PLATFORM_URL;
