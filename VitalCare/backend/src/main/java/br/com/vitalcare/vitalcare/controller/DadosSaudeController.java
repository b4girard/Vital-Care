package br.com.vitalcare.vitalcare.controller;

import br.com.vitalcare.vitalcare.DTO.DadosSaudeDTO;
import br.com.vitalcare.vitalcare.entity.DadosSaude;
import br.com.vitalcare.vitalcare.form.DadosSaudeForm;
import br.com.vitalcare.vitalcare.service.DadosSaudeService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/dados-saude")
@CrossOrigin(origins = "*")
public class DadosSaudeController {

    @Autowired
    private DadosSaudeService service;

    // GET /dados-saude?idDependente=3
    @GetMapping
    public ResponseEntity<?> listar(@RequestParam Integer idDependente,
                                    Authentication authentication) {
        try {
            List<DadosSaudeDTO> lista = service
                    .listarUltimosDados(authentication.getName(), idDependente)
                    .stream()
                    .map(DadosSaudeDTO::new)
                    .toList();

            // Paciente novo, sem medição nenhuma: lista vazia (200), não erro.
            return ResponseEntity.ok(lista);
        } catch (RuntimeException erro) {
            return ResponseEntity.badRequest().body(Map.of("mensagem", erro.getMessage()));
        }
    }

    // GET /dados-saude/historico?idDependente=3&tipo=1&periodo=dia   (dia | semana | mes)
    @GetMapping("/historico")
    public ResponseEntity<?> historico(@RequestParam Integer idDependente,
                                       @RequestParam Integer tipo,
                                       @RequestParam(defaultValue = "dia") String periodo,
                                       Authentication authentication) {
        try {
            return ResponseEntity.ok(
                    service.historico(authentication.getName(), idDependente, tipo, periodo));
        } catch (RuntimeException erro) {
            return ResponseEntity.badRequest().body(Map.of("mensagem", erro.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<?> salvar(@RequestBody @Valid DadosSaudeForm form,
                                    Authentication authentication) {
        try {
            DadosSaude salvo = service.salvar(authentication.getName(), form.toEntity());
            return ResponseEntity.ok(new DadosSaudeDTO(salvo));
        } catch (RuntimeException erro) {
            // Antes as validações viravam 500 com stacktrace.
            // Agora volta 400 com { "mensagem": "..." }, que é o que o app mostra no Alert.
            return ResponseEntity.badRequest().body(Map.of("mensagem", erro.getMessage()));
        }
    }
}