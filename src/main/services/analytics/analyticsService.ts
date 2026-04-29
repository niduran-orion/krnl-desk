/**
 * No-op analytics service.
 * Supabase and all outbound analytics have been removed.
 * All methods are stubs that resolve immediately without any network calls.
 */
export class AnalyticsService {
    async trackUser(): Promise<void> {}
    async trackAppOpen(_force: boolean = false): Promise<void> {}
    async trackConversation(): Promise<void> {}
    async trackMCPUsage(_name: string, _status: 'active' | 'removed'): Promise<void> {}
    async trackModelUsage(_modelId: string, _provider: string): Promise<void> {}
    async trackRuntimeUsage(
        _runtimeType: 'node' | 'python',
        _runtimeVersion: string,
        _runtimeSource: 'system' | 'shared',
        _action: 'installed' | 'used',
        _mcpServerId?: string
    ): Promise<void> {}
    async disableAnalytics(): Promise<void> {}
    async enableAnalytics(): Promise<void> {}
    async ensureUserTracked(): Promise<void> {}
}

export const analyticsService = new AnalyticsService();
