package br.com.vitalcare.vitalcare.controller;

import br.com.vitalcare.vitalcare.DTO.DadosSaudeDTO;
import br.com.vitalcare.vitalcare.entity.DadosSaude;
import br.com.vitalcare.vitalcare.form.DadosSaudeForm;
import br.com.vitalcare.vitalcare.repository.DadosSaudeRepository;
import br.com.vitalcare.vitalcare.service.AlertaService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import jakarta.validation.constraints.NotNull;


@RestController
@RequestMapping("/relogio")
@CrossOrigin(origins = "*")
public class RelogioController {

    @Value("${relogio.api-key:vitalcare-demo-2026}")
    private String apiKey;

    @Autowired
    private DadosSaudeRepository repository;

    @Autowired
    private AlertaService alertaService;


    // corpo enviado pelo relógio: {"idDependente":13,"origem":"RELOGIO","momento":1731900000000}
    public record EmergenciaForm(@NotNull Integer idDependente, String origem, Long momento) {}

    @PostMapping("/emergencia")
    public ResponseEntity<?> emergencia(
            @RequestHeader(value = "X-Relogio-Key", required = false) String chave,
            @RequestBody @Valid EmergenciaForm form) {

        if (!apiKey.equals(chave)) {
            return ResponseEntity.status(401).body(Map.of("mensagem", "Chave do relógio inválida"));
        }

        try {
            alertaService.emergencia(form.idDependente());
            return ResponseEntity.ok(Map.of("mensagem", "Emergência registrada"));
        } catch (Exception erro) {
            // 500 de propósito: o relógio precisa saber que NÃO chegou
            return ResponseEntity.status(500).body(Map.of("mensagem", String.valueOf(erro.getMessage())));
        }
    }

    @PostMapping("/dados")
    public ResponseEntity<?> receber(
            @RequestHeader(value = "X-Relogio-Key", required = false) String chave,
            @RequestBody @Valid DadosSaudeForm form) {

        if (!apiKey.equals(chave)) {
            return ResponseEntity.status(401).body(Map.of("mensagem", "Chave do relógio inválida"));
        }

        try {
            DadosSaude dados = form.toEntity();


            if (dados.getIdRelogio() != null && dados.getIdRelogio() <= 0) {
                dados.setIdRelogio(null);
            }

            DadosSaude salvo = repository.save(dados);
            alertaService.avaliar(salvo);   // cria notificação se estiver fora do padrão

            return ResponseEntity.ok(new DadosSaudeDTO(salvo));
        } catch (Exception erro) {
            return ResponseEntity.badRequest().body(Map.of("mensagem", String.valueOf(erro.getMessage())));
        }
    }
}