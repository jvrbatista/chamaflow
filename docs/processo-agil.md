# Processo ágil: Kanban individual

## Por que Kanban
Scrum define responsabilidades e eventos pensados para um time. Em um projeto individual e curto, o Kanban oferece o essencial: trabalho visível, priorização e limite de trabalho em andamento. Do Scrum, aproveito apenas a definição de pronto e uma retrospectiva curta no final.

## Quadro (GitHub Projects)
Colunas: **To Do → In Progress → Done**

- Limite de WIP: **1 cartão** em In Progress.
- Cada cartão é uma Issue com User Story ou tarefa, critérios de aceite e labels (`must`, `should`, `docs`, `test`).
- Ordem do To Do: itens Must primeiro, respeitando dependências.

## Cartões sugeridos

| # | Cartão | Prioridade |
|---|---|---|
| 1 | Preparar repositório e configuração | Must |
| 2 | Revisar requisitos e User Stories | Must |
| 3 | Revisar modelagem UML e protótipo | Must |
| 4 | Regras de negócio e testes unitários (US01, US03–US07) | Must |
| 5 | Persistência, API e testes de integração (US01–US06) | Must |
| 6 | Interface web (US01–US07) | Must |
| 7 | README, documentação e CI | Must |
| 8 | Preparar slides e ensaiar a demonstração | Must |

## Definição de pronto
- Critérios de aceite conferidos
- `npm run typecheck` e testes existentes sem erros
- Diff revisado por mim
- Pull request integrado à `main`

## Retrospectiva
> Preencher ao terminar, somente com o que realmente aconteceu.

- O que funcionou:
- O que atrapalhou:
- O que eu faria diferente:
