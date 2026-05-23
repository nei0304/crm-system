# Como Contribuir

## Setup de Desenvolvimento

### Pré-requisitos

- Node.js 18+
- npm ou yarn

### Instalação

1. Clone o repositório
2. Instale dependências:

   ```bash
   cd frontend && npm install
   cd ../backend && npm install
   ```

3. Configure variáveis de ambiente:

   ```bash
   # Frontend
   cd frontend
   cp .env.example .env

   # Backend
   cd ../backend
   cp .env.example .env
   ```

## Estrutura de Código

### Frontend (src/)

**Componentes** (`components/`)

- Componentes reutilizáveis
- Cada componente em seu próprio arquivo
- Exemplo: `ErrorBoundary.tsx`

**Páginas** (`pages/`)

- Componentes de página/rota
- Exemplo: `ListLeads.tsx`

**Serviços** (`services/`)

- Instância Axios configurada
- Chamadas de API centralizadas

**Hooks** (`hooks/`)

- Hooks customizados
- Exemplo: `useAsync.ts`

**Utils** (`utils/`)

- Funções utilitárias
- Exemplo: `errorHandler.ts`

**Tipos** (`types/`)

- Interfaces TypeScript compartilhadas
- Exemplo: `api.ts`

### Backend (src/)

**app.ts**

- Configuração Express
- Rotas da API
- Middleware

**server.ts**

- Entry point
- Inicia o servidor

## Standards de Código

### TypeScript

- Use tipos explícitos
- Evite `any`
- Prefira interfaces a types (estruturas)

```typescript
// ✅ Bom
interface User {
  id: string;
  name: string;
}

// ❌ Ruim
type user = {
  id: any;
  name: any;
};
```

### Naming Conventions

- Componentes: `PascalCase` (ex: `ErrorBoundary`)
- Funções: `camelCase` (ex: `handleApiError`)
- Constantes: `UPPER_SNAKE_CASE` (ex: `API_URL`)
- Classes/Interfaces: `PascalCase`

### CSS (BEM Methodology)

```css
/* Bloco */
.form {
}

/* Elemento */
.form__input {
}

/* Modificador */
.form__input--error {
}
```

## Testes

### Escrevendo Testes

**Frontend** (Vitest + React Testing Library)

```typescript
describe("Component", () => {
  it("should render correctly", () => {
    render(<Component />);
    expect(screen.getByText("text")).toBeInTheDocument();
  });
});
```

**Backend** (Vitest)

```typescript
describe("Schema", () => {
  it("should validate data", () => {
    const result = schema.safeParse(data);
    expect(result.success).toBe(true);
  });
});
```

Rode testes antes de fazer commit:

```bash
npm test
```

## Git Workflow

### Branch Naming

- `feature/descricao` - Nova funcionalidade
- `fix/descricao` - Correção de bug
- `docs/descricao` - Documentação
- `refactor/descricao` - Refatoração

### Commit Messages

```
type(scope): description

[optional body]
[optional footer]
```

Tipos:

- `feat:` - Nova funcionalidade
- `fix:` - Correção de bug
- `docs:` - Documentação
- `style:` - Formatação de código
- `refactor:` - Refatoração
- `test:` - Testes
- `chore:` - Tarefas

Exemplo:

```
feat(leads): add lead creation form

- Add validation with Zod
- Integrate with HubSpot API
- Show success toast message
```

## Pull Requests

1. Crie uma branch a partir de `main`
2. Faça commits com mensagens descritivas
3. Rode testes: `npm test`
4. Rode linter: `npm run lint`
5. Abra PR com descrição clara

PR checklist:

- [ ] Tests passing
- [ ] Linter passing
- [ ] Types correct (no `any`)
- [ ] Documentação atualizada
- [ ] Commits com mensagens claras

## Debugging

### Frontend

```bash
# Dev server com HMR
npm run dev

# Vitest com UI
npm run test:ui
```

### Backend

```bash
# Dev server com auto-reload
npm run dev

# Com debugging
node --inspect-brk ./node_modules/.bin/tsx src/server.ts
```

## Performance

### Frontend

- Lazy load routes com React Router
- Memoize componentes com React.memo quando necessário
- Use `useMemo` para cálculos pesados
- TanStack Query para caching de dados

### Backend

- Valide entrada rapidamente
- Cache responses quando possível
- Use índices no banco de dados

## Documentação

- Documente funções complexas
- Use JSDoc para APIs públicas
- Mantenha este arquivo atualizado

```typescript
/**
 * Valida um email
 * @param email - Email a validar
 * @returns true se válido, false caso contrário
 */
function validateEmail(email: string): boolean {
  // ...
}
```

## Segurança

- Nunca commit `.env` ou tokens
- Validate entrada no servidor
- Use HTTPS em produção
- Sanitize dados antes de exibir na UI

## Perguntas?

Abra uma issue ou envie um PR com sugestões!
