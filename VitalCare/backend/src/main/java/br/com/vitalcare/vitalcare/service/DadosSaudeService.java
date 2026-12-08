package br.com.vitalcare.vitalcare.service;

import br.com.vitalcare.vitalcare.entity.DadosSaude;
import br.com.vitalcare.vitalcare.repository.DadosSaudeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class DadosSaudeService {

    @Autowired
    private DadosSaudeRepository repository;

    @Autowired
    private DependenteService dependenteService;

    @Autowired
    private AlertaService alertaService;

    private static final int FREQUENCIA_CARDIACA = 1;
    private static final int SATURACAO = 2;
    private static final int ESTRESSE = 3;
    private static final int PASSOS = 4;
    private static final int PRESSAO_ARTERIAL = 5;

    public DadosSaude salvar(String emailLogado, DadosSaude dados) {

        if (dados.getIdDependente() == null) {
            throw new RuntimeException("Selecione um paciente antes de salvar a medição.");
        }

        // Garante que o paciente existe E pertence a quem está logado.
        dependenteService.validarAcesso(emailLogado, dados.getIdDependente());

        if (dados.getValor() == null) {
            throw new RuntimeException("Preencha um valor");
        }

        if (dados.getIdTipoMedicao() == null) {
            throw new RuntimeException("O tipo de medição é obrigatório");
        }

        int tipo = dados.getIdTipoMedicao();

        if (tipo == FREQUENCIA_CARDIACA &&
                (dados.getValor() < 30 || dados.getValor() > 220)) {
            throw new RuntimeException("Frequência cardíaca inválida");
        }

        if (tipo == SATURACAO &&
                (dados.getValor() < 70 || dados.getValor() > 100)) {
            throw new RuntimeException("Saturação inválida");
        }

        if (tipo == ESTRESSE &&
                (dados.getValor() < 0 || dados.getValor() > 100)) {
            throw new RuntimeException("Estresse inválido");
        }

        if (tipo == PASSOS && dados.getValor() < 0) {
            throw new RuntimeException("Passos inválidos");
        }

        if (tipo == PRESSAO_ARTERIAL) {

            if (dados.getValorSecundario() == null) {
                throw new RuntimeException("Informe a pressão diastólica");
            }

            if (dados.getValor() < 70 || dados.getValor() > 250) {
                throw new RuntimeException("Pressão sistólica inválida");
            }

            if (dados.getValorSecundario() < 40 || dados.getValorSecundario() > 150) {
                throw new RuntimeException("Pressão diastólica inválida");
            }

            if (dados.getValor() <= dados.getValorSecundario()) {
                throw new RuntimeException("Sistólica deve ser maior que diastólica");
            }
        }

        // Medição manual não tem relógio. Paciente novo não tem relógio cadastrado,
        // então mandar um id qualquer estoura a FK de Relogio_Inteligente.
        if (dados.getIdRelogio() != null && dados.getIdRelogio() <= 0) {
            dados.setIdRelogio(null);
        }

        DadosSaude salvo = repository.save(dados);
        alertaService.avaliar(salvo);
        return salvo;
    }

    public List<DadosSaude> listarUltimosDados(String emailLogado, Integer idDependente) {

        if (idDependente == null) {
            throw new RuntimeException("Informe o paciente.");
        }

        dependenteService.validarAcesso(emailLogado, idDependente);

        return repository.buscarUltimosDados(idDependente);
    }

    // GET /dados-saude/historico?idDependente=3&tipo=1&periodo=dia|semana|mes
    public Map<String, Object> historico(String emailLogado, Integer idDependente,
                                         Integer tipo, String periodo) {

        if (idDependente == null) throw new RuntimeException("Informe o paciente.");
        if (tipo == null) throw new RuntimeException("Informe o tipo de medição.");

        dependenteService.validarAcesso(emailLogado, idDependente);

        String p = periodo == null ? "dia" : periodo.toLowerCase();

        List<DadosSaudeRepository.PontoAgregado> agregados;
        switch (p) {
            case "dia" -> agregados = repository.agregarPorHora(
                    idDependente, tipo, LocalDate.now().atStartOfDay());
            case "semana" -> agregados = repository.agregarPorDia(
                    idDependente, tipo, LocalDate.now().minusDays(6).atStartOfDay());
            case "mes" -> agregados = repository.agregarPorDia(
                    idDependente, tipo, LocalDate.now().minusDays(29).atStartOfDay());
            default -> throw new RuntimeException("Período inválido. Use dia, semana ou mes.");
        }

        List<Map<String, Object>> pontos = new ArrayList<>();
        double somaPonderada = 0;
        long totalGeral = 0;
        Double minimo = null;
        Double maximo = null;

        for (DadosSaudeRepository.PontoAgregado a : agregados) {
            pontos.add(Map.of(
                    "chave", a.getChave(),
                    "media", arredondar(a.getMedia()),
                    "minimo", arredondar(a.getMinimo()),
                    "maximo", arredondar(a.getMaximo()),
                    "total", a.getTotal()
            ));
            somaPonderada += a.getMedia() * a.getTotal();
            totalGeral += a.getTotal();
            minimo = minimo == null ? a.getMinimo() : Math.min(minimo, a.getMinimo());
            maximo = maximo == null ? a.getMaximo() : Math.max(maximo, a.getMaximo());
        }

        Map<String, Object> resposta = new java.util.LinkedHashMap<>();
        resposta.put("periodo", p);
        resposta.put("idTipoMedicao", tipo);
        resposta.put("pontos", pontos);
        resposta.put("total", totalGeral);
        resposta.put("media", totalGeral == 0 ? null : arredondar(somaPonderada / totalGeral));
        resposta.put("minimo", minimo == null ? null : arredondar(minimo));
        resposta.put("maximo", maximo == null ? null : arredondar(maximo));
        return resposta;
    }

    private static double arredondar(Double v) {
        return Math.round(v * 10.0) / 10.0;
    }
}
