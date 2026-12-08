import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import estilosSaude from './Telas_CSS/Saude_estilo';
import { API_URL, headersAutenticados } from './servicos/sessao';
import { usePacientes } from './servicos/PacienteContexto';

const SEM_DADO = '--';

const ehNumero = (v) => v !== SEM_DADO && v !== null && v !== '' && Number.isFinite(Number(v));
const comoNumero = (v) => (ehNumero(v) ? Number(v) : null);

const DadosSaude = () => {
  const navigation = useNavigation();
  const rota = useRoute();

  const { pacienteSelecionado, idSelecionado, selecionarPaciente, temPaciente } = usePacientes();

  // Perfil navega passando params: { id_dependente }. Se veio, sincroniza a seleção.
  const idViaParametro = rota.params?.id_dependente ?? null;

  useEffect(() => {
    if (idViaParametro && idViaParametro !== idSelecionado) {
      selecionarPaciente(idViaParametro);
    }
  }, [idViaParametro, idSelecionado, selecionarPaciente]);

  const idAtivo = idViaParametro || idSelecionado;

  const [frequenciaCardiaca, setFrequenciaCardiaca] = useState(SEM_DADO);
  const [saturacaoOxigenio, setSaturacaoOxigenio] = useState(SEM_DADO);
  const [nivelEstresse, setNivelEstresse] = useState(SEM_DADO);
  const [passosHoje, setPassosHoje] = useState(SEM_DADO);
  const [pressaoArterial, setPressaoArterial] = useState(SEM_DADO);

    const zerar = useCallback(() => {
    setFrequenciaCardiaca(SEM_DADO);
    setSaturacaoOxigenio(SEM_DADO);
    setNivelEstresse(SEM_DADO);
    setPassosHoje(SEM_DADO);
    setPressaoArterial(SEM_DADO);
  }, []);

  const buscarDados = useCallback(async (idDependente) => {
    try {
      const resposta = await fetch(
        `${API_URL}/dados-saude?idDependente=${idDependente}`,
        { headers: headersAutenticados() }
      );

      if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);

      const dados = await resposta.json();
      const lista = Array.isArray(dados) ? dados : [];

            let fc = SEM_DADO;
      let sat = SEM_DADO;
      let est = SEM_DADO;
      let passos = SEM_DADO;
      let pressao = SEM_DADO;

      lista.forEach((item) => {
        if (item.idTipoMedicao === 1) fc = item.valor;
        if (item.idTipoMedicao === 2) sat = item.valor;
        if (item.idTipoMedicao === 3) est = item.valor;
        if (item.idTipoMedicao === 4) passos = item.valor;
        if (item.idTipoMedicao === 5) {
          pressao =
            item.valorSecundario != null
              ? `${item.valor}/${item.valorSecundario}`
              : String(item.valor);
        }
      });

      setFrequenciaCardiaca(fc);
      setSaturacaoOxigenio(sat);
      setNivelEstresse(est);
      setPassosHoje(passos);
      setPressaoArterial(pressao);
    } catch (erro) {
      console.log('Erro ao buscar:', erro.message);
    }
  }, []);

  useEffect(() => {
    if (!idAtivo) {
      zerar();
      return;
    }

    zerar();
    buscarDados(idAtivo);

    const intervalo = setInterval(() => buscarDados(idAtivo), 5000);
    return () => clearInterval(intervalo);
  }, [idAtivo, buscarDados, zerar]);

  // Sem dado ainda -> status neutro em cinza, e não "Alta"/vermelho por engano.
  const getStatusFrequencia = (valor) => {
    const fc = comoNumero(valor);
    if (fc === null) return { text: 'Sem dados', color: '#9CA3AF' };
    if (fc >= 60 && fc <= 100) return { text: 'Normal', color: '#22C55E' };
    if (fc < 60) return { text: 'Baixa', color: '#F59E0B' };
    return { text: 'Alta', color: '#EF4444' };
  };

  const getStatusSaturacao = (valor) => {
    const sao2 = comoNumero(valor);
    if (sao2 === null) return { text: 'Sem dados', color: '#9CA3AF' };
    if (sao2 >= 95) return { text: 'Excelente', color: '#22C55E' };
    return { text: 'Baixa', color: '#EF4444' };
  };

  const getStatusEstresse = (valor) => {
    const estresse = comoNumero(valor);
    if (estresse === null) return { text: 'Sem dados', color: '#9CA3AF' };
    if (estresse <= 30) return { text: 'Baixo', color: '#22C55E' };
    if (estresse <= 70) return { text: 'Moderado', color: '#F59E0B' };
    return { text: 'Alto', color: '#EF4444' };
  };

  const statusFC = getStatusFrequencia(frequenciaCardiaca);
  const statusO2 = getStatusSaturacao(saturacaoOxigenio);
  const statusEstresse = getStatusEstresse(nivelEstresse);

  // Larguras de barra: se não há número, a barra fica em 0% em vez de "NaN%"
  const larguraFC = (() => {
    const fc = comoNumero(frequenciaCardiaca);
    if (fc === null) return 0;
    return Math.min(100, Math.max(0, ((fc - 60) / 40) * 100));
  })();

  const larguraO2 = (() => {
    const sat = comoNumero(saturacaoOxigenio);
    if (sat === null) return 0;
    return Math.min(100, Math.max(0, ((sat - 95) / 5) * 100));
  })();

  const passosNumero = comoNumero(passosHoje) ?? 0;
  const progressoPassos = Math.min(passosNumero / 10000, 1);

  return (
    <View style={estilosSaude.container}>
      <View style={estilosSaude.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={estilosSaude.backButton}>
          <Ionicons name="arrow-back" size={24} color="#00bfa5" />
        </TouchableOpacity>
        <View>
          <Text style={estilosSaude.headerTitle}>Monitoramento em Tempo Real</Text>
          <Text style={estilosSaude.headerSubtitle}>
            {pacienteSelecionado?.nome || 'Nenhum paciente'} • Atualização contínua
          </Text>
        </View>
      </View>

      {!temPaciente && (
        <View style={{ alignItems: 'center', padding: 30 }}>
          <Ionicons name="people-outline" size={48} color="#9CA3AF" />
          <Text style={{ color: '#6B7280', textAlign: 'center', marginTop: 12 }}>
            Cadastre um paciente no Perfil para começar a ver os dados aqui.
          </Text>
        </View>
      )}

      {temPaciente && (
        <ScrollView contentContainerStyle={estilosSaude.scrollViewContent}>

          <View style={estilosSaude.card}>
            <View style={estilosSaude.cardHeader}>
              <View style={[estilosSaude.iconContainer, { backgroundColor: '#FEE2E2' }]}>
                <Ionicons name="heart-outline" size={24} color="#EF4444" />
              </View>
              <View>
                <Text style={estilosSaude.cardTitle}>Frequência Cardíaca</Text>
                <Text style={estilosSaude.cardSubtitle}>Agora</Text>
              </View>
            </View>

            <Text style={estilosSaude.mainValue}>
              {frequenciaCardiaca} <Text style={estilosSaude.unit}>bpm</Text>
            </Text>

            <View style={estilosSaude.progressBarContainer}>
              <View style={estilosSaude.progressBarBackground}>
                <View
                  style={[
                    estilosSaude.progressBarFill,
                    { width: `${larguraFC}%`, backgroundColor: statusFC.color },
                  ]}
                />
              </View>
            </View>

            <View style={estilosSaude.minMaxContainer}>
              <Text style={estilosSaude.minMaxText}>Mínimo: 60</Text>
              <Text
                style={[
                  estilosSaude.statusBadge,
                  { backgroundColor: statusFC.color, color: '#fff' },
                ]}
              >
                {statusFC.text}
              </Text>
              <Text style={estilosSaude.minMaxText}>Máximo: 100</Text>
            </View>
          </View>

          <View style={estilosSaude.card}>
            <View style={estilosSaude.cardHeader}>
              <View style={[estilosSaude.iconContainer, { backgroundColor: '#DBEAFE' }]}>
                <Ionicons name="water-outline" size={24} color="#0A7AFF" />
              </View>
              <View>
                <Text style={estilosSaude.cardTitle}>Saturação de Oxigênio</Text>
                <Text style={estilosSaude.cardSubtitle}>Agora</Text>
              </View>
            </View>

            <Text style={estilosSaude.mainValue}>
              {saturacaoOxigenio} <Text style={estilosSaude.unit}>%</Text>
            </Text>

            <View style={estilosSaude.progressBarContainer}>
              <View style={estilosSaude.progressBarBackground}>
                <View
                  style={[
                    estilosSaude.progressBarFill,
                    { width: `${larguraO2}%`, backgroundColor: statusO2.color },
                  ]}
                />
              </View>
            </View>

            <View style={estilosSaude.minMaxContainer}>
              <Text style={estilosSaude.minMaxText}>Nível Mínimo Saudável</Text>
              <Text
                style={[
                  estilosSaude.statusBadge,
                  { backgroundColor: statusO2.color, color: '#fff' },
                ]}
              >
                {statusO2.text}
              </Text>
              <Text style={estilosSaude.minMaxText}>95%</Text>
            </View>
          </View>

          <View style={estilosSaude.card}>
            <View style={estilosSaude.cardHeader}>
              <View style={[estilosSaude.iconContainer, { backgroundColor: '#EDE9FE' }]}>
                <MaterialCommunityIcons name="brain" size={24} color="#8B5CF6" />
              </View>
              <View>
                <Text style={estilosSaude.cardTitle}>Nível de Estresse</Text>
                <Text style={estilosSaude.cardSubtitle}>Agora</Text>
              </View>
            </View>

            <Text style={estilosSaude.mainValue}>
              {nivelEstresse} <Text style={estilosSaude.unit}>/100</Text>
            </Text>

            <View style={estilosSaude.stressProgressBarContainer}>
              <View style={[estilosSaude.stressProgressBarSegment, { backgroundColor: '#22C55E', flex: 0.3 }]} />
              <View style={[estilosSaude.stressProgressBarSegment, { backgroundColor: '#F59E0B', flex: 0.4 }]} />
              <View style={[estilosSaude.stressProgressBarSegment, { backgroundColor: '#EF4444', flex: 0.3 }]} />
            </View>

            <View style={estilosSaude.minMaxContainer}>
              <Text style={estilosSaude.minMaxText}>Baixo</Text>
              <Text style={estilosSaude.minMaxText}>Moderado</Text>
              <Text style={estilosSaude.minMaxText}>Alto</Text>
            </View>

            <View
              style={[
                estilosSaude.statusBadge,
                {
                  backgroundColor: statusEstresse.color,
                  alignSelf: 'center',
                  marginTop: 10,
                },
              ]}
            >
              <Text style={estilosSaude.statusBadgeText}>{statusEstresse.text}</Text>
            </View>
          </View>

                    <View style={estilosSaude.card}>
            <View style={estilosSaude.cardHeader}>
              <View style={[estilosSaude.iconContainer, { backgroundColor: '#FEE2E2' }]}>
                <MaterialCommunityIcons name="heart-pulse" size={24} color="#EF4444" />
              </View>
              <View>
                <Text style={estilosSaude.cardTitle}>Pressão Arterial</Text>
                <Text style={estilosSaude.cardSubtitle}>Agora</Text>
              </View>
            </View>

            <Text style={estilosSaude.mainValue}>
              {pressaoArterial} <Text style={estilosSaude.unit}>mmHg</Text>
            </Text>
          </View>

          <View style={estilosSaude.card}>
            <View style={estilosSaude.cardHeader}>
              <View style={[estilosSaude.iconContainer, { backgroundColor: '#D1FAE5' }]}>
                <MaterialCommunityIcons name="run" size={24} color="#22C55E" />
              </View>
              <View>
                <Text style={estilosSaude.cardTitle}>Atividade Física</Text>
                <Text style={estilosSaude.cardSubtitle}>Hoje</Text>
              </View>
            </View>

            <Text style={estilosSaude.mainValue}>
              {passosHoje} <Text style={estilosSaude.unit}>passos</Text>
            </Text>

            <Text style={estilosSaude.goalText}>
              Meta: 10 000 passos ({Math.round(progressoPassos * 100)}%)
            </Text>

            <View style={estilosSaude.progressBarContainer}>
              <View style={estilosSaude.progressBarBackground}>
                <View
                  style={[
                    estilosSaude.progressBarFill,
                    { width: `${progressoPassos * 100}%`, backgroundColor: '#22C55E' },
                  ]}
                />
              </View>
            </View>
          </View>

        </ScrollView>
      )}
    </View>
  );
};

export default DadosSaude;