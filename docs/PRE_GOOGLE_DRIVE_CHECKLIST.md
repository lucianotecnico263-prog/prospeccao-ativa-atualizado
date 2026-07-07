# PRE_GOOGLE_DRIVE_CHECKLIST.md

## Checklist de Preparação para Integração Definitiva com Google Drive

Este checklist lista os itens essenciais que devem ser verificados e concluídos antes de iniciar a Sprint de integração definitiva com o Google Drive. O objetivo é garantir que a plataforma esteja estável, segura e com uma base sólida para receber a integração completa.

### 1. Qualidade e Estabilidade da Base

- [x] **Tratamento de Erros Padronizado:**
  - Confirmação de que `AppError` e `ResponseUtils` estão sendo utilizados consistentemente em todos os serviços e camadas da aplicação.
  - Mensagens de erro claras e informativas para o usuário.
  - Prevenção de erros silenciosos.

- [x] **Sistema de Logs Centralizado:**
  - `logger` configurado e em uso para registrar eventos de `info`, `warn`, `error` e `debug`.
  - `auditService` implementado e persistindo atividades críticas no banco de dados (upload, delete, share, login, logout).
  - Logs com contexto e informações relevantes para depuração e auditoria.

- [x] **Cobertura de Testes Essencial:**
  - Testes unitários para `StorageService` cobrindo operações básicas (upload, delete, getMetadata).
  - Testes unitários para `FileService` e `FolderService` garantindo a correta interação com a `StorageLayer`.
  - Testes unitários para `AppError`, `ResponseUtils` e `logger`.
  - Testes unitários para o módulo de autenticação (login, registro).

- [ ] **Limpeza de Código:**
  - Remoção de todos os `TODOs` antigos.
  - Eliminação de código morto e arquivos sem uso.
  - Correção de imports não utilizados.
  - Padronização de nomenclatura onde necessário.

### 2. Alinhamento Arquitetural e de Negócio

- [x] **Autenticação Alinhada:**
  - `GoogleProvider` removido do NextAuth.js em `src/lib/auth.ts` para garantir que o login seja feito apenas com credenciais da plataforma.

- [ ] **Rotas de API Implementadas:**
  - Criação dos endpoints RESTful em `src/app/api/` para as operações de arquivo, pesquisa, compartilhamento e autenticação.
  - Garantia de que as credenciais do Google Drive são manipuladas apenas no lado do servidor via estas APIs.

- [ ] **Módulos Periféricos Integrados à Storage Layer:**
  - `SearchService` refatorado para utilizar o `storageService` para operações de busca de arquivos no Google Drive, em vez de mocks em memória.
  - `SharingService` refatorado para gerenciar permissões e links públicos através do `storageService`.
  - `FavoriteService` refatorado para persistir e listar favoritos via `storageService`.
  - `VideoService` refatorado para interagir com a Storage Layer para streaming ou metadados de vídeo.

- [ ] **Persistência de Tokens do Google Drive:**
  - Implementação de um mecanismo seguro para armazenar e renovar os Refresh Tokens da conta de serviço do Google Drive no banco de dados (via Prisma).
  - Garantia de que o `GoogleDriveClient` não mantém tokens sensíveis apenas em memória.

### 3. Performance e UX

- [x] **Otimizações de Componentes:**
  - Componentes críticos como `FileList` otimizados com `React.memo`, `useMemo` e `useCallback` para evitar renderizações desnecessárias.
  - Análise de componentes pesados e renderizações desnecessárias.

- [ ] **Lazy Loading e Code Splitting:**
  - Implementação de lazy loading para módulos e componentes que não são essenciais no carregamento inicial.
  - Análise de bundle size para identificar oportunidades de code splitting.

### 4. Documentação Atualizada

- [x] `README.md` atualizado com o status da Sprint 14, comandos de teste e informações de autenticação.
- [x] `PROJECT_VISION.md` atualizado para refletir o estado atual do projeto e os objetivos da Sprint 14.
- [x] `ROADMAP.md` atualizado com o status das fases e a conclusão da Sprint 14.
- [x] `TECH_STACK.md` atualizado com as ferramentas de teste e logs.
- [x] `TESTING.md` criado, detalhando a estratégia de testes, como executar e a cobertura atual.

Ao final desta Sprint, todos os itens marcados com `[x]` devem estar concluídos. Os itens marcados com `[ ]` representam as próximas etapas críticas para a integração completa com o Google Drive.
