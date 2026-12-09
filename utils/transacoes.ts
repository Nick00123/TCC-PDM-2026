import type { Transacao } from '../types';

export type TransacaoParaSaldo = Pick<Transacao, 'valor' | 'tipo'>;

// Soma receitas e subtrai despesas. Retorna zero para uma lista vazia.
export function calcularSaldo(transacoes: TransacaoParaSaldo[] | null | undefined): number {
  if (!Array.isArray(transacoes)) {
    throw new TypeError('A entrada deve ser um array válido de transações.');
  }

  return transacoes.reduce((saldoAcumulado, transacaoAtual) => {
    if (!transacaoAtual || typeof transacaoAtual.valor !== 'number' || !Number.isFinite(transacaoAtual.valor)) {
      throw new TypeError('Cada transação deve ter um valor numérico válido.');
    }

    if (transacaoAtual.tipo === 'receita') {
      return saldoAcumulado + transacaoAtual.valor;
    }

    if (transacaoAtual.tipo === 'despesa') {
      return saldoAcumulado - transacaoAtual.valor;
    }

    throw new TypeError('O tipo da transação deve ser receita ou despesa.');
  }, 0);
}
