# GOOGLE_DRIVE_INTEGRATION.md

## Guia de Integração com Google Drive API

Este documento detalha a arquitetura, o fluxo de autenticação e os passos necessários para configurar e testar a integração do Prospecção Ativa com a Google Drive API.

### 1. Arquitetura da Integração

A integração com o Google Drive é realizada exclusivamente através da **Storage Layer** do Prospecção Ativa. Isso garante que a lógica de negócio da aplicação esteja desacoplada do provedor de armazenamento, permitindo flexibilidade e facilitando futuras migrações ou adições de novos provedores. O `GoogleDriveProvider` atua como um adaptador, traduzindo as operações da `IStorageProvider` para chamadas à Google Drive API via `GoogleDriveClient`.

**Pontos Chave:**
- **Abstração:** A aplicação interage apenas com a `IStorageProvider`, sem conhecimento direto da Google Drive API.
- **Centralização:** Toda a comunicação com o Google Drive é encapsulada no `GoogleDriveClient` e `GoogleDriveProvider`.
- **Segurança:** Credenciais são gerenciadas via variáveis de ambiente e utilizadas apenas no backend.
- **Autenticação Única:** A plataforma utiliza uma única conta do Google Drive (Service Account ou OAuth 2.0) para todas as operações de armazenamento, compartilhada por todos os usuários da plataforma. Os usuários do Prospecção Ativa não fazem login com suas próprias contas Google para acessar o Drive.

### 2. Fluxo de Autenticação

O Prospecção Ativa suporta dois métodos de autenticação para a Google Drive API:

#### a) Service Account (Recomendado)

Este método é ideal para aplicações que precisam acessar dados do Google Drive em nome da própria aplicação, sem a necessidade de interação direta do usuário final para autorização. É a abordagem recomendada para o Prospecção Ativa, pois a plataforma gerencia o acesso a uma única conta do Google Drive.

**Fluxo:**
1. Uma Service Account é criada no Google Cloud Console.
2. Uma chave JSON (contendo `client_email` e `private_key`) é gerada para esta Service Account.
3. As credenciais (`GOOGLE_DRIVE_SERVICE_ACCOUNT_EMAIL` e `GOOGLE_DRIVE_SERVICE_ACCOUNT_PRIVATE_KEY`) são configuradas nas variáveis de ambiente do servidor.
4. O `GoogleDriveClient` utiliza essas credenciais para gerar um JWT (JSON Web Token) assinado com a chave privada usando o algoritmo RS256 (via biblioteca `jose`).
5. O JWT é enviado ao endpoint de token do Google para obter um Access Token.
6. O `GoogleDriveClient` gerencia a renovação automática do Access Token quando ele expira, com uma margem de segurança de 60 segundos.

#### b) OAuth 2.0 (Alternativo)

Este método é mais adequado quando a aplicação precisa acessar dados do Google Drive em nome de usuários individuais. No contexto do Prospecção Ativa, ele pode ser usado como alternativa se a Service Account não for viável, mas requer um `Refresh Token` pré-obtido.

**Fluxo:**
1. Credenciais OAuth 2.0 (`Client ID`, `Client Secret`) são criadas no Google Cloud Console.
2. Um `Refresh Token` é obtido manualmente (por exemplo, via Google OAuth 2.0 Playground) e configurado nas variáveis de ambiente (`GOOGLE_DRIVE_REFRESH_TOKEN`).
3. O `GoogleDriveClient` utiliza o `Refresh Token` e as credenciais do cliente para obter um `Access Token`.
4. O `Access Token` é usado para fazer requisições à Google Drive API.
5. O `GoogleDriveClient` gerencia a renovação automática do `Access Token` usando o `Refresh Token`.

### 3. Como Configurar o Google Cloud

Para configurar as credenciais necessárias no Google Cloud Platform, siga os passos:

1. **Acesse o Google Cloud Console:** Navegue para [console.cloud.google.com](https://console.cloud.google.com/).
2. **Crie um Novo Projeto:** Se ainda não tiver um, crie um novo projeto para o Prospecção Ativa.
3. **Habilite a Google Drive API:** No menu de navegação, vá para `APIs e Serviços > Biblioteca`. Procure por "Google Drive API" e habilite-a para o seu projeto.

#### Para Service Account:
4. **Crie uma Service Account:** No menu de navegação, vá para `IAM e Admin > Contas de Serviço`. Clique em "Criar conta de serviço".
5. **Conceda Permissões:** Atribua à Service Account as permissões necessárias para acessar o Google Drive (ex: `Editor de arquivos do Drive` ou `Gerenciador do Drive`).
6. **Gere uma Chave JSON:** Após criar a Service Account, clique nela, vá para a aba "Chaves" e clique em "Adicionar Chave > Criar nova chave". Selecione "JSON" como tipo de chave e faça o download. Este arquivo JSON contém o `client_email` e a `private_key` que você usará nas variáveis de ambiente.

#### Para OAuth 2.0 (Alternativo):
4. **Crie Credenciais OAuth 2.0:** No menu de navegação, vá para `APIs e Serviços > Credenciais`. Clique em "Criar Credenciais > ID do cliente OAuth".
5. **Configure o Tipo de Aplicação:** Selecione "Aplicativo da Web".
6. **Adicione URIs de Redirecionamento Autorizados:** Adicione `http://localhost:3000/api/auth/callback/google` (ou a URL de callback da sua aplicação em produção) e `https://developers.google.com/oauthplayground` para obter o Refresh Token.
7. **Obtenha o Client ID e Client Secret:** Após a criação, você receberá o `Client ID` e `Client Secret`.
8. **Obtenha o Refresh Token:** Utilize o [Google OAuth 2.0 Playground](https://developers.google.com/oauthplayground/) para obter um `Refresh Token`. Autorize os escopos necessários (ex: `https://www.googleapis.com/auth/drive`), troque o código de autorização por tokens e copie o `Refresh Token`.

### 4. Como Configurar as Credenciais no Projeto

Após obter as credenciais do Google Cloud, configure-as no arquivo `.env.local` (ou no seu ambiente de produção) conforme o método de autenticação escolhido:

#### Para Service Account:
```env
GOOGLE_DRIVE_SERVICE_ACCOUNT_EMAIL="seu-email-de-service-account@seu-projeto-id.iam.gserviceaccount.com"
GOOGLE_DRIVE_SERVICE_ACCOUNT_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nSEU_PRIVATE_KEY_AQUI\n-----END PRIVATE KEY-----\n"
```

#### Para OAuth 2.0 (Alternativo):
```env
GOOGLE_DRIVE_CLIENT_ID="seu-client-id.apps.googleusercontent.com"
GOOGLE_DRIVE_CLIENT_SECRET="seu-client-secret"
GOOGLE_DRIVE_REFRESH_TOKEN="seu-refresh-token"
```

**Importante:** Se ambas as configurações (Service Account e OAuth 2.0) estiverem presentes, a Service Account terá prioridade.

### 5. Como Testar a Conexão

Para validar a integração e a conexão com o Google Drive, você pode utilizar a rotina de diagnóstico implementada:

1. **Execute o script de diagnóstico:**
   Você pode criar um script temporário ou um endpoint de API para chamar a função `runGoogleDriveDiagnostics`:
   ```typescript
   // Exemplo de uso em um script ou rota de API
   import { runGoogleDriveDiagnostics } from "@/lib/storage/providers/google-drive";

   async function testGoogleDriveConnection() {
     const result = await runGoogleDriveDiagnostics();
     console.log("Diagnóstico do Google Drive:", result);
     if (!result.success) {
       console.error("Falha no diagnóstico:", result.details);
     }
   }

   testGoogleDriveConnection();
   ```

2. **Verifique a saída:** O resultado do diagnóstico indicará se a configuração está correta, se a conexão foi estabelecida, se a autenticação funcionou e se o acesso à pasta raiz foi bem-sucedido.

### 6. Tratamento de Falhas

O `GoogleDriveClient` e o `GoogleDriveProvider` estão integrados com o sistema de tratamento de erros (`AppError`) e logs (`logger`) do projeto. Falhas na conexão, autenticação ou requisições à API do Google Drive serão registradas e propagadas como `AppError` com o tipo `STORAGE_ERROR`, facilitando a depuração e o tratamento de erros no frontend. O `GoogleDriveClient` também tenta renovar automaticamente o `Access Token` quando detecta que ele expirou.
