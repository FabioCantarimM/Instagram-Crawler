# Instagram Scraper - Monorepo

Coleta comentarios e respostas de posts de perfis do Instagram via dois microservicos HTTP com arquitetura DDD.

## Arquitetura

```
instragram/
├── packages/
│   ├── shared/               # @ig/shared - tipos, API client HTTP, utils
│   ├── session-service/      # @ig/session-service - gerencia sessoes (porta 3001)
│   └── collector-service/    # @ig/collector-service - coleta de perfis (porta 3002)
├── docker-compose.yml        # PostgreSQL (5433) + Redis (6380)
└── turbo.json                # build/test/dev pipelines
```

| Servico | Porta | Responsabilidade |
|---------|-------|------------------|
| **session-service** | 3001 | Login via Puppeteer, cache de sessoes no Redis, gerencia de contas no PostgreSQL |
| **collector-service** | 3002 | Coleta de posts e comentarios via API HTTP do Instagram |

## Tecnologias

- **TypeScript** + pnpm workspaces + Turborepo
- **PostgreSQL 16** (Prisma ORM) - armazenamento de contas
- **Redis 7** - cache de sessoes e rate limiting
- **Express** - servidores HTTP
- **Puppeteer** - login automatizado no Instagram
- **Vitest** - testes unitarios
- **ESLint + Prettier** - padronizacao de codigo

## Pre-requisitos

- Node.js >= 18
- pnpm >= 10
- Docker e Docker Compose

## Instalacao

### 1. Clonar e instalar dependencias

```bash
pnpm install
```

### 2. Subir os containers Docker

```bash
pnpm docker:up
```

Isso levanta:
- **PostgreSQL** em `localhost:5433` (usuario: `ig_user`, senha: `ig_password`, banco: `ig_sessions`)
- **Redis** em `localhost:6380`

### 3. Configurar variaveis de ambiente

```bash
cp .env.example .env
```

Edite o `.env` se necessario. Valores padrao:

```env
DATABASE_URL=postgresql://ig_user:ig_password@localhost:5433/ig_sessions
REDIS_URL=redis://localhost:6380
SESSION_SERVICE_PORT=3001
COLLECTOR_SERVICE_PORT=3002
SESSION_SERVICE_URL=http://localhost:3001
NODE_ENV=development
```

### 4. Rodar migrations do banco

```bash
pnpm db:generate
pnpm db:migrate
```

### 5. Build do projeto

```bash
pnpm build
```

## Uso

### Desenvolvimento (watch mode)

```bash
pnpm dev
```

Sobe os dois servicos simultaneamente com hot-reload.

### Producao

```bash
pnpm build
pnpm --filter @ig/session-service start
pnpm --filter @ig/collector-service start
```

## API

### Session Service (porta 3001)

| Rota | Metodo | Descricao |
|------|--------|-----------|
| `GET /sessions` | GET | Retorna sessao valida do Redis ou cria nova |
| `POST /sessions/invalidate` | POST | Marca credenciais como invalidas |
| `GET /health` | GET | Health check |

### Collector Service (porta 3002)

| Rota | Metodo | Descricao |
|------|--------|-----------|
| `POST /collect` | POST | Inicia coleta de perfil |
| `GET /health` | GET | Health check |

**Exemplo - coletar posts:**

```bash
curl -X POST http://localhost:3002/collect \
  -H "Content-Type: application/json" \
  -d '{"targetProfile": "neymarjr", "maxPosts": 5}'
```

## Comandos disponiveis

| Comando | Descricao |
|---------|-----------|
| `pnpm build` | Compila todos os pacotes |
| `pnpm dev` | Roda em modo watch (hot-reload) |
| `pnpm test` | Roda testes com Vitest |
| `pnpm lint` | Roda ESLint em todos os pacotes |
| `pnpm format` | Formata codigo com Prettier |
| `pnpm format:check` | Verifica formatacao |
| `pnpm docker:up` | Sobe PostgreSQL e Redis |
| `pnpm docker:down` | Para os containers |
| `pnpm db:generate` | Gera o Prisma Client |
| `pnpm db:migrate` | Roda migrations do Prisma |
| `pnpm db:push` | Sincroniza schema sem migration |

## Estrutura dos pacotes

### @ig/shared

Biblioteca compartilhada com tipos, cliente HTTP para a API do Instagram, e utilitarios.

### @ig/session-service

Gerencia sessoes do Instagram usando DDD:
- **Domain**: entidades (Account, Session), repositorios (interfaces), servico de rate limiting
- **Application**: use cases (get-session, create-session, invalidate-credentials)
- **Infrastructure**: Prisma (PostgreSQL), Redis, Puppeteer, Express

### @ig/collector-service

Coleta dados de perfis do Instagram usando DDD:
- **Domain**: entidades (CollectionJob), servico de coleta
- **Application**: use cases (collect-profile, request-session, report-invalid-credentials)
- **Infrastructure**: cliente HTTP para session-service, persistencia em JSON, Express
