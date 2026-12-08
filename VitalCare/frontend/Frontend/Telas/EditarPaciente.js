import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';

import estilosEditarPaciente from './Telas_CSS/EditarPaciente_estilo';
import { API_URL, headersAutenticados } from './servicos/sessao';
import { brParaISO, isoParaBR, aplicarMascaraData } from './servicos/data';
import { usePacientes } from './servicos/PacienteContexto';

const opcoesVinculo = [
  { valor: 'parente', label: 'Parente' },
  { valor: 'enfermeiro', label: 'Enfermeiro(a)' },
  { valor: 'cuidador', label: 'Cuidador(a)' },
  { valor: 'proprio_paciente', label: 'O próprio paciente' },
];

// Confere se a data existe de verdade (ex.: 31/02/2000 não passa) e não é futura.
const dataISOValida = (iso) => {
  const [ano, mes, dia] = iso.split('-').map(Number);
  const data = new Date(ano, mes - 1, dia);

  const existe =
    data.getFullYear() === ano &&
    data.getMonth() === mes - 1 &&
    data.getDate() === dia;

  return existe && data <= new Date();
};

const EditarPaciente = () => {

  const navegacao = useNavigation();
  const rota = useRoute();

  const { carregarPacientes } = usePacientes();

  // Objeto do paciente exatamente como vem de GET /dependentes
  const pacienteAtual = rota.params?.pacienteAtual || {};
  const aoSalvar = rota.params?.aoSalvar;

  const [nome, setNome] = useState(pacienteAtual.nome || '');
  const [dataNascimento, setDataNascimento] = useState(
    isoParaBR(pacienteAtual.dataNascimento)
  );
  const [telefone, setTelefone] = useState(pacienteAtual.telefone || '');
  const [endereco, setEndereco] = useState(pacienteAtual.endereco || '');
  const [tipoVinculo, setTipoVinculo] = useState(pacienteAtual.tipoVinculo || null);

  const [enviando, setEnviando] = useState(false);

  const validarCampos = () => {

    if (!nome || nome.trim() === '') {
      Alert.alert('Campo obrigatório', 'Informe o nome do paciente.');
      return null;
    }

    const dataISO = brParaISO(dataNascimento);

    if (!dataISO || !dataISOValida(dataISO)) {
      Alert.alert(
        'Data inválida',
        'Informe uma data de nascimento válida no formato dd/mm/aaaa.'
      );
      return null;
    }

    return {
      nome: nome.trim(),
      data_nascimento: dataISO,
      telefone: telefone.trim(),
      endereco: endereco.trim(),
      tipo_vinculo: tipoVinculo,
    };
  };

  const salvarPaciente = async () => {

    if (!pacienteAtual.idDependente) {
      Alert.alert('Erro', 'Não foi possível identificar o paciente a ser editado.');
      return;
    }

    const dadosValidados = validarCampos();

    if (!dadosValidados) {
      return;
    }

    setEnviando(true);

    try {

      let resposta;

      try {
        resposta = await fetch(
          `${API_URL}/dependentes/${pacienteAtual.idDependente}`,
          {
            method: 'PUT',
            headers: headersAutenticados(),
            body: JSON.stringify({
              nome: dadosValidados.nome,
              dataNascimento: dadosValidados.data_nascimento,
              telefone: dadosValidados.telefone,
              endereco: dadosValidados.endereco,
              // undefined some do JSON: se o vínculo não foi escolhido, o back não mexe nele
              tipoVinculo: dadosValidados.tipo_vinculo || undefined,
            }),
          }
        );
      } catch (_) {
        throw new Error('Não foi possível conectar ao servidor.');
      }

      let corpo = null;

      try {
        corpo = await resposta.json();
      } catch (_) {
        corpo = null;
      }

      if (!resposta.ok) {
        const mensagemErro =
          corpo?.mensagem || corpo?.erro || `Erro ao salvar paciente (status ${resposta.status}).`;
        throw new Error(mensagemErro);
      }

      // Recarrega a lista pra Perfil, Home e Saúde já mostrarem os dados novos
      await carregarPacientes();

      if (aoSalvar) {
        aoSalvar(corpo);
      }

      Alert.alert(
        'Paciente atualizado',
        `Os dados de ${dadosValidados.nome} foram salvos com sucesso.`,
        [
          {
            text: 'OK',
            onPress: () => navegacao.goBack(),
          },
        ]
      );

    } catch (erro) {
      Alert.alert('Erro', erro.message);
    } finally {
      setEnviando(false);
    }
  };

  return (

    <KeyboardAvoidingView
      style={estilosEditarPaciente.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >

      <ScrollView
        contentContainerStyle={estilosEditarPaciente.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >

        <LinearGradient
          colors={['#1E3462', '#19253D']}
          style={estilosEditarPaciente.header}
        >

          <TouchableOpacity
            style={estilosEditarPaciente.botaoVoltar}
            onPress={() => navegacao.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>

          <Ionicons name="person-circle-outline" size={48} color="#FFFFFF" />

          <Text style={estilosEditarPaciente.titulo}>Editar Paciente</Text>

          <Text style={estilosEditarPaciente.subtitulo}>
            Atualize os dados do paciente
          </Text>

        </LinearGradient>

        <View style={estilosEditarPaciente.card}>

          <Text style={estilosEditarPaciente.secao}>Dados do Paciente</Text>

          <Text style={estilosEditarPaciente.label}>Nome Completo</Text>

          <TextInput
            style={estilosEditarPaciente.input}
            value={nome}
            onChangeText={setNome}
            placeholder="Digite o nome do paciente"
          />

          <Text style={estilosEditarPaciente.label}>Data de Nascimento</Text>

          <TextInput
            style={estilosEditarPaciente.input}
            value={dataNascimento}
            onChangeText={(texto) => setDataNascimento(aplicarMascaraData(texto))}
            placeholder="dd/mm/aaaa"
            keyboardType="numeric"
            maxLength={10}
          />

          <Text style={estilosEditarPaciente.label}>Telefone</Text>

          <TextInput
            style={estilosEditarPaciente.input}
            value={telefone}
            onChangeText={setTelefone}
            placeholder="(21) 99999-9999"
            keyboardType="phone-pad"
          />

          <Text style={estilosEditarPaciente.label}>Endereço</Text>

          <TextInput
            style={estilosEditarPaciente.input}
            value={endereco}
            onChangeText={setEndereco}
            placeholder="Rua, número, bairro, cidade"
          />

          <Text style={estilosEditarPaciente.label}>
            Qual o seu vínculo com o paciente?
          </Text>

          <View style={estilosEditarPaciente.chipsContainer}>
            {opcoesVinculo.map((opcao) => {
              const selecionado = tipoVinculo === opcao.valor;

              return (
                <TouchableOpacity
                  key={opcao.valor}
                  style={[
                    estilosEditarPaciente.chip,
                    selecionado && estilosEditarPaciente.chipSelecionado,
                  ]}
                  onPress={() => setTipoVinculo(opcao.valor)}
                >
                  <Text
                    style={[
                      estilosEditarPaciente.chipTexto,
                      selecionado && estilosEditarPaciente.chipTextoSelecionado,
                    ]}
                  >
                    {opcao.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={estilosEditarPaciente.cardInformacao}>

            <Ionicons name="information-circle" size={22} color="#0A7AFF" />

            <Text style={estilosEditarPaciente.textoInformacao}>
              Nome, nascimento, telefone e endereço valem para todos os
              responsáveis deste paciente. O vínculo é só o seu.
            </Text>

          </View>

          <TouchableOpacity
            style={[
              estilosEditarPaciente.botaoSalvar,
              enviando && estilosEditarPaciente.botaoSalvarDesabilitado,
            ]}
            onPress={salvarPaciente}
            disabled={enviando}
          >

            {enviando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={22} color="#FFFFFF" />
                <Text style={estilosEditarPaciente.textoBotao}>Salvar Alterações</Text>
              </>
            )}

          </TouchableOpacity>

          <TouchableOpacity
            style={estilosEditarPaciente.botaoCancelar}
            onPress={() => navegacao.goBack()}
            disabled={enviando}
          >
            <Text style={estilosEditarPaciente.textoCancelar}>Cancelar</Text>
          </TouchableOpacity>

        </View>

      </ScrollView>

    </KeyboardAvoidingView>

  );

};

export default EditarPaciente;
