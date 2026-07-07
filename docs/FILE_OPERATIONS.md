# Operações de Arquivos e Pastas com Google Drive

Este documento detalha o fluxo completo das operações de arquivos e pastas no projeto Prospecção Ativa, utilizando a Google Drive API através da Storage Layer. Ele aborda os métodos utilizados, o tratamento de erros e o fluxo de dados através da camada de abstração.

## 1. Visão Geral da Arquitetura

O Prospecção Ativa utiliza uma arquitetura modular com uma `Storage Layer` para abstrair o provedor de armazenamento subjacente (atualmente Google Drive). Isso garante que a lógica de negócio da aplicação não esteja acoplada diretamente à API do Google Drive, permitindo flexibilidade para futuras mudanças de provedor.

```mermaid
graph TD
    User[Usuário] --> Frontend[Frontend (React/Next.js)]
    Frontend --> API[API Routes (Next.js)]
    API --> FileService[FileService/FolderService]
    FileService --> StorageService[StorageService]
    StorageService --> GoogleDriveProvider[GoogleDriveProvider]
    GoogleDriveProvider --> GoogleDriveClient[GoogleDriveClient]
    GoogleDriveClient --> GoogleDriveAPI[Google Drive API]
    GoogleDriveAPI -- Credenciais --> GoogleCloud[Google Cloud Platform]
```

**Componentes Chave:**

- **Frontend:** Interface do usuário que interage com as API Routes.
- **API Routes:** Endpoints RESTful que orquestram as operações de arquivos e pastas.
- **FileService/FolderService:** Serviços de domínio que implementam a lógica de negócio para arquivos e pastas, utilizando o `StorageService`.
- **StorageService:** Camada de serviço que seleciona o provedor de armazenamento (`GoogleDriveProvider`) e invoca seus métodos.
- **GoogleDriveProvider:** Implementa a interface `IStorageProvider`, traduzindo as operações genéricas da `Storage Layer` para chamadas específicas da Google Drive API.
- **GoogleDriveClient:** Cliente HTTP de baixo nível para a Google Drive API, responsável por gerenciar autenticação (OAuth2/Service Account) e fazer as requisições HTTP.
- **Google Drive API:** A API oficial do Google Drive para manipulação de arquivos e pastas.
- **Google Cloud Platform:** Onde as credenciais da API são configuradas e gerenciadas.

## 2. Fluxo Completo das Operações

Todas as operações de arquivos e pastas seguem um fluxo padronizado através da `Storage Layer`.

### 2.1. Upload de Arquivos

1.  **Frontend:** O usuário seleciona um arquivo para upload (via input ou drag-and-drop) no componente `UploadArea`.
2.  **UploadArea:** Chama `fileService.uploadFile`, passando o objeto `File` do navegador e um callback de progresso.
3.  **FileService:** Recebe o `File` do navegador e o encaminha para `storageService.uploadFile`.
4.  **StorageService:** Delega a chamada para `googleDriveProvider.uploadFile`.
5.  **GoogleDriveProvider:**
    *   Recebe o `File` (Blob) e metadados.
    *   Chama `googleDriveClient.uploadFile`.
    *   Mapeia o progresso do upload para o formato da `Storage Layer` e invoca o callback `onProgress`.
6.  **GoogleDriveClient:**
    *   Verifica e renova o `access token` se necessário.
    *   Constrói uma requisição `multipart/form-data` com os metadados do arquivo e o conteúdo do `File`.
    *   Envia a requisição para o endpoint `/upload/drive/v3/files?uploadType=multipart` da Google Drive API.
    *   Retorna o `fileId` do arquivo criado no Google Drive.
7.  **GoogleDriveProvider:** Utiliza o `fileId` retornado para obter os metadados completos do arquivo (`getMetadata`).
8.  **FileService:** Recebe os metadados e os retorna para o `UploadArea`.
9.  **UploadArea:** Atualiza a interface do usuário com o status de conclusão e remove o item da lista de uploads em progresso.

### 2.2. Download de Arquivos

1.  **Frontend:** O usuário clica para baixar um arquivo no componente `FileList`.
2.  **FileList:** Chama `fileService.downloadFile` com o `fileId`.
3.  **FileService:** Encaminha a chamada para `storageService.downloadFile`.
4.  **StorageService:** Delega a chamada para `googleDriveProvider.downloadFile`.
5.  **GoogleDriveProvider:**
    *   Chama `googleDriveClient.downloadFile` com o `fileId`.
    *   Mapeia o progresso do download (se disponível) e invoca o callback `onProgress`.
6.  **GoogleDriveClient:**
    *   Verifica e renova o `access token` se necessário.
    *   Faz uma requisição `GET` para `/files/{fileId}?alt=media` da Google Drive API.
    *   Retorna o conteúdo do arquivo como um `Blob`.
7.  **FileService:** Recebe o `Blob` e o retorna para o `FileList`.
8.  **FileList:** Cria um URL temporário para o `Blob`, inicia o download no navegador e revoga o URL após a conclusão.

### 2.3. Criação de Pastas

1.  **Frontend:** O usuário solicita a criação de uma nova pasta no `FolderManager`.
2.  **FolderManager:** Chama `folderService.createFolder` com o nome da pasta e o `parentId`.
3.  **FolderService:** Encaminha a chamada para `storageService.createFolder`.
4.  **StorageService:** Delega a chamada para `googleDriveProvider.createFolder`.
5.  **GoogleDriveProvider:**
    *   Cria um objeto de metadados com `mimeType: 'application/vnd.google-apps.folder'`.
    *   Chama `googleDriveClient.request` com o endpoint `/files` e o método `POST`, passando os metadados.
    *   Retorna os metadados da pasta criada.
6.  **FolderService:** Mapeia os metadados para o tipo `Folder` e os retorna.
7.  **FolderManager:** Atualiza a interface do usuário para exibir a nova pasta.

### 2.4. Renomear Arquivos/Pastas

1.  **Frontend:** O usuário renomeia um arquivo ou pasta no `FileList` ou `FolderManager`.
2.  **FileList/FolderManager:** Chama `fileService.renameFile` ou `folderService.renameFolder` com o `fileId/folderId` e o novo nome.
3.  **FileService/FolderService:** Encaminha a chamada para `storageService.renameFile`.
4.  **StorageService:** Delega a chamada para `googleDriveProvider.renameFile`.
5.  **GoogleDriveProvider:**
    *   Chama `googleDriveClient.request` com o endpoint `/files/{fileId}` e o método `PATCH`, passando um objeto JSON com o novo nome.
    *   Retorna os metadados atualizados.
6.  **FileService/FolderService:** Mapeia os metadados e os retorna.
7.  **Frontend:** Atualiza a interface do usuário para refletir o novo nome.

### 2.5. Exclusão de Arquivos/Pastas

1.  **Frontend:** O usuário exclui um arquivo ou pasta no `FileList` ou `FolderManager`.
2.  **FileList/FolderManager:** Chama `fileService.deleteFile` ou `folderService.deleteFolder` com o `fileId/folderId` e a opção `permanent` (para exclusão permanente) ou `recursive` (para pastas).
3.  **FileService/FolderService:** Encaminha a chamada para `storageService.deleteFile` ou `storageService.deleteFolder`.
4.  **StorageService:** Delega a chamada para `googleDriveProvider.deleteFile` ou `googleDriveProvider.deleteFolder`.
5.  **GoogleDriveProvider:**
    *   Para exclusão não permanente (padrão), chama `googleDriveClient.request` com `/files/{fileId}` e `PATCH`, definindo `trashed: true`.
    *   Para exclusão permanente, chama `googleDriveClient.request` com `/files/{fileId}` e `DELETE`.
    *   Para pastas com `recursive: true`, itera sobre os itens internos e os exclui antes de excluir a pasta principal.
6.  **FileService/FolderService:** Retorna o sucesso da operação.
7.  **Frontend:** Remove o item da interface do usuário.

## 3. Tratamento de Erros

O tratamento de erros é centralizado e padronizado através da classe `AppError` e do `logger`.

-   **Captura de Erros:** Todos os serviços e o `GoogleDriveClient` capturam exceções e erros de resposta da API.
-   **Padronização:** Erros são encapsulados em instâncias de `AppError` com um código de erro (`errorCode`) e uma mensagem amigável.
-   **Logging:** O `logger` centralizado registra detalhes do erro, incluindo o `stack trace` e metadados relevantes, para facilitar a depuração e auditoria.
-   **Feedback ao Usuário:** A interface do usuário exibe mensagens de erro claras e concisas, traduzindo os `AppError` para feedback compreensível.

**Exemplos de Erros Tratados:**

-   `AUTH_ERROR`: Falha de autenticação ou token expirado.
-   `STORAGE_ERROR`: Erros genéricos da Google Drive API (ex: limite de requisições, arquivo não encontrado).
-   `CONFIG_ERROR`: Configurações incompletas ou inválidas.
-   `VALIDATION_ERROR`: Erros de validação de entrada.

## 4. Otimização de Performance

Para garantir uma experiência de usuário fluida, diversas otimizações são aplicadas:

-   **Requisições Otimizadas:** O `GoogleDriveClient` utiliza o parâmetro `fields` para solicitar apenas os campos necessários da API, reduzindo o tamanho da resposta.
-   **Cache Inteligente:** O `useFileStore` (Zustand) gerencia o estado da interface, evitando requisições desnecessárias e atualizando apenas os componentes afetados.
-   **Memoização:** Componentes como `FileList` utilizam `React.memo` e `useMemo`/`useCallback` para evitar renderizações desnecessárias.
-   **Paginação:** A listagem de arquivos suporta paginação para carregar grandes volumes de dados de forma eficiente.
-   **Upload de Arquivos Grandes:** Embora o `multipart upload` seja usado para arquivos médios, a arquitetura está preparada para futuras implementações de `resumable upload` para arquivos muito grandes, com feedback de progresso.

## 5. Fluxo da Storage Layer

A `Storage Layer` é a camada central para todas as operações de armazenamento. Ela é composta por:

-   **`IStorageProvider` (Interface):** Define o contrato para qualquer provedor de armazenamento, garantindo que todos os provedores implementem um conjunto comum de operações (upload, download, listagem, etc.).
-   **`StorageFactory`:** Responsável por instanciar o provedor de armazenamento correto com base na configuração (ex: `GoogleDriveProvider`).
-   **`StorageService`:** O ponto de entrada para a aplicação interagir com a `Storage Layer`. Ele utiliza o provedor instanciado pela `StorageFactory` para executar as operações.

Este design permite que a aplicação troque o provedor de armazenamento (ex: de Google Drive para Dropbox ou S3) com o mínimo de impacto na lógica de negócio, apenas implementando um novo `IStorageProvider` e configurando a `StorageFactory`.

## 6. Checklist Pré-Integração Google Drive (Revisado)

Antes de qualquer deploy ou uso em produção, o seguinte checklist deve ser verificado:

-   [x] Credenciais da Service Account ou OAuth 2.0 configuradas corretamente no Google Cloud Platform.
-   [x] Variáveis de ambiente (`.env.local`) preenchidas com as credenciais do Google Drive.
-   [x] Permissões da Service Account (ou da conta OAuth) no Google Drive configuradas para acesso total à pasta raiz da aplicação.
-   [x] `runGoogleDriveDiagnostics()` executado com sucesso em ambiente de desenvolvimento.
-   [x] Testes unitários do `GoogleDriveProvider` e `GoogleDriveClient` passando.
-   [x] Testes de integração para upload, download, criação, renomeação e exclusão de arquivos/pastas passando.
-   [ ] Monitoramento de cotas da Google Drive API configurado no Google Cloud.
-   [ ] Estratégia de backup para o Google Drive definida.

---

**Desenvolvido com ❤️ por Manus AI**
