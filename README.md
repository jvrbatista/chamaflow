# ChamaFlow

MVP de gestão de chamados de suporte com controle de prazo (SLA).
Trabalho Final de Engenharia de Software — ADS, Uniube. Projeto individual de **João Victor Reis Batista**.

## O problema

Em equipes pequenas, pedidos de suporte chegam por mensagem, telefone ou conversa. Eles se perdem, ninguém sabe quem está atendendo, a urgência é subjetiva e a solução aplicada não fica registrada.

## A solução

Um painel único em que cada chamado tem prioridade, prazo calculado automaticamente, responsável, fluxo de status controlado e registro da solução.

**Público-alvo:** pequenas equipes de TI e suporte interno.

## Funcionalidades

- Abrir, listar, consultar, editar e excluir chamados
- Filtrar por status e prioridade
- Calcular o prazo pela prioridade (Alta 4h, Média 24h, Baixa 72h)
- Fluxo: Aberto → Em andamento → Resolvido → Fechado (com reabertura)
- Sinalizar chamados com SLA estourado
- Painel com totais

## Stack

Node.js · TypeScript · Express · SQLite (`node:sqlite`) · HTML, CSS e JavaScript · `node:test` + Supertest

## Como rodar

Requer **Node.js 22.13 ou superior** (`node -v`). Não é preciso instalar banco de dados.

```bash
npm install
npm run seed     # dados de demonstração (APAGA os chamados existentes)
npm start        # http://localhost:3000
```

O aviso `ExperimentalWarning: SQLite is an experimental feature`, que algumas versões do Node exibem, não impede a execução.

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor com recarga automática |
| `npm test` | Testes unitários e de integração |
| `npm run test:coverage` | Testes com relatório de cobertura |
| `npm run typecheck` | Verificação de tipos |

Porta alternativa: no PowerShell, `$env:PORT=3001; npm start`; no Linux/macOS, `PORT=3001 npm start`.

## API

| Método | Rota | Ação |
|---|---|---|
| GET | `/api/chamados?status=&prioridade=` | Listar e filtrar |
| POST | `/api/chamados` | Abrir |
| GET | `/api/chamados/:id` | Consultar |
| PUT | `/api/chamados/:id` | Editar (todos os campos) |
| PATCH | `/api/chamados/:id/status` | Mudar status |
| DELETE | `/api/chamados/:id` | Excluir |

Corpo para abrir ou editar:

```json
{ "titulo": "Impressora parada", "descricao": "A impressora do setor não liga.", "solicitante": "Maria", "prioridade": "ALTA" }
```

Mudança de status: `{ "status": "EM_ANDAMENTO", "responsavel": "João" }` ou `{ "status": "RESOLVIDO", "solucao": "Cabo de energia substituído." }`.

Códigos de erro: `400` dados inválidos · `404` não encontrado · `409` regra de negócio violada · `500` erro interno.

## Estrutura

```text
src/
  domain/         tipos, validações, SLA e fluxo de status
  services/       regras de negócio
  repositories/   contrato de persistência e implementações (SQLite e memória)
  controllers/    tradução entre HTTP e service
  routes/         endpoints
  middlewares/    tratamento central de erros
  database/       conexão e criação da tabela
  app.ts          montagem das dependências
  server.ts       inicialização
public/           interface web
tests/            testes unitários e de integração
scripts/          dados de demonstração
docs/             artefatos de Engenharia de Software
```

## Documentação

[Requisitos e User Stories](docs/requisitos.md) · [Processo ágil](docs/processo-agil.md) · [Versionamento](docs/versionamento.md) · [Protótipo](docs/prototipo.md) · [Diagramas UML](docs/uml.md) · [Arquitetura](docs/arquitetura.md) · [Testes](docs/testes.md)

## Limitações

Sem autenticação nem perfis de acesso (por isso o servidor aceita apenas conexões locais); sem histórico de alterações; SLA em horas corridas; sem paginação; sem controle de edições simultâneas.
