# NEW_MODULE_CHECKLIST.md

## Checklist para Criar um Novo Módulo

Use este checklist ao criar um novo módulo para o Prospecção Ativa.

## Fase 1: Planejamento

- [ ] Defina o propósito do módulo
- [ ] Documente as responsabilidades
- [ ] Identifique dependências com outros módulos
- [ ] Defina os tipos de dados que o módulo manipulará
- [ ] Crie um arquivo `MODULE_PLAN.md` na pasta do módulo

## Fase 2: Estrutura de Pastas

- [ ] Crie a pasta `src/modules/{nome-modulo}`
- [ ] Crie subpastas: `components`, `hooks`, `services`, `types`, `utils`
- [ ] Crie arquivo `public.ts` (interface pública)
- [ ] Crie arquivo `index.ts` (re-exporta public.ts)

## Fase 3: Tipos

- [ ] Defina tipos específicos em `types/index.ts`
- [ ] Estenda tipos compartilhados quando necessário
- [ ] Documente cada tipo com comentários
- [ ] Use TypeScript strict mode (sem `any`)

## Fase 4: Serviços

- [ ] Crie serviços em `services/`
- [ ] Cada serviço deve ter uma responsabilidade clara
- [ ] Implemente tratamento de erros
- [ ] Documente as APIs públicas
- [ ] Exporte apenas o necessário em `public.ts`

## Fase 5: Hooks (se aplicável)

- [ ] Crie custom hooks em `hooks/`
- [ ] Use hooks para lógica de componentes
- [ ] Documente o propósito de cada hook
- [ ] Exporte apenas hooks públicos em `public.ts`

## Fase 6: Componentes

- [ ] Crie componentes em `components/`
- [ ] Use componentes compartilhados de `@/shared/components`
- [ ] Implemente TypeScript strict
- [ ] Documente props com interfaces
- [ ] Não exporte componentes internos em `public.ts` (a menos que sejam reutilizáveis)

## Fase 7: Utilitários

- [ ] Crie funções auxiliares em `utils/`
- [ ] Reutilize utilitários de `@/shared/utils`
- [ ] Documente funções complexas
- [ ] Escreva testes para funções críticas

## Fase 8: Integração

- [ ] Defina o arquivo `public.ts` com a interface pública
- [ ] Documente como outros módulos devem usar este módulo
- [ ] Identifique e documente dependências
- [ ] Atualize `src/modules/index.ts`

## Fase 9: Documentação

- [ ] Crie `MODULE_PLAN.md` descrevendo o módulo
- [ ] Documente a interface pública
- [ ] Forneça exemplos de uso
- [ ] Documente dependências com outros módulos
- [ ] Atualize `docs/MODULES.md`

## Fase 10: Testes

- [ ] Escreva testes unitários para serviços
- [ ] Escreva testes para hooks
- [ ] Escreva testes de integração
- [ ] Mantenha cobertura > 80%

## Fase 11: Revisão

- [ ] Verifique se não há acoplamento circular
- [ ] Verifique se a interface pública é clara
- [ ] Verifique se os tipos são explícitos
- [ ] Verifique se a documentação está completa
- [ ] Peça revisão de outro desenvolvedor/IA

## Fase 12: Entrega

- [ ] Todos os testes passando
- [ ] Sem erros de TypeScript
- [ ] ESLint sem warnings
- [ ] Prettier formatado
- [ ] Documentação atualizada
- [ ] Relatório de implementação

## Template: MODULE_PLAN.md

```markdown
# {Nome do Módulo}

## Propósito
Descreva o propósito do módulo.

## Responsabilidades
- Responsabilidade 1
- Responsabilidade 2

## Dependências
- Módulo A (para X)
- Módulo B (para Y)

## Tipos Principais
- Tipo1: Descrição
- Tipo2: Descrição

## Interface Pública
```typescript
// Listar o que é exportado em public.ts
```

## Exemplo de Uso
```typescript
// Exemplo de como usar o módulo
```

## Próximos Passos
- Passo 1
- Passo 2
```

## Dicas Importantes

1. **Comece Pequeno**: Não tente implementar tudo de uma vez
2. **Teste Frequentemente**: Escreva testes enquanto desenvolve
3. **Documente Enquanto Desenvolve**: Não deixe para depois
4. **Reutilize Código**: Use componentes e utilitários compartilhados
5. **Respeite as Interfaces**: Não acesse implementações internas
6. **Comunique-se**: Se precisar modificar outro módulo, explique por quê

## Exemplo: Estrutura Mínima de um Módulo

```
src/modules/novo-modulo/
├── types/
│   └── index.ts          # Tipos específicos
├── services/
│   ├── novoService.ts    # Lógica principal
│   └── index.ts          # Exporta serviços
├── hooks/
│   ├── useNovo.ts        # Custom hooks
│   └── index.ts          # Exporta hooks
├── components/
│   ├── NovoComponent.tsx # Componentes
│   └── index.ts          # Exporta componentes
├── utils/
│   ├── helpers.ts        # Funções auxiliares
│   └── index.ts          # Exporta utilitários
├── public.ts             # Interface pública
├── index.ts              # Re-exporta public.ts
└── MODULE_PLAN.md        # Documentação
```

## Verificação Final

Antes de considerar o módulo pronto:

```bash
# TypeScript
npm run type-check

# Linting
npm run lint

# Formatação
npm run format

# Testes
npm run test

# Build
npm run build
```

Todos os comandos devem passar sem erros ou warnings.
