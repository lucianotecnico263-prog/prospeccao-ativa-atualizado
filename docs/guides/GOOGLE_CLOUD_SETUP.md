# Guia de Configuração do Google Cloud Console

Este guia explica como configurar o Google Cloud Console para integrar o Google Drive com o Prospecção Ativa.

## Pré-requisitos

- Conta Google ativa
- Acesso ao [Google Cloud Console](https://console.cloud.google.com)

## Passo 1: Criar um Novo Projeto

1. Acesse [Google Cloud Console](https://console.cloud.google.com)
2. Clique em **"Selecionar um projeto"** no topo
3. Clique em **"NOVO PROJETO"**
4. Digite o nome: `Prospecção Ativa`
5. Clique em **"CRIAR"**
6. Aguarde a criação do projeto (pode levar alguns minutos)

## Passo 2: Ativar a Google Drive API

1. No painel do projeto, clique em **"Ativar APIs e serviços"**
2. Procure por **"Google Drive API"**
3. Clique em **"Google Drive API"**
4. Clique em **"ATIVAR"**

## Passo 3: Criar Credenciais OAuth 2.0

### 3.1: Configurar a Tela de Consentimento

1. No menu esquerdo, clique em **"Tela de consentimento OAuth"**
2. Selecione **"Externo"** como tipo de usuário
3. Clique em **"CRIAR"**
4. Preencha o formulário:
   - **Nome do app**: `Prospecção Ativa`
   - **Email de suporte do usuário**: seu email
   - **Informações de contato do desenvolvedor**: seu email
5. Clique em **"SALVAR E CONTINUAR"**
6. Na seção de escopos, clique em **"ADICIONAR OU REMOVER ESCOPOS"**
7. Procure por `drive` e selecione:
   - `https://www.googleapis.com/auth/drive`
   - `https://www.googleapis.com/auth/drive.file`
   - `https://www.googleapis.com/auth/drive.metadata`
8. Clique em **"ATUALIZAR"**
9. Clique em **"SALVAR E CONTINUAR"**
10. Revise as informações e clique em **"VOLTAR PARA PAINEL"**

### 3.2: Criar Credenciais OAuth

1. No menu esquerdo, clique em **"Credenciais"**
2. Clique em **"+ CRIAR CREDENCIAIS"**
3. Selecione **"ID do cliente OAuth"**
4. Selecione **"Aplicativo da web"** como tipo de aplicativo
5. Preencha o formulário:
   - **Nome**: `Prospecção Ativa Web Client`
   - **URIs autorizados de JavaScript**: 
     - `http://localhost:3000`
     - `http://localhost:3000/api/auth/google/callback`
   - **URIs de redirecionamento autorizados**:
     - `http://localhost:3000/api/auth/google/callback`
6. Clique em **"CRIAR"**
7. Uma janela popup aparecerá com suas credenciais
8. **IMPORTANTE**: Copie e guarde em um local seguro:
   - **Client ID**
   - **Client Secret**

## Passo 4: Configurar Variáveis de Ambiente

1. Abra o arquivo `.env.local` na raiz do projeto (crie se não existir)
2. Adicione as seguintes variáveis:

```env
NEXT_PUBLIC_GOOGLE_CLIENT_ID=seu_client_id_aqui
GOOGLE_CLIENT_SECRET=seu_client_secret_aqui
NEXT_PUBLIC_GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
NEXT_PUBLIC_STORAGE_PROVIDER=google_drive
```

3. Salve o arquivo

## Passo 5: Conectar a Conta Principal do Google Drive

### 5.1: Primeira Autenticação

1. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

2. Acesse `http://localhost:3000`

3. Clique em **"Conectar Google Drive"** (ou similar, dependendo da interface)

4. Você será redirecionado para o Google

5. Faça login com a conta Google que será usada como backend central

6. Autorize o acesso ao Google Drive

7. Você será redirecionado de volta para o Prospecção Ativa

### 5.2: Verificar a Conexão

1. Acesse a página de arquivos (`/files`)
2. Tente fazer upload de um arquivo
3. Verifique se o arquivo aparece no Google Drive da conta conectada

## Passo 6: Configurar para Produção

### 6.1: Atualizar URIs Autorizadas

1. Volte ao Google Cloud Console
2. Vá para **"Credenciais"**
3. Clique no ID do cliente OAuth que criou
4. Adicione seus domínios de produção em:
   - **URIs autorizados de JavaScript**
   - **URIs de redirecionamento autorizados**

Exemplo para produção:
```
https://seu-dominio.com
https://seu-dominio.com/api/auth/google/callback
```

### 6.2: Configurar Variáveis de Ambiente em Produção

Atualize as variáveis de ambiente no seu servidor de produção:

```env
NEXT_PUBLIC_GOOGLE_CLIENT_ID=seu_client_id_aqui
GOOGLE_CLIENT_SECRET=seu_client_secret_aqui
NEXT_PUBLIC_GOOGLE_REDIRECT_URI=https://seu-dominio.com/api/auth/google/callback
NEXT_PUBLIC_STORAGE_PROVIDER=google_drive
```

## Troubleshooting

### Erro: "Redirect URI mismatch"

**Solução**: Verifique se a URI de redirecionamento no Google Cloud Console corresponde exatamente à URI no seu código. Inclua o protocolo (http:// ou https://) e a porta se necessário.

### Erro: "Invalid client"

**Solução**: Verifique se o Client ID e Client Secret estão corretos e se a API do Google Drive está ativada.

### Erro: "Access Denied"

**Solução**: Verifique se os escopos OAuth estão configurados corretamente na tela de consentimento.

### Erro: "The user has not granted the app permission"

**Solução**: Tente fazer login novamente e autorizar o acesso ao Google Drive.

## Segurança

### Boas Práticas

1. **Nunca compartilhe o Client Secret**: Mantenha-o seguro em variáveis de ambiente
2. **Use HTTPS em produção**: Sempre use HTTPS para URLs de redirecionamento
3. **Rotação de credenciais**: Considere rotacionar credenciais periodicamente
4. **Monitoramento**: Monitore o uso da API do Google Drive
5. **Escopos mínimos**: Use apenas os escopos necessários

### Proteção de Credenciais

- Nunca commite `.env.local` no repositório
- Use `.gitignore` para excluir arquivos de ambiente
- Armazene credenciais em variáveis de ambiente do servidor
- Use serviços como AWS Secrets Manager ou Google Secret Manager em produção

## Referências

- [Google Cloud Console](https://console.cloud.google.com)
- [Google Drive API Documentation](https://developers.google.com/drive/api/v3/about-sdk)
- [OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Google Drive API Scopes](https://developers.google.com/drive/api/v3/about-auth)

## Próximos Passos

Após configurar o Google Cloud Console:

1. Instale as dependências: `npm install`
2. Configure as variáveis de ambiente
3. Inicie o servidor: `npm run dev`
4. Teste a integração com o Google Drive
5. Implemente recursos adicionais conforme necessário
