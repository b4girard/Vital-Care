package br.com.vitalcare.vitalcare.service;

import br.com.vitalcare.vitalcare.entity.DadosSaude;
import br.com.vitalcare.vitalcare.entity.Dependente;
import br.com.vitalcare.vitalcare.entity.Notificacao;
import br.com.vitalcare.vitalcare.entity.ResponsavelDependente;
import br.com.vitalcare.vitalcare.entity.ResponsavelNotificacao;
import br.com.vitalcare.vitalcare.repository.DependenteRepository;
import br.com.vitalcare.vitalcare.repository.NotificacaoRepository;
import br.com.vitalcare.vitalcare.repository.ResponsavelDependenteRepository;
import br.com.vitalcare.vitalcare.repository.ResponsavelNotificacaoRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class AlertaService {

    private static final Logger log = LoggerFactory.getLogger(AlertaService.class);

    private static final double FC_MIN = 50, FC_MAX = 120;
    private static final double SAT_MIN = 92;
    private static final double ESTRESSE_MAX = 85;
    private static final double SISTOLICA_MAX = 160, SISTOLICA_MIN = 90;
    private static final double DIASTOLICA_MAX = 100, DIASTOLICA_MIN = 60;

    @Value("${alertas.intervalo-minutos:10}")
    private int intervaloMinutos;

    @Autowired private NotificacaoRepository notificacaoRepository;
    @Autowired private ResponsavelNotificacaoRepository responsavelNotificacaoRepository;
    @Autowired private ResponsavelDependenteRepository responsavelDependenteRepository;
    @Autowired private DependenteRepository dependenteRepository;


    public void avaliar(DadosSaude dados) {
        try {
            Optional<String[]> alerta = detectar(dados);   // [titulo, detalhe]
            if (alerta.isEmpty()) return;

            String titulo = alerta.get()[0];
            String detalhe = alerta.get()[1];

            if (notificacaoRepository.contarRecentes(
                    dados.getIdDependente(), dados.getIdTipoMedicao(), titulo, intervaloMinutos) > 0) {
                return;
            }

            criarNotificacao(dados.getIdDependente(), dados.getIdDados(), "ALERTA", titulo, detalhe);
        } catch (Exception e) {
            log.warn("Não foi possível avaliar alerta: {}", e.getMessage());
        }
    }


    public void emergencia(Integer idDependente) {
        // dedupe curto: 15 s (toque duplo / reenvio da rede)
        if (notificacaoRepository.contarEmergenciasRecentes(idDependente, 15) > 0) return;

        criarNotificacao(idDependente, null, "EMERGENCIA",
                "SOS - Pedido de ajuda", "está se sentindo mal e pediu ajuda pelo relógio!");
    }

    private void criarNotificacao(Integer idDependente, Integer idDados,
                                  String tipo, String titulo, String detalhe) {
        List<ResponsavelDependente> vinculos =
                responsavelDependenteRepository.findByIdDependente(idDependente);
        if (vinculos.isEmpty()) return;

        String nome = dependenteRepository.findById(idDependente)
                .map(Dependente::getNome).orElse("Paciente");

        Notificacao n = new Notificacao();
        n.setIdDados(idDados);
        n.setIdDependente(idDependente);
        n.setTipo(tipo);
        n.setDescricao(titulo + ": " + nome + " " + detalhe);
        n = notificacaoRepository.save(n);

        for (ResponsavelDependente v : vinculos) {
            ResponsavelNotificacao rn = new ResponsavelNotificacao();
            rn.setIdResponsavel(v.getIdResponsavel());
            rn.setIdNotificacao(n.getIdNotificacao());
            rn.setStatus("Pendente");
            responsavelNotificacaoRepository.save(rn);
        }
    }

    private Optional<String[]> detectar(DadosSaude d) {
        if (d.getIdTipoMedicao() == null || d.getValor() == null) return Optional.empty();
        double v = d.getValor();

        switch (d.getIdTipoMedicao()) {
            case 1: // frequência cardíaca
                if (v > FC_MAX) return alerta("Frequência cardíaca elevada", "registrou " + fmt(v) + " bpm.");
                if (v < FC_MIN) return alerta("Frequência cardíaca baixa", "registrou " + fmt(v) + " bpm.");
                break;
            case 2: // saturação
                if (v < SAT_MIN) return alerta("Saturação de oxigênio baixa", "registrou " + fmt(v) + "%.");
                break;
            case 3: // estresse
                if (v > ESTRESSE_MAX) return alerta("Nível de estresse muito alto", "registrou " + fmt(v) + "/100.");
                break;
            case 5: // pressão arteria
                Double dia = d.getValorSecundario();
                String leitura = fmt(v) + "/" + (dia == null ? "?" : fmt(dia)) + " mmHg.";
                if (v >= SISTOLICA_MAX || (dia != null && dia >= DIASTOLICA_MAX))
                    return alerta("Pressão arterial alta", "registrou " + leitura);
                if (v <= SISTOLICA_MIN || (dia != null && dia <= DIASTOLICA_MIN))
                    return alerta("Pressão arterial baixa", "registrou " + leitura);
                break;
            default:
        }
        return Optional.empty();
    }

    private static Optional<String[]> alerta(String titulo, String detalhe) {
        return Optional.of(new String[]{titulo, detalhe});
    }

    private static String fmt(double v) {
        return v == Math.rint(v) ? String.valueOf((long) v) : String.valueOf(v);
    }
}