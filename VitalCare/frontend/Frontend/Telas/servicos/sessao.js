const IP_SERVIDOR = 'critical-earning-tommy-understood.trycloudflare.com';

export let API_URL = `https://${IP_SERVIDOR}`;

export function definirApiUrl(novaUrl) {
  let limpa = (novaUrl || '').trim().replace(/\/+$/, '');
  if (!limpa) return;
  if (!/^https?:\/\//i.test(limpa)) {
    limpa = `https://${limpa}`;
  }
  API_URL = limpa;
}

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
