import type { Status } from './Chamado';

/** Fonte única das transições permitidas (RN03). */
export const TRANSICOES: Record<Status, readonly Status[]> = {
  ABERTO: ['EM_ANDAMENTO'],
  EM_ANDAMENTO: ['RESOLVIDO'],
  RESOLVIDO: ['FECHADO', 'EM_ANDAMENTO'],
  FECHADO: [],
};

export function podeTransicionar(de: Status, para: Status): boolean {
  return TRANSICOES[de].includes(para);
}
