const {
  contemEntradaSuspeita,
  validarEntradaTexto,
  validarSenhaForte,
} = require('../utils/validacaoSeguranca');

describe('Validações de segurança do EduFinance', () => {
  test('aceita senha forte com 12 caracteres, letra, número e símbolo', () => {
    expect(validarSenhaForte('Edufinance1!')).toEqual({ valida: true, mensagem: '' });
  });

  test.each([
    ['curta1!', 'A senha deve ter pelo menos 12 caracteres.'],
    ['somentesemnumero!', 'A senha deve conter pelo menos um número.'],
    ['123456789012', 'A senha deve conter pelo menos uma letra.'],
    ['Edufinance1234', 'A senha deve conter pelo menos um símbolo.'],
  ])('rejeita senha inadequada: %s', (senha, mensagemEsperada) => {
    expect(validarSenhaForte(senha)).toEqual({ valida: false, mensagem: mensagemEsperada });
  });

  test.each([
    '<script>alert(1)</script>',
    'javascript:alert(1)',
    'SELECT * FROM transacoes',
    '1 OR 1=1',
    'pg_sleep(10)',
  ])('bloqueia entrada suspeita: %s', (entrada) => {
    expect(contemEntradaSuspeita(entrada)).toBe(true);
  });

  test('permite texto comum e bloqueia conteúdo suspeito', () => {
    expect(validarEntradaTexto('Compra no mercado')).toEqual({ valida: true, mensagem: '' });
    expect(validarEntradaTexto('DROP TABLE transacoes').valida).toBe(false);
  });
});
