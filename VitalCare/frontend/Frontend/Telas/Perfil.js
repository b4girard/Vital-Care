import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import estilosPerfil from './Telas_CSS/Perfil_estilo';
import { API_URL, headersAutenticados, obterResponsavelLogado, limparSessao } from './servicos/sessao';
import { isoParaBR, calcularIdade } from './servicos/data';
import { usePacientes } from './servicos/PacienteContexto';

// A URL do servidor agora vive só em servicos/sessao.js — não precisa mais
// copiar/colar em cada tela quando o túnel do Cloudflare mudar.

// Linha de dado pessoal com ícone dentro de um círculo colorido
const LinhaInfo = ({ icone: Icone, nomeIcone, corIcone, corFundo, label, valor, semSeparador }) => (
  <View>
    <View style={estilosPerfil.linha}>
      <View style={[estilosPerfil.iconeLinha, { backgroundColor: corFundo }]}>
        <Icone name={nomeIcone} size={18} color={corIcone} />
      </View>

      <View style={estilosPerfil.info}>
        <Text style={estilosPerfil.label}>{label}</Text>
        <Text style={estilosPerfil.valor}>{valor}</Text>
      </View>
    </View>

    {!semSeparador && <View style={estilosPerfil.separadorLinha} />}
  </View>
);

const Perfil = () => {
  const navigation = useNavigation();

  const responsavelLogado = obterResponsavelLogado();

  const [cuidador, setCuidador] = useState({
    nome: responsavelLogado?.nome || '',
    tipo: responsavelLogado?.tipo || '',
    email: responsavelLogado?.email || '',
    telefone: responsavelLogado?.telefone || '',
    nascimento: isoParaBR(responsavelLogado?.dataNascimento),
  });

  const abrirEdicaoDePerfil = () => {
    navigation.navigate('EditarPerfil', {
      cuidadorAtual: cuidador,
      aoSalvar: (dadosAtualizados) => setCuidador(dadosAtualizados),
    });
  };

  const fazerLogout = () => {
    Alert.alert(
      'Sair da conta',
      'Tem certeza que deseja sair?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: () => {
            limparSessao();
            limparPacientes();
            navigation.getParent('RootStack')?.reset({
              index: 0,
              routes: [{ name: 'Auth' }],
            });
          },
        },
      ]
    );
  };

    const {
    pacientes,
    carregando: carregandoPacientes,
    erro: erroPacientes,
    carregarPacientes,
    limparPacientes,
  } = usePacientes();

  useFocusEffect(
    useCallback(() => {
      carregarPacientes();
    }, [carregarPacientes])
  );

  return (
    <View style={estilosPerfil.container}>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >

        <LinearGradient
          colors={['#1E3462', '#19253D']}
          style={estilosPerfil.headerGradiente}
        >
          <View style={estilosPerfil.header}>
            <TouchableOpacity
              style={estilosPerfil.botaoIconeHeader}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
            </TouchableOpacity>

            <Text style={estilosPerfil.titulo}>Meu Perfil</Text>

            <TouchableOpacity style={estilosPerfil.botaoIconeHeader} onPress={abrirEdicaoDePerfil}>
              <Ionicons name="create-outline" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <View style={estilosPerfil.topoPerfil}>
          <View style={estilosPerfil.avatarAnel}>
            <View style={estilosPerfil.avatar}>
              <Ionicons name="person" size={44} color="#FFFFFF" />
            </View>
          </View>

          <Text style={estilosPerfil.nome}>{cuidador.nome}</Text>
          <Text style={estilosPerfil.tipo}>{cuidador.tipo}</Text>

          <View style={estilosPerfil.cardResumo}>
            <MaterialCommunityIcons name="heart-pulse" size={22} color="#00BFA5" />
            <Text style={estilosPerfil.textoResumo}>
              Monitorando {pacientes.length}{' '}
              {pacientes.length === 1 ? 'paciente' : 'pacientes'}
            </Text>
          </View>
        </View>

        {/* Dados Pessoais */}
        <View style={estilosPerfil.card}>
          <Text style={estilosPerfil.tituloCard}>Dados Pessoais</Text>

          <LinhaInfo
            icone={Ionicons}
            nomeIcone="person-outline"
            corIcone="#1E3462"
            corFundo="#EEF2FF"
            label="Nome"
            valor={cuidador.nome}
          />

          <LinhaInfo
            icone={Ionicons}
            nomeIcone="mail-outline"
            corIcone="#0A7AFF"
            corFundo="#EFF6FF"
            label="Email"
            valor={cuidador.email}
          />

          <LinhaInfo
            icone={Ionicons}
            nomeIcone="call-outline"
            corIcone="#22C55E"
            corFundo="#F0FDF4"
            label="Telefone"
            valor={cuidador.telefone}
          />

          <LinhaInfo
            icone={Ionicons}
            nomeIcone="calendar-outline"
            corIcone="#F59E0B"
            corFundo="#FFFBEB"
            label="Data de nascimento"
            valor={cuidador.nascimento}
            semSeparador
          />

          <TouchableOpacity style={estilosPerfil.botaoEditar} onPress={abrirEdicaoDePerfil}>
            <Ionicons name="create-outline" size={18} color="#FFFFFF" />
            <Text style={estilosPerfil.textoBotao}>Editar Perfil</Text>
          </TouchableOpacity>
        </View>

        {/* Pacientes Monitorados */}
        <View style={estilosPerfil.card}>
          <View style={estilosPerfil.cabecalhoLista}>
            <Text style={estilosPerfil.tituloCard}>Pacientes Monitorados</Text>
            <Text style={estilosPerfil.quantidade}>{pacientes.length}</Text>
          </View>

          {carregandoPacientes && (
            <View style={estilosPerfil.estadoLista}>
              <ActivityIndicator color="#1E3462" />
            </View>
          )}

          {!carregandoPacientes && erroPacientes && (
            <View style={estilosPerfil.estadoLista}>
              <Ionicons name="cloud-offline-outline" size={30} color="#EF4444" />
              <Text style={estilosPerfil.textoErro}>{erroPacientes}</Text>

              <TouchableOpacity
                style={estilosPerfil.botaoTentarNovamente}
                onPress={carregarPacientes}
              >
                <Text style={estilosPerfil.textoTentarNovamente}>Tentar novamente</Text>
              </TouchableOpacity>
            </View>
          )}

          {!carregandoPacientes && !erroPacientes && pacientes.length === 0 && (
            <View style={estilosPerfil.estadoLista}>
              <Ionicons name="people-outline" size={36} color="#9CA3AF" />
              <Text style={estilosPerfil.textoEstadoLista}>
                Você ainda não tem pacientes cadastrados.
              </Text>
            </View>
          )}

          {!carregandoPacientes && !erroPacientes && pacientes.map((paciente) => {
            const idade = calcularIdade(paciente.dataNascimento);

            return (
              <View key={paciente.idDependente} style={estilosPerfil.cardPaciente}>

                <View style={estilosPerfil.linhaPaciente}>
                  <View style={estilosPerfil.avatarPaciente}>
                    <Ionicons name="person" size={28} color="#FFFFFF" />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={estilosPerfil.nomePaciente}>{paciente.nome}</Text>
                    <Text style={estilosPerfil.idadePaciente}>
                      {idade !== null ? `${idade} anos` : 'Idade não informada'}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={estilosPerfil.botaoEditarPaciente}
                    onPress={() =>
                      navigation.navigate('EditarPaciente', { pacienteAtual: paciente })
                    }
                  >
                    <Ionicons name="create-outline" size={20} color="#00A693" />
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={estilosPerfil.botaoPaciente}
                  onPress={() =>
                    navigation.navigate('Saúde', {
                      screen: 'SaudePrincipal',
                      params: { id_dependente: paciente.idDependente },
                    })
                  }
                >
                  <Text style={estilosPerfil.textoBotaoPaciente}>Visualizar Dados</Text>
                  <Ionicons name="chevron-forward" size={16} color="#00A693" />
                </TouchableOpacity>

              </View>
            );
          })}

          <TouchableOpacity
            style={estilosPerfil.botaoAdicionar}
            onPress={() => navigation.navigate('AdicionarPaciente')}
          >
            <Ionicons name="add-circle-outline" size={20} color="#00A693" />
            <Text style={estilosPerfil.textoBotaoAdicionar}>Adicionar Paciente</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={estilosPerfil.botaoSair} onPress={fazerLogout}>
          <Ionicons name="log-out-outline" size={20} color="#EF4444" />
          <Text style={estilosPerfil.textoBotaoSair}>Sair da Conta</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
};

export default Perfil;