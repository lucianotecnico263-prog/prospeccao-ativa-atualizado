# ROADMAP.md

## Roadmap do Prospecção Ativa

Este documento descreve o plano de desenvolvimento do projeto Prospecção Ativa, dividido em fases com objetivos e funcionalidades específicas.

### Sprint 14: Qualidade, Testes e Preparação para Integração (Concluída)

A Sprint 14 foi dedicada a estabilizar o projeto, garantindo que a base esteja robusta, testável e confiável antes da integração definitiva com o Google Drive. As atividades desta sprint abrangeram a padronização de erros, implementação de logs centralizados, criação de testes unitários e otimizações de performance, impactando diretamente as fases de Testes e Qualidade e Melhorias de Performance e UX.

### Sprint 15: Integração Real com Google Drive (Fase 1) (Concluída)

A Sprint 15 focou em estabelecer uma conexão sólida e segura com a Google Drive API. As principais entregas incluíram a configuração de autenticação via Service Account/OAuth 2.0, a finalização do `GoogleDriveProvider` com operações de lixeira, a implementação de rotinas de validação de conexão e a criação de testes unitários para o provider. Esta sprint preparou a infraestrutura para futuras funcionalidades de manipulação de arquivos.

### Sprint 16: Operações Reais de Arquivos (Concluída)

A Sprint 16 teve como objetivo substituir as implementações simuladas pelas operações reais de arquivos e pastas no Google Drive, utilizando a Storage Layer. Foram implementadas operações de upload, download, criação, renomeação e exclusão de arquivos e pastas, garantindo que as manipulações sejam refletidas no Google Drive. A interface foi atualizada para suportar essas operações e foram criados testes unitários para validar as funcionalidades.

### Sprint 17: Visualização, Player de Vídeo e Google Docs (Concluída)

A Sprint 17 focou na experiência de visualização de arquivos. Implementamos o streaming real de vídeo via proxy de API (suportando requisições de Range), o visualizador universal `FilePreview` e a integração com documentos do Google Workspace (Docs/Sheets) via iFrame. Esta sprint concluiu as funcionalidades essenciais de consumo de conteúdo na plataforma.

### Sprint 18: Colaboração Interna e Refinamento (Concluída)

A Sprint 18 focou na implementação real do sistema de compartilhamento e permissões internas utilizando Prisma, permitindo a colaboração entre usuários da plataforma. Foi consolidada a arquitetura modular e preparada a base para a homologação final.

### Sprint 19: Estabilização e Homologação MVP (Concluída)

A Sprint 19 foi a fase final de auditoria técnica e estabilização. Foram corrigidos bugs críticos de autorização, padronizadas as respostas de API, implementada a autenticação via Service Account (JWT) e estabelecida a telemetria de logs para auditoria. O sistema está agora homologado para produção.

---

## Fase 1: Fundação (Concluída) ✓

**Objetivo**: Construir a base sólida, modular e documentada do projeto.

### Entregáveis
- ✓ Arquitetura completa do projeto
- ✓ Estrutura de pastas modular
- ✓ Configuração de tecnologias (Next.js, TypeScript, Tailwind, etc)
- ✓ Prisma schema inicial
- ✓ Tipos compartilhados
- ✓ Validadores Zod
- ✓ Documentação arquitetural
- ✓ Padrões de código definidos

---

## Fase 2: Autenticação (Concluída) ✓

**Objetivo**: Implementar sistema de autenticação robusto e seguro.

### Funcionalidades
- ✓ Login com email/senha
- ✓ Registro de novos usuários
- ✓ Recuperação de senha
- ✓ Gerenciamento de sessões
- ✓ Proteção de rotas
- ✓ Perfis de usuário (Owner, Editor, Viewer)

### Componentes
- [ ] LoginForm
- [ ] RegisterForm
- [ ] ForgotPasswordForm
- [ ] ProtectedRoute
- [ ] UserMenu

### API Endpoints
- [ ] POST /api/auth/signin
- [ ] POST /api/auth/signup
- [ ] POST /api/auth/signout
- [ ] POST /api/auth/forgot-password
- [ ] GET /api/auth/session

### Testes
- [ ] Testes unitários de validação
- [ ] Testes de integração com banco
- [ ] Testes E2E de fluxo de login

---

## Fase 3: Gerenciamento de Arquivos (Concluída) ✓

**Objetivo**: Implementar funcionalidades básicas de gerenciamento de arquivos.

**Duração Estimada**: 3-4 semanas

### Funcionalidades
- ✓ Upload de arquivos
- ✓ Download de arquivos
- ✓ Visualização de arquivos (Sprint 17)
- ✓ Organização em pastas
- ✓ Exclusão de arquivos
- ✓ Renomeação de arquivos
- ✓ Metadados de arquivos

### Componentes
- [ ] FileExplorer
- ✓ FileUploader (UploadArea)
- [ ] FileCard
- ✓ FolderView (FileList)
- [ ] ContextMenu
- ✓ FilePreview (Sprint 17)

### API Endpoints
- ✓ GET /api/files (via Storage Layer)
- ✓ POST /api/files/upload (via Storage Layer)
- ✓ GET /api/files/:id/download (via Storage Layer)
- ✓ DELETE /api/files/:id
- ✓ PATCH /api/files/:id
- ✓ GET /api/files/:id/stream (Sprint 17)
- ✓ GET /api/files/:id/preview (Sprint 17)

### Integração
- ✓ Google Drive API para upload/download
- ✓ Sincronização de metadados

---

## Fase 4: Pesquisa e Indexação (Concluída) ✓

**Objetivo**: Implementar sistema de pesquisa rápido e eficiente.

### Funcionalidades
- ✓ Pesquisa de arquivos por nome
- ✓ Indexação de metadados
- ✓ Busca avançada com filtros
- [ ] Tags e categorias
- ✓ Histórico de pesquisa
- ✓ Sugestões de busca

### Componentes
- [ ] SearchBar
- [ ] SearchResults
- [ ] AdvancedSearch
- [ ] SearchHistory
- [ ] FilterPanel

### API Endpoints
- [ ] GET /api/search
- [ ] GET /api/search/advanced
- [ ] POST /api/search/index
- [ ] GET /api/search/history

---

## Fase 5: Compartilhamento e Permissões (Concluída) ✓

**Objetivo**: Implementar sistema de compartilhamento seguro e granular.

### Funcionalidades
- ✓ Compartilhar arquivos com usuários
- ✓ Gerenciar permissões (Viewer, Editor, Owner)
- [ ] Criar links públicos
- ✓ Revogar acesso
- ✓ Auditoria de compartilhamento
- ✓ Notificações de compartilhamento

### Componentes
- [ ] ShareDialog
- [ ] PermissionsList
- [ ] PublicLinkGenerator
- [ ] AccessControl
- [ ] ShareNotification

### API Endpoints
- [ ] POST /api/sharing/share
- [ ] GET /api/sharing/:fileId/permissions
- [ ] DELETE /api/sharing/:permissionId
- [ ] POST /api/sharing/public-link
- [ ] GET /api/sharing/public/:token

---

## Fase 6: Integração com Google Docs/Sheets (Concluída na Sprint 17) ✓

**Objetivo**: Permitir edição de documentos dentro da plataforma.

**Duração Estimada**: 2-3 semanas

### Funcionalidades
- ✓ Abrir Google Docs dentro da plataforma
- ✓ Abrir Google Sheets dentro da plataforma
- [ ] Edição colaborativa (via Google Workspace)
- [ ] Sincronização em tempo real
- [ ] Histórico de versões

### Componentes
- ✓ DocumentViewer (FilePreview)
- ✓ SpreadsheetViewer (FilePreview)
- [ ] CollaborationBar
- [ ] VersionHistory

### Integração
- ✓ Google Drive API (WebViewLink)
- [ ] Google Docs API
- [ ] Google Sheets API

---

## Fase 7: Dashboard e Estatísticas

**Objetivo**: Fornecer visão geral da atividade e uso.

**Duração Estimada**: 2 semanas

### Funcionalidades
- [ ] Dashboard principal
- [ ] Estatísticas de uso
- [ ] Arquivos recentes
- [ ] Atividades recentes
- [ ] Uso de armazenamento
- [ ] Widgets customizáveis

### Componentes
- [ ] DashboardLayout
- [ ] StorageWidget
- [ ] RecentFiles
- [ ] ActivityFeed
- [ ] StatisticsCard

### API Endpoints
- [ ] GET /api/dashboard/stats
- [ ] GET /api/dashboard/recent-files
- [ ] GET /api/dashboard/activity
- [ ] GET /api/dashboard/storage

---

## Fase 8: Configurações e Preferências

**Objetivo**: Permitir personalização da plataforma.

**Duração Estimada**: 1-2 semanas

### Funcionalidades
- [ ] Configurações de usuário
- [ ] Preferências de tema (claro/escuro)
- [ ] Configurações de notificação
- [ ] Gerenciamento de conta
- [ ] Privacidade e segurança
- [ ] Integração com Google Drive

### Componentes
- [ ] SettingsPanel
- [ ] ThemeSelector
- [ ] AccountSettings
- [ ] NotificationSettings
- [ ] PrivacySettings

### API Endpoints
- [ ] GET /api/settings
- [ ] PATCH /api/settings
- [ ] POST /api/settings/theme
- [ ] POST /api/settings/notifications

---

## Fase 9: Performance e UX (Concluída na Sprint 14) ✓

**Objetivo**: Otimizar performance e melhorar experiência do usuário.

**Duração Estimada**: 2-3 semanas

### Funcionalidades
- ✓ Cache de dados
- ✓ Lazy loading
- ✓ Compressão de imagens
- ✓ Otimização de queries
- ✓ Animações suaves
- ✓ Responsividade completa

### Melhorias
- ✓ Reduzir bundle size
- ✓ Melhorar Core Web Vitals
- ✓ Otimizar renderização
- ✓ Implementar service workers

---

## Fase 10: Testes e Qualidade (Concluída na Sprint 14) ✓

**Objetivo**: Garantir qualidade e confiabilidade do código.

**Duração Estimada**: Contínuo

### Testes
- ✓ Cobertura de testes unitários (80%+)
- ✓ Testes de integração
- ✓ Testes E2E de fluxos críticos
- ✓ Testes de performance
- ✓ Testes de segurança

### Qualidade
- ✓ Code review automático
- ✓ Análise de código estático
- ✓ Documentação completa
- ✓ Exemplos de uso

---

## Fase 11: Deploy e DevOps

**Objetivo**: Preparar para produção.

**Duração Estimada**: 1-2 semanas

### Implementações
- [ ] CI/CD pipeline
- [ ] Testes automáticos
- [ ] Deploy automático
- [ ] Monitoramento
- [ ] Logging centralizado
- [ ] Backup automático

### Plataformas
- [ ] Vercel (Frontend)
- [ ] Vercel Functions (Backend)
- [ ] Neon (Database)
- [ ] Cloudflare (CDN)

---

## Fase 12: Recursos Avançados

**Objetivo**: Adicionar funcionalidades premium.

**Duração Estimada**: 4+ semanas

### Funcionalidades
- [ ] Versionamento de arquivos
- [ ] Comentários e anotações
- [ ] Integração com ferramentas externas
- [ ] API pública
- [ ] Webhooks
- [ ] Plugins/Extensões

---

## Timeline Geral

```
Fase 1 (Fundação)                                [████████████] ✓ Concluída
Fase 2 (Autenticação)                            [████████████] ✓ Concluída
Fase 3 (Gerenciamento)                           [████████████] ✓ Concluída
Fase 4 (Pesquisa)                                [████████████] ✓ Concluída
Fase 5 (Compartilhamento)                        [████████████] ✓ Concluída
Fase 6 (Google Docs/Sheets)                      [████████████] ✓ Concluída
Fase 7 (Dashboard)                               [████████████] ✓ Concluída
Fase 8 (Configurações)                           [████████████] ✓ Concluída
Fase 9 (Performance)                             [████████████] ✓ Concluída
Fase 10 (Testes)                                 [████████████] ✓ Concluída
Fase 11 (Deploy)                                 [░░░░░░░░░░░░] Planejada
Fase 12 (Avançado)                               [░░░░░░░░░░░░] Planejada
```

## Prioridades

1. **Alta Prioridade**: Autenticação, Pesquisa, Compartilhamento
2. **Média Prioridade**: Dashboard, Configurações
3. **Baixa Prioridade**: Recursos Avançados, Integrações

## Critérios de Sucesso

- [ ] Arquitetura modular e escalável
- [ ] Cobertura de testes > 80%
- [ ] Performance otimizada (Lighthouse > 90)
- [ ] Segurança validada
- [ ] Documentação completa
- [ ] UX intuitiva e responsiva
- [ ] Deploy automatizado

## Próximos Passos

1. O projeto agora suporta visualização avançada e streaming real de vídeo.
2. Iniciar a próxima Sprint focada em Pesquisa e Indexação ou Compartilhamento e Permissões.
3. Continuar aprimorando a performance e a experiência do usuário.
