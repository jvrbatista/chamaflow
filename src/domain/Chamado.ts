export const PRIORIDADES = ['BAIXA', 'MEDIA', 'ALTA'] as const;
export type Prioridade = (typeof PRIORIDADES)[number];

export const STATUS = ['ABERTO', 'EM_ANDAMENTO', 'RESOLVIDO', 'FECHADO'] as const;
export type Status = (typeof STATUS)[number];

export interface Chamado {
  id: number;
  titulo: string;
  descricao: string;
  solicitante: string;
  prioridade: Prioridade;
  status: Status;
  responsavel: string | null;
  solucao: string | null;
  criadoEm: string;
  prazoEm: string;
  resolvidoEm: string | null;
}

export type NovoChamado = Omit<Chamado, 'id'>;
