import type { Prioridade } from './Chamado';

/** Padrão Strategy: cada prioridade tem sua própria forma de calcular o prazo. */
export interface SlaStrategy {
  calcularPrazo(criadoEm: Date): Date;
}

const UMA_HORA_EM_MS = 60 * 60 * 1000;

export class SlaEmHorasCorridas implements SlaStrategy {
  constructor(private readonly horas: number) {}

  calcularPrazo(criadoEm: Date): Date {
    return new Date(criadoEm.getTime() + this.horas * UMA_HORA_EM_MS);
  }
}

export const SLA_POR_PRIORIDADE: Record<Prioridade, SlaStrategy> = {
  ALTA: new SlaEmHorasCorridas(4),
  MEDIA: new SlaEmHorasCorridas(24),
  BAIXA: new SlaEmHorasCorridas(72),
};
