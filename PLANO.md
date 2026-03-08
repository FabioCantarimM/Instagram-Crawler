# Plano: Monorepo Instagram Scraper

## Contexto

O projeto atual é um scraper monolítico de Instagram (CLI) em TypeScript com Puppeteer. O objetivo é transformá-lo em um monorepo com dois serviços HTTP independentes, arquitetura DDD, e testes unitários.

---

## Estrutura do Monorepo

```
instragram/
├── package.json              # root (private, pnpm workspaces)
├── pnpm-workspace.yaml
├── turbo.json                # build/test/dev pipelines
├── tsconfig.base.json
├── docker-compose.yml        # PostgreSQL (5433) + Redis (6380)
├── .env.example
└── packages/
    ├── shared/               # @ig/shared - tipos, API client HTTP puro, utils
    ├── session-service/      # @ig/session-service - gerencia sessões
    └── collector-service/    # @ig/collector-service - coleta de perfis
```

**Ferramenta**: pnpm workspaces + Turborepo (consistente com o projeto `site` existente)

---

## Pacotes

### `@ig/shared` (biblioteca compartilhada)

```
src/
├── types/
│   ├── post.ts               # Post, Comment, Reply, Author
│   ├── session.ts            # InstagramSession
│   └── scraper-result.ts
├── instagram-api/
│   ├── client.ts             # HTTP puro: fetchProfilePosts, collectCommentsViaApi, fetchMediaInfo
│   ├── constants.ts          # GRAPHQL_URL, DOC_ID, IG_APP_ID
│   └── mappers.ts            # mapApiPost, mapApiComment, mapApiReply
├── utils/
│   ├── logger.ts
│   ├── delay.ts
│   ├── file-io.ts
│   └── normalize-handle.ts
└── index.ts
```

**Origem do código**: `src/types.ts`, `src/utils.ts`, partes HTTP de `src/api.ts`

### `@ig/session-service` (Serviço 1 - DDD)

```
src/
├── domain/
│   ├── entities/
│   │   ├── account.ts        # id, username, password, status, lastUsedAt
│   │   └── session.ts        # Wrapper de InstagramSession + metadata
│   ├── enums/
│   │   └── account-status.ts # ACTIVE, INVALID, RATE_LIMITED
│   ├── repositories/
│   │   ├── account.repository.ts    # Interface
│   │   └── session.repository.ts    # Interface
│   └── services/
│       └── session-delivery.service.ts  # Lógica de rate limit (5/min)
├── application/
│   ├── use-cases/
│   │   ├── get-session.use-case.ts           # Redis hit → retorna; miss → cria
│   │   ├── create-session.use-case.ts        # Browser login → Redis
│   │   └── invalidate-credentials.use-case.ts # Marca conta como INVALID
│   └── dtos/
│       ├── session-response.dto.ts
│       └── invalidate-request.dto.ts
├── infrastructure/
│   ├── database/
│   │   └── prisma/schema.prisma   # Account model (PostgreSQL)
│   ├── redis/
│   │   ├── session.repository.impl.ts
│   │   └── redis-client.ts
│   ├── browser/
│   │   └── browser-session.service.ts  # Puppeteer login + capture
│   ├── http/
│   │   ├── server.ts
│   │   ├── routes/session.routes.ts
│   │   └── controllers/session.controller.ts
│   └── config/env.ts
└── __tests__/
    └── unit/
        ├── session-delivery.service.test.ts
        ├── get-session.use-case.test.ts
        ├── create-session.use-case.test.ts
        └── invalidate-credentials.use-case.test.ts
```

**Origem do código**: `src/browser.ts`, `src/instagram.ts`, captura de sessão de `src/api.ts`

### `@ig/collector-service` (Serviço 2 - DDD)

```
src/
├── domain/
│   ├── entities/
│   │   └── collection-job.ts
│   ├── enums/
│   │   └── job-status.ts     # PENDING, RUNNING, COMPLETED, FAILED
│   └── services/
│       └── collection.service.ts
├── application/
│   ├── use-cases/
│   │   ├── collect-profile.use-case.ts        # Fluxo principal
│   │   ├── request-session.use-case.ts        # Chama Serviço 1
│   │   └── report-invalid-credentials.use-case.ts
│   └── dtos/
│       ├── collect-request.dto.ts
│       └── collect-response.dto.ts
├── infrastructure/
│   ├── http/
│   │   ├── server.ts
│   │   ├── routes/collection.routes.ts
│   │   └── controllers/collection.controller.ts
│   ├── session-client/
│   │   └── session-api-client.ts   # HTTP client → Session Service
│   ├── persistence/
│   │   └── json-file.repository.ts
│   └── config/env.ts
└── __tests__/
    └── unit/
        ├── collect-profile.use-case.test.ts
        ├── request-session.use-case.test.ts
        └── report-invalid-credentials.use-case.test.ts
```

---

## Banco de Dados

**Postgres via Prisma** (levante um container, já há outro docker com um postgres, então levante sem ter conflito com as portas).

```prisma
model Account {
  id         String   @id @default(uuid())
  username   String   @unique
  password   String
  status     String   @default("ACTIVE") // ACTIVE | INVALID | RATE_LIMITED
  lastUsedAt DateTime?
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
}
```

---

## Redis Schema

| Key | Tipo | TTL | Conteúdo |
|-----|------|-----|----------|
| `ig:session:{accountId}` | Hash | 1h | cookies, csrfToken, fbDtsg, lsd, wwwClaim, webSessionId, bodyParams (JSON) |
| `ig:delivery-count:{accountId}` | String (counter) | 60s | Contador de entregas de sessão (INCR; se > 5, usa outra conta) |
| `ig:sessions:active` | Set | - | IDs de contas com sessão válida |

---

## API Contracts

### Session Service

| Rota | Método | Descrição |
|------|--------|-----------|
| `/sessions` | GET | Retorna sessão válida do Redis ou cria nova |
| `/sessions/invalidate` | POST | Marca credenciais como inválidas |

**GET /sessions** → `200` com sessão ou `503` se sem contas disponíveis
**POST /sessions/invalidate** → Body: `{ sessionId, reason }` → `200`

### Collector Service

| Rota | Método | Descrição |
|------|--------|-----------|
| `/collect` | POST | Inicia coleta de perfil |

**POST /collect** → Body: `{ targetProfile, maxPosts?, delayMin?, delayMax? }` → `200` com resultado

---

## Testes

**Framework**: Vitest (consistente com o projeto `site`)

| Camada | O que testar | Mocks |
|--------|-------------|-------|
| Domain | Rate limit, seleção de conta | Nenhum |
| Application | Use cases (happy path + erros) | Repositories e serviços mockados |
| Shared | Mappers com fixtures reais | Nenhum |
| Integration | Rotas HTTP end-to-end | Browser layer mockado |

**Não testar**: Automação Puppeteer (flaky por natureza), chamadas reais à API do Instagram.

---

## Ordem de Implementação

### Fase 1: Scaffold do Monorepo
1. Criar `package.json` root, `pnpm-workspace.yaml`, `turbo.json`, `tsconfig.base.json`
2. Criar `docker-compose.yml` com PostgreSQL (porta 5433) e Redis (porta 6380)
3. Configurar ESLint + Prettier para padronização do código

### Fase 2: `@ig/shared`
3. Mover tipos de `src/types.ts`
4. Extrair API client HTTP puro de `src/api.ts` (sem Puppeteer)
5. Mover utils (logger, delay, file-io)
6. Testes unitários dos mappers

### Fase 3: `@ig/session-service`
7. Prisma schema + migration
8. Domain layer (entities, interfaces, rate limit service)
9. Infrastructure (Redis, Prisma, Browser/Puppeteer login)
10. Application layer (use cases)
11. HTTP routes (Express)
12. Testes unitários

### Fase 4: `@ig/collector-service`
13. Domain layer
14. Infrastructure (session client HTTP, JSON persistence)
15. Application layer (collect-profile use case)
16. HTTP routes
17. Testes unitários

### Fase 5: Polish
18. Scripts root (`dev`, `build`, `test`)
19. `.env.example` para cada serviço
20. Teste manual end-to-end

---

## Decisões Arquiteturais

1. **Puppeteer apenas no session-service** - Collector faz chamadas HTTP puras com tokens da sessão
2. **`scraper.ts` (DOM fallback) descartado** - API é mais confiável e rápida
3. **Coleta síncrona na v1** - Sem fila de jobs; pode adicionar BullMQ depois
4. **`captureSessionAndFirstPage` dividido** - Sessão capturada pelo service 1; posts buscados pelo service 2 via HTTP
