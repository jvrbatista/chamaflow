# Protótipo (roteiro para o Figma)

## Estilo
Fundo `#F4F6FA` · cartões `#FFFFFF` com borda `#DBE1EA` e raio 10 · azul `#1D4ED8` · texto `#172033` · texto secundário `#5B667A` · alerta `#B91C1C` · fonte Inter · espaçamentos 8/12/16/24.

## Componentes
Botão (primário, secundário, perigo) · Selo (status, Alta, Média, Baixa, SLA estourado) · Indicador · Cartão de chamado (normal, atrasado) · Campo de formulário.

## Frames
1. **Painel — Desktop 1440 × 1024:** cabeçalho com "ChamaFlow" e "+ Novo chamado"; 4 indicadores em linha; filtros; lista de cartões com largura máxima de 912.
2. **Novo chamado:** painel escurecido e modal de 480 com Título, Descrição, Solicitante, Prioridade, Cancelar e Salvar.
3. **Editar chamado:** mesmo modal, preenchido.
4. **Iniciar atendimento:** diálogo com campo Responsável.
5. **Resolver:** diálogo com campo Solução. No MVP, os frames 4 e 5 usam o diálogo nativo do navegador.
6. **Painel — Mobile 390:** indicadores em 2 colunas e botões quebrando linha.

## Ações por status
| Status | Botões |
|---|---|
| Aberto | Iniciar atendimento, Editar, Excluir |
| Em andamento | Resolver, Editar |
| Resolvido | Fechar, Reabrir |
| Fechado | nenhum |

## Fluxo para o modo Prototype
Painel → Novo chamado → Salvar → Painel → Iniciar atendimento → Resolver → Fechar.
