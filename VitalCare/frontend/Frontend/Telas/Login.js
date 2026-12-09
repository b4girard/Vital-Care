import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

import estilosLogin from './Telas_CSS/Login_estilo';
import { API_URL, salvarSessao, definirApiUrl } from './servicos/sessao';

const Login = () => {

  const navegacao = useNavigation();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [toquesLogo, setToquesLogo] = useState(0);
  const [modalUrlVisivel, setModalUrlVisivel] = useState(false);
  const [urlServidor, setUrlServidor] = useState(API_URL);

  const aoClicarLogo = () => {
    const proximo = toquesLogo + 1;
    if (proximo >= 7) {
      setToquesLogo(0);
      setUrlServidor(API_URL);
      setModalUrlVisivel(true);
    } else {
      setToquesLogo(proximo);
    }
  };

  const salvarUrlServidor = () => {
    if (!urlServidor.trim()) {
      Alert.alert('URL inválida', 'Digite o endereço do servidor.');
      return;
    }
    definirApiUrl(urlServidor);
    setModalUrlVisivel(false);
    Alert.alert('Servidor atualizado', `Conectando em:\n${API_URL}`);
  };

  const fazerLogin = async () => {

    if (!email.trim() || !senha) {
      Alert.alert('Campos obrigatórios', 'Preencha e-mail e senha.');
      return;
    }

    setCarregando(true);

    try {
      const resposta = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          senha,
        }),
      });

      let corpo = null;
      try {
        corpo = await resposta.json();
      } catch (_) {
        corpo = null;
      }

      if (!resposta.ok) {
        const mensagemErro =
          corpo?.mensagem || `E-mail ou senha incorretos (status ${resposta.status}).`;
        throw new Error(mensagemErro);
      }

      // A resposta do /login vem como { token, responsavel: {...} }
      salvarSessao(corpo.token, corpo.responsavel);

      navegacao.replace('Main');
    } catch (erro) {
      Alert.alert('Erro ao entrar', erro.message);
    } finally {
      setCarregando(false);
    }
  };

  return (

    <KeyboardAvoidingView
      style={estilosLogin.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >

      <ScrollView
        contentContainerStyle={estilosLogin.scroll}
        showsVerticalScrollIndicator={false}
      >

        <LinearGradient
          colors={['#1E3462', '#19253D']}
          style={estilosLogin.header}
        >

          <TouchableOpacity
            activeOpacity={0.9}
            onPress={aoClicarLogo}
            style={estilosLogin.logo}
          >

            <Ionicons
              name="heart-circle"
              size={70}
              color="#fff"
            />

          </TouchableOpacity>

          <Text style={estilosLogin.titulo}>
            VitalCare
          </Text>

          <Text style={estilosLogin.subtitulo}>
            Monitoramento Remoto de Saúde
          </Text>

        </LinearGradient>

        <View style={estilosLogin.card}>

          <Text style={estilosLogin.boasVindas}>
            Bem-vindo!
          </Text>

          <Text style={estilosLogin.descricao}>
            Entre para acompanhar seus dependentes.
          </Text>

          <Text style={estilosLogin.label}>
            E-mail
          </Text>

          <View style={estilosLogin.inputContainer}>

            <Ionicons
              name="mail-outline"
              size={22}
              color="#6B7280"
            />

            <TextInput
              style={estilosLogin.input}
              placeholder="Digite seu e-mail"
              placeholderTextColor="#9CA3AF"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />

          </View>

          <Text style={estilosLogin.label}>
            Senha
          </Text>

          <View style={estilosLogin.inputContainer}>

            <Ionicons
              name="lock-closed-outline"
              size={22}
              color="#6B7280"
            />

            <TextInput
              style={estilosLogin.input}
              placeholder="Digite sua senha"
              placeholderTextColor="#9CA3AF"
              secureTextEntry={!mostrarSenha}
              value={senha}
              onChangeText={setSenha}
            />

            <TouchableOpacity
              onPress={() =>
                setMostrarSenha(!mostrarSenha)
              }
            >

              <Ionicons
                name={
                  mostrarSenha
                    ? 'eye-off-outline'
                    : 'eye-outline'
                }
                size={22}
                color="#6B7280"
              />

            </TouchableOpacity>

          </View>

          <TouchableOpacity>

            <Text style={estilosLogin.esqueceuSenha}>
              Esqueceu sua senha?
            </Text>

          </TouchableOpacity>

          <TouchableOpacity
            style={estilosLogin.botao}
            onPress={fazerLogin}
            disabled={carregando}
          >

            {carregando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={estilosLogin.textoBotao}>
                Entrar
              </Text>
            )}

          </TouchableOpacity>

          <View style={estilosLogin.divisor}>

            <View style={estilosLogin.linha} />

            <Text style={estilosLogin.textoOu}>
              ou
            </Text>

            <View style={estilosLogin.linha} />

          </View>

          <TouchableOpacity
            style={estilosLogin.botaoCadastro}
            onPress={() =>
              navegacao.navigate('Cadastro')
            }
          >

            <Text style={estilosLogin.textoCadastro}>
              Criar uma conta
            </Text>

          </TouchableOpacity>

        </View>

      </ScrollView>

      <Modal
        visible={modalUrlVisivel}
        transparent
        animationType="fade"
        onRequestClose={() => setModalUrlVisivel(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 24 }}>
          <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 20 }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: '#1E3462', marginBottom: 8 }}>
              Configurar Servidor
            </Text>
            <Text style={{ fontSize: 13, color: '#6B7280', marginBottom: 12 }}>
              Cole a URL atual do backend (ex: https://xxx.trycloudflare.com):
            </Text>
            <TextInput
              value={urlServidor}
              onChangeText={setUrlServidor}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="https://..."
              style={{
                borderWidth: 1,
                borderColor: '#D1D5DB',
                borderRadius: 10,
                padding: 12,
                marginBottom: 16,
                color: '#111827',
              }}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 12 }}>
              <TouchableOpacity onPress={() => setModalUrlVisivel(false)} style={{ padding: 10 }}>
                <Text style={{ color: '#6B7280', fontWeight: '600' }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={salvarUrlServidor}
                style={{ backgroundColor: '#1E3462', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 }}
              >
                <Text style={{ color: '#fff', fontWeight: '600' }}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>

  );

};

export default Login;