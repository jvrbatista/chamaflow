# Arquitetura e decisões

## Camadas

```mermaid
flowchart LR
  V["View<br/>public/"] -->|HTTP e JSON| R[Rotas] --> C[Controller] --> S["Service<br/>regras de negócio"] --> I["ChamadoRepository<br/>(interface)"]
  I -. implementada por .-> Q[Repository SQLite] --> D[(SQLite)]
  S --> Dom["Domínio<br/>validação, SLA, fluxo"]
```

**MVC aplicado:** o Model é formado por domínio, service e repositories; a View é a interface em `public/`, que consome JSON; o Controller traduz HTTP em chamadas ao service.

## Padrões

| Padrão | Onde | Problema que resolve | Custo |
|---|---|---|---|
| Repository | `repositories/` | O service não depende de SQL; os testes unitários usam memória | Uma interface e duas implementações para manter |
| Strategy | `domain/sla.ts` | O cálculo do prazo fica atrás de um contrato, escolhido pela prioridade | Hoje as três estratégias são a mesma classe com horas diferentes; um número bastaria. O ganho aparece se uma prioridade passar a usar horário comercial |
| Service Layer | `services/ChamadoService.ts` | Centraliza as regras, fora de rotas e banco | Mais uma camada |

Também uso **injeção de dependência** manual (`app.ts`), que é uma técnica e não um padrão do catálogo GoF: o repositório e o relógio chegam de fora.

## Boas práticas, com exemplos
- **Responsabilidade única:** controller não valida regra de negócio; repository não decide nada.
- **Inversão de dependência:** o service recebe `ChamadoRepository`, não a classe SQLite.
- **Fonte única:** as transições ficam em `TRANSICOES`, no backend. A interface escolhe os botões, mas quem garante a regra é o service.
- **Erros centralizados:** erros de domínio carregam o código HTTP e passam por um único middleware. É uma simplificação que acopla um pouco o domínio ao HTTP.
- **Segurança básica:** SQL parametrizado, `textContent` na interface e servidor restrito à máquina local.

## Decisões técnicas
| Decisão | Motivo | Limite |
|---|---|---|
| TypeScript estrito | Detecta erros de tipo antes de executar | Não valida dados em execução; por isso existe `validacao.ts` |
| Express | Pouca configuração | Estrutura do projeto fica por minha conta |
| `node:sqlite` | Sem servidor de banco e sem compilar módulo nativo | API recente no Node, pode exibir aviso de experimental |
| HTML e JS puros | Sem etapa de build | Menos adequado se a interface crescer |
| `tsx` | Executa TypeScript direto | Não checa tipos; uso `npm run typecheck` |
| `node:test` | Executor de testes já incluído no Node | Menos recursos que ferramentas dedicadas |

## Melhorias futuras
Autenticação e perfis; histórico de alterações; SLA em horário comercial; paginação; controle de concorrência; testes de interface; diálogos próprios no lugar dos nativos; publicação online com PostgreSQL.
