import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Dimensions, ActivityIndicator, Alert, Share } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit';
import estilosHistorico from './Telas_CSS/historico_estilo';
import { API_URL, headersAutenticados } from './servicos/sessao';
import { usePacientes } from './servicos/PacienteContexto';

// idTipoMedicao = o mesmo id da tabela Tipo_Medicao do banco
const METRICAS = {
  'Frequência Cardíaca': { tipo: 1, unidade: 'bpm', cor: (o = 1) => `rgba(239, 68, 68, ${o})` },
  'Saturação O2': { tipo: 2, unidade: '%', cor: (o = 1) => `rgba(10, 122, 255, ${o})` },
  'Estresse': { tipo: 3, unidade: '/100', cor: (o = 1) => `rgba(139, 92, 246, ${o})` },
};

const PERIODOS = {
  Hoje: { api: 'dia', subtitulo: 'Hoje • média por hora' },
  Semana: { api: 'semana', subtitulo: 'Últimos 7 dias • média por dia' },
  'Mês': { api: 'mes', subtitulo: 'Últimos 30 dias • média por dia' },
};

// "08" -> "08h"   |   "2026-10-18" -> "18/10"
const rotuloDaChave = (chave, periodoApi) => {
  if (periodoApi === 'dia') return `${chave}h`;
  const [, mes, dia] = chave.split('-');
  return `${dia}/${mes}`;
};

const Historico = ({ navigation }) => {
  const { pacienteSelecionado, idSelecionado } = usePacientes();

  const [activeTimeFilter, setActiveTimeFilter] = useState('Hoje');
  const [activeMetricFilter, setActiveMetricFilter] = useState('Frequência Cardíaca');

  const [resposta, setResposta] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [exportando, setExportando] = useState(false);

  const exportarRelatorio = async () => {
    if (!idSelecionado || exportando) return;
    setExportando(true);
    try {
      const url =
        `${API_URL}/relatorios/ia` +
        `?idDependente=${idSelecionado}&tipo=${metrica.tipo}&periodo=${periodo.api}`;
      const r = await fetch(url, { headers: headersAutenticados() });
      const corpo = await r.json().catch(() => null);
      if (!r.ok) throw new Error(corpo?.mensagem || `HTTP ${r.status}`);

      const textoRelatorio = corpo?.relatorio || 'Relatório indisponível.';
      const textoHtml = textoRelatorio
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n/g, '<br/>');

      const dataHoje = new Date().toLocaleDateString('pt-BR');
      const subtituloPdf =
        periodo.api === 'dia'
          ? `Dia ${dataHoje} • média por hora`
          : periodo.subtitulo;

      const html = `
        <html>
          <body style="font-family: Arial, sans-serif; padding: 24px; color: #1F2937;">
            <h2 style="color: #1E3462; margin-bottom: 4px;">VitalCare - Relatório Médico</h2>
            <p style="color: #6B7280; margin-top: 0;">${activeMetricFilter} • ${subtituloPdf}</p>
            <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 16px 0;" />
            <div style="font-size: 14px; line-height: 1.6;">${textoHtml}</div>
          </body>
        </html>
      `;

      await Print.printAsync({ html });
    } catch (e) {
      Alert.alert('Erro ao exportar', e.message || 'Não foi possível gerar o relatório.');
    } finally {
      setExportando(false);
    }
  };

  const metrica = METRICAS[activeMetricFilter];
  const periodo = PERIODOS[activeTimeFilter];

  const buscar = useCallback(async (idDependente, tipo, periodoApi, cancelado) => {
    try {
      const url =
        `${API_URL}/dados-saude/historico` +
        `?idDependente=${idDependente}&tipo=${tipo}&periodo=${periodoApi}`;

      const r = await fetch(url, { headers: headersAutenticados() });
      const corpo = await r.json().catch(() => null);

      if (!r.ok) throw new Error(corpo?.mensagem || `HTTP ${r.status}`);
      if (cancelado.valor) return;

      setResposta(corpo);
      setErro(null);
    } catch (e) {
      if (cancelado.valor) return;
      console.log('Erro ao buscar histórico:', e.message);
      setErro('Não foi possível carregar o histórico.');
    } finally {
      if (!cancelado.valor) setCarregando(false);
    }
  }, []);

  useEffect(() => {
    setResposta(null);
    setErro(null);

    if (!idSelecionado) {
      setCarregando(false);
      return;
    }

    setCarregando(true);
    const cancelado = { valor: false }; // evita resposta antiga sobrescrever a nova
    buscar(idSelecionado, metrica.tipo, periodo.api, cancelado);

    // "Hoje" acompanha o relógio (chega dado de 5 em 5 s); semana/mês mudam pouco.
    const intervalo =
      periodo.api === 'dia'
        ? setInterval(() => buscar(idSelecionado, metrica.tipo, periodo.api, cancelado), 5000)
        : null;

    return () => {
      cancelado.valor = true;
      if (intervalo) clearInterval(intervalo);
    };
  }, [idSelecionado, metrica.tipo, periodo.api, buscar]);

  const pontos = resposta?.pontos ?? [];
  const temDados = pontos.length > 0;

  // Monta os dados do gráfico. Mostra só alguns rótulos para não amontoar o eixo X.
  const dadosGrafico = (() => {
    if (!temDados) return null;

    const passo = Math.ceil(pontos.length / 6);
    let labels = pontos.map((p, i) =>
      i % passo === 0 ? rotuloDaChave(p.chave, periodo.api) : ''
    );
    let valores = pontos.map((p) => p.media);

    // Com 1 ponto só o gráfico em curva quebra; repete o ponto para desenhar uma linha.
    if (valores.length === 1) {
      labels = [labels[0], ''];
      valores = [valores[0], valores[0]];
    }

    return {
      labels,
      datasets: [{ data: valores, color: metrica.cor, strokeWidth: 2 }],
    };
  })();

  const chartConfig = {
    backgroundGradientFrom: '#fff',
    backgroundGradientTo: '#fff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(119, 119, 119, ${opacity})`,
    strokeWidth: 2,
    propsForDots: { r: '4', strokeWidth: '2', stroke: '#fff' },
    fillShadowGradientFrom: metrica.cor(0.5),
    fillShadowGradientTo: metrica.cor(0),
  };

  const mostrar = (v) => (v === null || v === undefined ? '-' : String(v));

  return (
    <ScrollView style={estilosHistorico.container}>
      <View style={estilosHistorico.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={estilosHistorico.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={estilosHistorico.headerTitle}>Histórico e Gráficos</Text>
        <Text style={estilosHistorico.headerSubtitle}>
          {pacienteSelecionado?.nome || 'Nenhum paciente'} • Análise dos sinais vitais
        </Text>
      </View>

      <View style={estilosHistorico.content}>
        <View style={estilosHistorico.timeFiltersContainer}>
          {Object.keys(PERIODOS).map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[
                estilosHistorico.timeFilterButton,
                activeTimeFilter === filter && estilosHistorico.timeFilterButtonActive,
              ]}
              onPress={() => setActiveTimeFilter(filter)}
            >
              <Text
                style={[
                  estilosHistorico.timeFilterText,
                  activeTimeFilter === filter && estilosHistorico.timeFilterTextActive,
                ]}
              >
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={estilosHistorico.metricFiltersContainer}>
          {Object.keys(METRICAS).map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[
                estilosHistorico.metricFilterButton,
                activeMetricFilter === filter && { backgroundColor: METRICAS[filter].cor(1) },
              ]}
              onPress={() => setActiveMetricFilter(filter)}
            >
              <Text
                style={[
                  estilosHistorico.metricFilterText,
                  activeMetricFilter === filter && estilosHistorico.metricFilterTextActive,
                ]}
              >
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={estilosHistorico.chartContainer}>
          <View style={estilosHistorico.chartTitleContainer}>
            <View>
              <Text style={estilosHistorico.chartTitle}>
                {activeMetricFilter} ({metrica.unidade})
              </Text>
              <Text style={estilosHistorico.chartSubtitle}>{periodo.subtitulo}</Text>
            </View>
            <Ionicons name="calendar-outline" size={24} color="#777" style={estilosHistorico.chartDateIcon} />
          </View>

          {!idSelecionado && (
            <Text style={{ color: '#6B7280', textAlign: 'center', paddingVertical: 50 }}>
              Cadastre um paciente para ver o histórico.
            </Text>
          )}

          {idSelecionado && carregando && !resposta && (
            <ActivityIndicator size="large" color="#1E3462" style={{ paddingVertical: 70 }} />
          )}

          {idSelecionado && erro && !resposta && (
            <Text style={{ color: '#EF4444', textAlign: 'center', paddingVertical: 50 }}>{erro}</Text>
          )}

          {idSelecionado && resposta && !temDados && (
            <Text style={{ color: '#6B7280', textAlign: 'center', paddingVertical: 50, paddingHorizontal: 20 }}>
              Ainda não há medições neste período.
            </Text>
          )}

          {dadosGrafico && (
            <LineChart
              data={dadosGrafico}
              width={Dimensions.get('window').width - 60}
              height={220}
              chartConfig={chartConfig}
              bezier
              style={{ marginVertical: 8, borderRadius: 10 }}
            />
          )}
        </View>

        <View style={estilosHistorico.summaryContainer}>
          <View style={estilosHistorico.summaryCard}>
            <Text style={estilosHistorico.summaryTitle}>Média</Text>
            <Text style={estilosHistorico.summaryValue}>{mostrar(resposta?.media)}</Text>
            <Text style={estilosHistorico.summaryUnit}>{metrica.unidade}</Text>
          </View>
          <View style={estilosHistorico.summaryCard}>
            <Text style={estilosHistorico.summaryTitle}>Mínimo</Text>
            <Text style={estilosHistorico.summaryValue}>{mostrar(resposta?.minimo)}</Text>
            <Text style={estilosHistorico.summaryUnit}>{metrica.unidade}</Text>
          </View>
          <View style={estilosHistorico.summaryCard}>
            <Text style={estilosHistorico.summaryTitle}>Máximo</Text>
            <Text style={estilosHistorico.summaryValue}>{mostrar(resposta?.maximo)}</Text>
            <Text style={estilosHistorico.summaryUnit}>{metrica.unidade}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={estilosHistorico.exportButton}
          onPress={exportarRelatorio}
          disabled={exportando || !idSelecionado}
        >
          <Ionicons name="download-outline" size={20} color="#fff" />
          <Text style={estilosHistorico.exportButtonText}>
            {exportando ? 'Gerando Relatório com IA...' : 'Exportar Relatório Médico'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default Historico;
