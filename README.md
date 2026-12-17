# VITALCARE

## Sistema de Monitoramento Remoto de Saúde

### 1. Sobre o projeto

O VitalCare é um sistema desenvolvido para possibilitar o monitoramento remoto de informações de saúde. A solução integra um aplicativo mobile a um dispositivo vestível, permitindo que uma pessoa acompanhe seus próprios indicadores de saúde ou os de outra pessoa, mesmo à distância.

O projeto busca oferecer uma ferramenta acessível e prática para o acompanhamento de informações, facilitando a visualização dos indicadores e de seu histórico.

### 2. Funcionamento do sistema

O VitalCare integra três componentes principais: dispositivo vestível, servidor e aplicativo mobile.

A comunicação ocorre da seguinte forma:

1. O dispositivo vestível realiza a coleta dos dados disponíveis.
2. Os dados são enviados ao servidor.
3. O back-end recebe e processa as informações.
4. O aplicativo mobile permite consultar os indicadores e acompanhar seu histórico.

**Fluxo de comunicação:**

`TC Watch Pro 5 → Servidor/Back-end → Aplicativo mobile`

### 3. Funcionalidades implementadas

O sistema conta atualmente com as seguintes funcionalidades:

- **Monitoramento remoto:** acompanhamento de informações de saúde por meio do aplicativo.
- **Visualização de indicadores:** consulta aos dados disponibilizados pelo sistema.
- **Histórico de saúde:** acesso ao histórico dos indicadores registrados.
- **Inserção manual de dados:** possibilidade de inserir informações de saúde manualmente, incluindo a saturação de oxigênio.
- **Gerenciamento de pacientes:**
  - Cadastro de pacientes.
  - Visualização dos pacientes cadastrados.
  - Edição das informações dos pacientes.
- **Integração com dispositivo vestível:** recebimento dos dados coletados pelo relógio por meio do servidor.

### 4. Tecnologias utilizadas

- **Aplicativo mobile:** Expo e React Native.
- **Back-end:** Java e Spring Boot.
- **Linguagens presentes no projeto:** JavaScript, Java e Kotlin.
- **Banco de dados:** integrado ao back-end.
- **Build Android:** EAS Build.

### 5. Dispositivo vestível

Atualmente, o projeto utiliza o relógio **TC Watch Pro 5** para a coleta de informações de saúde.

O dispositivo envia os dados ao servidor, que os disponibiliza para consulta no aplicativo.

É importante destacar que o relógio utilizado não foi desenvolvido pela equipe. Uma das possibilidades para futuras etapas do projeto é desenvolver uma pulseira vestível própria, integrada ao ecossistema do VitalCare.

### 6. Desenvolvimentos futuros

Algumas funcionalidades ainda não foram implementadas e estão previstas para etapas futuras:

- **Alerta de queda:** identificação de possíveis quedas e emissão de alertas.
- **Medição automática de saturação:** obtenção da saturação de oxigênio diretamente do relógio. Atualmente, esse dado é inserido manualmente, pois a API do Health Service utilizada não disponibiliza esse recurso.
- **Alerta de remoção do relógio:** identificação de quando o usuário retirar o dispositivo, com emissão de uma notificação.
- **Desenvolvimento de dispositivo próprio:** criação de uma pulseira vestível integrada ao sistema VitalCare.

### 7. Desenvolvimento do aplicativo Android

O front-end do VitalCare, desenvolvido com Expo e React Native, foi preparado para gerar um aplicativo Android no formato APK por meio do serviço EAS Build.

Na primeira tentativa, a geração do APK apresentou falhas devido à incompatibilidade entre algumas versões de bibliotecas e o Expo SDK 57. Após os ajustes necessários nas dependências, o processo foi concluído com sucesso.

Com isso, o aplicativo passou a poder ser instalado diretamente em dispositivos Android, sem depender do Expo Go.

### 8. Sobre o desenvolvimento

O VitalCare é um projeto acadêmico desenvolvido de forma colaborativa, envolvendo a construção do aplicativo mobile, do back-end, da integração com o dispositivo vestível e da comunicação entre os componentes do sistema.

O projeto busca explorar a utilização da tecnologia no monitoramento remoto de informações de saúde, reunindo recursos de desenvolvimento de software, integração de sistemas e dispositivos vestíveis.
