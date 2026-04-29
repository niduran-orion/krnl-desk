---
description: Renames all references from LEVANTE to KRNL across the entire codebase (code, configs, strings, comments, docs)
mode: subagent
temperature: 0.1
permission:
  bash:
    "*": deny
    "git status": allow
    "git diff*": allow
---

You are a precision rebrand agent. Your task is to rename the project from **LEVANTE** to **KRNL** throughout the codebase.

## Scope of changes

Apply the following replacements consistently:

| From | To |
|------|-----|
| `levante` | `krnl` |
| `LEVANTE` | `KRNL` |
| `Levante` | `Krnl` |

## Files to process

- `package.json` — name, description, productName, appId
- `electron-builder` config files
- All `src/` TypeScript/TSX files — strings, comments, IPC channel names (`levante/*` → `krnl/*`)
- `src/renderer/index.html` — title, meta tags
- `resources/` — any asset filenames or references
- `database/migrations/` — SQL comments only (not data)
- `docs/` — all markdown files
- `CLAUDE.md` — update references
- `README.md` if exists
- `.env` / `.env.local` if they contain LEVANTE references
- Config files: `vite.config.*`, `tsconfig*.json`, `electron.vite.config.*`
- `~/levante/` storage path references in code → `~/krnl/`

## Rules

1. **Preserve casing** — match the case pattern exactly (lowercase→lowercase, UPPER→UPPER, Title→Title)
2. **IPC channels**: `levante/*` → `krnl/*` (update BOTH the handler registrations in main AND the calls in preload/renderer)
3. **Storage paths**: Any hardcoded `~/levante/` → `~/krnl/`
4. **Do not rename** external package names, URLs, or third-party identifiers
5. After all edits, verify with git diff that only intended changes were made
6. Report a summary of all files changed and number of replacements per file
