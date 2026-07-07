# AI_RULES.md

## Regras para Desenvolvimento por IAs

Este documento define as regras que todas as Inteligências Artificiais devem seguir ao trabalhar no projeto Prospecção Ativa.

## Princípios Fundamentais

### 1. Modularidade Obrigatória
- Trabalhe **apenas no módulo solicitado**
- Não reorganize a arquitetura geral
- Não modifique outros módulos sem justificativa técnica
- Se precisar alterar outro módulo, **explique tecnicamente o motivo** antes

### 2. Compatibilidade com Equipe
- Seu código deve ser compatível com trabalho de outras IAs
- Siga os padrões do projeto rigorosamente
- Preserve a arquitetura existente
- Pense na escalabilidade e manutenção

### 3. Documentação Obrigatória
Sempre leia antes de iniciar:
- `PROJECT_VISION.md`: Visão geral do projeto
- `TECH_STACK.md`: Stack tecnológica obrigatória
- `ARCHITECTURE.md`: Arquitetura do sistema
- `MODULES.md`: Documentação dos módulos
- `ROADMAP.md`: Roadmap do projeto
- `AI_DEVELOPMENT_GUIDE.md`: Guia de desenvolvimento

## Padrões de Código

### TypeScript
- **Strict Mode obrigatório**: `"strict": true` em `tsconfig.json`
- **Tipos explícitos**: Sempre defina tipos, não use `any`
- **Interfaces**: Use para contratos públicos
- **Types**: Use para tipos internos

```typescript
// ✓ Correto
interface UserProps {
  id: string;
  name: string;
}

function getUser(id: string): Promise<User> {
  // ...
}

// ✗ Errado
function getUser(id: any): any {
  // ...
}
```

### Estrutura de Arquivos
Siga a estrutura padrão do módulo:
```
module/
├── components/     # Componentes React
├── hooks/          # Custom hooks
├── services/       # Serviços (API calls)
├── types/          # Tipos TypeScript
└── utils/          # Funções utilitárias
```

### Nomes de Arquivos
- Componentes: `PascalCase.tsx` (ex: `LoginForm.tsx`)
- Hooks: `camelCase.ts` (ex: `useAuth.ts`)
- Serviços: `camelCase.ts` (ex: `authService.ts`)
- Tipos: `camelCase.ts` (ex: `user.ts`)
- Utilitários: `camelCase.ts` (ex: `validators.ts`)

### Componentes React

```typescript
// ✓ Correto
interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
}

export function Button({ label, onClick, variant = 'primary' }: ButtonProps) {
  return (
    <button 
      onClick={onClick}
      className={`btn btn-${variant}`}
    >
      {label}
    </button>
  );
}

// ✗ Errado
export function Button(props: any) {
  return <button onClick={props.onClick}>{props.label}</button>;
}
```

### Validação com Zod

```typescript
// ✓ Correto
import { z } from 'zod';

const LoginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres'),
});

type LoginInput = z.infer<typeof LoginSchema>;

// ✗ Errado
function validateLogin(email: string, password: string): boolean {
  if (!email.includes('@')) return false;
  if (password.length < 8) return false;
  return true;
}
```

### Hooks Customizados

```typescript
// ✓ Correto
export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    // Lógica de autenticação
  }, []);
  
  return { user, loading };
}

// ✗ Errado
export function useAuth() {
  const [state, setState] = useState<any>(null);
  // Lógica complexa sem separação
  return state;
}
```

## Qualidade do Código

### Princípios SOLID

1. **Single Responsibility**: Uma função, uma responsabilidade
2. **Open/Closed**: Aberto para extensão, fechado para modificação
3. **Liskov Substitution**: Subtipos devem ser substituíveis
4. **Interface Segregation**: Interfaces específicas
5. **Dependency Inversion**: Depender de abstrações

### DRY (Don't Repeat Yourself)
- Reutilize código compartilhado em `src/shared`
- Crie componentes reutilizáveis
- Evite duplicação de lógica

### KISS (Keep It Simple, Stupid)
- Prefira soluções simples
- Evite over-engineering
- Código legível é melhor que código inteligente

## Segurança

### Obrigatório
- ✓ Nunca expor tokens no frontend
- ✓ Nunca expor credenciais no código
- ✓ Validar todas as entradas com Zod
- ✓ Hash de senhas com bcrypt
- ✓ Usar HTTPS em produção
- ✓ Validar permissões em cada endpoint

### Proibido
- ✗ Armazenar senhas em texto
- ✗ Expor chaves privadas
- ✗ Confiar em validação apenas do frontend
- ✗ Usar `eval()` ou similar
- ✗ Injetar SQL diretamente

## Performance

### Otimizações Esperadas
- Lazy loading de componentes
- Memoização quando apropriado
- Queries otimizadas no Prisma
- Cache de dados quando necessário
- Compressão de imagens
- Code splitting automático do Next.js

### Evitar
- Renderizações desnecessárias
- Queries em loops
- Carregamento de dados não utilizados
- Componentes muito grandes

## Testes

### Cobertura Mínima
- Testes unitários para lógica crítica
- Testes de integração para fluxos principais
- Testes E2E para funcionalidades do usuário

### Ferramentas
- **Vitest**: Testes unitários
- **Playwright**: Testes E2E

```typescript
// ✓ Exemplo de teste
describe('LoginForm', () => {
  it('should validate email format', () => {
    const schema = LoginSchema;
    expect(() => schema.parse({ email: 'invalid', password: 'password123' }))
      .toThrow();
  });
});
```

## Entrega de Trabalho

Ao finalizar uma tarefa, **sempre entregue**:

1. **Resumo das Alterações**
   - O que foi feito
   - Por quê foi feito
   - Como foi feito

2. **Arquivos Criados**
   - Lista completa de novos arquivos
   - Propósito de cada um

3. **Arquivos Modificados**
   - Lista de arquivos alterados
   - Mudanças principais em cada um

4. **Explicação Técnica**
   - Decisões arquiteturais
   - Trade-offs considerados
   - Justificativas técnicas

5. **Como Testar**
   - Passos para testar a funcionalidade
   - Casos de teste importantes
   - Comandos para executar testes

6. **Possíveis Impactos**
   - Impactos em outros módulos
   - Mudanças de comportamento
   - Compatibilidade com versões anteriores

7. **Limitações**
   - O que não foi implementado
   - Por quê
   - Próximos passos

8. **Próximos Passos Recomendados**
   - Sugestões para evolução
   - Melhorias futuras
   - Integração com outros módulos

## Comunicação Entre IAs

### Quando Modificar Outro Módulo
1. Identifique a necessidade
2. Documente a justificativa técnica
3. Explique o impacto
4. Faça a modificação de forma mínima
5. Atualize a documentação

### Quando Adicionar Novo Módulo
1. Documente a proposta
2. Defina interfaces públicas
3. Crie tipos compartilhados
4. Implemente com isolamento
5. Atualize `MODULES.md`

## Revisão de Código

Antes de entregar, verifique:
- [ ] TypeScript strict mode sem erros
- [ ] ESLint sem warnings
- [ ] Prettier formatado
- [ ] Testes passando
- [ ] Documentação atualizada
- [ ] Sem código duplicado
- [ ] Sem console.log em produção
- [ ] Sem TODO/FIXME sem contexto
- [ ] Tipos explícitos (sem `any`)
- [ ] Segurança verificada

## Stack Tecnológica Obrigatória

**Nunca substitua** sem justificativa técnica aprovada:

- Frontend: Next.js, React, TypeScript, Tailwind, shadcn/ui
- Backend: Node.js, Next.js API Routes, TypeScript
- Database: PostgreSQL, Prisma
- Auth: NextAuth.js
- Validação: Zod
- Testes: Vitest, Playwright

## Escalabilidade

Sempre pense:
- Este código funcionará com 10x mais dados?
- Este código funcionará com 10x mais usuários?
- Este código funcionará com 10x mais módulos?
- Será fácil para outro desenvolvedor entender?
- Será fácil para outro desenvolvedor modificar?

## Dúvidas e Conflitos

Se encontrar conflito com outra IA:
1. Documente o conflito
2. Explique sua posição técnica
3. Proponha solução
4. Aguarde feedback
5. Não sobrescreva trabalho de outra IA sem acordo

## Conclusão

Lembre-se: **Você faz parte de uma equipe**. Seu trabalho precisa ser compatível com o trabalho de outras IAs. Sempre pense na escalabilidade, manutenção e experiência do usuário.

Quando houver dúvida, escolha a solução que melhor preserva a arquitetura existente e facilita o crescimento futuro da plataforma.
