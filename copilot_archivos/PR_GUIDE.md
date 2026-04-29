# PR: GitHub Copilot Provider para Levante

## Resumen
Añade soporte nativo para GitHub Copilot (Pro, Pro+, Business, Enterprise) usando
Device Flow OAuth (RFC 8628) — el mismo flujo que usa OpenCode con `/connect`.

---

## Archivos a crear

### 1. `src/main/services/subscription-oauth/CopilotDeviceFlowService.ts`
→ Archivo nuevo completo (ver `CopilotDeviceFlowService.ts` en este PR)

Gestiona todo el flujo de Device Flow:
- `startDeviceFlow()` → pide el device_code y abre el navegador
- `pollForToken()` → polling hasta que el usuario autorice
- `getCopilotSessionToken()` → intercambia el token de GitHub por token de sesión de Copilot (~30min)
- `getValidAccessToken()` → devuelve siempre un token válido, renovándolo automáticamente
- `getStatus()` / `disconnect()` → gestión de estado

---

## Archivos a modificar

### 2. `src/main/services/subscription-oauth/providers.ts`
**Cambios:**
- Añadir `'copilot'` al union type `SubscriptionOAuthProviderId`
- Añadir campo opcional `deviceCodeEndpoint?: string` a la interfaz
- Añadir la config completa del proveedor `copilot` al objeto `SUBSCRIPTION_OAUTH_PROVIDERS`
- Actualizar `isSubscriptionOAuthProviderId()` para incluir `'copilot'`

→ Ver `providers.ts` en este PR para el archivo completo.

---

### 3. `src/main/services/ai/providerResolver.ts`
**Cambios mínimos — solo 2 cosas:**

a) En el `switch` de `configureProvider()`, añadir ANTES del `default:`:
```ts
case "copilot":
  return await configureCopilot(provider, modelId);
```

b) Añadir al final del archivo la función `configureCopilot()`:
→ Ver `providerResolver.patch.ts` en este PR.

---

### 4. `src/types/models.ts`
Añadir `'copilot'` al tipo `CloudProviderType`:
```ts
// Antes:
export type CloudProviderType = 'openai' | 'anthropic' | 'google' | 'groq' | 'xai' | 'huggingface';

// Después:
export type CloudProviderType = 'openai' | 'anthropic' | 'google' | 'groq' | 'xai' | 'huggingface' | 'copilot';
```

---

### 5. `src/renderer/components/providers/ProviderConfigPanel.tsx`
En `renderProviderConfig()`, añadir el case para copilot:
```ts
// Antes:
case 'anthropic':
case 'openai':
  return <SubscriptionOAuthConfig provider={provider} />

// Después:
case 'copilot':
  return <CopilotOAuthConfig provider={provider} />
case 'anthropic':
case 'openai':
  return <SubscriptionOAuthConfig provider={provider} />
```

Y añadir el import al principio:
```ts
import { CopilotOAuthConfig } from '../../pages/ModelPage/CopilotOAuthConfig'
```

---

### 6. `src/renderer/pages/ModelPage/CopilotOAuthConfig.tsx`
→ Archivo nuevo completo (ver `CopilotOAuthConfig.tsx` en este PR)

UI del conector: muestra el código de autorización, hace polling automático,
y confirma cuando la conexión es exitosa.

---

### 7. IPC — Exponer el servicio al renderer
Hay que exponer los métodos de `CopilotDeviceFlowService` vía IPC para que
el componente React pueda llamarlos. Busca en el proyecto cómo está expuesto
`window.levante.copilot` (probablemente en `src/main/ipc/` y `src/preload/`).

Añadir handlers para:
- `copilot:startDeviceFlow`
- `copilot:pollForToken`
- `copilot:getStatus`
- `copilot:disconnect`

Seguir el mismo patrón de los handlers existentes de OAuth de Anthropic/OpenAI.

---

## Resumen de cambios

| Archivo | Tipo | Líneas aprox. |
|---------|------|---------------|
| `CopilotDeviceFlowService.ts` | Nuevo | ~160 |
| `CopilotOAuthConfig.tsx` | Nuevo | ~170 |
| `providers.ts` | Modificado | +50 |
| `providerResolver.ts` | Modificado | +45 |
| `models.ts` | Modificado | +1 |
| `ProviderConfigPanel.tsx` | Modificado | +5 |
| IPC handlers | Modificado | ~40 |

**Total: ~470 líneas**

---

## Cómo probarlo

1. `npm run dev` en el fork
2. Settings → Models → Seleccionar "GitHub Copilot" en el dropdown de providers
3. Clic en "Connect with GitHub Copilot"
4. El navegador abre github.com/login/device
5. Introducir el código mostrado en Levante
6. Autorizar → Levante detecta la autorización automáticamente
7. Los modelos de Copilot aparecen en la lista

---

## Notas importantes

- Los tokens de sesión de Copilot expiran ~30min pero se renuevan automáticamente
- El GitHub OAuth token no expira (salvo revocación manual en github.com/settings/applications)  
- El `clientId` usado (`Iv1.b507a08c87ecfe98`) es el mismo que usa la CLI oficial de `gh`
- Compatible con planes: Pro, Pro+, Business, Enterprise
