import { useState, useEffect, useCallback, useRef } from 'react';
import { API_URL, headersAutenticados, obterToken } from './sessao';
import { dispararNotificacaoLocal, prepararNotificacoes } from './notificacoes';

// Controle compartilhado entre telas (Home e Alertas usam o mesmo hook):
// guarda o maior id de notificação que o app já "conhece" para só avisar
// no celular sobre alertas NOVOS, uma única vez.
let ultimoIdConhecido = null;
let tokenDoControle = null;

const INTERVALO_MS = 5000;

export function useAlertas() {
  const [notificacoes, setNotificacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const montado = useRef(true);

  const carregar = useCallback(async () => {
    const token = obterToken();
    if (!token) {
      setCarregando(false);
      return;
    }

    // Trocou de usuário (logout/login): recomeça o controle.
    if (tokenDoControle !== token) {
      tokenDoControle = token;
      ultimoIdConhecido = null;
    }

    try {
      const resposta = await fetch(`${API_URL}/notificacoes`, {
        headers: headersAutenticados(),
      });
      if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);

      const dados = await resposta.json();
      const lista = Array.isArray(dados) ? dados : [];

      if (ultimoIdConhecido === null) {
        // Primeira leitura da sessão: o que já existe não gera aviso no celular.
        ultimoIdConhecido = lista.reduce((m, n) => Math.max(m, n.idNotificacao), 0);
      } else {
        const novas = lista
          .filter((n) => n.idNotificacao > ultimoIdConhecido && !n.lida)
          .sort((a, b) => a.idNotificacao - b.idNotificacao);

        if (lista.length > 0) {
          ultimoIdConhecido = Math.max(
            ultimoIdConhecido,
            ...lista.map((n) => n.idNotificacao)
          );
        }

        novas.forEach((n) => {
          dispararNotificacaoLocal(`⚠️ ${n.titulo}`, n.descricao);
        });
      }

      if (montado.current) setNotificacoes(lista);
    } catch (erro) {
      console.log('Erro ao buscar notificações:', erro.message);
    } finally {
      if (montado.current) setCarregando(false);
    }
  }, []);

  useEffect(() => {
    montado.current = true;
    prepararNotificacoes(); // pede permissão logo no começo

    carregar();
    const intervalo = setInterval(carregar, INTERVALO_MS);

    return () => {
      montado.current = false;
      clearInterval(intervalo);
    };
  }, [carregar]);

  const marcarLida = useCallback(
    async (idNotificacao) => {
      // atualiza na hora na tela, depois confirma no servidor
      setNotificacoes((lista) =>
        lista.map((n) => (n.idNotificacao === idNotificacao ? { ...n, lida: true } : n))
      );
      try {
        await fetch(`${API_URL}/notificacoes/${idNotificacao}/lida`, {
          method: 'PUT',
          headers: headersAutenticados(),
        });
      } catch (e) {
        console.log('Erro ao marcar como lida:', e.message);
        carregar();
      }
    },
    [carregar]
  );

  const marcarTodasLidas = useCallback(async () => {
    setNotificacoes((lista) => lista.map((n) => ({ ...n, lida: true })));
    try {
      await fetch(`${API_URL}/notificacoes/lidas`, {
        method: 'PUT',
        headers: headersAutenticados(),
      });
    } catch (e) {
      console.log('Erro ao marcar todas como lidas:', e.message);
      carregar();
    }
  }, [carregar]);

  const naoLidas = notificacoes.filter((n) => !n.lida).length;

  return { notificacoes, carregando, naoLidas, marcarLida, marcarTodasLidas, recarregar: carregar };
}

export function tempoRelativo(dataHoraISO) {
  if (!dataHoraISO) return '';
  const t = new Date(dataHoraISO).getTime();
  if (Number.isNaN(t)) return '';

  const seg = Math.max(0, Math.floor((Date.now() - t) / 1000));
  if (seg < 60) return 'Agora';
  if (seg < 3600) return `Há ${Math.floor(seg / 60)} min`;
  if (seg < 86400) return `Há ${Math.floor(seg / 3600)} h`;

  const d = new Date(t);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm} às ${hh}:${mi}`;
}
