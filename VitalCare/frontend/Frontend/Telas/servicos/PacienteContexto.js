import React, { createContext, useContext, useState, useCallback } from 'react';
import { API_URL, headersAutenticados } from './sessao';


const PacienteContexto = createContext(null);

export function ProvedorPacientes({ children }) {

  const [pacientes, setPacientes] = useState([]);
  const [idSelecionado, setIdSelecionado] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  const carregarPacientes = useCallback(async () => {
    setCarregando(true);
    setErro(null);

    try {
      const resposta = await fetch(`${API_URL}/dependentes`, {
        headers: headersAutenticados(),
      });

      if (!resposta.ok) {
        throw new Error(`HTTP ${resposta.status}`);
      }

      const dados = await resposta.json();
      const lista = Array.isArray(dados) ? dados : [];

      setPacientes(lista);

    
      setIdSelecionado((atual) => {
        if (lista.length === 0) return null;
        const aindaExiste = lista.some((p) => p.idDependente === atual);
        return aindaExiste ? atual : lista[0].idDependente;
      });

      return lista;
    } catch (e) {
      console.log('Erro ao carregar pacientes:', e.message);
      setErro('Não foi possível carregar seus pacientes.');
      return [];
    } finally {
      setCarregando(false);
    }
  }, []);

  const selecionarPaciente = useCallback((idDependente) => {
    setIdSelecionado(idDependente);
  }, []);

  const limparPacientes = useCallback(() => {
    setPacientes([]);
    setIdSelecionado(null);
    setErro(null);
    setCarregando(false);
  }, []);

  const pacienteSelecionado =
    pacientes.find((p) => p.idDependente === idSelecionado) || null;

  return (
    <PacienteContexto.Provider
      value={{
        pacientes,
        pacienteSelecionado,
        idSelecionado,
        carregando,
        erro,
        temPaciente: pacientes.length > 0,
        carregarPacientes,
        selecionarPaciente,
        limparPacientes,
      }}
    >
      {children}
    </PacienteContexto.Provider>
  );
}

export function usePacientes() {
  const contexto = useContext(PacienteContexto);

  if (!contexto) {
    throw new Error('usePacientes precisa estar dentro de <ProvedorPacientes>.');
  }

  return contexto;
}