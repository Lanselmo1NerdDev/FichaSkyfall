# FichaSkyfall Backend (Motor de Regras, Cálculos e Validações)

Serviço HTTP responsável por centralizar **todos os cálculos, validações, regras de criação, subida de nível, descanso, rolagens de dados e integridade de fichas** do **FichaSkyfall** (Skyfall RPG 1.0).

Construído com **TypeScript + Hono + Zod**, pronto para rodar tanto em **Node.js** (local, Docker, Render, Railway, Fly.io, VPS) quanto em **Cloudflare Workers** (`wrangler.jsonc`).

## Endpoints Principais (`/api/v1`)

| Método | Rota | Responsabilidade |
| :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Status do serviço, versão de regras e resumo do catálogo |
| `POST` | `/api/v1/sheets/recalculate` | Recálculo completo da ficha + validação de domínio |
| `POST` | `/api/v1/sheets/validate` | Validação de regras da ficha (erros e avisos) |
| `POST` | `/api/v1/sheets/validate-and-save` | Recálculo + guarda anti-wipe (`baseline`) + strip + summary |
| `POST` | `/api/v1/sheets/prepare-storage` | Strip + guarda anti-wipe + resumo JSONB para nuvem |
| `POST` | `/api/v1/sheets/rehydrate` | Reidrata uma ficha persistida |
| `POST` | `/api/v1/sheets/rehydrate-batch` | Reidrata múltiplas fichas em lote |
| `POST` | `/api/v1/wizard/evaluate` | Passos dinâmicos, completude, validação de atributos, limites e preview |
| `POST` | `/api/v1/wizard/validate-attributes` | Valida Valores Fixos + calcula escolhas de bônus de INT |
| `POST` | `/api/v1/wizard/build` | Valida o wizard e constrói a `SkyfallSheet` inicial (nível 1) |
| `POST` | `/api/v1/level-up/requirements` | Requisitos de nível, talentos elegíveis e trilhas filtradas |
| `POST` | `/api/v1/level-up/apply` | Valida e aplica subida de nível |
| `POST` | `/api/v1/level-up/revert` | Reverte o último nível adicionado |
| `POST` | `/api/v1/rest/short` | Executa Descanso Curto (p. 60) |
| `POST` | `/api/v1/rest/long` | Executa Descanso Longo (p. 60) |
| `POST` | `/api/v1/dice/roll` | Rolagem oficial (d20, Vantagem/Desvantagem, Crítico, Ampliar X+) |
| `POST` | `/api/v1/dice/catharsis` | Intervenção de Catarse (+1d6 / -1d6 com recálculo de Ampliar X+) |
| `POST` | `/api/v1/dice/attribute-pool` | Rolagem de 6 atributos 4d6kh3 com rerrolagem oficial |
| `GET` | `/api/v1/catalog/summary` | Contagem do catálogo oficial |
| `POST` | `/api/v1/catalog/filter` | Catálogo filtrado por restrições de campanha |

## Execução Local

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

O servidor sobe por padrão em `http://localhost:3001`.

## Testes & Build

```bash
npm run typecheck
npm test
npm run build
npm start
```

## Deploy em Cloudflare Workers

Ajuste `CORS_ORIGINS` em `wrangler.jsonc` para o domínio do frontend e execute:

```bash
npx wrangler deploy
```
