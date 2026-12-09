const { calcularSaldo } = require('../utils/transacoes');

describe('Testes de lógica de Transações (Receitas e Despesas) - EduFinance', () => {
  test('Deve retornar saldo 0 para uma lista vazia de transações (Valor Limite Inferior)', () => {
    expect(calcularSaldo([])).toBe(0);
  });

  test('Deve calcular corretamente o saldo misturando receitas e despesas (Particionamento Válido)', () => {
    const transacoes = [
      { id: '1', descricao: 'Mesada', valor: 200, tipo: 'receita' },
      { id: '2', descricao: 'Lanche', valor: 45.5, tipo: 'despesa' },
      { id: '3', descricao: 'Venda', valor: 50, tipo: 'receita' },
    ];

    expect(calcularSaldo(transacoes)).toBe(204.5);
  });

  test('Deve lançar erro se o cálculo receber um array válido (Particionamento Inválido)', () => {
    expect(() => calcularSaldo(null)).toThrow('A entrada deve ser um array válido de transações.');
  });

  test('Deve lançar erro se o tipo de transação for desconhecido (Particionamento Inválido)', () => {
    expect(() =>
      calcularSaldo([
        { id: '16', descricao: 'Teste', valor: 100, tipo: 'investimento' },
      ])
    ).toThrow('O tipo da transação deve ser receita ou despesa.');
  });
});
