# Guia de Configuração de Variáveis de Ambiente

Este guia explica como configurar as variáveis de ambiente para o Prospecção Ativa com integração do Google Drive.

## Arquivo .env.local

O arquivo `.env.local` contém as configurações sensíveis do projeto. **Nunca commite este arquivo no repositório**.

### Criar o Arquivo

1. Na raiz do projeto, crie um arquivo chamado `.env.local`
2. Copie o conteúdo do `.env.example` como base
3. Substitua os valores pelos seus

### Variáveis Obrigatórias

#### Google Drive Configuration

```env
# Client ID do OAuth 2.0
NEXT_PUBLIC_GOOGLE_CLIENT_ID=seu_client_id_aqui

# Client Secret do OAuth 2.0 (NUNCA compartilhe)
GOOGLE_CLIENT_SECRET=seu_client_secret_aqui

# URI de redirecionamento OAuth
NEXT_PUBLIC_GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback

# ID da pasta raiz no Google Drive
NEXT_PUBLIC_GOOGLE_DRIVE_ROOT_FOLDER_ID=root

# Provider de armazenamento (local ou google_drive)
NEXT_PUBLIC_STORAGE_PROVIDER=local
```

#### NextAuth Configuration

```env
# URL da aplicação
NEXTAUTH_URL=http://localhost:3000

# Secret para criptografia de sessão (mínimo 32 caracteres)
NEXTAUTH_SECRET=seu_secret_muito_longo_aqui_com_mais_de_32_caracteres
```

#### Database Configuration (Opcional)

```env
# URL de conexão do PostgreSQL
DATABASE_URL=postgresql://usuario:senha@localhost:5432/prospecao_ativa
```

### Variáveis Opcionais

```env
# Ambiente
NODE_ENV=development

# URL da aplicação (para links públicos)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Nome da aplicação
NEXT_PUBLIC_APP_NAME=Prospecção Ativa

# Nível de logging
LOG_LEVEL=info

# Debug
DEBUG=prospecao-ativa:*
```

## Desenvolvimento Local

### Passo 1: Gerar Secret do NextAuth

```bash
openssl rand -base64 32
```

Copie o resultado e cole em `NEXTAUTH_SECRET`.

### Passo 2: Configurar Credenciais do Google

Siga o [Guia de Configuração do Google Cloud Console](./GOOGLE_CLOUD_SETUP.md) para obter:
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`

### Passo 3: Criar .env.local

```bash
cp .env.example .env.local
```

Edite `.env.local` e preencha os valores:

```env
NEXT_PUBLIC_GOOGLE_CLIENT_ID=seu_client_id
GOOGLE_CLIENT_SECRET=seu_client_secret
NEXT_PUBLIC_GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=seu_secret_gerado_acima
NEXT_PUBLIC_STORAGE_PROVIDER=local
```

### Passo 4: Testar Localmente

```bash
npm run dev
```

Acesse `http://localhost:3000` e teste a funcionalidade.

## Produção

### Passo 1: Gerar Secret Seguro

Use um gerador de secrets seguro:

```bash
# Linux/Mac
openssl rand -base64 32

# Windows PowerShell
[Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
```

### Passo 2: Configurar Variáveis no Servidor

Dependendo do seu provedor de hospedagem:

#### Vercel

1. Vá para **Settings** > **Environment Variables**
2. Adicione cada variável:
   - `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `NEXT_PUBLIC_GOOGLE_REDIRECT_URI`
   - `NEXTAUTH_URL`
   - `NEXTAUTH_SECRET`
   - `NEXT_PUBLIC_STORAGE_PROVIDER`

#### AWS / Heroku / Outro

Use o painel de controle do seu provedor para adicionar as variáveis de ambiente.

### Passo 3: Atualizar Google Cloud Console

1. Vá para Google Cloud Console
2. Atualize as URIs autorizadas:
   - **URIs autorizados de JavaScript**: `https://seu-dominio.com`
   - **URIs de redirecionamento autorizados**: `https://seu-dominio.com/api/auth/google/callback`

### Passo 4: Variáveis de Produção

```env
NEXT_PUBLIC_GOOGLE_CLIENT_ID=seu_client_id_produção
GOOGLE_CLIENT_SECRET=seu_client_secret_produção
NEXT_PUBLIC_GOOGLE_REDIRECT_URI=https://seu-dominio.com/api/auth/google/callback
NEXTAUTH_URL=https://seu-dominio.com
NEXTAUTH_SECRET=seu_secret_muito_seguro
NEXT_PUBLIC_STORAGE_PROVIDER=google_drive
NODE_ENV=production
```

## Segurança

### Boas Práticas

1. **Nunca commite .env.local**
   ```bash
   echo ".env.local" >> .gitignore
   ```

2. **Use .gitignore corretamente**
   ```
   .env.local
   .env.*.local
   .env.production
   ```

3. **Rotação de Secrets**
   - Altere `NEXTAUTH_SECRET` periodicamente
   - Regenere credenciais do Google Drive anualmente

4. **Monitoramento**
   - Monitore o uso da API do Google Drive
   - Verifique logs de erro regularmente

5. **Backup**
   - Mantenha backup seguro das credenciais
   - Use um gerenciador de senhas (1Password, LastPass, etc.)

### Proteção de Credenciais

#### Desenvolvimento

- Use `.env.local` para desenvolvimento local
- Nunca compartilhe `.env.local`
- Use ferramentas como `direnv` para carregar variáveis automaticamente

#### Produção

- Use o gerenciador de secrets do seu provedor
- Nunca armazene secrets em código
- Use variáveis de ambiente do sistema operacional
- Considere usar AWS Secrets Manager, Google Secret Manager, etc.

## Troubleshooting

### Erro: "NEXTAUTH_SECRET is not set"

**Solução**: Verifique se `NEXTAUTH_SECRET` está definido em `.env.local` ou nas variáveis de ambiente do servidor.

### Erro: "GOOGLE_CLIENT_SECRET is missing"

**Solução**: Verifique se `GOOGLE_CLIENT_SECRET` está definido e se o valor está correto.

### Erro: "Invalid redirect_uri"

**Solução**: Verifique se `NEXT_PUBLIC_GOOGLE_REDIRECT_URI` corresponde exatamente ao configurado no Google Cloud Console.

### Variáveis não estão sendo carregadas

**Solução**: 
1. Reinicie o servidor de desenvolvimento
2. Verifique se o arquivo `.env.local` está na raiz do projeto
3. Verifique se as variáveis estão no formato correto

## Verificar Configuração

Para verificar se as variáveis estão configuradas corretamente:

```bash
# Verificar variáveis públicas (seguro)
npm run check-env
```

Ou manualmente:

```bash
# Linux/Mac
echo $NEXT_PUBLIC_GOOGLE_CLIENT_ID

# Windows PowerShell
$env:NEXT_PUBLIC_GOOGLE_CLIENT_ID
```

## Referências

- [Next.js Environment Variables](https://nextjs.org/docs/basic-features/environment-variables)
- [NextAuth.js Configuration](https://next-auth.js.org/configuration/options)
- [Google OAuth 2.0](https://developers.google.com/identity/protocols/oauth2)
