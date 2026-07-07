# MODULE_INTEGRATION.md

## Guia de Integração Entre Módulos

Este documento descreve como os módulos devem se comunicar e integrar de forma segura e escalável.

## Princípio Fundamental: Interfaces Públicas

Cada módulo possui um arquivo `public.ts` que define seu contrato público. Este arquivo é o **único ponto de entrada** para outros módulos.

### Exemplo de Importação Correta

```typescript
// ✓ CORRETO: Importar apenas da interface pública
import { useAuth, authService } from '@/modules/auth/public';
import type { User } from '@/modules/auth/public';

// ✗ ERRADO: Importar implementações internas
import { useAuthInternal } from '@/modules/auth/hooks/useAuthInternal';
import { authRepository } from '@/modules/auth/services/authRepository';
```

## Estrutura de Cada Módulo

Cada módulo segue esta estrutura:

```
module/
├── components/        # Componentes React (privados)
├── hooks/            # Custom hooks (privados)
├── services/         # Serviços (privados)
├── types/            # Tipos internos (privados)
├── utils/            # Utilitários (privados)
├── index.ts          # Re-exporta public.ts
└── public.ts         # Interface pública (ÚNICA ENTRADA)
```

## Comunicação Entre Módulos

### Padrão 1: Dependência Unidirecional

Quando um módulo precisa de dados de outro:

```typescript
// Módulo Files precisa de dados do Auth
import { useAuth } from '@/modules/auth/public';

export function FileList() {
  const { user } = useAuth();
  
  return (
    <div>
      Arquivos de {user?.name}
    </div>
  );
}
```

### Padrão 2: Serviço Compartilhado

Para lógica complexa que envolve múltiplos módulos, use serviços em `src/shared/services`:

```typescript
// src/shared/services/filePermissionService.ts
import { fileService } from '@/modules/files/public';
import { sharingService } from '@/modules/sharing/public';

export const filePermissionService = {
  async shareFileWithUser(fileId: string, userId: string) {
    const file = await fileService.getFile(fileId);
    return sharingService.shareFile(file, userId);
  },
};
```

### Padrão 3: Event-Driven (Zustand)

Para comunicação assíncrona entre módulos:

```typescript
// src/shared/store/events.ts
import { create } from 'zustand';

export const useEvents = create((set) => ({
  events: [] as Event[],
  emit: (event: Event) => set((state) => ({
    events: [...state.events, event],
  })),
}));

// Módulo Files emite evento
import { useEvents } from '@/shared/store/events';

export function uploadFile() {
  const { emit } = useEvents();
  emit({ type: 'file:uploaded', data: file });
}

// Módulo Dashboard escuta evento
import { useEvents } from '@/shared/store/events';

export function Dashboard() {
  const { events } = useEvents();
  
  useEffect(() => {
    const fileUploadEvent = events.find(e => e.type === 'file:uploaded');
    if (fileUploadEvent) {
      // Atualizar dashboard
    }
  }, [events]);
}
```

## Tipos Compartilhados

Todos os tipos compartilhados estão em `src/shared/types/index.ts`. Cada módulo pode estender esses tipos com tipos específicos internos:

```typescript
// src/shared/types/index.ts (tipos globais)
export interface File {
  id: string;
  name: string;
  // ...
}

// src/modules/files/types/index.ts (tipos específicos do módulo)
import type { File } from '@/shared/types';

export interface FileWithMetadata extends File {
  metadata: {
    width?: number;
    height?: number;
    duration?: number;
  };
}
```

## Dependências Entre Módulos

```
┌─────────────────────────────────────────┐
│         Shared (Tipos, Utils)           │
└─────────────────────────────────────────┘
         ↑         ↑         ↑
         │         │         │
    ┌────┴────┐    │    ┌────┴────┐
    │   Auth   │    │    │ Settings │
    └────┬────┘    │    └────┬────┘
         │         │         │
    ┌────┴─────────┴─────────┴────┐
    │                              │
┌───┴────┐  ┌────────┐  ┌────────┐│
│ Files  │  │ Search │  │Sharing ││
└───┬────┘  └────────┘  └────────┘│
    │                              │
    └──────────────────────────────┘
              ↓
        ┌──────────────┐
        │  Dashboard   │
        └──────────────┘
```

## Regras de Acoplamento

1. **Sem Acoplamento Circular**: Módulo A não pode depender de B se B depende de A
2. **Sem Acoplamento Profundo**: Não acesse propriedades internas de outros módulos
3. **Interfaces Bem Definidas**: Sempre use o arquivo `public.ts` do módulo
4. **Tipos Explícitos**: Nunca use `any` ao trabalhar com tipos de outros módulos

## Exemplo Completo: Integração Files + Sharing

### Módulo Files (public.ts)

```typescript
export type { File } from '@/shared/types';
export { fileService } from './services';
```

### Módulo Sharing (public.ts)

```typescript
export type { Permission } from '@/shared/types';
export { sharingService } from './services';
```

### Usando em um Componente

```typescript
// src/app/(dashboard)/files/[id]/share.tsx
import { fileService } from '@/modules/files/public';
import { sharingService } from '@/modules/sharing/public';
import type { File, Permission } from '@/shared/types';

export async function ShareFileDialog({ fileId }: { fileId: string }) {
  const file = await fileService.getFile(fileId);
  const permissions = await sharingService.getPermissions(fileId);
  
  return (
    <Dialog>
      <h2>Compartilhar: {file.name}</h2>
      <PermissionsList permissions={permissions} />
    </Dialog>
  );
}
```

## Checklist para Novas IAs

Ao trabalhar em um módulo, verifique:

- [ ] Estou importando apenas de `public.ts`?
- [ ] Estou usando tipos de `@/shared/types`?
- [ ] Meu módulo tem um `public.ts` bem definido?
- [ ] Evitei criar dependências circulares?
- [ ] Documentei as interfaces públicas?
- [ ] Meus tipos são explícitos (sem `any`)?

## Próximos Passos

1. Cada módulo deve implementar seus serviços em `services/`
2. Cada módulo deve definir tipos específicos em `types/`
3. Cada módulo deve exportar apenas o necessário em `public.ts`
4. Documentar as APIs públicas de cada módulo
