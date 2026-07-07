# Guia de Testes - Integração com Google Drive

Este guia explica como testar toda a integração do Prospecção Ativa com o Google Drive.

## Pré-requisitos

1. Projeto configurado com Google Drive
2. Variáveis de ambiente configuradas (`.env.local`)
3. Servidor de desenvolvimento rodando: `npm run dev`
4. Conta Google conectada

## Testes Básicos

### 1. Testar Upload de Arquivo

**Objetivo**: Verificar se o upload funciona e o arquivo aparece no Google Drive

**Passos**:
1. Acesse `http://localhost:3000/files`
2. Clique em **"Upload"** ou arraste um arquivo
3. Selecione um arquivo pequeno (< 10MB)
4. Verifique se o arquivo aparece na lista
5. Abra o Google Drive em outra aba
6. Verifique se o arquivo está lá

**Resultado Esperado**: ✅ Arquivo aparece em ambos os locais

### 2. Testar Download de Arquivo

**Objetivo**: Verificar se o download funciona

**Passos**:
1. Na página `/files`, clique em um arquivo
2. Clique em **"Download"**
3. Verifique se o arquivo foi baixado

**Resultado Esperado**: ✅ Arquivo é baixado corretamente

### 3. Testar Renomear Arquivo

**Objetivo**: Verificar se renomear funciona

**Passos**:
1. Na página `/files`, clique em um arquivo
2. Clique em **"Renomear"**
3. Digite um novo nome
4. Clique em **"Salvar"**
5. Verifique se o nome foi atualizado
6. Abra o Google Drive para confirmar

**Resultado Esperado**: ✅ Nome atualizado em ambos os locais

### 4. Testar Deletar Arquivo

**Objetivo**: Verificar se deletar funciona

**Passos**:
1. Na página `/files`, clique em um arquivo
2. Clique em **"Deletar"**
3. Confirme a ação
4. Verifique se o arquivo foi removido da lista
5. Abra o Google Drive para confirmar (deve estar na lixeira)

**Resultado Esperado**: ✅ Arquivo removido de ambos os locais

### 5. Testar Criar Pasta

**Objetivo**: Verificar se criar pasta funciona

**Passos**:
1. Na página `/files`, clique em **"Nova Pasta"**
2. Digite um nome para a pasta
3. Clique em **"Criar"**
4. Verifique se a pasta aparece na lista
5. Abra o Google Drive para confirmar

**Resultado Esperado**: ✅ Pasta criada em ambos os locais

### 6. Testar Mover Arquivo

**Objetivo**: Verificar se mover arquivo entre pastas funciona

**Passos**:
1. Na página `/files`, crie uma pasta de teste
2. Selecione um arquivo
3. Clique em **"Mover"**
4. Selecione a pasta de destino
5. Clique em **"Mover"**
6. Verifique se o arquivo está na nova pasta
7. Abra o Google Drive para confirmar

**Resultado Esperado**: ✅ Arquivo movido em ambos os locais

## Testes Avançados

### 7. Testar Pesquisa

**Objetivo**: Verificar se a pesquisa funciona com Google Drive

**Passos**:
1. Acesse `http://localhost:3000/search`
2. Digite um termo de busca
3. Verifique se os resultados aparecem
4. Clique em um resultado
5. Verifique se o arquivo é aberto corretamente

**Resultado Esperado**: ✅ Pesquisa retorna resultados corretos

### 8. Testar Favoritos

**Objetivo**: Verificar se marcar como favorito funciona

**Passos**:
1. Na página `/files`, clique no ícone de estrela de um arquivo
2. Verifique se o ícone muda de cor
3. Acesse `http://localhost:3000/favorites`
4. Verifique se o arquivo aparece na lista
5. Abra o Google Drive para confirmar (arquivo deve estar marcado com estrela)

**Resultado Esperado**: ✅ Favorito sincronizado em ambos os locais

### 9. Testar Player de Vídeo

**Objetivo**: Verificar se o player reproduz vídeos do Google Drive

**Passos**:
1. Faça upload de um arquivo de vídeo (MP4, WebM, etc.)
2. Acesse `http://localhost:3000/video`
3. Selecione o vídeo
4. Clique em **"Play"**
5. Verifique se o vídeo reproduz

**Resultado Esperado**: ✅ Vídeo reproduz corretamente

### 10. Testar Google Docs

**Objetivo**: Verificar se documentos do Google Docs podem ser abertos

**Passos**:
1. Crie um documento no Google Drive (Google Docs)
2. Acesse `http://localhost:3000/files`
3. Clique no documento
4. Clique em **"Abrir no Google Docs"**
5. Verifique se o documento abre em nova aba

**Resultado Esperado**: ✅ Documento abre corretamente

### 11. Testar Google Sheets

**Objetivo**: Verificar se planilhas do Google Sheets podem ser abertas

**Passos**:
1. Crie uma planilha no Google Drive (Google Sheets)
2. Acesse `http://localhost:3000/files`
3. Clique na planilha
4. Clique em **"Abrir no Google Sheets"**
5. Verifique se a planilha abre em nova aba

**Resultado Esperado**: ✅ Planilha abre corretamente

### 12. Testar Compartilhamento

**Objetivo**: Verificar se compartilhamento funciona

**Passos**:
1. Na página `/files`, clique em um arquivo
2. Clique em **"Compartilhar"**
3. Digite um email para compartilhar
4. Selecione a permissão (Visualizador, Editor, etc.)
5. Clique em **"Compartilhar"**
6. Verifique se a permissão foi adicionada
7. Abra o Google Drive para confirmar

**Resultado Esperado**: ✅ Arquivo compartilhado corretamente

## Testes de Performance

### 13. Testar Upload de Arquivo Grande

**Objetivo**: Verificar se upload de arquivo grande funciona

**Passos**:
1. Prepare um arquivo de 50-100MB
2. Na página `/files`, faça upload do arquivo
3. Observe a barra de progresso
4. Aguarde a conclusão
5. Verifique se o arquivo aparece na lista

**Resultado Esperado**: ✅ Upload completa com sucesso

### 14. Testar Listagem de Muitos Arquivos

**Objetivo**: Verificar se a listagem funciona com muitos arquivos

**Passos**:
1. Crie 100+ arquivos no Google Drive
2. Acesse `http://localhost:3000/files`
3. Verifique se a página carrega corretamente
4. Role para baixo para carregar mais arquivos
5. Verifique se a paginação funciona

**Resultado Esperado**: ✅ Listagem funciona com muitos arquivos

## Testes de Segurança

### 15. Testar Acesso Não Autorizado

**Objetivo**: Verificar se usuários não autorizados não podem acessar arquivos

**Passos**:
1. Compartilhe um arquivo apenas com um usuário específico
2. Tente acessar com outro usuário
3. Verifique se o acesso é negado

**Resultado Esperado**: ✅ Acesso negado corretamente

### 16. Testar Expiração de Token

**Objetivo**: Verificar se o sistema lida com tokens expirados

**Passos**:
1. Aguarde a expiração do token (ou simule)
2. Tente fazer uma operação (upload, download, etc.)
3. Verifique se o sistema tenta renovar o token
4. Verifique se a operação continua

**Resultado Esperado**: ✅ Token renovado automaticamente

## Checklist de Testes

- [ ] Upload de arquivo único
- [ ] Upload de múltiplos arquivos
- [ ] Download de arquivo
- [ ] Renomear arquivo
- [ ] Deletar arquivo
- [ ] Criar pasta
- [ ] Mover arquivo
- [ ] Pesquisar arquivo
- [ ] Marcar como favorito
- [ ] Reproduzir vídeo
- [ ] Abrir Google Docs
- [ ] Abrir Google Sheets
- [ ] Compartilhar arquivo
- [ ] Upload de arquivo grande
- [ ] Listagem de muitos arquivos
- [ ] Acesso não autorizado
- [ ] Renovação de token

## Troubleshooting

### Erro: "401 Unauthorized"

**Solução**: Token expirado. Faça login novamente.

### Erro: "403 Forbidden"

**Solução**: Permissão insuficiente. Verifique se o arquivo está compartilhado corretamente.

### Erro: "404 Not Found"

**Solução**: Arquivo não encontrado. Verifique se o arquivo foi deletado.

### Upload muito lento

**Solução**: Verifique sua conexão de internet. Tente com arquivo menor.

### Vídeo não reproduz

**Solução**: Verifique se o formato é suportado. Tente com MP4 ou WebM.

## Relatório de Testes

Após completar todos os testes, crie um relatório:

```markdown
# Relatório de Testes - Google Drive Integration

**Data**: 2024-XX-XX
**Ambiente**: Desenvolvimento / Produção
**Testador**: Seu Nome

## Resumo
- Testes Passados: X/16
- Testes Falhados: X/16
- Taxa de Sucesso: X%

## Detalhes
[Listar cada teste e resultado]

## Problemas Encontrados
[Listar problemas encontrados]

## Recomendações
[Listar recomendações]
```

## Próximos Passos

Após completar todos os testes com sucesso:

1. Implante em produção
2. Monitore logs e erros
3. Recolha feedback dos usuários
4. Implemente melhorias conforme necessário
