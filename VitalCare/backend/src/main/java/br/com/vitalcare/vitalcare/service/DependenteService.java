package br.com.vitalcare.vitalcare.service;

import br.com.vitalcare.vitalcare.entity.Dependente;
import br.com.vitalcare.vitalcare.entity.Responsavel;
import br.com.vitalcare.vitalcare.entity.ResponsavelDependente;
import br.com.vitalcare.vitalcare.DTO.DependenteDTO;
import br.com.vitalcare.vitalcare.form.DependenteForm;
import br.com.vitalcare.vitalcare.form.DependenteUpdateForm;
import br.com.vitalcare.vitalcare.repository.DependenteRepository;
import br.com.vitalcare.vitalcare.repository.ResponsavelDependenteRepository;
import br.com.vitalcare.vitalcare.repository.ResponsavelRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DependenteService {

    @Autowired
    private DependenteRepository dependenteRepository;

    @Autowired
    private ResponsavelDependenteRepository responsavelDependenteRepository;

    @Autowired
    private ResponsavelRepository responsavelRepository;

    @Transactional
    public Dependente cadastrar(String emailLogado, DependenteForm form) {

        Responsavel responsavel = responsavelRepository.findByEmail(emailLogado)
                .orElseThrow(() -> new RuntimeException("Usuário logado não encontrado."));

        Dependente dependente = dependenteRepository.save(form.toEntity());

        ResponsavelDependente vinculo = new ResponsavelDependente();
        vinculo.setIdResponsavel(responsavel.getIdResponsavel());
        vinculo.setIdDependente(dependente.getIdDependente());
        vinculo.setTipoVinculo(form.getTipoVinculo());
        responsavelDependenteRepository.save(vinculo);

        return dependente;
    }

    public List<Dependente> listarPorResponsavel(String emailLogado) {

        Responsavel responsavel = responsavelRepository.findByEmail(emailLogado)
                .orElseThrow(() -> new RuntimeException("Usuário logado não encontrado."));

        List<Integer> idsDependentes = responsavelDependenteRepository
                .findByIdResponsavel(responsavel.getIdResponsavel())
                .stream()
                .map(ResponsavelDependente::getIdDependente)
                .collect(Collectors.toList());

        // Conta nova, sem paciente: devolve lista vazia.
        if (idsDependentes.isEmpty()) {
            return List.of();
        }

        return dependenteRepository.findAllById(idsDependentes);
    }


    // Lista os pacientes já com o vínculo do responsável logado (usado pra pré-selecionar na edição).
    public List<DependenteDTO> listarComVinculo(String emailLogado) {

        Responsavel responsavel = responsavelRepository.findByEmail(emailLogado)
                .orElseThrow(() -> new RuntimeException("Usuário logado não encontrado."));

        Map<Integer, String> vinculos = responsavelDependenteRepository
                .findByIdResponsavel(responsavel.getIdResponsavel())
                .stream()
                .collect(Collectors.toMap(
                        ResponsavelDependente::getIdDependente,
                        ResponsavelDependente::getTipoVinculo));

        if (vinculos.isEmpty()) {
            return List.of();
        }

        return dependenteRepository.findAllById(vinculos.keySet())
                .stream()
                .map(d -> new DependenteDTO(d, vinculos.get(d.getIdDependente())))
                .toList();
    }

    @Transactional
    public DependenteDTO atualizar(String emailLogado, Integer idDependente, DependenteUpdateForm form) {

        // Só edita paciente que está vinculado à conta logada.
        validarAcesso(emailLogado, idDependente);

        Dependente dependente = dependenteRepository.findById(idDependente)
                .orElseThrow(() -> new RuntimeException("Paciente não encontrado."));

        dependente.setNome(form.getNome().trim());
        dependente.setDataNascimento(form.getDataNascimento());
        dependente.setTelefone(form.getTelefone());
        dependente.setEndereco(form.getEndereco());
        dependenteRepository.save(dependente);

        Responsavel responsavel = responsavelRepository.findByEmail(emailLogado)
                .orElseThrow(() -> new RuntimeException("Usuário logado não encontrado."));

        ResponsavelDependente vinculo = responsavelDependenteRepository
                .findByIdResponsavel(responsavel.getIdResponsavel())
                .stream()
                .filter(v -> v.getIdDependente().equals(idDependente))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Esse paciente não está vinculado à sua conta."));

        // O vínculo é só do responsável logado; só muda se veio um valor novo.
        if (form.getTipoVinculo() != null && !form.getTipoVinculo().isBlank()) {
            vinculo.setTipoVinculo(form.getTipoVinculo());
            responsavelDependenteRepository.save(vinculo);
        }

        return new DependenteDTO(dependente, vinculo.getTipoVinculo());
    }

    // Confirma que esse paciente é mesmo da conta logada.
    public void validarAcesso(String emailLogado, Integer idDependente) {

        Responsavel responsavel = responsavelRepository.findByEmail(emailLogado)
                .orElseThrow(() -> new RuntimeException("Usuário logado não encontrado."));

        boolean vinculado = responsavelDependenteRepository
                .findByIdResponsavel(responsavel.getIdResponsavel())
                .stream()
                .anyMatch(vinculo -> vinculo.getIdDependente().equals(idDependente));

        if (!vinculado) {
            throw new RuntimeException("Esse paciente não está vinculado à sua conta.");
        }
    }
}