# Módulo Favorites - Documentação

## Visão Geral

O módulo **Favorites** fornece uma solução completa para marcar e gerenciar arquivos e pastas favoritas na plataforma Prospecção Ativa. Implementa um sistema simples mas poderoso de favoritos, preparado para futuras integrações com persistência em banco de dados e Google Drive.

## Funcionalidades Implementadas

### Marcar/Desmarcar Favorito

**Características:**
- Botão de favorito reutilizável
- Ícone visual indicando favorito
- Feedback instantâneo
- Suporte para arquivos e pastas

**Uso:**
```typescript
import { FavoriteButton } from '@/modules/favorites';

export function MyComponent() {
  return (
    <FavoriteButton
      itemId="file_id"
      itemType="file"
      itemName="Documento.pdf"
      itemPath="/documentos"
      onToggle={(isFavorite) => console.log('Favorito:', isFavorite)}
    />
  );
}
```

### Lista de Favoritos

**Características:**
- Exibição de todos os favoritos
- Remoção rápida de favoritos
- Ordenação por data de adição
- Interface responsiva

**Uso:**
```typescript
import { FavoritesList } from '@/modules/favorites';

export function MyComponent() {
  return (
    <FavoritesList
      onFavoriteRemoved={() => console.log('Favorito removido')}
    />
  );
}
```

## Arquitetura

### Tipos

Todos os tipos específicos do módulo estão em `src/modules/favorites/types/index.ts`:

- `Favorite`: Estrutura de favorito
- `FavoriteItem`: Item com status de favorito
- `FavoriteStats`: Estatísticas de favoritos

### Serviços

#### FavoriteService (`src/modules/favorites/services/favoriteService.ts`)

Responsável por operações com favoritos:

```typescript
import { favoriteService } from '@/modules/favorites';

// Adicionar favorito
await favoriteService.addFavorite('file_id', 'file', 'Nome', '/path');

// Remover favorito
await favoriteService.removeFavorite('file_id');

// Obter todos os favoritos
await favoriteService.getFavorites();

// Verificar se é favorito
await favoriteService.isFavorite('file_id');

// Obter estatísticas
await favoriteService.getFavoriteStats();
```

### Abstração para Futuras Integrações

O serviço foi projetado com uma interface abstrata `IFavoriteRepository` que permite diferentes implementações:

```typescript
interface IFavoriteRepository {
  addFavorite(favorite: Favorite): Promise<Favorite>;
  removeFavorite(itemId: string): Promise<void>;
  getFavorites(): Promise<Favorite[]>;
  isFavorite(itemId: string): Promise<boolean>;
  getFavoriteStats(): Promise<FavoriteStats>;
}
```

No futuro, implementações como `DatabaseFavoriteRepository` ou `GoogleDriveFavoriteRepository` podem ser criadas e injetadas no serviço.

### Hooks

#### useFavoriteStore

Gerencia o estado global de favoritos:

```typescript
import { useFavoriteStore } from '@/modules/favorites';

const {
  favorites,
  addFavorite,
  removeFavorite,
  isFavorite,
} = useFavoriteStore();
```

#### Outros Hooks

- `useFavorites()`: Obter lista de favoritos
- `useIsFavorite(itemId)`: Verificar se é favorito
- `useFavoriteActions()`: Obter ações de favoritos

## Estado Atual (Mocked)

**Importante:** A implementação atual usa dados em memória (mock). Não há persistência em banco de dados.

### Dados Armazenados em Memória

- Favoritos: `Map<itemId, Favorite>`

### Limitações Atuais

- Dados são perdidos ao recarregar a página
- Sem persistência em banco de dados
- Sem sincronização com Google Drive
- Sem autenticação de usuário

## Próximas Sprints

### Sprint 4: Persistência e Backend

- [ ] Implementar API REST para favoritos
- [ ] Integração com banco de dados (Prisma)
- [ ] Autenticação real de usuários
- [ ] Sincronização com Google Drive

### Sprint 5: Recursos Avançados

- [ ] Coleções de favoritos
- [ ] Compartilhamento de favoritos
- [ ] Sincronização em tempo real
- [ ] Notificações de mudanças

## Testando o Módulo

### Página de Demonstração

Acesse `/favorites` para ver o módulo em ação.

### Testes Manuais

1. **Marcar como Favorito:**
   - Clique no ícone de estrela em qualquer item
   - Observe o ícone ficar preenchido e amarelo
   - Verifique se o item aparece na página de Favoritos

2. **Remover de Favoritos:**
   - Clique no ícone de estrela novamente
   - Observe o ícone voltar ao estado vazio
   - Verifique se o item desaparece da página de Favoritos

3. **Lista de Favoritos:**
   - Adicione vários favoritos
   - Verifique se aparecem na página `/favorites`
   - Verifique a ordem (mais recentes primeiro)
   - Remova um favorito clicando no ícone de lixeira

## Estrutura de Pastas

```
src/modules/favorites/
├── components/
│   ├── FavoriteButton.tsx
│   ├── FavoritesList.tsx
│   └── index.ts
├── hooks/
│   ├── useFavoriteStore.ts
│   └── index.ts
├── services/
│   ├── favoriteService.ts
│   └── index.ts
├── types/
│   └── index.ts
├── public.ts
└── index.ts
```

## Integração com Outros Módulos

O módulo Favorites segue o padrão de interface pública:

```typescript
// ✓ CORRETO: Importar apenas de public.ts
import {
  FavoriteButton,
  favoriteService,
  useFavoriteStore,
} from '@/modules/favorites/public';

// ✗ ERRADO: Importar implementações internas
import { useFavoriteStore } from '@/modules/favorites/hooks/useFavoriteStore';
```

## Exemplo de Integração com Files

```typescript
import { FavoriteButton } from '@/modules/favorites';

export function FileListItem({ file }) {
  return (
    <div className="flex items-center justify-between">
      <span>{file.name}</span>
      <FavoriteButton
        itemId={file.id}
        itemType="file"
        itemName={file.name}
        itemPath={file.path}
      />
    </div>
  );
}
```

## Troubleshooting

### Favorito não é salvo
- Verifique se o `itemId` é válido
- Verifique o console para mensagens de erro

### Ícone de favorito não muda
- Verifique se o componente está usando `useIsFavorite`
- Verifique se o estado está sendo atualizado

### Favoritos desaparecem ao recarregar
- Isso é esperado na versão atual (mock)
- Será resolvido quando a persistência for implementada

## Contato e Suporte

Para dúvidas ou problemas com o módulo Favorites, consulte a documentação de arquitetura em `docs/guides/MODULE_INTEGRATION.md`.
