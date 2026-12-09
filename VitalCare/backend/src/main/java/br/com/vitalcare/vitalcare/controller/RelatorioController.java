package br.com.vitalcare.vitalcare.controller;

import br.com.vitalcare.vitalcare.service.RelatorioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/relatorios")
@CrossOrigin(origins = "*")
public class RelatorioController {

    @Autowired
    private RelatorioService relatorioService;

    @GetMapping("/ia")
    public ResponseEntity<?> gerarRelatorioIA(@RequestParam Integer idDependente,
                                              @RequestParam Integer tipo,
                                              @RequestParam(defaultValue = "dia") String periodo,
                                              Authentication authentication) {
        try {
            String relatorio = relatorioService.gerarRelatorioIA(
                    authentication.getName(), idDependente, tipo, periodo);
            return ResponseEntity.ok(Map.of("relatorio", relatorio));
        } catch (RuntimeException erro) {
            return ResponseEntity.badRequest().body(Map.of("mensagem", erro.getMessage()));
        }
    }
}
