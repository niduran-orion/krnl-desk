// src/renderer/pages/ModelPage/CopilotOAuthConfig.tsx
//
// UI para conectar GitHub Copilot usando Device Flow.
// Muestra el código al usuario y hace polling automático en background.
// Sigue el mismo estilo visual que SubscriptionOAuthConfig.tsx existente.

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, CheckCircle, XCircle, Github, Copy, ExternalLink } from 'lucide-react'
import type { ProviderConfig } from '../../../types/models'

interface CopilotOAuthConfigProps {
  provider: ProviderConfig
}

type FlowState =
  | 'idle'
  | 'requesting_code'
  | 'waiting_user'
  | 'polling'
  | 'success'
  | 'error'

export function CopilotOAuthConfig({ provider }: CopilotOAuthConfigProps) {
  const [status, setStatus] = useState<{ isConnected: boolean } | null>(null)
  const [flowState, setFlowState] = useState<FlowState>('idle')
  const [userCode, setUserCode] = useState<string>('')
  const [verificationUri, setVerificationUri] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [copied, setCopied] = useState(false)
  const pollingRef = useRef<boolean>(false)

  // Cargar estado inicial
  useEffect(() => {
    loadStatus()
  }, [])

  async function loadStatus() {
    try {
      const s = await window.levante.copilot.getStatus()
      setStatus(s)
    } catch {
      setStatus({ isConnected: false })
    }
  }

  // ── Iniciar Device Flow ──────────────────────────────────────────────────
  async function handleConnect() {
    setError('')
    setFlowState('requesting_code')

    try {
      // Pedir el device code al main process
      const deviceData = await window.levante.copilot.startDeviceFlow()

      setUserCode(deviceData.user_code)
      setVerificationUri(deviceData.verification_uri)
      setFlowState('waiting_user')

      // Esperar 3s para que el usuario vea el código, luego empezar polling
      setTimeout(() => {
        if (pollingRef.current) return
        pollingRef.current = true
        setFlowState('polling')
        startPolling(deviceData.device_code, deviceData.interval)
      }, 3000)

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start authorization')
      setFlowState('error')
    }
  }

  async function startPolling(deviceCode: string, interval: number) {
    try {
      // pollForToken hace el polling hasta obtener el token
      await window.levante.copilot.pollForToken(deviceCode, interval)
      pollingRef.current = false
      setFlowState('success')
      await loadStatus()
    } catch (err) {
      pollingRef.current = false
      setError(err instanceof Error ? err.message : 'Authorization failed')
      setFlowState('error')
    }
  }

  // ── Desconectar ──────────────────────────────────────────────────────────
  async function handleDisconnect() {
    try {
      await window.levante.copilot.disconnect()
      setStatus({ isConnected: false })
      setFlowState('idle')
      setUserCode('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to disconnect')
    }
  }

  function handleCopyCode() {
    navigator.clipboard.writeText(userCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleCancel() {
    pollingRef.current = false
    setFlowState('idle')
    setUserCode('')
    setError('')
  }

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="space-y-4">

      {/* Estado de conexión */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Github className="h-4 w-4" />
          <span className="text-sm font-medium">GitHub Copilot</span>
        </div>
        {status?.isConnected ? (
          <Badge variant="default" className="bg-green-600">
            <CheckCircle className="h-3 w-3 mr-1" />
            Connected
          </Badge>
        ) : (
          <Badge variant="secondary">
            <XCircle className="h-3 w-3 mr-1" />
            Not connected
          </Badge>
        )}
      </div>

      <p className="text-sm text-muted-foreground">
        Connect your GitHub Copilot subscription (Pro, Pro+, Business or Enterprise)
        to use it without an API key.
      </p>

      {/* Error */}
      {error && (
        <Alert variant="destructive">
          <XCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Flujo de autorización: mostrar código */}
      {(flowState === 'waiting_user' || flowState === 'polling') && userCode && (
        <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800">
          <AlertDescription className="space-y-3">
            <p className="text-sm font-medium">
              1. Your browser has opened{' '}
              <a
                href={verificationUri}
                target="_blank"
                rel="noreferrer"
                className="underline text-blue-600 dark:text-blue-400 inline-flex items-center gap-1"
              >
                {verificationUri}
                <ExternalLink className="h-3 w-3" />
              </a>
            </p>
            <p className="text-sm font-medium">2. Enter this code:</p>
            <div className="flex items-center gap-2">
              <code className="text-2xl font-mono font-bold tracking-widest px-4 py-2 bg-white dark:bg-gray-900 rounded-md border">
                {userCode}
              </code>
              <Button variant="outline" size="sm" onClick={handleCopyCode}>
                <Copy className="h-3 w-3 mr-1" />
                {copied ? 'Copied!' : 'Copy'}
              </Button>
            </div>
            {flowState === 'polling' && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-3 w-3 animate-spin" />
                Waiting for authorization...
              </div>
            )}
          </AlertDescription>
        </Alert>
      )}

      {/* Éxito */}
      {flowState === 'success' && (
        <Alert className="border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-700 dark:text-green-400">
            GitHub Copilot connected successfully!
          </AlertDescription>
        </Alert>
      )}

      {/* Botones de acción */}
      <div className="flex gap-2">
        {status?.isConnected ? (
          <Button variant="destructive" size="sm" onClick={handleDisconnect}>
            Disconnect
          </Button>
        ) : flowState === 'idle' || flowState === 'error' ? (
          <Button onClick={handleConnect} className="gap-2">
            <Github className="h-4 w-4" />
            Connect with GitHub Copilot
          </Button>
        ) : (
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
        )}

        {flowState === 'requesting_code' && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Opening browser...
          </div>
        )}
      </div>
    </div>
  )
}
