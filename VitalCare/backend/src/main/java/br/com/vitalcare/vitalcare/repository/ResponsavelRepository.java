package br.com.vitalcare.vitalcare.repository;

import br.com.vitalcare.vitalcare.entity.Responsavel;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ResponsavelRepository extends JpaRepository<Responsavel, Integer> {

    Optional<Responsavel> findByEmail(String email);
}