import { PRIORIDADES, STATUS, type Prioridade, type Status } from './Chamado';
import { ValidationError } from './errors';

export function texto(valor: unknown, campo: string, min: number, max: number): string {
  if (typeof valor !== 'string') {
    throw new ValidationError(`O campo "${campo}" é obrigatório.`);
  }
  const limpo = valor.trim();
  if (limpo.length < min || limpo.length > max) {
    throw new ValidationError(`O campo "${campo}" deve ter entre ${min} e ${max} caracteres.`);
  }
  return limpo;
}

function umDe<T extends string>(valor: unknown, opcoes: readonly T[], campo: string): T {
  const encontrado = opcoes.find((opcao) => opcao === valor);
  if (!encontrado) {
    throw new ValidationError(`O campo "${campo}" deve ser um destes: ${opcoes.join(', ')}.`);
  }
  return encontrado;
}

export const prioridadeValida = (valor: unknown): Prioridade => umDe(valor, PRIORIDADES, 'prioridade');
export const statusValido = (valor: unknown): Status => umDe(valor, STATUS, 'status');
