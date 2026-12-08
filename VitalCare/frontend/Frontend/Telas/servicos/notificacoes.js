// Notificação LOCAL no celular (aparece na barra de notificações).
// Precisa do pacote:  npx expo install expo-notifications
// Se o pacote não estiver instalado, o app continua funcionando
// (os alertas aparecem só na tela de Alertas).
import { Platform } from 'react-native';

let Notifications = null;
try {
  Notifications = require('expo-notifications');
} catch (e) {
  console.log('expo-notifications não instalado: notificações do celular desativadas.');
}

let pronto = false;

export async function prepararNotificacoes() {
  if (!Notifications || pronto) return pronto;

  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('alertas', {
        name: 'Alertas de saúde',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
      });
    }

    const atual = await Notifications.getPermissionsAsync();
    let status = atual.status;
    if (status !== 'granted') {
      status = (await Notifications.requestPermissionsAsync()).status;
    }

    pronto = status === 'granted';
  } catch (e) {
    console.log('Erro ao preparar notificações:', e.message);
  }

  return pronto;
}

export async function dispararNotificacaoLocal(titulo, corpo) {
  if (!Notifications) return;
  if (!(await prepararNotificacoes())) return;

  try {
    await Notifications.scheduleNotificationAsync({
      content: { title: titulo, body: corpo, sound: true },
      trigger: null, // agora
    });
  } catch (e) {
    console.log('Erro ao disparar notificação:', e.message);
  }
}
