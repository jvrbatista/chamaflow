# Qualidade e testes

| Nível | Arquivo | Quantidade | O que valida |
|---|---|---|---|
| Unitário | `tests/chamadoService.test.ts` | 16 | RN01 a RN08, com repositório em memória e relógio controlado |
| Integração | `tests/api.test.ts` | 7 | Rotas, controller, service e SQLite em memória: CRUD, filtros, fluxo, códigos 400/404/409 e SQL como texto |

```bash
npm test
npm run test:coverage
npm run typecheck
```

## Outras estratégias
TypeScript estrito, validação das entradas, tratamento central de erros, autorrevisão em pull request e integração contínua (GitHub Actions).

## Por que testar
- **Confiabilidade:** uma regra como "não excluir chamado em atendimento" é verificada a cada execução.
- **Manutenção:** se uma refatoração quebrar uma regra coberta, o teste falha antes da entrega.
- **Evolução:** trocar o banco exige uma nova implementação do repository; os testes unitários continuam valendo e os de integração conferem a troca.
- **Documentação viva:** os nomes dos testes unitários citam as regras.

## Limites
Cobertura indica linhas executadas, não ausência de defeitos. Não há testes automatizados da interface, de carga ou de concorrência. A interface precisa de verificação manual.
