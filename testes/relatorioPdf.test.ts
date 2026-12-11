import { criarHtmlRelatorioPdf } from '../utils/relatorioPdf';

jest.mock('react-native', () => ({ Image: {} }));

describe('Relatório PDF', () => {
  test('gera HTML sem depender da logo quando ela não está disponível', () => {
    const html = criarHtmlRelatorioPdf({
      email: 'teste@exemplo.com',
      transacoes: [],
      metas: [],
      logoDataUrl: '',
      dataGeracao: new Date('2026-12-09T12:00:00'),
    });

    expect(html).toContain('Relatório Financeiro');
    expect(html).not.toContain('<img class="logo"');
  });
});
