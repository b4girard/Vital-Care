package br.com.vitalcare.vitalcare.repository;

import br.com.vitalcare.vitalcare.entity.Notificacao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NotificacaoRepository extends JpaRepository<Notificacao, Integer> {

    @Query(value = """
            SELECT COUNT(*)
            FROM Notificacao n
            INNER JOIN Dados_Saude ds ON ds.id_dados = n.id_dados
            WHERE ds.id_dependente = :idDependente
              AND ds.id_tipo_medicao = :idTipo
              AND n.descricao LIKE CONCAT(:titulo, '%')
              AND n.data_hora >= DATE_SUB(NOW(), INTERVAL :minutos MINUTE)
            """, nativeQuery = true)
    long contarRecentes(@Param("idDependente") Integer idDependente,
                        @Param("idTipo") Integer idTipo,
                        @Param("titulo") String titulo,
                        @Param("minutos") int minutos);


    @Query(value = """
            SELECT COUNT(*)
            FROM Notificacao
            WHERE tipo = 'EMERGENCIA'
              AND id_dependente = :idDependente
              AND data_hora >= DATE_SUB(NOW(), INTERVAL :segundos SECOND)
            """, nativeQuery = true)
    long contarEmergenciasRecentes(@Param("idDependente") Integer idDependente,
                                   @Param("segundos") int segundos);
}