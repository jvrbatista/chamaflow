# Versionamento e fluxo individual (GitHub Flow)

1. A `main` guarda a versão estável.
2. Cada cartão ganha uma branch curta: `tipo/descricao` (`feat/`, `fix/`, `docs/`, `test/`, `chore/`).
3. Commits seguem Conventional Commits: `tipo(escopo): descrição`.
4. Cada branch entra na `main` por pull request, ligado à Issue com `Closes #n`.
5. Como não há segundo integrante, faço **autorrevisão** do diff com o checklist do PR. Ela não substitui a revisão por outra pessoa.
6. Depois do merge: atualizar a `main` local e apagar a branch.

| Branch | Exemplo de commit |
|---|---|
| `docs/requisitos` | `docs(requisitos): adiciona user stories e regras de negocio` |
| `docs/modelagem` | `docs(uml): adiciona casos de uso, classes e prototipo` |
| `feat/regras-de-negocio` | `feat(chamados): implementa regras de negocio e sla` |
| `feat/api` | `feat(api): adiciona persistencia sqlite e rotas rest` |
| `feat/interface` | `feat(ui): adiciona painel de chamados` |
| `docs/entrega` | `ci: executa typecheck e testes no github actions` |
