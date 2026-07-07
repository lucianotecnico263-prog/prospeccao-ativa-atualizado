# TECH_STACK.md

## Tecnologias Oficiais do Projeto Prospecção Ativa

Este documento define a stack tecnológica oficial que deve ser utilizada em todo o desenvolvimento do projeto Prospecção Ativa. Nenhuma Inteligência Artificial ou desenvolvedor deve substituir as tecnologias aqui definidas sem uma justificativa técnica formalmente aprovada.

## 1. Frontend

| Categoria | Tecnologia | Versão Recomendada | Descrição |
|---|---|---|---|
| **Framework** | Next.js | 14+ | App Router, Server Components, Server Actions |
| **Biblioteca UI** | React | 18+ | Hooks, Context, Suspense |
| **Linguagem** | TypeScript | 5+ | Tipagem estática rigorosa |
| **Estilização** | Tailwind CSS | 3+ | Utility-first CSS |
| **Componentes** | shadcn/ui | Latest | Componentes acessíveis e customizáveis |
| **Ícones** | Lucide React | Latest | Ícones consistentes e leves |
| **Gerenciamento de Estado** | Zustand | Latest | Estado global leve e sem boilerplate |
| **Validação** | Zod | Latest | Validação de schemas e formulários |
| **Formulários** | React Hook Form | Latest | Gerenciamento de formulários performático |

## 2. Backend

| Categoria | Tecnologia | Versão Recomendada | Descrição |
|---|---|---|---|
| **Ambiente** | Node.js | 18+ | Runtime JavaScript |
| **API** | Next.js API Routes | 14+ | Endpoints RESTful integrados |
| **Autenticação** | NextAuth.js | 4+ | Gerenciamento de sessões e provedores |
| **ORM** | Prisma | 5+ | Mapeamento objeto-relacional type-safe |
| **Banco de Dados** | PostgreSQL | 14+ | Banco de dados relacional principal |
| **Armazenamento** | Google Drive API | v3 | Infraestrutura de armazenamento de arquivos e pastas via Storage Layer. Suporte a Service Account e OAuth 2.0 para operações de arquivo reais. |

## 3. Qualidade e Testes (Adicionado na Sprint 14)

| Categoria | Tecnologia | Versão Recomendada | Descrição |
|---|---|---|---|
| **Testes Unitários** | Vitest | Latest | Framework de testes rápido e compatível com Vite |
| **Testes E2E** | Playwright | Latest | Testes end-to-end robustos |
| **Linting** | ESLint | Latest | Análise estática de código |
| **Formatação** | Prettier | Latest | Formatação de código consistente |
| **Logs** | Logger Customizado | N/A | Sistema centralizado de logs e auditoria |

## 4. Ferramentas de Desenvolvimento

| Categoria | Tecnologia | Versão Recomendada | Descrição |
|---|---|---|---|
| **Gerenciador de Pacotes** | npm ou pnpm | Latest | Gerenciamento de dependências |
| **Controle de Versão** | Git | Latest | Versionamento de código |
| **Hospedagem** | Vercel | N/A | Plataforma de deploy recomendada |

## Regras de Uso

1. **Não introduza novas bibliotecas** para resolver problemas que já podem ser resolvidos com a stack atual.
2. **Mantenha as dependências atualizadas**, mas evite major versions sem testes extensivos.
3. **Priorize soluções nativas** do Next.js (como Server Actions) antes de criar endpoints de API complexos.
4. **Siga os padrões de código** definidos no projeto (TypeScript strict, Zod para validação, etc).
