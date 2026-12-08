import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import estilosAlertas from './Telas_CSS/Alertas_estilo';
import { useAlertas, tempoRelativo } from './servicos/alertas';

const Alertas = () => {
  const { notificacoes, carregando, marcarLida, marcarTodasLidas } = useAlertas();

  return (
    <View style={estilosAlertas.container}>
      {/* Cabeçalho */}
      <View style={estilosAlertas.header}>
        <View>
          <Text style={estilosAlertas.titulo}>Notificações</Text>
          <Text style={estilosAlertas.subtitulo}>Alertas recebidos do relógio inteligente</Text>
        </View>

        <TouchableOpacity
          style={estilosAlertas.botaoLidas}
          onPress={marcarTodasLidas}
          accessibilityLabel="Marcar todas como lidas"
        >
          <Ionicons name="checkmark-done" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Lista */}
      <ScrollView showsVerticalScrollIndicator={false}>
        {carregando && notificacoes.length === 0 && (
          <ActivityIndicator size="large" color="#1E3462" style={{ marginTop: 40 }} />
        )}

        {!carregando && notificacoes.length === 0 && (
          <View style={{ alignItems: 'center', padding: 40 }}>
            <Ionicons name="checkmark-circle-outline" size={54} color="#22C55E" />
            <Text style={{ color: '#6B7280', textAlign: 'center', marginTop: 12 }}>
              Tudo certo por aqui! Você será avisado se algum sinal vital sair do padrão.
            </Text>
          </View>
        )}

        {notificacoes.map((item) => (
          <TouchableOpacity
            key={item.idNotificacao}
            style={[estilosAlertas.card, item.lida && { opacity: 0.6 }]}
            onPress={() => !item.lida && marcarLida(item.idNotificacao)}
          >
            <View style={estilosAlertas.iconeContainer}>
              <Ionicons name="warning" size={30} color={item.lida ? '#9CA3AF' : '#EF4444'} />
            </View>

            <View style={estilosAlertas.textos}>
              <Text style={estilosAlertas.tituloCard}>{item.titulo}</Text>
              <Text style={estilosAlertas.descricao}>{item.descricao}</Text>
              <Text style={estilosAlertas.horario}>{tempoRelativo(item.dataHora)}</Text>
            </View>

            {!item.lida && <View style={estilosAlertas.bolinha} />}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

export default Alertas;
