# Visualização e Streaming de Arquivos

Este documento detalha a implementação do sistema de visualização avançada, streaming de vídeo e integração com Google Workspace na Sprint 17.

## Arquitetura de Visualização

A visualização de arquivos no Prospecção Ativa é dividida em três pilares:

1.  **Streaming de Vídeo:** Proxy de API que suporta requisições parciais (Range) para permitir "seek" em vídeos do Google Drive.
2.  **File Preview:** Visualizador universal que detecta o tipo de arquivo e renderiza o componente apropriado (Imagem, PDF, Vídeo ou Workspace).
3.  **Workspace Integration:** Uso de iFrames seguros para renderizar documentos do Google Docs e Sheets diretamente na aplicação.

## Componentes

### 1. Storage Layer (Novos Métodos)
- `getStreamUrl(fileId)`: Retorna a rota de API para streaming.
- `getPreviewUrl(fileId)`: Retorna a rota de API para visualização direta.
- `getWebViewLink(fileId)`: Obtém o link oficial de visualização do Google Workspace.

### 2. Rotas de API (Proxy)
- `/api/files/[fileId]/stream`: Proxy que injeta o token de autenticação e repassa os headers de `Range`.
- `/api/files/[fileId]/preview`: Proxy para visualização de imagens e PDFs sem necessidade de download manual pelo usuário.

### 3. Frontend
- `VideoPlayer`: Player customizado que consome a rota de stream.
- `FilePreview`: Modal de visualização que gerencia o carregamento e renderização de diferentes MIME types.

## Suporte por Tipo de Arquivo

| Tipo | Método de Visualização | Componente |
| :--- | :--- | :--- |
| **Vídeo** | Streaming via API Proxy | `VideoPlayer` |
| **Imagem** | Renderização direta via Proxy | `<img>` tag |
| **PDF** | Renderização em iFrame | `<iframe>` nativo |
| **Google Docs** | Embed via WebViewLink | `<iframe>` (Workspace) |
| **Google Sheets** | Embed via WebViewLink | `<iframe>` (Workspace) |

## Considerações de Segurança
- Todos os links de preview e stream passam por rotas de API protegidas.
- O token de acesso do Google Drive nunca é exposto ao cliente final.
- Os iFrames de documentos do Workspace utilizam o modo de visualização restrito do Google.
