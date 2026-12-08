package br.com.vitalcare.vitalcare.service;

import br.com.vitalcare.vitalcare.entity.Responsavel;
import br.com.vitalcare.vitalcare.form.ResponsavelUpdateForm;
import br.com.vitalcare.vitalcare.repository.ResponsavelRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class ResponsavelService {

    @Autowired
    private ResponsavelRepository repository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public Responsavel cadastrar(Responsavel responsavel) {
        responsavel.setSenha(passwordEncoder.encode(responsavel.getSenha()));
        return repository.save(responsavel);
    }

    public Responsavel atualizar(String emailLogado, ResponsavelUpdateForm form) {

        Responsavel responsavel = repository.findByEmail(emailLogado)
                .orElseThrow(() -> new RuntimeException("Usuário logado não encontrado."));

        // Se o e-mail está mudando, confere que ninguém mais já usa o novo e-mail
        if (!responsavel.getEmail().equalsIgnoreCase(form.getEmail())) {
            repository.findByEmail(form.getEmail()).ifPresent(outro -> {
                throw new RuntimeException("Esse e-mail já está sendo usado por outra conta.");
            });
        }

        responsavel.setNome(form.getNome());
        responsavel.setEmail(form.getEmail());
        responsavel.setTelefone(form.getTelefone());
        responsavel.setTipo(form.getTipo());
        responsavel.setDataNascimento(form.getDataNascimento());

        return repository.save(responsavel);
    }
}