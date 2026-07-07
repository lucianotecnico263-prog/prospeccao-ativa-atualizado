# Módulo Search - Documentação

## Visão Geral

O módulo **Search** fornece uma solução completa de pesquisa global para a plataforma Prospecção Ativa. Implementa um sistema moderno de busca com pesquisa instantânea, destaque de resultados e ordenação por relevância, preparado para futuras integrações com Google Drive.

## Funcionalidades Implementadas

### Campo de Pesquisa Reutilizável

**Características:**
- Pesquisa instantânea enquanto digita
- Dropdown com sugestões
- Destaque visual dos termos encontrados
- Limpeza rápida do campo
- Interface responsiva

**Uso:**
```typescript
import { SearchField } from '@/modules/search';

export function MyComponent() {
  return (
    <SearchField
      placeholder="Pesquisar..."
      onSearch={(results) => console.log('Resultados:', results)}
      onResultClick={(result) => console.log('Clicado:', result)}
      maxResults={10}
    />
  );
}
```

### Exibição de Resultados

**Características:**
- Lista formatada de resultados
- Ícones diferenciados para arquivos e pastas
- Informações detalhadas (caminho, data, relevância)
- Ordenação por relevância
- Tratamento de estado vazio

**Uso:**
```typescript
import { SearchResults } from '@/modules/search';

export function MyComponent() {
  return (
    <SearchResults
      onResultClick={(result) => console.log('Clicado:', result)}
      maxResults={20}
    />
  );
}
```

## Arquitetura

### Tipos

Todos os tipos específicos do módulo estão em `src/modules/search/types/index.ts`:

- `SearchResult`: Resultado de pesquisa
- `SearchQuery`: Consulta de pesquisa
- `SearchOptions`: Opções de pesquisa
- `SearchIndex`: Item indexado
- `SearchStats`: Estatísticas de índice

### Serviços

#### SearchService (`src/modules/search/services/searchService.ts`)

Responsável por operações de pesquisa:

```typescript
import { searchService } from '@/modules/search';

// Pesquisar
await searchService.search('termo', { maxResults: 50 });

// Pesquisa instantânea
await searchService.instantSearch('termo');

// Construir índice
await searchService.buildIndex(items);

// Obter estatísticas
await searchService.getStats();

// Limpar índice
await searchService.clearIndex();
```

### Algoritmo de Pesquisa

O módulo implementa um algoritmo sofisticado de busca com:

1. **Busca por Nome:** Prioridade máxima (100 pontos)
   - Correspondência exata: 100
   - Começa com o termo: 90
   - Contém espaço + termo: 80
   - Contém o termo: 60

2. **Busca por Caminho:** Prioridade menor (40 pontos)

3. **Destaque Visual:** Marca os termos encontrados com `<mark>`

4. **Ordenação:** Por relevância (descendente)

### Abstração para Futuras Integrações

O serviço foi projetado com uma interface abstrata `ISearchIndex` que permite diferentes implementações:

```typescript
interface ISearchIndex {
  buildIndex(items: SearchIndex[]): Promise<void>;
  search(query: string, options?: SearchOptions): Promise<SearchResult[]>;
  getStats(): Promise<SearchStats>;
  clear(): Promise<void>;
}
```

No futuro, implementações como `GoogleDriveSearchIndex` podem ser criadas e injetadas no serviço.

### Hooks

#### useSearchStore

Gerencia o estado global de pesquisa:

```typescript
import { useSearchStore } from '@/modules/search';

const {
  query,
  results,
  isSearching,
  setQuery,
  setResults,
} = useSearchStore();
```

#### Outros Hooks

- `useSearchQuery()`: Obter query atual
- `useSearchResults()`: Obter resultados
- `useIsSearching()`: Verificar se está pesquisando
- `useSearchActions()`: Obter ações de pesquisa

## Estado Atual (Mocked)

**Importante:** A implementação atual usa dados em memória (mock). Não há integração com Google Drive.

### Dados de Exemplo

O módulo inclui dados de exemplo para demonstração:
- 2 arquivos (Relatório Trimestral, Planilha de Vendas)
- 2 pastas (Documentos, Imagens)

### Limitações Atuais

- Dados limitados aos itens em memória
- Sem integração com Google Drive
- Sem persistência de histórico de pesquisa
- Sem filtros avançados

## Próximas Sprints

### Sprint 4: Google Drive Integration

- [ ] Integração com Google Drive API
- [ ] Indexação de arquivos do Google Drive
- [ ] Busca em tempo real
- [ ] Cache de índice

### Sprint 5: Recursos Avançados

- [ ] Filtros avançados (data, tipo, tamanho)
- [ ] Histórico de pesquisa
- [ ] Pesquisas salvas
- [ ] Sugestões inteligentes

### Sprint 6: Otimizações

- [ ] Busca com typo tolerance
- [ ] Busca fuzzy
- [ ] Busca por conteúdo (OCR)
- [ ] Análise de sentimento

## Testando o Módulo

### Página de Demonstração

Acesse `/search` para ver o módulo em ação.

### Testes Manuais

1. **Pesquisa Básica:**
   - Digite "relatório" no campo de pesquisa
   - Observe os resultados aparecerem instantaneamente
   - Verifique o destaque do termo encontrado

2. **Pesquisa Parcial:**
   - Digite "rel" (parte de "Relatório")
   - Verifique se encontra "Relatório Trimestral"

3. **Insensível a Maiúsculas:**
   - Digite "RELATÓRIO" (em maiúsculas)
   - Verifique se encontra "Relatório Trimestral"

4. **Busca por Tipo:**
   - Digite "pasta" para encontrar pastas
   - Digite "arquivo" para encontrar arquivos

5. **Resultado Vazio:**
   - Digite um termo que não existe
   - Verifique a mensagem "Nenhum resultado encontrado"

6. **Limpeza:**
   - Clique no ícone X para limpar o campo
   - Verifique que os resultados desaparecem

## Estrutura de Pastas

```
src/modules/search/
├── components/
│   ├── SearchField.tsx
│   ├── SearchResults.tsx
│   └── index.ts
├── hooks/
│   ├── useSearchStore.ts
│   └── index.ts
├── services/
│   ├── searchService.ts
│   └── index.ts
├── types/
│   └── index.ts
├── public.ts
└── index.ts
```

## Integração com Outros Módulos

O módulo Search segue o padrão de interface pública:

```typescript
// ✓ CORRETO: Importar apenas de public.ts
import {
  SearchField,
  SearchResults,
  searchService,
} from '@/modules/search/public';

// ✗ ERRADO: Importar implementações internas
import { useSearchStore } from '@/modules/search/hooks/useSearchStore';
```

## Exemplo de Integração com Header

```typescript
import { SearchField } from '@/modules/search';

export function Header() {
  return (
    <header className="flex items-center gap-4">
      <h1>Prospecção Ativa</h1>
      <SearchField
        placeholder="Pesquisar..."
        className="flex-1 max-w-md"
      />
    </header>
  );
}
```

## Performance

### Otimizações Implementadas

- Debounce automático de pesquisa
- Limite de resultados configurável
- Índice em memória para busca rápida
- Cálculo de relevância eficiente

### Métricas

- Tempo de pesquisa: ~100ms (com 4 itens)
- Tempo de construção do índice: ~100ms
- Memória: Mínima (dados em memória)

## Troubleshooting

### Resultados não aparecem
- Verifique se o índice foi construído
- Verifique se o termo de pesquisa não está vazio

### Destaque não funciona
- Verifique se o HTML está sendo renderizado corretamente
- Verifique se o CSS da tag `<mark>` está definido

### Pesquisa lenta
- Reduza o número de itens no índice
- Aumente o `maxResults`

## Contato e Suporte

Para dúvidas ou problemas com o módulo Search, consulte a documentação de arquitetura em `docs/guides/MODULE_INTEGRATION.md`.
