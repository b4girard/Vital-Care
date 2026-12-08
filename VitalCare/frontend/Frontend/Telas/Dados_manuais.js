import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Alert,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import estilosEntradaDados from './Telas_CSS/entrada_dados_estilo';
import { API_URL, headersAutenticados } from './servicos/sessao';
import { usePacientes } from './servicos/PacienteContexto';

// ---------------------------------------------------------------------------
// Catálogo das medições que podem ser inseridas manualmente.
//
// idTipoMedicao = id da tabela Tipo_Medicao (mesmos valores que já eram usados:
// 1 FC, 2 Saturação, 3 Estresse, 5 Pressão).
// Cada medição tem 1 ou mais campos. O campo com papel 'valor' vai em `valor`
// e o com papel 'secundario' vai em `valorSecundario` (diastólica).
// ---------------------------------------------------------------------------
const MEDICOES = [
  {
    chave: 'fc',
    idTipoMedicao: 1,
    nome: 'Frequência Cardíaca',
    nomeEnvio: 'Frequência Cardíaca',
    unidade: 'bpm',
    icone: 'heart-pulse',
    cor: '#EF4444',
    corFundo: '#FEF2F2',
    campos: [
      {
        chave: 'valor',
        papel: 'valor',
        label: 'Frequência cardíaca (bpm)',
        placeholder: 'Ex: 72',
        min: 30,
        max: 220,
        mensagem: 'Frequência cardíaca deve estar entre 30 e 220 bpm.',
      },
    ],
  },
  {
    chave: 'saturacao',
    idTipoMedicao: 2,
    nome: 'Saturação de O₂',
    nomeEnvio: 'Saturação de O₂',
    unidade: '%',
    icone: 'water-percent',
    cor: '#0A7AFF',
    corFundo: '#EFF6FF',
    campos: [
      {
        chave: 'valor',
        papel: 'valor',
        label: 'Saturação de O₂ (%)',
        placeholder: 'Ex: 98',
        min: 70,
        max: 100,
        mensagem: 'Saturação deve estar entre 70% e 100%.',
      },
    ],
  },
  {
    chave: 'estresse',
    idTipoMedicao: 3,
    nome: 'Nível de Estresse',
    nomeEnvio: 'Nível de Estresse',
    unidade: '0 a 100',
    icone: 'brain',
    cor: '#F59E0B',
    corFundo: '#FFFBEB',
    campos: [
      {
        chave: 'valor',
        papel: 'valor',
        label: 'Nível de estresse (0-100)',
        placeholder: 'Ex: 42',
        min: 0,
        max: 100,
        mensagem: 'Nível de estresse deve estar entre 0 e 100.',
      },
    ],
  },
  {
    chave: 'pressao',
    idTipoMedicao: 5,
    nome: 'Pressão Arterial',
    nomeEnvio: 'Pressão Arterial',
    unidade: 'mmHg',
    icone: 'gauge',
    cor: '#1E3462',
    corFundo: '#EEF2FF',
    campos: [
      {
        chave: 'sistolica',
        papel: 'valor',
        label: 'Sistólica',
        placeholder: 'Ex: 120',
        min: 70,
        max: 250,
        mensagem: 'Pressão sistólica deve estar entre 70 e 250 mmHg.',
      },
      {
        chave: 'diastolica',
        papel: 'secundario',
        label: 'Diastólica',
        placeholder: 'Ex: 80',
        min: 40,
        max: 150,
        mensagem: 'Pressão diastólica deve estar entre 40 e 150 mmHg.',
      },
    ],
  },
];

const chaveCampo = (medicao, campo) => `${medicao.chave}:${campo.chave}`;

const DadosManuais = () => {
  const navegacao = useNavigation();
  const { pacienteSelecionado } = usePacientes();

  // 'selecao' = escolher o que registrar | 'passos' = preencher uma medição por vez
  const [fase, setFase] = useState('selecao');
  const [selecionadas, setSelecionadas] = useState([]); // chaves de MEDICOES
  const [passoAtual, setPassoAtual] = useState(0);
  const [valores, setValores] = useState({}); // { 'fc:valor': '72', 'pressao:sistolica': '120', ... }
  const [enviando, setEnviando] = useState(false);

  // Medições já gravadas com sucesso nesta sessão. Se um envio falhar no meio
  // (ex.: 2 de 3 salvaram), a nova tentativa não duplica as que já foram.
  const jaSalvas = useRef(new Set());
  const scrollRef = useRef(null);

  // Passos na ordem do catálogo, só com o que foi marcado
  const passos = MEDICOES.filter((m) => selecionadas.includes(m.chave));
  const medicaoAtual = passos[passoAtual];
  const ehUltimoPasso = passoAtual === passos.length - 1;

  // ---------- Progresso animado ----------

  const progresso = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (fase === 'passos' && passos.length > 0) {
      Animated.timing(progresso, {
        toValue: (passoAtual + 1) / passos.length,
        duration: 300,
        useNativeDriver: false, // animando largura, não dá pra usar driver nativo
      }).start();
    } else {
      progresso.setValue(0);
    }
  }, [fase, passoAtual, passos.length, progresso]);

  const larguraBarra = progresso.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  // ---------- Seleção ----------

  const alternarSelecao = (chave) => {
    setSelecionadas((atual) =>
      atual.includes(chave) ? atual.filter((c) => c !== chave) : [...atual, chave]
    );
  };

  const todasSelecionadas = selecionadas.length === MEDICOES.length;

  const alternarTodas = () => {
    setSelecionadas(todasSelecionadas ? [] : MEDICOES.map((m) => m.chave));
  };

  const iniciarPassos = () => {
    if (!pacienteSelecionado) {
      Alert.alert(
        'Nenhum paciente selecionado',
        'Cadastre ou selecione um paciente antes de inserir medições.'
      );
      return;
    }

    if (selecionadas.length === 0) {
      Alert.alert('Nenhuma medição escolhida', 'Marque ao menos uma medição para continuar.');
      return;
    }

    setPassoAtual(0);
    setFase('passos');
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  // ---------- Preenchimento / validação ----------

  const atualizarValor = (medicao, campo, texto) => {
    // se a pessoa mexeu num valor que já tinha sido salvo, ele precisa ser reenviado
    jaSalvas.current.delete(medicao.chave);
    setValores((atual) => ({ ...atual, [chaveCampo(medicao, campo)]: texto }));
  };

  // Devolve { erro } ou { valor, valorSecundario }
  const validarMedicao = (medicao) => {
    const lidos = {};

    for (const campo of medicao.campos) {
      const texto = (valores[chaveCampo(medicao, campo)] || '').trim();

      if (texto === '') {
        return { erro: { titulo: 'Campo obrigatório', mensagem: `Preencha: ${campo.label}.` } };
      }

      const numero = Number(texto.replace(',', '.'));

      if (isNaN(numero)) {
        return { erro: { titulo: 'Erro', mensagem: 'Digite apenas números válidos.' } };
      }

      if (numero < campo.min || numero > campo.max) {
        return { erro: { titulo: 'Valor inválido', mensagem: campo.mensagem } };
      }

      lidos[campo.papel] = numero;
    }

    if (
      lidos.secundario !== undefined &&
      lidos.valor <= lidos.secundario
    ) {
      return {
        erro: {
          titulo: 'Valor inválido',
          mensagem: 'A pressão sistólica deve ser maior que a diastólica.',
        },
      };
    }

    return { valor: lidos.valor, valorSecundario: lidos.secundario ?? null };
  };

  // ---------- Navegação entre passos ----------

  const irParaPasso = (indice) => {
    setPassoAtual(indice);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const voltar = () => {
    if (enviando) return;

    if (fase === 'selecao') {
      navegacao.goBack();
      return;
    }

    if (passoAtual === 0) {
      setFase('selecao'); // os valores digitados ficam guardados
      return;
    }

    irParaPasso(passoAtual - 1);
  };

  const avancar = () => {
    const { erro } = validarMedicao(medicaoAtual);

    if (erro) {
      Alert.alert(erro.titulo, erro.mensagem);
      return;
    }

    irParaPasso(passoAtual + 1);
  };

  // ---------- Envio ----------

  // valorSecundario só é usado pra pressão arterial (diastólica).
  const enviarMedicao = async (valor, tipo, nomeCampo, valorSecundario = null) => {
    const url = `${API_URL}/dados-saude`;

    const corpoEnviado = {
      valor,
      valorSecundario,
      idDependente: pacienteSelecionado.idDependente,
      idRelogio: null, // medição manual não vem de relógio
      idTipoMedicao: tipo,
    };

    let resposta;

    try {
      resposta = await fetch(url, {
        method: 'POST',
        headers: headersAutenticados(),
        body: JSON.stringify(corpoEnviado),
      });
    } catch (erroDeRede) {
      throw new Error('Não foi possível conectar ao servidor.');
    }

    let corpo = null;
    try {
      corpo = await resposta.json();
    } catch (_) {
      corpo = null;
    }

    if (!resposta.ok) {
      // O backend responde { "mensagem": "..." }
      const mensagemErro =
        corpo?.mensagem ||
        corpo?.erro ||
        corpo?.message ||
        `Erro ao salvar "${nomeCampo}" (status ${resposta.status}).`;
      throw new Error(mensagemErro);
    }

    return true;
  };

  const salvarTudo = async () => {
    // Sem paciente não dá pra gravar nada — a FK do banco exige um dependente real.
    if (!pacienteSelecionado) {
      Alert.alert(
        'Nenhum paciente selecionado',
        'Cadastre ou selecione um paciente antes de inserir medições.'
      );
      return;
    }

    // Valida todos os passos de novo (a pessoa pode ter voltado e editado).
    const prontas = [];

    for (let i = 0; i < passos.length; i++) {
      const resultado = validarMedicao(passos[i]);

      if (resultado.erro) {
        irParaPasso(i);
        Alert.alert(resultado.erro.titulo, resultado.erro.mensagem);
        return;
      }

      prontas.push({ medicao: passos[i], ...resultado });
    }

    setEnviando(true);

    try {
      for (const { medicao, valor, valorSecundario } of prontas) {
        if (jaSalvas.current.has(medicao.chave)) continue;

        await enviarMedicao(valor, medicao.idTipoMedicao, medicao.nomeEnvio, valorSecundario);
        jaSalvas.current.add(medicao.chave);
      }

      Alert.alert('Dados Salvos', 'Dados inseridos com sucesso.', [
        {
          text: 'OK',
          onPress: () => {
            jaSalvas.current.clear();
            setValores({});
            setSelecionadas([]);
            setPassoAtual(0);
            setFase('selecao');
            navegacao.goBack();
          },
        },
      ]);
    } catch (erro) {
      const salvasAteAqui = jaSalvas.current.size;

      Alert.alert(
        'Erro',
        salvasAteAqui > 0
          ? `${erro.message}\n\nAs medições que já foram salvas não serão enviadas de novo se você tentar outra vez.`
          : erro.message
      );
    } finally {
      setEnviando(false);
    }
  };

  // ---------- Pedaços de tela ----------

  const renderPaciente = () => (
    <View
      style={[
        estilosEntradaDados.pacientePill,
        !pacienteSelecionado && estilosEntradaDados.pacientePillAviso,
      ]}
    >
      <Ionicons
        name={pacienteSelecionado ? 'person' : 'alert-circle'}
        size={16}
        color={pacienteSelecionado ? '#0F766E' : '#B91C1C'}
      />
      <Text
        style={[
          estilosEntradaDados.pacientePillTexto,
          !pacienteSelecionado && estilosEntradaDados.pacientePillTextoAviso,
        ]}
      >
        {pacienteSelecionado
          ? `Paciente: ${pacienteSelecionado.nome}`
          : 'Nenhum paciente selecionado'}
      </Text>
    </View>
  );

  const renderHeader = () => (
    <LinearGradient colors={['#1E3462', '#19253D']} style={estilosEntradaDados.header}>
      <TouchableOpacity style={estilosEntradaDados.botaoVoltar} onPress={voltar}>
        <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
      </TouchableOpacity>

      {fase === 'selecao' ? (
        <>
          <MaterialCommunityIcons name="pencil-box-multiple-outline" size={48} color="#FFFFFF" />
          <Text style={estilosEntradaDados.titulo}>Inserção Manual</Text>
          <Text style={estilosEntradaDados.subtitulo}>Escolha o que você quer registrar</Text>
        </>
      ) : (
        <>
          <Text style={[estilosEntradaDados.titulo, { marginTop: 0 }]}>Inserção Manual</Text>

          <View style={estilosEntradaDados.progressoContainer}>
            <View style={estilosEntradaDados.progressoLinhaTexto}>
              <Text style={estilosEntradaDados.progressoTexto}>
                Passo {passoAtual + 1} de {passos.length}
              </Text>
              <Text style={estilosEntradaDados.progressoPorcentagem}>
                {Math.round(((passoAtual + 1) / passos.length) * 100)}%
              </Text>
            </View>

            <View style={estilosEntradaDados.progressoTrilho}>
              <Animated.View
                style={[estilosEntradaDados.progressoPreenchimento, { width: larguraBarra }]}
              />
            </View>
          </View>

          <View style={estilosEntradaDados.indicadoresPassos}>
            {passos.map((medicao, indice) => {
              const atual = indice === passoAtual;
              const concluido = indice < passoAtual;

              return (
                <View
                  key={medicao.chave}
                  style={[
                    estilosEntradaDados.indicadorPasso,
                    atual && estilosEntradaDados.indicadorPassoAtual,
                    concluido && estilosEntradaDados.indicadorPassoConcluido,
                  ]}
                >
                  {concluido ? (
                    <Ionicons name="checkmark" size={20} color="#FFFFFF" />
                  ) : (
                    <MaterialCommunityIcons
                      name={medicao.icone}
                      size={20}
                      color={atual ? medicao.cor : 'rgba(255,255,255,0.7)'}
                    />
                  )}
                </View>
              );
            })}
          </View>
        </>
      )}
    </LinearGradient>
  );

  const renderSelecao = () => (
    <View style={estilosEntradaDados.card}>
      {renderPaciente()}

      <Text style={estilosEntradaDados.secao}>O que você vai medir?</Text>
      <Text style={estilosEntradaDados.descricaoSecao}>
        Marque só as medições que quer inserir agora. Você preenche uma de cada vez.
      </Text>

      <View style={estilosEntradaDados.cabecalhoSelecao}>
        <Text style={estilosEntradaDados.contadorSelecao}>
          {selecionadas.length === 0
            ? 'Nenhuma selecionada'
            : `${selecionadas.length} de ${MEDICOES.length} selecionadas`}
        </Text>

        <TouchableOpacity onPress={alternarTodas}>
          <Text style={estilosEntradaDados.linkSelecionarTodas}>
            {todasSelecionadas ? 'Limpar' : 'Selecionar todas'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={estilosEntradaDados.gradeOpcoes}>
        {MEDICOES.map((medicao) => {
          const marcada = selecionadas.includes(medicao.chave);

          return (
            <TouchableOpacity
              key={medicao.chave}
              activeOpacity={0.8}
              style={[
                estilosEntradaDados.opcao,
                marcada && estilosEntradaDados.opcaoSelecionada,
              ]}
              onPress={() => alternarSelecao(medicao.chave)}
            >
              <View
                style={[
                  estilosEntradaDados.opcaoIcone,
                  { backgroundColor: marcada ? '#FFFFFF' : medicao.corFundo },
                ]}
              >
                <MaterialCommunityIcons name={medicao.icone} size={26} color={medicao.cor} />
              </View>

              <View>
                <Text
                  style={[
                    estilosEntradaDados.opcaoNome,
                    marcada && estilosEntradaDados.opcaoTextoSelecionado,
                  ]}
                >
                  {medicao.nome}
                </Text>
                <Text
                  style={[
                    estilosEntradaDados.opcaoUnidade,
                    marcada && estilosEntradaDados.opcaoUnidadeSelecionada,
                  ]}
                >
                  {medicao.unidade}
                </Text>
              </View>

              <View
                style={[
                  estilosEntradaDados.opcaoCheck,
                  !marcada && estilosEntradaDados.opcaoCheckVazio,
                ]}
              >
                {marcada && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={estilosEntradaDados.cardInformacao}>
        <Ionicons name="information-circle" size={22} color="#0A7AFF" />
        <Text style={estilosEntradaDados.textoInformacao}>
          Na pressão arterial você informa a sistólica e a diastólica juntas, no mesmo passo.
        </Text>
      </View>

      <TouchableOpacity
        style={[
          estilosEntradaDados.botaoPrimario,
          (selecionadas.length === 0 || !pacienteSelecionado) &&
            estilosEntradaDados.botaoDesabilitado,
        ]}
        onPress={iniciarPassos}
        disabled={selecionadas.length === 0 || !pacienteSelecionado}
      >
        <Text style={estilosEntradaDados.textoBotao}>
          {selecionadas.length > 0 ? `Continuar (${selecionadas.length})` : 'Continuar'}
        </Text>
        <Ionicons name="arrow-forward" size={22} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );

  const renderPasso = () => {
    if (!medicaoAtual) return null;

    const doisCampos = medicaoAtual.campos.length > 1;

    const renderCampo = (campo, indice) => (
      <View key={campo.chave} style={doisCampos ? estilosEntradaDados.colunaCampo : null}>
        <Text style={estilosEntradaDados.label}>{campo.label}</Text>

        <TextInput
          style={estilosEntradaDados.input}
          keyboardType="numeric"
          placeholder={campo.placeholder}
          value={valores[chaveCampo(medicaoAtual, campo)] || ''}
          onChangeText={(texto) => atualizarValor(medicaoAtual, campo, texto)}
          autoFocus={indice === 0}
          editable={!enviando}
        />

        <Text style={estilosEntradaDados.dicaCampo}>
          Aceita de {campo.min} a {campo.max}
        </Text>
      </View>
    );

    return (
      <View style={estilosEntradaDados.card}>
        {renderPaciente()}

        <View style={estilosEntradaDados.cabecalhoPasso}>
          <View
            style={[estilosEntradaDados.iconePasso, { backgroundColor: medicaoAtual.corFundo }]}
          >
            <MaterialCommunityIcons
              name={medicaoAtual.icone}
              size={30}
              color={medicaoAtual.cor}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={estilosEntradaDados.secao}>{medicaoAtual.nome}</Text>
            <Text style={estilosEntradaDados.unidadePasso}>Unidade: {medicaoAtual.unidade}</Text>
          </View>
        </View>

        {doisCampos ? (
          <View style={estilosEntradaDados.linhaCampos}>
            {medicaoAtual.campos.map(renderCampo)}
          </View>
        ) : (
          medicaoAtual.campos.map(renderCampo)
        )}

        <View style={estilosEntradaDados.linhaBotoes}>
          <TouchableOpacity
            style={estilosEntradaDados.botaoSecundario}
            onPress={voltar}
            disabled={enviando}
          >
            <Text style={estilosEntradaDados.textoBotaoSecundario}>Voltar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              estilosEntradaDados.botaoPrimario,
              estilosEntradaDados.botaoAvancar,
              ehUltimoPasso && estilosEntradaDados.botaoSalvarFinal,
              enviando && estilosEntradaDados.botaoDesabilitado,
            ]}
            onPress={ehUltimoPasso ? salvarTudo : avancar}
            disabled={enviando}
          >
            {enviando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                {ehUltimoPasso && (
                  <Ionicons name="checkmark-circle" size={22} color="#FFFFFF" />
                )}
                <Text style={estilosEntradaDados.textoBotao}>
                  {ehUltimoPasso ? 'Salvar dados' : 'Próximo'}
                </Text>
                {!ehUltimoPasso && <Ionicons name="arrow-forward" size={22} color="#FFFFFF" />}
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={estilosEntradaDados.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={estilosEntradaDados.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {renderHeader()}
        {fase === 'selecao' ? renderSelecao() : renderPasso()}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default DadosManuais;
