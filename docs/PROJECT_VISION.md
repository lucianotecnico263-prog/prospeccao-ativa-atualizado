# Visão do Projeto: Prospecção Ativa

## 🎯 Objetivo Geral

O Prospecção Ativa é uma plataforma web moderna e intuitiva para gerenciamento de arquivos, projetada para oferecer uma experiência de usuário rica e eficiente. Seu principal diferencial é a utilização do Google Drive como uma infraestrutura de armazenamento *transparente* ao usuário, que interage exclusivamente com a interface da plataforma. O objetivo é fornecer uma solução robusta para armazenamento, organização, pesquisa, edição e compartilhamento de arquivos, abstraindo a complexidade do backend de armazenamento.

## 🚀 Estado Atual do Projeto (Sprint 16)

Esta Sprint, focada nas **Operações Reais de Arquivos com Google Drive**, visa substituir as implementações simuladas pelas operações reais utilizando a Google Drive API através da Storage Layer. As principais entregas desta fase incluem:

- **Operações de Arquivos:** Implementação de funcionalidades reais para upload, download, renomear e excluir arquivos, garantindo que os arquivos manipulados existam fisicamente na conta Google Drive configurada.
- **Operações de Pastas:** Implementação de funcionalidades reais para criar, renomear, excluir e navegar por pastas, mantendo a estrutura hierárquica no Google Drive.
- **Sincronização da Interface:** Atualização automática da interface e do cache após qualquer operação, refletindo imediatamente as alterações realizadas no Google Drive.
- **Tratamento de Erros Robusto:** Implementação de mensagens claras para diversos cenários de falha, como falha de upload/download, autenticação, limite da API e arquivo inexistente.
- **Otimização de Performance:** Foco em evitar requisições duplicadas, cache inteligente, paginação e lazy loading sempre que possível.
- **Testes Abrangentes:** Criação de testes unitários para validar as operações de upload, download, criação/renomeação/exclusão de pastas, listagem e tratamento de falhas da API.
- **Documentação Detalhada:** Atualização dos documentos existentes (`README.md`, `TECH_STACK.md`) e criação de um guia específico (`FILE_OPERATIONS.md`) detalhando o fluxo completo das operações de arquivos e pastas.

## 🏗️ Princípios Arquiteturais

O projeto é construído sobre os seguintes pilares:

- **Clean Architecture & Modularidade:** Divisão clara em módulos independentes com responsabilidades bem definidas, promovendo a manutenibilidade e escalabilidade.
- **Separation of Concerns:** Cada componente e serviço possui uma única responsabilidade, facilitando o desenvolvimento e a depuração.
- **Storage Layer Abstrata:** Uma camada de abstração que isola a lógica de negócio do provedor de armazenamento (Google Drive), permitindo flexibilidade para futuras mudanças.
- **Tecnologias Modernas:** Utilização de Next.js (App Router), TypeScript, Tailwind CSS, Prisma, NextAuth e Zustand para garantir uma stack robusta e eficiente.

## 🔒 Segurança e Confiabilidade

A segurança é uma prioridade, com foco em:

- **Autenticação Segura:** Uso de NextAuth.js com login por credenciais da plataforma, sem dependência direta de autenticação de terceiros para o acesso principal. A integração com o Google Drive é feita por uma única conta de serviço ou OAuth 2.0, compartilhada pela plataforma.
- **Validação de Dados:** Aplicação de Zod para validação rigorosa de todas as entradas.
- **Tratamento de Erros:** Padronização para evitar erros silenciosos e fornecer feedback adequado.
- **Logs e Auditoria:** Registro detalhado de atividades para rastreabilidade e detecção de anomalias.

## 🛣️ Próximos Passos

Com a conclusão da Sprint 16, o projeto terá a capacidade de manipular arquivos e pastas reais no Google Drive. As próximas fases se concentrarão em funcionalidades mais avançadas, como streaming de vídeos, integração com Google Docs/Sheets, compartilhamento em tempo real e outras melhorias de usabilidade e performance, conforme o `ROADMAP.md`.
