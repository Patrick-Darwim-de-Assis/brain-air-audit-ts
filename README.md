# BIP-Brain AIR — Protótipo de Auditoria e Cache (NestJS + Next.js)

Protótipo full-stack desenvolvido em **TypeScript** para demonstrar o fluxo de **rastreabilidade criptográfica (SHA-256)**, **reaproveitamento de execução em cache (`CACHED_REUSE`)** e **trilha de auditoria** em plataformas de processamento de neuroimagem.

## Arquitetura do Projeto

- **`backend/` (NestJS + TypeScript):** API REST responsável por receber metadados de estudos, calcular o hash SHA-256 via módulo nativo `crypto`, verificar execuções prévias idênticas para evitar reprocessamento e registrar eventos na trilha de auditoria.
  - `GET /health` — Verificação de disponibilidade da API.
  - `POST /studies` — Submissão/reenvio de estudo com cálculo SHA-256 (`PROCESSED` vs. `CACHED_REUSE`).
  - `GET /studies` — Listagem dos estudos registrados.
  - `GET /audit-logs` — Consulta cronológica dos eventos de auditoria.
- **`frontend/` (Next.js + React + TypeScript + Tailwind CSS):** Interface web interativa para submissão/reenvio de estudos e visualização em tempo real do status de cache e dos logs de auditoria.

## Como Executar Localmente

### 1. Iniciar o Back-end (NestJS — porta 3001)
```bash
    cd backend
    npm install
    npm run start:dev
```

### 2. Iniciar o Front-end (Next.js — porta 3000)
Em outro terminal:
```bash
    cd frontend
    npm install
    npm run dev
```

Acesse http://localhost:3000 no navegador.