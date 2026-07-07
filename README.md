```markdown
# Prospecção Ativa

Uma plataforma web moderna de produtividade e gerenciamento de arquivos, utilizando Google Drive como infraestrutura de armazenamento.

## 🎯 Visão Geral

**Prospecção Ativa** oferece uma experiência completa para armazenamento, organização, pesquisa, edição e compartilhamento de arquivos através de uma interface própria e moderna. O Google Drive é utilizado apenas como infraestrutura nos bastidores — o usuário nunca interage diretamente com ele.

## 🏗️ Arquitetura

### Stack Tecnológico

- **Frontend**: Next.js 14+, React 18+, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Node.js, Next.js API Routes, TypeScript
- **Database**: PostgreSQL com Prisma ORM
- **Autenticação**: NextAuth.js (Auth.js) - **Apenas login com credenciais da plataforma.**
- **Armazenamento**: Google Drive API (via Storage Layer)
- **Validação**: Zod
- **Estado**: Zustand
- **Testes**: Vitest, Playwright

### Estrutura de Módulos

O projeto é dividido em módulos independentes:

- **Auth**: Autenticação e autorização
- **Files**: Gerenciamento de arquivos e pastas
- **Search**: Pesquisa e indexação
- **Sharing**: Compartilhamento e permissões
- **Settings**: Configurações do usuário
- **Dashboard**: Visão geral e estatísticas

## 📁 Estrutura de Diretórios

```
prospecao-ativa/
├── src/
│   ├── app/              # Next.js App Router
│   ├── modules/          # Módulos da aplicação
│   ├── shared/           # Código compartilhado (utils, types, services)
│   ├── lib/              # Bibliotecas e utilitários
│   ├── config/           # Configurações
│   └── db/               # Banco de dados
├── prisma/               # Configuração Prisma
├── tests/                # Testes (unitários, integração, e2e)
├── docs/                 # Documentação
└── public/               # Arquivos estáticos
```

## 🚀 Começando

### Pré-requisitos

- Node.js 18+
- npm ou pnpm
- PostgreSQL 14+

### Instalação

1. Clone o repositório:
```bash
git clone <repository-url>
cd prospecao-ativa
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env.local
```

4. Preencha as variáveis de ambiente em `.env.local` com as credenciais do banco de dados e as credenciais do Google Drive (Service Account ou OAuth 2.0):
```env
DATABASE_URL="postgresql://..."
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# Google Drive Service Account (Recomendado)
GOOGLE_DRIVE_SERVICE_ACCOUNT_EMAIL="your-service-account@project-id.iam.gserviceaccount.com"
GOOGLE_DRIVE_SERVICE_ACCOUNT_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# OU Google Drive OAuth 2.0 (Alternativo)
GOOGLE_DRIVE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
GOOGLE_DRIVE_CLIENT_SECRET="your-client-secret"
GOOGLE_DRIVE_REFRESH_TOKEN="your-refresh-token"
```

5. Configure o banco de dados:
```bash
npx prisma migrate dev
```

6. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

A aplicação estará disponível em `http://localhost:3000`.

## 📚 Documentação

Toda a documentação do projeto está em `docs/`:

- **[PROJECT_VISION.md](docs/PROJECT_VISION.md)**: Visão geral e objetivos do projeto
- **[ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md)**: Arquitetura do sistema
- **[MODULES.md](docs/MODULES.md)**: Documentação dos módulos
- **[AI_RULES.md](docs/AI_RULES.md)**: Regras para desenvolvimento por IAs
- **[TECH_STACK.md](docs/TECH_STACK.md)**: Stack tecnológico obrigatório
- **[TESTING.md](docs/TESTING.md)**: Estratégia e execução de testes
- **[GOOGLE_DRIVE_INTEGRATION.md](docs/GOOGLE_DRIVE_INTEGRATION.md)**: Guia de integração com Google Drive API
- **[FILE_OPERATIONS.md](docs/FILE_OPERATIONS.md)**: Detalhes das operações de arquivos e pastas reais com Google Drive.

## 🔧 Desenvolvimento

### Estrutura de um Módulo

Cada módulo segue a estrutura padrão:

```
module/
├── components/     # Componentes React
├── hooks/          # Custom hooks
├── services/       # Serviços (API calls)
├── types/          # Tipos TypeScript
└── utils/          # Funções utilitárias
```

### Padrões de Código

- **TypeScript Strict Mode**: Obrigatório
- **Validação Zod**: Para todas as entradas
- **ESLint + Prettier**: Formatação automática
- **Componentes Funcionais**: Sempre use hooks
- **Tipagem Explícita**: Nunca use `any`
- **Tratamento de Erros Padronizado**: Utilização de `AppError` e `ResponseUtils`.
- **Logs Centralizados**: Uso do `logger` para eventos e auditoria.

### Comandos Úteis

```bash
# Desenvolvimento
npm run dev

# Build
npm run build

# Produção
npm start

# Testes
npm run test
npm run test:e2e

# Linting
npm run lint
npm run format

# Prisma
npx prisma studio      # Interface visual do banco
npx prisma migrate dev # Criar migração
npx prisma db seed     # Executar seeds
```

## 🧪 Testes

### Testes Unitários

```bash
npm run test
```

### Testes E2E

```bash
npm run test:e2e
```

### Cobertura de Testes

```bash
npm run test:coverage
```

## 🔐 Segurança

- Variáveis sensíveis apenas no backend
- Hash de senhas com bcrypt
- Validação de entrada com Zod
- CORS configurado
- Rate limiting nas APIs
- Autenticação com NextAuth.js

## 📦 Deploy

### Vercel

```bash
vercel deploy
```

### Docker

```bash
docker build -t prospecao-ativa .
docker run -p 3000:3000 prospecao-ativa
```

## 🤝 Contribuindo

Este projeto é desenvolvido por múltiplas Inteligências Artificiais. Siga as regras em [AI_RULES.md](docs/AI_RULES.md) ao contribuir.

### Checklist antes de Commit

- [ ] TypeScript sem erros
- [ ] ESLint sem warnings
- [ ] Prettier formatado
- [ ] Testes passando
- [ ] Documentação atualizada
- [ ] Sem código duplicado
- [ ] Tipos explícitos (sem `any`)

## 📝 Licença

MIT

## 📞 Suporte

Para dúvidas ou sugestões, abra uma issue no repositório.

---

**Desenvolvido com ❤️ por Manus**
```
