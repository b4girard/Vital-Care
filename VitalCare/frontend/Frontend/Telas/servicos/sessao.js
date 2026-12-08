const IP_SERVIDOR = 'printers-straight-vienna-bradley.trycloudflare.com';

export const API_URL = `https://${IP_SERVIDOR}`;

let sessaoAtual = {
  token: null,
  responsavel: null, 
};

export function salvarSessao(token, responsavel) {
  sessaoAtual = { token, responsavel };
}

export function limparSessao() {
  sessaoAtual = { token: null, responsavel: null };
}

export function obterToken() {
  return sessaoAtual.token;
}

export function obterResponsavelLogado() {
  return sessaoAtual.responsavel;
}


export function atualizarResponsavelSessao(novosDados) {
  sessaoAtual = {
    ...sessaoAtual,
    responsavel: { ...sessaoAtual.responsavel, ...novosDados },
  };
}

export function estaLogado() {
  return !!sessaoAtual.token;
}


export function headersAutenticados(extra = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...extra,
  };

  if (sessaoAtual.token) {
    headers['Authorization'] = `Bearer ${sessaoAtual.token}`;
  }

  return headers;
}
