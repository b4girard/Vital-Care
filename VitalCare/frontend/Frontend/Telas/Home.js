import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Pressable, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import CartaoReutilizavel from '../componentes/cartoes_reutilizaveis';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import estilosHome from './Telas_CSS/Home_estilo';
import { API_URL, headersAutenticados } from './servicos/sessao';
import { calcularIdade } from './servicos/data';
import { usePacientes } from './servicos/PacienteContexto';
import { useAlertas } from './servicos/alertas';

const SEM_DADO = '--';

const Home = () => {
  const navegacao = useNavigation();

  const {
    pacientes,
    pacienteSelecionado,
    idSelecionado,
    carregando,
    temPaciente,
    carregarPacientes,
    selecionarPaciente,
  } = usePacientes();

  // Mantém a checagem de alertas ativa (e dispara a notificação no celular)
  // enquanto o app está aberto na Home.
  const { naoLidas } = useAlertas();

  const [menuPacientesAberto, setMenuPacientesAberto] = useState(false);

  const [frequenciaCardiaca, setFrequenciaCardiaca] = useState(SEM_DADO);
  const [saturacaoOxigenio, setSaturacaoOxigenio] = useState(SEM_DADO);
  const [nivelEstresse, setNivelEstresse] = useState(SEM_DADO);
  const [passosHoje, setPassosHoje] = useState(SEM_DADO);
  const [pressaoArterial, setPressaoArterial] = useState(SEM_DADO);

  const zerarMedicoes = useCallback(() => {
    setFrequenciaCardiaca(SEM_DADO);
    setSaturacaoOxigenio(SEM_DADO);
    setNivelEstresse(SEM_DADO);
    setPassosHoje(SEM_DADO);
    setPressaoArterial(SEM_DADO);
  }, []);

  // Recarrega a lista sempre que a tela ganha foco (ex: voltando de AdicionarPaciente)
  useFocusEffect(
    useCallback(() => {
      carregarPacientes();
    }, [carregarPacientes])
  );

  const buscarDados = useCallback(async (idDependente) => {
    try {
      const resposta = await fetch(
        `${API_URL}/dados-saude?idDependente=${idDependente}`,
        { headers: headersAutenticados() }
      );

      if (!resposta.ok) {
        throw new Error(`HTTP ${resposta.status}`);
      }

      const dados = await resposta.json();
      const lista = Array.isArray(dados) ? dados : [];

      // Começa tudo zerado: paciente novo não tem medição nenhuma
      // e a tela precisa mostrar "--", não o valor do paciente anterior.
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
    // Sem paciente selecionado não existe o que buscar.
    if (!idSelecionado) {
      zerarMedicoes();
      return;
    }

    zerarMedicoes();
    buscarDados(idSelecionado);

    const intervalo = setInterval(() => {
      buscarDados(idSelecionado);
    }, 5000);

    return () => clearInterval(intervalo);
  }, [idSelecionado, buscarDados, zerarMedicoes]);

  const aoSelecionarPaciente = (idDependente) => {
    selecionarPaciente(idDependente);
    setMenuPacientesAberto(false);
  };

  const inicialDe = (nome) => (nome ? nome.trim().charAt(0).toUpperCase() : '?');

  const textoIdade = (dataNascimento) => {
    const idade = calcularIdade(dataNascimento);
    return idade !== null ? `${idade} anos` : 'Idade não informada';
  };

  // ---------- Estado vazio: nenhum paciente cadastrado ----------
  if (!carregando && !temPaciente) {
    return (
      <View style={estilosHome.container}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <LinearGradient
            colors={['#1e3462', '#19253d']}
            style={estilosHome.gradienteCabecalho}
          >
            <View style={estilosHome.topoCabecalho}>
              <Text style={estilosHome.tituloCabecalho}>VitalCare</Text>
            </View>

            <Text style={estilosHome.subtituloCabecalho}>
              Monitoramento Remoto
            </Text>
          </LinearGradient>

          <View style={[estilosHome.secao, { alignItems: 'center', paddingVertical: 40 }]}>
            <Ionicons name="people-outline" size={54} color="#9CA3AF" />

            <Text style={[estilosHome.tituloSecao, { marginTop: 16, textAlign: 'center' }]}>
              Nenhum paciente cadastrado
            </Text>

            <Text
              style={{
                color: '#6B7280',
                textAlign: 'center',
                marginTop: 8,
                marginBottom: 20,
                paddingHorizontal: 20,
              }}
            >
              Cadastre um paciente para começar a acompanhar os sinais vitais.
            </Text>

            <TouchableOpacity
              style={estilosHome.botaoAcaoRapida}
              onPress={() => navegacao.navigate('AdicionarPaciente')}
            >
              <Ionicons name="person-add" size={24} color="#0A7AFF" />
              <Text style={estilosHome.textoAcaoRapida}>Adicionar Paciente</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  // ---------- Carregando a lista ----------
  if (carregando && !pacienteSelecionado) {
    return (
      <View style={[estilosHome.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#1E3462" />
      </View>
    );
  }

  return (
    <View style={estilosHome.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={['#1e3462', '#19253d']}
          style={estilosHome.gradienteCabecalho}
        >
          <View style={estilosHome.topoCabecalho}>
            <Text style={estilosHome.tituloCabecalho}>VitalCare</Text>

            <TouchableOpacity
              accessibilityLabel="Abrir lista de pacientes"
              accessibilityRole="button"
              onPress={() => setMenuPacientesAberto((aberto) => !aberto)}
              style={estilosHome.botaoMenuPacientes}
            >
              <Ionicons
                name={menuPacientesAberto ? 'close' : 'menu'}
                size={28}
                color="#fff"
              />
            </TouchableOpacity>
          </View>

          <Text style={estilosHome.subtituloCabecalho}>Monitoramento Remoto</Text>

          {menuPacientesAberto && (
            <>
              <Pressable
                style={estilosHome.areaFecharMenu}
                onPress={() => setMenuPacientesAberto(false)}
              />

              <View style={estilosHome.menuPacientes}>
                <Text style={estilosHome.tituloMenuPacientes}>
                  Pacientes monitorados
                </Text>

                {pacientes.map((paciente) => {
                  const selecionado = paciente.idDependente === idSelecionado;

                  return (
                    <TouchableOpacity
                      key={paciente.idDependente}
                      onPress={() => aoSelecionarPaciente(paciente.idDependente)}
                      style={[
                        estilosHome.itemPaciente,
                        selecionado && estilosHome.itemPacienteSelecionado,
                      ]}
                    >
                      <View
                        style={[
                          estilosHome.avatarMenu,
                          selecionado && estilosHome.avatarMenuSelecionado,
                        ]}
                      >
                        <Text
                          style={[
                            estilosHome.inicialMenu,
                            selecionado && estilosHome.inicialMenuSelecionado,
                          ]}
                        >
                          {inicialDe(paciente.nome)}
                        </Text>
                      </View>

                      <View style={estilosHome.dadosItemPaciente}>
                        <Text style={estilosHome.nomeItemPaciente}>
                          {paciente.nome}
                        </Text>

                        <Text style={estilosHome.detalhesItemPaciente}>
                          {textoIdade(paciente.dataNascimento)}
                        </Text>
                      </View>

                      {selecionado && (
                        <Ionicons name="checkmark-circle" size={21} color="#00BFA5" />
                      )}
                    </TouchableOpacity>
                  );
                })}

                <TouchableOpacity
                  style={estilosHome.itemPaciente}
                  onPress={() => {
                    setMenuPacientesAberto(false);
                    navegacao.navigate('AdicionarPaciente');
                  }}
                >
                  <Ionicons name="add-circle-outline" size={22} color="#00BFA5" />
                  <Text style={[estilosHome.nomeItemPaciente, { marginLeft: 10 }]}>
                    Adicionar paciente
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          <View style={estilosHome.cartaoPerfil}>
            <View style={estilosHome.informacoesPerfil}>
              <View style={estilosHome.avatarPerfil}>
                <Text style={estilosHome.inicialPerfil}>
                  {inicialDe(pacienteSelecionado?.nome)}
                </Text>
              </View>

              <View>
                <Text style={estilosHome.nomePerfil}>
                  {pacienteSelecionado?.nome || 'Paciente'}
                </Text>

                <Text style={estilosHome.detalhesPerfil}>
                  {textoIdade(pacienteSelecionado?.dataNascimento)}
                </Text>
              </View>
            </View>
          </View>
        </LinearGradient>

        <View style={estilosHome.secao}>
          <Text style={estilosHome.tituloSecao}>Sinais Vitais</Text>

          <View style={estilosHome.linhaCartao}>
            <CartaoReutilizavel
              icone={<Ionicons name="heart" size={24} color="#EF4444" />}
              rotulo="Frequência Cardíaca"
              valor={String(frequenciaCardiaca)}
              unidade="bpm"
            />

            <CartaoReutilizavel
              icone={<Ionicons name="water" size={24} color="#0A7AFF" />}
              rotulo="Saturação de O₂"
              valor={String(saturacaoOxigenio)}
              unidade="%"
            />
          </View>

          <View style={estilosHome.linhaCartao}>
            <CartaoReutilizavel
              icone={<MaterialCommunityIcons name="brain" size={24} color="#8B5CF6" />}
              rotulo="Nível de Estresse"
              valor={String(nivelEstresse)}
              unidade="/100"
            />

            <CartaoReutilizavel
              icone={<FontAwesome5 name="walking" size={24} color="#22C55E" />}
              rotulo="Passos Hoje"
              valor={String(passosHoje)}
              unidade="passos"
              status="Meta: 10k"
              valorBarraDeProgresso={
                Number.isFinite(Number(passosHoje))
                  ? Math.min(Number(passosHoje) / 10000, 1)
                  : 0
              }
              corBarraDeProgresso="#22C55E"
            />
          </View>

          <View style={estilosHome.linhaCartao}>
            <CartaoReutilizavel
              icone={<MaterialCommunityIcons name="heart-pulse" size={24} color="#EF4444" />}
              rotulo="Pressão Arterial"
              valor={String(pressaoArterial)}
              unidade="mmHg"
            />
          </View>
        </View>

        <View style={estilosHome.secao}>
          <Text style={estilosHome.tituloSecao}>Ações Rápidas</Text>

          <View style={estilosHome.containerAcoesRapidas}>
            <TouchableOpacity
              style={estilosHome.botaoAcaoRapida}
              onPress={() => navegacao.navigate('Histórico')}
            >
              <Ionicons name="stats-chart" size={24} color="#0A7AFF" />
              <Text style={estilosHome.textoAcaoRapida}>Relatórios</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={estilosHome.botaoAcaoRapida}
              onPress={() => navegacao.navigate('Alertas')}
            >
              <Ionicons name="notifications" size={24} color="#EF4444" />
              <Text style={estilosHome.textoAcaoRapida}>
                Alertas{naoLidas > 0 ? ` (${naoLidas})` : ''}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={estilosHome.botaoAcaoRapida}
              onPress={() => navegacao.navigate('EntradaManualDeDados')}
            >
              <MaterialCommunityIcons
                name="pencil-box-multiple-outline"
                size={24}
                color="#0A7AFF"
              />
              <Text style={estilosHome.textoAcaoRapida}>
                Inserir dados manualmente
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={estilosHome.botaoAcaoRapida}
              onPress={() => navegacao.navigate('AdicionarPaciente')}
            >
              <Ionicons name="person-add" size={24} color="#0A7AFF" />
              <Text style={estilosHome.textoAcaoRapida}>Adicionar paciente</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default Home;