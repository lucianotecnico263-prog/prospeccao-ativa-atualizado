# ARCHITECTURE.md

## Arquitetura do Prospecção Ativa

### Visão Geral

O Prospecção Ativa segue uma arquitetura **modular e escalável**, baseada em separação de responsabilidades e interfaces bem definidas. A plataforma é dividida em camadas distintas que se comunicam através de contratos claros.

## Camadas da Aplicação

### 1. Frontend (Apresentação)
- **Framework**: Next.js (React)
- **Linguagem**: TypeScript
- **Estilização**: Tailwind CSS
- **Componentes**: shadcn/ui + Lucide Icons
- **Estado**: Zustand
- **Formulários**: React Hook Form
- **Validação**: Zod
- **Animações**: Framer Motion

**Responsabilidades**:
- Renderizar interface do usuário
- Gerenciar estado da aplicação
- Validar entrada do usuário
- Comunicar com o backend via API

### 2. Backend (Lógica de Negócio)
- **Runtime**: Node.js
- **Framework**: Next.js API Routes
- **Linguagem**: TypeScript
- **Autenticação**: NextAuth.js (Auth.js)
- **Criptografia**: bcrypt
- **Validação**: Zod

**Responsabilidades**:
- Autenticar usuários
- Autorizar requisições
- Processar lógica de negócio
- Gerenciar banco de dados
- Integrar com Google Drive API

### 3. Banco de Dados (Persistência)
- **SGBD**: PostgreSQL
- **ORM**: Prisma
- **Hospedagem**: Neon PostgreSQL

**Responsabilidades**:
- Armazenar dados de usuários
- Armazenar metadados de arquivos
- Armazenar permissões e compartilhamentos
- Manter histórico de atividades

### 4. Armazenamento (Infraestrutura)
- **Provedor**: Google Drive (via Storage Layer)
- **APIs Utilizadas**:
  - Google Drive API v3 (arquivos e pastas)
  - Google Docs API (documentos)
  - Google Sheets API (planilhas)
- **Autenticação**: Service Account (JWT) ou OAuth 2.0

**Responsabilidades**:
- Armazenar arquivos fisicamente
- Fornecer links de preview e download
- Gerenciar a hierarquia de pastas real no Google Drive

## Estrutura de Diretórios

```
prospecao-ativa/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── api/                      # API Routes
│   │   │   ├── auth/                 # Endpoints de autenticação
│   │   │   ├── files/                # Endpoints de arquivos
│   │   │   ├── search/               # Endpoints de pesquisa
│   │   │   ├── sharing/              # Endpoints de compartilhamento
│   │   │   └── settings/             # Endpoints de configurações
│   │   ├── (auth)/                   # Grupo de rotas de autenticação
│   │   ├── (dashboard)/              # Grupo de rotas do dashboard
│   │   ├── layout.tsx                # Layout raiz
│   │   └── page.tsx                  # Página inicial
│   │
│   ├── modules/                      # Módulos da aplicação
│   │   ├── auth/                     # Módulo de autenticação
│   │   │   ├── components/           # Componentes React
│   │   │   ├── hooks/                # Custom hooks
│   │   │   ├── services/             # Serviços (API calls)
│   │   │   ├── types/                # Tipos TypeScript
│   │   │   └── utils/                # Funções utilitárias
│   │   ├── files/                    # Módulo de arquivos
│   │   ├── search/                   # Módulo de pesquisa
│   │   ├── sharing/                  # Módulo de compartilhamento
│   │   ├── settings/                 # Módulo de configurações
│   │   └── dashboard/                # Módulo de dashboard
│   │
│   ├── shared/                       # Código compartilhado
│   │   ├── components/               # Componentes reutilizáveis
│   │   │   ├── ui/                   # Componentes shadcn/ui
│   │   │   ├── layout/               # Componentes de layout
│   │   │   └── forms/                # Componentes de formulário
│   │   ├── hooks/                    # Custom hooks compartilhados
│   │   ├── utils/                    # Funções utilitárias
│   │   ├── types/                    # Tipos TypeScript globais
│   │   ├── constants/                # Constantes da aplicação
│   │   └── styles/                   # Estilos globais
│   │
│   ├── db/                           # Banco de dados
│   │   ├── prisma.ts                 # Cliente Prisma
│   │   ├── migrations/               # Migrações do banco
│   │   └── seeds/                    # Seeds iniciais
│   │
│   ├── lib/                          # Bibliotecas e utilitários
│   │   ├── auth.ts                   # Configuração NextAuth
│   │   ├── google-drive.ts           # Cliente Google Drive
│   │   └── validators.ts             # Validadores Zod
│   │
│   └── config/                       # Configurações
│       ├── env.ts                    # Variáveis de ambiente
│       └── constants.ts              # Constantes globais
│
├── prisma/                           # Configuração Prisma
│   ├── schema.prisma                 # Schema do banco
│   └── migrations/                   # Migrações
│
├── tests/                            # Testes
│   ├── unit/                         # Testes unitários
│   ├── integration/                  # Testes de integração
│   └── e2e/                          # Testes end-to-end
│
├── docs/                             # Documentação
│   ├── PROJECT_VISION.md             # Visão do projeto
│   ├── TECH_STACK.md                 # Stack tecnológica
│   ├── MODULES.md                    # Documentação dos módulos
│   ├── API.md                        # Documentação da API
│   ├── architecture/                 # Documentação arquitetural
│   └── guides/                       # Guias de desenvolvimento
│
├── public/                           # Arquivos estáticos
├── package.json                      # Dependências
├── tsconfig.json                     # Configuração TypeScript
├── next.config.js                    # Configuração Next.js
├── tailwind.config.ts                # Configuração Tailwind
└── .env.local                        # Variáveis de ambiente
```

## Fluxo de Dados

### Autenticação
```
Usuário → Login Form → API /auth/signin → NextAuth.js → Database → Session Token
```

### Operação com Arquivos
```
Usuário → UI → API /files → Backend Logic → Google Drive API → Armazenamento
         ↓
      Database (Metadados)
```

### Pesquisa
```
Usuário → Search Input → API /search → Search Engine → Database Index → Resultados
```

## Padrões de Comunicação

### Frontend → Backend
- **HTTP REST API** através de rotas Next.js
- **Validação Zod** em ambos os lados
- **Autenticação NextAuth.js** em todas as requisições protegidas

### Backend → Google Drive
- **Google Drive API** para operações de arquivo
- **Google Docs API** para documentos
- **Google Sheets API** para planilhas
- **Autenticação OAuth 2.0**

### Backend → Database
- **Prisma ORM** para todas as operações
- **Migrations** para versionamento de schema

## Segurança

### Princípios
1. **Nunca expor credenciais** no frontend
2. **Usar HTTPS** em produção
3. **Validar todas as entradas** com Zod
4. **Hash de senhas** com bcrypt
5. **Tokens de sessão** seguros com NextAuth.js

### Implementação
- Variáveis sensíveis apenas no backend
- CORS configurado corretamente
- Rate limiting nas APIs
- Validação de permissões em cada endpoint

## Escalabilidade

### Horizontal
- API stateless (pronta para múltiplas instâncias)
- Sessões armazenadas no banco (não em memória)
- Cache de dados quando apropriado

### Vertical
- Otimizações de query no Prisma
- Índices no banco de dados
- Lazy loading no frontend

## Modularidade

Cada módulo segue a estrutura:
```
module/
├── components/     # Componentes React
├── hooks/          # Custom hooks
├── services/       # Chamadas à API
├── types/          # Tipos TypeScript
└── utils/          # Funções utilitárias
```

Módulos se comunicam através de:
- **Interfaces públicas** bem definidas
- **Serviços compartilhados** quando necessário
- **Eventos globais** via Zustand quando apropriado

## Status de Homologação (Sprint 19)

A arquitetura foi validada e homologada para o MVP. A Storage Layer está totalmente funcional com suporte a Service Account (JWT), as respostas de API foram padronizadas via `ResponseUtils` e o sistema de logs/auditoria está operacional em todos os módulos críticos.
