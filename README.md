# Document Vault API

A GraphQL API built with Bun, TypeScript, GraphQL Yoga, and Prisma, implementing a strict schema-first architecture and separated repository pattern.

## Tech Stack
- **Runtime:** Bun
- **Language:** TypeScript (Strict Mode)
- **API:** GraphQL Yoga (Schema First)
- **Database:** PostgreSQL
- **ORM:** Prisma v5.22.0

## Setup & Quick Start

You can bring up the entire project with a single command line:

```bash
docker compose up -d && bun install && bun run gendb && bun run dev
```

The server will start at `http://localhost:4000/graphql`. You can open this URL in your browser to access the Yoga GraphiQL playground.

## Architecture

The project strictly follows a layered architecture to keep boundaries clean and logic separated:

1. **API Layer (`src/graphql/schema.graphql`):** Defines the exact contract.
2. **Resolver Layer (`src/modules/**/*.resolver.ts`):** Thin mapping layer that routes GraphQL queries and mutations to the appropriate Services.
3. **Service Layer (`src/modules/**/*.service.ts`):** Contains all business logic (validation, relationship checks). Emits strict `DomainError` instances which are safely translated into standard GraphQL errors without crashing the server.
4. **Repository Layer (`src/modules/**/*.repository.ts`):** Encapsulates all Prisma specifics. Includes advanced logic for search filtering and mapping array arrays into cursor-based pagination structures.
5. **Database (`prisma/schema.prisma`):** Physical relational design.

## Features implemented
- **Complete CRUD** for Collections and Documents.
- **Move Document** feature to safely transfer documents between collections.
- **Search:** Case-insensitive substring searching within Document titles and contents.
- **Pagination:** Cursor-based forward pagination for Documents.
- **Error Handling:** Graceful, expected error handling.
- **Strict Validations:** Prevents empty titles, contents, and enforces slug formatting.

## Future Extensions & Tradeoffs

If I were to extend this design for a larger production environment, I would consider the following:
1. **Dataloaders**: Currently, fetching a `collection` and its nested `documents` relies on a secondary query in the resolver. For large-scale fetching, implementing `DataLoader` would batch and cache these requests to prevent the N+1 query problem.
2. **Full-Text Search Engine**: The current search uses PostgreSQL `contains` (ILIKE) which is fine for small datasets. For a massive Document Vault, I would offload search to ElasticSearch or utilize PostgreSQL's native `tsvector` full-text search capabilities for better performance.
3. **Authentication & Authorization**: As per requirements, RBAC is out of scope. In the future, I would inject a `User` context into the Yoga server and enforce ownership rules at the Service layer.
4. **Relay-Compliant Pagination**: The current pagination implements `nodes` and `pageInfo`. To fully support Relay, I would wrap nodes in `edges { cursor, node }` structures.

## Scripts

- `bun run dev`: Start development server with hot reload.
- `bun run gendb`: Generate Prisma client and apply migrations.
- `bun run sanity`: Run type checking and tests.
- `bun test`: Run test suite.
