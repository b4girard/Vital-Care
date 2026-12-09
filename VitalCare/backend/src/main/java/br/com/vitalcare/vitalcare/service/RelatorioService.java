package br.com.vitalcare.vitalcare.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@Service
public class RelatorioService {

    @Autowired
    private DadosSaudeService dadosSaudeService;

    @Value("${gemini.api.key:}")
    private String geminiApiKeyConfig;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    public String gerarRelatorioIA(String emailResponsavel,
                                   Integer idDependente,
                                   Integer tipo,
                                   String periodo) {
        Map<String, Object> historico = dadosSaudeService.historico(
                emailResponsavel, idDependente, tipo, periodo);

        String nomeMetrica = switch (tipo) {
            case 1 -> "Frequência Cardíaca (bpm)";
            case 2 -> "Saturação O2 (%)";
            case 3 -> "Nível de Estresse (0-100)";
            case 4 -> "Passos";
            case 5 -> "Pressão Arterial (mmHg)";
            default -> "Medição";
        };

        LocalDate hoje = LocalDate.now();
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        String periodoDetalhado = switch (periodo) {
            case "semana" -> "Últimos 7 dias (" + hoje.minusDays(6).format(fmt) + " a " + hoje.format(fmt) + ")";
            case "mes" -> "Últimos 30 dias (" + hoje.minusDays(29).format(fmt) + " a " + hoje.format(fmt) + ")";
            default -> "Dia " + hoje.format(fmt);
        };

        String apiKey = System.getenv("GEMINI_API_KEY");
        if (apiKey == null || apiKey.isBlank()) {
            apiKey = geminiApiKeyConfig;
        }

        if (apiKey == null || apiKey.isBlank()) {
            return montarResumoLocal(nomeMetrica, periodoDetalhado, historico)
                    + "\n\n[Obs.: Configure a variável de ambiente GEMINI_API_KEY no backend para ativar a análise por IA.]";
        }

        try {
            String dadosJson = objectMapper.writeValueAsString(historico);
            String prompt = "Você é um assistente de saúde. Gere um relatório médico resumido em português, "
                    + "claro e objetivo, para o responsável/cuidador levar ao médico.\n"
                    + "Métrica: " + nomeMetrica + "\n"
                    + "Período exato (com dia/mês/ano): " + periodoDetalhado + "\n"
                    + "Dados agregados (JSON): " + dadosJson + "\n\n"
                    + "Inclua obrigatoriamente: 1) Cabeçalho informando a métrica e o período exato com datas e ano, "
                    + "2) Resumo dos valores (média, mínimo, máximo), "
                    + "3) Observações sobre estabilidade ou variações relevantes, "
                    + "4) Um aviso curto de que este relatório é informativo e não substitui avaliação médica.";

            Map<String, Object> body = Map.of(
                    "contents", List.of(
                            Map.of("parts", List.of(Map.of("text", prompt)))
                    )
            );

            String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key="
                    + apiKey.trim();

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofSeconds(25))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                JsonNode root = objectMapper.readTree(response.body());
                JsonNode textNode = root.path("candidates").path(0)
                        .path("content").path("parts").path(0).path("text");
                if (!textNode.isMissingNode() && !textNode.asText().isBlank()) {
                    return textNode.asText();
                }
            }
        } catch (Exception ignored) {
            // Fallback local caso a chamada externa falhe
        }

        return montarResumoLocal(nomeMetrica, periodoDetalhado, historico);
    }

    private String montarResumoLocal(String nomeMetrica, String periodo, Map<String, Object> historico) {
        return String.format(
                "Relatório VitalCare (%s - período: %s)%n"
                        + "• Média: %s%n"
                        + "• Mínimo: %s%n"
                        + "• Máximo: %s%n%n"
                        + "Aviso: Este resumo é informativo e não substitui avaliação médica.",
                nomeMetrica,
                periodo,
                historico.getOrDefault("media", "--"),
                historico.getOrDefault("minimo", "--"),
                historico.getOrDefault("maximo", "--")
        );
    }
}
