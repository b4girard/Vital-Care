package br.com.vitalcare.vitalcare.controller;

import br.com.vitalcare.vitalcare.DTO.ResponsavelDTO;
import br.com.vitalcare.vitalcare.entity.Responsavel;
import br.com.vitalcare.vitalcare.form.ResponsavelForm;
import br.com.vitalcare.vitalcare.form.ResponsavelUpdateForm;
import br.com.vitalcare.vitalcare.service.ResponsavelService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/responsaveis")
@CrossOrigin(origins = "*")
public class ResponsavelController {

    @Autowired
    private ResponsavelService service;

    @PostMapping
    public ResponsavelDTO cadastrar(@RequestBody @Valid ResponsavelForm form) {
        Responsavel salvo = service.cadastrar(form.toEntity());
        return new ResponsavelDTO(salvo);
    }

    // O usuário só edita o PRÓPRIO perfil. O "quem sou eu" vem do token (JWT),
    // não de um id passado na URL.
    @PutMapping("/me")
    public ResponseEntity<?> atualizarMeuPerfil(
            @RequestBody @Valid ResponsavelUpdateForm form,
            Authentication authentication) {

        try {
            String emailLogado = authentication.getName();
            Responsavel atualizado = service.atualizar(emailLogado, form);
            return ResponseEntity.ok(new ResponsavelDTO(atualizado));
        } catch (RuntimeException erro) {
            return ResponseEntity.badRequest().body(Map.of("mensagem", erro.getMessage()));
        }
    }
}