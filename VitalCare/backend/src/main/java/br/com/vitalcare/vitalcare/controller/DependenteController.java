package br.com.vitalcare.vitalcare.controller;

import br.com.vitalcare.vitalcare.DTO.DependenteDTO;
import br.com.vitalcare.vitalcare.entity.Dependente;
import br.com.vitalcare.vitalcare.form.DependenteForm;
import br.com.vitalcare.vitalcare.form.DependenteUpdateForm;
import br.com.vitalcare.vitalcare.service.DependenteService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/dependentes")
@CrossOrigin(origins = "*")
public class DependenteController {

    @Autowired
    private DependenteService service;

    @PostMapping
    public ResponseEntity<?> cadastrar(@RequestBody @Valid DependenteForm form, Authentication authentication) {
        try {
            Dependente salvo = service.cadastrar(authentication.getName(), form);
            return ResponseEntity.ok(new DependenteDTO(salvo));
        } catch (RuntimeException erro) {
            return ResponseEntity.badRequest().body(Map.of("mensagem", erro.getMessage()));
        }
    }

    @GetMapping
    public List<DependenteDTO> listar(Authentication authentication) {
        return service.listarComVinculo(authentication.getName());
    }

    @PutMapping("/{idDependente}")
    public ResponseEntity<?> atualizar(
            @PathVariable Integer idDependente,
            @RequestBody @Valid DependenteUpdateForm form,
            Authentication authentication) {
        try {
            DependenteDTO atualizado = service.atualizar(authentication.getName(), idDependente, form);
            return ResponseEntity.ok(atualizado);
        } catch (RuntimeException erro) {
            return ResponseEntity.badRequest().body(Map.of("mensagem", erro.getMessage()));
        }
    }
}