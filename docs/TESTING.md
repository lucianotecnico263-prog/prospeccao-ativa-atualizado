# TESTING.md

## Estratégia de Testes do Prospecção Ativa

O projeto Prospecção Ativa adota uma estratégia de testes abrangente para garantir a qualidade, confiabilidade e estabilidade do código. A pirâmide de testes é seguida, priorizando testes unitários, complementados por testes de integração e testes end-to-end (E2E).

### 1. Testes Unitários

Os testes unitários focam em verificar a menor unidade de código isoladamente, como funções, classes e componentes. Eles são rápidos de executar e fornecem feedback imediato sobre a correção da lógica de negócio.

- **Ferramenta:** Vitest
- **Localização:** `tests/unit/`
- **Foco:** Lógica de serviços, utilitários, hooks customizados, componentes isolados (sem dependências externas).

### 2. Testes de Integração

Os testes de integração verificam a interação entre diferentes unidades ou módulos, garantindo que eles funcionem corretamente em conjunto. Isso inclui a comunicação entre serviços, a integração com a Storage Layer e o banco de dados.

- **Ferramenta:** Vitest (para integrações de backend/serviços), Playwright (para interações de UI mais complexas)
- **Localização:** `tests/integration/`
- **Foco:** Fluxos de dados entre módulos, interação com a Storage Layer, persistência de dados via Prisma.

### 3. Testes End-to-End (E2E)

Os testes E2E simulam o fluxo completo do usuário na aplicação, desde a interface até o backend e o banco de dados. Eles garantem que a aplicação como um todo funcione conforme o esperado em um ambiente próximo ao de produção.

- **Ferramenta:** Playwright
- **Localização:** `tests/e2e/`
- **Foco:** Fluxos críticos do usuário (login, upload de arquivo, criação de pasta, pesquisa, compartilhamento).

## Como Executar os Testes

Para executar os diferentes tipos de testes, utilize os seguintes comandos na raiz do projeto:

| Tipo de Teste | Comando |
|---|---|
| **Todos os Testes** | `npm run test` |
| **Testes Unitários** | `npm run test:unit` (se configurado separadamente) |
| **Testes E2E** | `npm run test:e2e` |
| **Cobertura de Testes** | `npm run test:coverage` |

## Cobertura Atual de Testes (Sprint 14)

Nesta Sprint, foram adicionados testes unitários para os seguintes componentes e serviços:

- **`StorageService`**: Verificação das operações básicas de upload e delete, incluindo tratamento de erros.
- **`AppError` e `ResponseUtils`**: Validação da padronização de erros e respostas da API.
- **`FileService`**: Testes para as interações com a `StorageService`.

A cobertura de testes ainda é inicial, mas estabelece a base para futuras expansões.

## Pontos que Ainda Precisam de Testes

Para atingir uma cobertura robusta, os seguintes pontos precisam de atenção nas próximas Sprints:

- **Módulo de Autenticação (`Auth`)**: Testes unitários para `auth.ts`, `authService` (se existir) e testes de integração para o fluxo de login/registro.
- **Módulos de Negócio (Search, Sharing, Favorites, Video, Dashboard, Settings)**: Testes unitários para seus respectivos serviços e hooks, garantindo a lógica de negócio.
- **Componentes de UI**: Testes de renderização e interação para componentes críticos, especialmente aqueles com lógica complexa ou gerenciamento de estado.
- **Rotas de API**: Testes de integração para os endpoints RESTful (quando forem implementados).
- **Google Drive Provider**: Testes de integração para a comunicação real com a API do Google Drive (quando a integração for definitiva).
- **Cenários de Erro Abrangentes**: Expandir os testes para cobrir uma gama maior de cenários de erro e edge cases em todos os serviços.
