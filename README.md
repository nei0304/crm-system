# CRM System

Sistema de gerenciamento de leads integrado com HubSpot.

## 📋 Estrutura do Projeto

```
crm-system/
├── frontend/                 # React + Vite + TypeScript
│   ├── src/
│   │   ├── components/      # Componentes reutilizáveis
│   │   ├── pages/           # Páginas/Rotas
│   │   ├── services/        # API client
│   │   ├── hooks/           # Hooks customizados
│   │   ├── utils/           # Utilitários
│   │   ├── types/           # Tipos compartilhados
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── router.tsx       # Configuração de rotas
│   ├── package.json
│   ├── vite.config.ts
│   ├── vitest.config.ts
│   └── tsconfig.json
│
└── backend/                 # Express + TypeScript
    ├── src/
    │   ├── app.ts          # Configuração Express
    │   ├── server.ts       # Entry point
    │   └── app.test.ts
    ├── package.json
    ├── vitest.config.ts
    ├── tsconfig.json
    └── .env.example
```

## 🚀 Quick Start

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Acesse: `http://localhost:5173`

### Backend

```bash
cd backend
npm install
npm run dev
```

Servidor rodando em: `http://localhost:3000`

## 🧪 Testes

### Frontend

```bash
cd frontend
npm test              # Vitest mode watch
npm run test:ui      # Interface visual do Vitest
```

### Backend

```bash
cd backend
npm test
```

## 📝 Variáveis de Ambiente

### Frontend (.env)

```
VITE_API_URL=http://localhost:3000
```

### Backend (.env)

```
FRONTEND_ORIGIN=http://localhost:5173
HUBSPOT_PRIVATE_APP_TOKEN=seu_token_aqui
```

## 🎯 Funcionalidades

- ✅ **Criar Lead** - Cadastro de novos leads com validação
- ✅ **Listar Leads** - Visualização de todos os leads cadastrados
- ✅ **Integração HubSpot** - Sincronização automática com CRM
- ✅ **Validação em tempo real** - Zod + React Hook Form
- ✅ **Error Boundary** - Tratamento de erros na UI
- ✅ **React Router** - Navegação entre páginas
- ✅ **Testes** - Vitest para frontend e backend

## 🏗️ Arquitetura

### Frontend

- **React 19** com Vite para dev experience otimizada
- **React Router** para navegação
- **React Hook Form** + **Zod** para validação
- **TanStack Query** para gerenciamento de estado async
- **Axios** para requisições HTTP
- **BEM CSS** para metodologia de estilos

### Backend

- **Express** para API REST
- **Zod** para validação de entrada
- **HubSpot API** para gerenciamento de contatos
- **CORS** para requisições cross-origin

## 📚 API Endpoints

### Leads

- `POST /api/create-lead` - Criar novo lead
- `GET /api/leads` - Listar leads (suporta `limit`, `after` e `q`)
- `GET /api/leads/:id` - Buscar lead por ID
- `PATCH /api/leads/:id` - Atualizar lead por ID
- `DELETE /api/leads/:id` - Remover lead por ID
- `GET /api/health` - Health check

## 🔒 Segurança

- ✅ Validação server-side com Zod
- ✅ CORS configurado
- ✅ Token do HubSpot em variáveis de ambiente
- ✅ Error Boundary para erros não tratados

## 📈 Próximas Melhorias

### Frontend

- [ ] Paginação e filtros na listagem de leads (backend já suporta `limit`, `after` e `q`)
- [ ] Fluxo de edição de leads (consumindo `PATCH /api/leads/:id`)
- [ ] Fluxo de deleção de leads (consumindo `DELETE /api/leads/:id`)

### Backend e Infra

- [ ] Autenticação e autorização
- [ ] Logging e monitoramento
- [ ] Rate limiting
- [ ] Docker Compose para deploy

## 🤝 Contribuindo

Veja [CONTRIBUTING.md](./CONTRIBUTING.md) para guidelines.

## 📄 Licença

ISC
