export type ResultadoValidacao = {
  valida: boolean;
  mensagem: string;
};

const LIMITE_MENSAGEM_SEGURA = 2000;

export function validarSenhaForte(senha: string): ResultadoValidacao {
  if (senha.length < 12) {
    return {
      valida: false,
      mensagem: 'A senha deve ter pelo menos 12 caracteres.',
    };
  }
  if (!/\p{L}/u.test(senha)) {
    return {
      valida: false,
      mensagem: 'A senha deve conter pelo menos uma letra.',
    };
  }
  if (!/\p{N}/u.test(senha)) {
    return {
      valida: false,
      mensagem: 'A senha deve conter pelo menos um número.',
    };
  }
  if (!/[^\p{L}\p{N}\s]/u.test(senha)) {
    return {
      valida: false,
      mensagem: 'A senha deve conter pelo menos um símbolo.',
    };
  }
  if (/[\u0000-\u001F\u007F]/u.test(senha)) {
    return {
      valida: false,
      mensagem: 'A senha contém caracteres não permitidos.',
    };
  }

  return { valida: true, mensagem: '' };
}

export function contemEntradaSuspeita(texto: string): boolean {
  if (/[\u0000]/u.test(texto)) return true;

  const padroesJavaScript = [
    /<\s*script\b/i,
    /<\/\s*script\s*>/i,
    /\bjavascript\s*:/i,
    /\bon[a-z]+\s*=/i,
    /\b(?:eval|function|settimeout|setinterval)\s*\(/i,
    /\b(?:document|window|globalthis)\s*\./i,
  ];
  if (padroesJavaScript.some((padrao) => padrao.test(texto))) return true;

  const padroesPostgres = [
    /\b(?:select\s+.+\s+from|insert\s+into|update\s+\w+\s+set|delete\s+from)\b/i,
    /\b(?:drop|truncate|alter)\s+(?:table|database|schema)\b/i,
    /\b(?:union\s+select|execute\s*\(|pg_sleep\s*\(|copy\s+\w+\s+from)\b/i,
    /\b(?:or|and)\s+['"]?\d+['"]?\s*=\s*['"]?\d+/i,
    /(?:--|\/\*|\*\/)/,
  ];

  return padroesPostgres.some((padrao) => padrao.test(texto));
}

export function validarEntradaTexto(
  texto: string,
  limiteMaximo = LIMITE_MENSAGEM_SEGURA
): ResultadoValidacao {
  const textoLimpo = texto.trim();
  if (!textoLimpo) {
    return { valida: false, mensagem: 'Informe um conteúdo válido.' };
  }
  if (textoLimpo.length > limiteMaximo) {
    return { valida: false, mensagem: 'O texto informado é muito longo.' };
  }
  if (contemEntradaSuspeita(textoLimpo)) {
    return { valida: false, mensagem: 'O conteúdo informado não é permitido.' };
  }
  return { valida: true, mensagem: '' };
}

export function validarEmail(email: string): ResultadoValidacao {
  const emailLimpo = email.trim();
  if (!emailLimpo || emailLimpo.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo)) {
    return { valida: false, mensagem: 'Informe um e-mail válido.' };
  }
  return { valida: true, mensagem: '' };
}
