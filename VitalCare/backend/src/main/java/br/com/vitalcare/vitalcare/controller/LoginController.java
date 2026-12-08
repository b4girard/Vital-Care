package br.com.vitalcare.vitalcare.controller;

import br.com.vitalcare.vitalcare.DTO.LoginResponseDTO;
import br.com.vitalcare.vitalcare.DTO.ResponsavelDTO;
import br.com.vitalcare.vitalcare.entity.Responsavel;
import br.com.vitalcare.vitalcare.form.LoginForm;
import br.com.vitalcare.vitalcare.repository.ResponsavelRepository;
import br.com.vitalcare.vitalcare.security.JwtService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
public class LoginController {

    private final ResponsavelRepository responsavelRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public LoginController(ResponsavelRepository responsavelRepository,
                           PasswordEncoder passwordEncoder,
                           JwtService jwtService) {
        this.responsavelRepository = responsavelRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> fazerLogin(@RequestBody @Valid LoginForm form) {

        String email = form.getEmail();
        String senha = form.getSenha();

        Responsavel responsavel = responsavelRepository
                .findByEmail(email)
                .orElse(null);

        if (responsavel == null) {
            return ResponseEntity
                    .status(401)
                    .body(Map.of("mensagem", "E-mail ou senha incorretos."));
        }

        if (!passwordEncoder.matches(senha, responsavel.getSenha())) {
            return ResponseEntity
                    .status(401)
                    .body(Map.of("mensagem", "E-mail ou senha incorretos."));
        }

        String token = jwtService.gerarToken(responsavel.getEmail());

        return ResponseEntity.ok(new LoginResponseDTO(token, new ResponsavelDTO(responsavel)));
    }
}