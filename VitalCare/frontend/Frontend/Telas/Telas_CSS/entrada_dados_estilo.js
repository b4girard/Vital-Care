import { StyleSheet } from 'react-native';

// Inserção manual em duas fases (seleção + passos).
// Paleta e componentes seguem EditarPerfil / AdicionarPaciente:
// fundo #136f68, header em gradiente navy, card menta #c4fbf3, ações navy/teal.
const estilosEntradaDados = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#136f68',
  },

  scroll: {
    flexGrow: 1,
    paddingBottom: 40,
  },

  // ---------- Header ----------

  header: {
    paddingTop: 95,
    paddingBottom: 54,
    paddingHorizontal: 25,
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
    alignItems: 'center',
  },

  botaoVoltar: {
    position: 'absolute',
    top: 55,
    left: 20,
  },

  titulo: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 10,
  },

  subtitulo: {
    color: '#E5E7EB',
    fontSize: 14,
    marginTop: 6,
    textAlign: 'center',
  },

  // ---------- Medidor de progresso (passos) ----------

  progressoContainer: {
    alignSelf: 'stretch',
    marginTop: 18,
  },

  progressoLinhaTexto: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },

  progressoTexto: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  progressoPorcentagem: {
    color: '#9CF3E8',
    fontSize: 14,
    fontWeight: '700',
  },

  progressoTrilho: {
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255,255,255,0.18)',
    overflow: 'hidden',
  },

  progressoPreenchimento: {
    height: '100%',
    borderRadius: 5,
    backgroundColor: '#00BFA5',
  },

  indicadoresPassos: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },

  indicadorPasso: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginHorizontal: 6,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  indicadorPassoAtual: {
    backgroundColor: '#FFFFFF',
  },

  indicadorPassoConcluido: {
    backgroundColor: '#00BFA5',
  },

  // ---------- Card ----------

  card: {
    backgroundColor: '#c4fbf3',
    marginHorizontal: 20,
    marginTop: -30,
    borderRadius: 25,
    padding: 22,

    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },

  secao: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E3462',
  },

  descricaoSecao: {
    fontSize: 14,
    color: '#4B5563',
    marginTop: 4,
    marginBottom: 16,
    lineHeight: 20,
  },

  pacientePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#E6FFFB',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginBottom: 16,
  },

  pacientePillAviso: {
    backgroundColor: '#FEE2E2',
  },

  pacientePillTexto: {
    marginLeft: 6,
    color: '#0F766E',
    fontSize: 13,
    fontWeight: '700',
  },

  pacientePillTextoAviso: {
    color: '#B91C1C',
  },

  // ---------- Seleção ----------

  cabecalhoSelecao: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  contadorSelecao: {
    fontSize: 14,
    color: '#13716a',
    fontWeight: '600',
  },

  linkSelecionarTodas: {
    fontSize: 14,
    color: '#0A7AFF',
    fontWeight: '700',
  },

  gradeOpcoes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  opcao: {
    width: '48%',
    minHeight: 132,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    padding: 14,
    marginBottom: 12,
    justifyContent: 'space-between',
  },

  opcaoSelecionada: {
    backgroundColor: '#1E3462',
    borderColor: '#1E3462',
  },

  opcaoIcone: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
  },

  opcaoNome: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1E3462',
    marginTop: 12,
  },

  opcaoUnidade: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },

  opcaoTextoSelecionado: {
    color: '#FFFFFF',
  },

  opcaoUnidadeSelecionada: {
    color: '#C7D2FE',
  },

  opcaoCheck: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#00BFA5',
    justifyContent: 'center',
    alignItems: 'center',
  },

  opcaoCheckVazio: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
  },

  cardInformacao: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#EEF6FF',
    padding: 16,
    borderRadius: 15,
    marginTop: 4,
    marginBottom: 22,
  },

  textoInformacao: {
    flex: 1,
    marginLeft: 10,
    color: '#4B5563',
    fontSize: 14,
    lineHeight: 22,
  },

  // ---------- Passo ----------

  cabecalhoPasso: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },

  iconePasso: {
    width: 54,
    height: 54,
    borderRadius: 27,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },

  unidadePasso: {
    fontSize: 13,
    color: '#13716a',
    fontWeight: '600',
    marginTop: 2,
  },

  label: {
    fontSize: 15,
    color: '#13716a',
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 5,
  },

  input: {
    height: 56,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 16,
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#111827',
    marginBottom: 6,
  },

  linhaCampos: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  colunaCampo: {
    width: '48%',
  },

  dicaCampo: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 14,
  },

  // ---------- Botões ----------

  botaoPrimario: {
    backgroundColor: '#1E3462',
    height: 58,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: 6,

    shadowColor: '#1E3462',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },

  botaoSalvarFinal: {
    backgroundColor: '#00A693',
    shadowColor: '#00A693',
  },

  botaoDesabilitado: {
    opacity: 0.5,
  },

  textoBotao: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 10,
  },

  linhaBotoes: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },

  botaoSecundario: {
    flex: 1,
    height: 58,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#1E3462',
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  textoBotaoSecundario: {
    color: '#1E3462',
    fontSize: 16,
    fontWeight: 'bold',
  },

  botaoAvancar: {
    flex: 2,
    marginTop: 0,
  },

});

export default estilosEntradaDados;
