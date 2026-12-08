package br.com.vitalcare.vitalcare.repository;

import br.com.vitalcare.vitalcare.entity.ResponsavelDependente;
import br.com.vitalcare.vitalcare.entity.ResponsavelDependenteId;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ResponsavelDependenteRepository
        extends JpaRepository<ResponsavelDependente, ResponsavelDependenteId> {

    List<ResponsavelDependente> findByIdResponsavel(Integer idResponsavel);

    List<ResponsavelDependente> findByIdDependente(Integer idDependente);
}