package br.com.vitalcare.vitalcare.repository;

import br.com.vitalcare.vitalcare.entity.Dependente;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DependenteRepository extends JpaRepository<Dependente, Integer> {
}
