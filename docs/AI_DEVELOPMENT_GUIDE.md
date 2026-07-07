# AI_DEVELOPMENT_GUIDE.md

## Guia de Desenvolvimento para IAs

Este documento fornece um guia prático para IAs que trabalham no projeto Prospecção Ativa.

## 1. Antes de Começar

### Leitura Obrigatória
1. Leia `PROJECT_VISION.md` para entender o objetivo geral
2. Leia `ARCHITECTURE.md` para entender a estrutura
3. Leia `MODULES.md` para entender os módulos
4. Leia `TECH_STACK.md` para confirmar as tecnologias
5. Leia `AI_RULES.md` para entender as regras
6. Leia este guia

### Verificação de Ambiente
```bash
# Verifique se tem Node.js 18+
node --version

# Verifique se tem npm
npm --version

# Clone o repositório
git clone <repo-url>
cd prospecao-ativa

# Instale dependências
npm install

# Configure variáveis de ambiente
cp .env.example .env.local
```

## 2. Estrutura de um Módulo

Cada módulo segue esta estrutura:

```
module/
├── components/
│   ├── Component1.tsx
│   ├── Component2.tsx
│   └── index.ts
├── hooks/
│   ├── useHook1.ts
│   ├── useHook2.ts
│   └── index.ts
├── services/
│   ├── service1.ts
│   ├── service2.ts
│   └── index.ts
├── types/
│   ├── index.ts
│   └── types.ts
├── utils/
│   ├── helper1.ts
│   ├── helper2.ts
│   └── index.ts
└── index.ts
```

### Arquivo index.ts (Exports Públicos)
```typescript
// src/modules/auth/index.ts
export * from './components';
export * from './hooks';
export * from './services';
export * from './types';
```

## 3. Criando um Componente

### Estrutura Básica
```typescript
// src/modules/auth/components/LoginForm.tsx
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LoginSchema, type LoginInput } from '@/lib/validators';
import { Button } from '@/shared/components/ui/button';

interface LoginFormProps {
  onSuccess?: () => void;
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<LoginInput>({
    resolver: zodResolver(LoginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      
      if (response.ok) {
        onSuccess?.();
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <input {...register('email')} placeholder="Email" />
      {errors.email && <span>{errors.email.message}</span>}
      
      <input {...register('password')} type="password" placeholder="Senha" />
      {errors.password && <span>{errors.password.message}</span>}
      
      <Button type="submit" disabled={isLoading}>
        {isLoading ? 'Entrando...' : 'Entrar'}
      </Button>
    </form>
  );
}
```

## 4. Criando um Custom Hook

### Estrutura Básica
```typescript
// src/modules/auth/hooks/useAuth.ts
import { useEffect, useState } from 'react';
import type { User } from '@/shared/types';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch('/api/auth/session');
        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
        }
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Unknown error'));
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  return { user, loading, error };
}
```

## 5. Criando um Serviço

### Estrutura Básica
```typescript
// src/modules/files/services/fileService.ts
import type { File, ApiResponse } from '@/shared/types';

export const fileService = {
  async listFiles(folderId?: string): Promise<ApiResponse<File[]>> {
    const params = new URLSearchParams();
    if (folderId) params.append('folderId', folderId);

    const response = await fetch(`/api/files?${params}`);
    return response.json();
  },

  async uploadFile(file: globalThis.File, folderId?: string): Promise<ApiResponse<File>> {
    const formData = new FormData();
    formData.append('file', file);
    if (folderId) formData.append('folderId', folderId);

    const response = await fetch('/api/files/upload', {
      method: 'POST',
      body: formData,
    });
    return response.json();
  },

  async deleteFile(fileId: string): Promise<ApiResponse<void>> {
    const response = await fetch(`/api/files/${fileId}`, {
      method: 'DELETE',
    });
    return response.json();
  },
};
```

## 6. Criando um Endpoint API

### Estrutura Básica
```typescript
// src/app/api/files/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { validateData } from '@/lib/validators';

export async function GET(request: NextRequest) {
  try {
    // Verificar autenticação
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    // Obter parâmetros
    const folderId = request.nextUrl.searchParams.get('folderId');

    // Buscar dados
    const files = await prisma.file.findMany({
      where: {
        ownerId: session.user.id,
        folderId: folderId || null,
      },
    });

    return NextResponse.json({
      success: true,
      data: files,
    });
  } catch (error) {
    console.error('Erro ao listar arquivos:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao listar arquivos' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as globalThis.File;

    if (!file) {
      return NextResponse.json(
        { error: 'Arquivo não fornecido' },
        { status: 400 }
      );
    }

    // Processar arquivo...
    // Salvar em Google Drive...
    // Salvar metadados no banco...

    return NextResponse.json({
      success: true,
      data: { id: 'new-file-id' },
    });
  } catch (error) {
    console.error('Erro ao fazer upload:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao fazer upload' },
      { status: 500 }
    );
  }
}
```

## 7. Validação com Zod

### Exemplo Completo
```typescript
import { z } from 'zod';

// Definir schema
const CreateFileSchema = z.object({
  name: z.string().min(1, 'Nome obrigatório'),
  mimeType: z.string(),
  size: z.number().positive('Tamanho deve ser positivo'),
});

type CreateFileInput = z.infer<typeof CreateFileSchema>;

// Usar em componente
const data = { name: 'document.pdf', mimeType: 'application/pdf', size: 1024 };
const result = CreateFileSchema.safeParse(data);

if (result.success) {
  console.log('Dados válidos:', result.data);
} else {
  console.log('Erros:', result.error.errors);
}
```

## 8. Usando Zustand para Estado Global

### Exemplo
```typescript
// src/shared/store/fileStore.ts
import { create } from 'zustand';
import type { File } from '@/shared/types';

interface FileStore {
  files: File[];
  selectedFile: File | null;
  setFiles: (files: File[]) => void;
  selectFile: (file: File) => void;
  addFile: (file: File) => void;
  removeFile: (fileId: string) => void;
}

export const useFileStore = create<FileStore>((set) => ({
  files: [],
  selectedFile: null,
  setFiles: (files) => set({ files }),
  selectFile: (file) => set({ selectedFile: file }),
  addFile: (file) => set((state) => ({ files: [...state.files, file] })),
  removeFile: (fileId) => set((state) => ({
    files: state.files.filter((f) => f.id !== fileId),
  })),
}));

// Usar em componente
function FileList() {
  const { files, selectFile } = useFileStore();
  
  return (
    <ul>
      {files.map((file) => (
        <li key={file.id} onClick={() => selectFile(file)}>
          {file.name}
        </li>
      ))}
    </ul>
  );
}
```

## 9. Testes Unitários

### Exemplo com Vitest
```typescript
// tests/unit/validators.test.ts
import { describe, it, expect } from 'vitest';
import { LoginSchema } from '@/lib/validators';

describe('LoginSchema', () => {
  it('should validate correct email and password', () => {
    const data = { email: 'user@example.com', password: 'password123' };
    const result = LoginSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it('should reject invalid email', () => {
    const data = { email: 'invalid', password: 'password123' };
    const result = LoginSchema.safeParse(data);
    expect(result.success).toBe(false);
  });

  it('should reject short password', () => {
    const data = { email: 'user@example.com', password: 'short' };
    const result = LoginSchema.safeParse(data);
    expect(result.success).toBe(false);
  });
});
```

## 10. Testes E2E

### Exemplo com Playwright
```typescript
// tests/e2e/login.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Login Flow', () => {
  test('should login successfully', async ({ page }) => {
    await page.goto('http://localhost:3000/login');
    
    await page.fill('input[type="email"]', 'user@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    await expect(page).toHaveURL('http://localhost:3000/dashboard');
  });

  it('should show error for invalid credentials', async ({ page }) => {
    await page.goto('http://localhost:3000/login');
    
    await page.fill('input[type="email"]', 'user@example.com');
    await page.fill('input[type="password"]', 'wrong');
    await page.click('button[type="submit"]');
    
    const error = page.locator('text=Credenciais inválidas');
    await expect(error).toBeVisible();
  });
});
```

## 11. Checklist de Entrega

Antes de finalizar seu trabalho, verifique:

- [ ] TypeScript sem erros (`npm run build`)
- [ ] ESLint sem warnings (`npm run lint`)
- [ ] Prettier formatado (`npm run format`)
- [ ] Testes passando (`npm run test`)
- [ ] Documentação atualizada
- [ ] Sem código duplicado
- [ ] Sem console.log em produção
- [ ] Tipos explícitos (sem `any`)
- [ ] Segurança verificada
- [ ] Performance considerada

## 12. Comandos Úteis

```bash
# Desenvolvimento
npm run dev                    # Iniciar servidor
npm run build                  # Build para produção
npm start                      # Executar produção

# Testes
npm run test                   # Testes unitários
npm run test:e2e              # Testes E2E
npm run test:coverage         # Cobertura

# Qualidade
npm run lint                   # ESLint
npm run format                 # Prettier
npm run type-check            # TypeScript

# Banco de Dados
npx prisma studio             # Interface visual
npx prisma migrate dev        # Criar migração
npx prisma db seed            # Executar seeds
npx prisma generate           # Gerar cliente

# Git
git status                     # Ver status
git add .                      # Adicionar arquivos
git commit -m "mensagem"       # Commit
git push                       # Push
```

## 13. Dúvidas Frequentes

### Como adicionar uma nova dependência?
```bash
npm install <package-name>
```

### Como criar uma migração do banco?
```bash
npx prisma migrate dev --name nome_da_migracao
```

### Como resetar o banco?
```bash
npx prisma migrate reset
```

### Como debugar um problema?
1. Verifique os logs do servidor
2. Use DevTools do navegador
3. Adicione `console.log` temporariamente
4. Use debugger do VS Code

### Como reportar um bug?
1. Descreva o problema claramente
2. Forneça passos para reproduzir
3. Inclua screenshots/logs
4. Abra uma issue no GitHub

## 14. Recursos Adicionais

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Zod Documentation](https://zod.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## 15. Suporte

Se encontrar problemas:
1. Consulte a documentação relevante
2. Verifique issues existentes no GitHub
3. Abra uma nova issue com detalhes
4. Comunique-se com a equipe

---

**Bom desenvolvimento!** 🚀
