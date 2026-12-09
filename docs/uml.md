# Diagramas UML

## Casos de uso
O Mermaid não tem um tipo nativo de caso de uso; o diagrama abaixo o representa com um fluxograma. Os atores são papéis de negócio: o MVP **não** tem login que os diferencie.

```mermaid
flowchart LR
  S["👤 Solicitante"]
  A["👤 Atendente"]
  subgraph ChamaFlow
    UC1(["Abrir chamado"])
    UC2(["Consultar e filtrar chamados"])
    UC3(["Editar chamado"])
    UC4(["Excluir chamado"])
    UC5(["Iniciar ou reabrir atendimento"])
    UC6(["Resolver chamado"])
    UC7(["Fechar chamado"])
    UC8(["Acompanhar SLA"])
  end
  S --- UC1
  S --- UC2
  A --- UC1
  A --- UC2
  A --- UC3
  A --- UC4
  A --- UC5
  A --- UC6
  A --- UC7
  A --- UC8
```

## Classes

```mermaid
classDiagram
  direction LR
  class ChamadoController {
    +listar(req, res)
    +obter(req, res)
    +abrir(req, res)
    +editar(req, res)
    +mudarStatus(req, res)
    +excluir(req, res)
  }
  class ChamadoService {
    +abrir(entrada)
    +listar(filtro)
    +obter(id)
    +editar(id, entrada)
    +mudarStatus(id, entrada)
    +excluir(id)
  }
  class ChamadoRepository {
    <<interface>>
    +criar(dados)
    +listar(filtro)
    +buscarPorId(id)
    +atualizar(chamado)
    +excluir(id)
  }
  class SqliteChamadoRepository
  class InMemoryChamadoRepository
  class SlaStrategy {
    <<interface>>
    +calcularPrazo(criadoEm) Date
  }
  class SlaEmHorasCorridas {
    -horas: number
    +calcularPrazo(criadoEm) Date
  }
  class Chamado {
    <<interface>>
    +id: number
    +titulo: string
    +descricao: string
    +solicitante: string
    +prioridade: Prioridade
    +status: Status
    +responsavel: string
    +solucao: string
    +criadoEm: string
    +prazoEm: string
    +resolvidoEm: string
  }
  ChamadoController --> ChamadoService : usa
  ChamadoService --> ChamadoRepository : depende
  ChamadoRepository <|.. SqliteChamadoRepository
  ChamadoRepository <|.. InMemoryChamadoRepository
  ChamadoService ..> SlaStrategy : usa
  SlaStrategy <|.. SlaEmHorasCorridas
  ChamadoRepository ..> Chamado : persiste
```

## Estados do chamado (complementar)

```mermaid
stateDiagram-v2
  [*] --> ABERTO
  ABERTO --> EM_ANDAMENTO : informar responsável
  EM_ANDAMENTO --> RESOLVIDO : registrar solução
  RESOLVIDO --> EM_ANDAMENTO : reabrir
  RESOLVIDO --> FECHADO : fechar
  FECHADO --> [*]
```
