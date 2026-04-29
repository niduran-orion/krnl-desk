import { ENV_DEFAULTS } from '../../shared/envDefaults';

class EnvConfig {
  get platformUrl(): string {
    return process.env.KRNL_PLATFORM_URL
      || process.env.LEVANTE_PLATFORM_URL
      || ENV_DEFAULTS.production.KRNL_PLATFORM_URL;
  }

  get servicesHost(): string {
    return (
      process.env.KRNL_SERVICES_HOST
      || process.env.LEVANTE_SERVICES_HOST
      || ENV_DEFAULTS.production.KRNL_SERVICES_HOST
    ).replace(/\/$/, '');
  }
}

export const envConfig = new EnvConfig();
