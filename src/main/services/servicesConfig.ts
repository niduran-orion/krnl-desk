/**
 * Services base URL config.
 * Set KRNL_SERVICES_HOST in your .env for enterprise deployment.
 * No hardcoded external URLs.
 */
export class ServicesConfig {
  static getBaseUrl(): string {
    const url = process.env.KRNL_SERVICES_HOST
      || process.env.LEVANTE_SERVICES_HOST
      || process.env.SERVICE_BASE_URL
      || '';

    if (!url) {
      throw new Error(
        '[ServicesConfig] KRNL_SERVICES_HOST environment variable is required. ' +
        'Set it in your .env file to point to your internal services endpoint.'
      );
    }

    return url.replace(/\/$/, '');
  }
}
