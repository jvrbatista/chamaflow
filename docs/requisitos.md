# Requisitos e User Stories

## Requisitos funcionais

| ID | O sistema deve... | História | Onde está |
|---|---|---|---|
| RF01 | abrir um chamado | US01 | `POST /api/chamados` |
| RF02 | listar e consultar chamados | US02 | `GET /api/chamados` e `/:id` |
| RF03 | filtrar por status e prioridade | US02 | `GET /api/chamados?...` |
| RF04 | editar um chamado | US03 | `PUT /api/chamados/:id` |
| RF05 | excluir um chamado aberto | US04 | `DELETE /api/chamados/:id` |
| RF06 | controlar o fluxo de atendimento | US05, US06 | `PATCH /api/chamados/:id/status` |
| RF07 | calcular prazo e indicar atraso | US07 | `sla.ts`, `ChamadoService` |
| RF08 | mostrar um painel com totais | US07 | `public/app.js` |

## Requisitos não funcionais

| ID | Requisito | Como verificar |
|---|---|---|
| RNF01 Portabilidade | Rodar localmente só com Node.js, sem servidor de banco | Instalação limpa pelo README |
| RNF02 Manutenibilidade | Camadas separadas e TypeScript em modo estrito | `npm run typecheck`, estrutura de pastas |
| RNF03 Testabilidade | Regras de negócio testáveis sem HTTP e sem banco | Testes unitários |
| RNF04 Segurança básica | Consultas parametrizadas, texto exibido sem interpretar HTML, acesso apenas local | Teste de SQL, `textContent`, `server.ts` |
| RNF05 Usabilidade | Mensagens de erro em português e layout utilizável em tela de celular | Verificação manual |
| RNF06 Persistência | Dados permanecem após reiniciar o servidor | Verificação manual |

## Regras de negócio

| ID | Regra |
|---|---|
| RN01 | Título (5–100), descrição (10–500), solicitante (3–80) e prioridade válida são obrigatórios |
| RN02 | Prazo: Alta 4h, Média 24h, Baixa 72h, contado da abertura; mudar a prioridade recalcula |
| RN03 | Fluxo: Aberto → Em andamento → Resolvido → Fechado; Resolvido pode ser reaberto |
| RN04 | Para iniciar o atendimento, informar responsável (3–80) |
| RN05 | Para resolver, descrever a solução (10–500) |
| RN06 | Fechado não muda; Resolvido precisa ser reaberto para ser editado |
| RN07 | Somente chamado Aberto pode ser excluído |
| RN08 | Há atraso se o prazo passou sem solução ou se a solução veio depois do prazo |

## User Stories (priorização MoSCoW)

### US01 — Abrir chamado · Must
Como **solicitante**, quero registrar um problema para que a equipe saiba que preciso de ajuda.
- Dados válidos criam um chamado Aberto com prazo calculado.
- Dados inválidos são recusados com mensagem clara e nada é salvo.

### US02 — Acompanhar chamados · Must
Como **atendente**, quero listar e filtrar chamados para escolher o que atender.
- A lista é ordenada pelo prazo mais próximo.
- Os filtros de status e prioridade podem ser combinados.

### US03 — Editar chamado · Must
Como **atendente**, quero corrigir um chamado para manter as informações certas.
- Chamados Abertos ou Em andamento podem ser editados.
- Mudar a prioridade recalcula o prazo a partir da abertura.

### US04 — Excluir chamado · Should
Como **atendente**, quero excluir um registro aberto por engano.
- A interface pede confirmação.
- Chamado que não está Aberto não pode ser excluído.

### US05 — Atender chamado · Must
Como **atendente**, quero assumir um chamado para a equipe saber quem é o responsável.
- Sem responsável, o atendimento não começa.
- Não é possível pular etapas do fluxo.

### US06 — Resolver e encerrar · Must
Como **atendente**, quero registrar a solução para consultar o que foi feito.
- Resolver exige a descrição da solução.
- Um chamado Resolvido pode ser reaberto; um Fechado não pode ser alterado.

### US07 — Monitorar SLA · Should
Como **responsável pelo suporte**, quero ver atrasos e totais para priorizar o trabalho.
- Chamado atrasado recebe destaque visual.
- O painel mostra abertos, em andamento, resolvidos e com SLA estourado.
- Os totais consideram todos os chamados, mesmo com filtro ativo.

## Fora do escopo
Login, perfis de acesso, anexos, notificações, histórico e relatórios.
