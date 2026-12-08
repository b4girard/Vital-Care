package br.com.vitalcare.vitalcare.repository;

import br.com.vitalcare.vitalcare.entity.DadosSaude;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface DadosSaudeRepository extends JpaRepository<DadosSaude, Integer> {

    // Última medição de cada tipo, SÓ do dependente informado.
    // Antes isso varria a tabela inteira, então todo paciente via os mesmos números.
    @Query(value = """
            SELECT ds.*
            FROM Dados_Saude ds
            INNER JOIN (
                SELECT
                    id_tipo_medicao,
                    MAX(id_dados) AS ultimo_id
                FROM Dados_Saude
                WHERE id_dependente = :idDependente
                GROUP BY id_tipo_medicao
            ) ultimos
            ON ds.id_dados = ultimos.ultimo_id
            ORDER BY ds.id_tipo_medicao
            """, nativeQuery = true)
    List<DadosSaude> buscarUltimosDados(@Param("idDependente") Integer idDependente);


    // ---------- Histórico (gráficos) ----------
    // Agrega no banco: o relógio manda 1 dado a cada 5 s, então um mês tem
    // centenas de milhares de linhas. Aqui volta só 1 linha por hora ou por dia.

    interface PontoAgregado {
        String getChave();
        Double getMedia();
        Double getMinimo();
        Double getMaximo();
        Long getTotal();
    }

    // "Hoje": 1 ponto por hora (chave = "00" a "23")
    @Query(value = """
            SELECT DATE_FORMAT(data_hora, '%H') AS chave,
                   AVG(valor) AS media,
                   MIN(valor) AS minimo,
                   MAX(valor) AS maximo,
                   COUNT(*)   AS total
            FROM Dados_Saude
            WHERE id_dependente = :idDependente
              AND id_tipo_medicao = :idTipo
              AND data_hora >= :inicio
            GROUP BY DATE_FORMAT(data_hora, '%H')
            ORDER BY chave
            """, nativeQuery = true)
    List<PontoAgregado> agregarPorHora(@Param("idDependente") Integer idDependente,
                                       @Param("idTipo") Integer idTipo,
                                       @Param("inicio") java.time.LocalDateTime inicio);

    // "Semana" e "Mês": 1 ponto por dia (chave = "2026-10-18")
    @Query(value = """
            SELECT DATE_FORMAT(data_hora, '%Y-%m-%d') AS chave,
                   AVG(valor) AS media,
                   MIN(valor) AS minimo,
                   MAX(valor) AS maximo,
                   COUNT(*)   AS total
            FROM Dados_Saude
            WHERE id_dependente = :idDependente
              AND id_tipo_medicao = :idTipo
              AND data_hora >= :inicio
            GROUP BY DATE_FORMAT(data_hora, '%Y-%m-%d')
            ORDER BY chave
            """, nativeQuery = true)
    List<PontoAgregado> agregarPorDia(@Param("idDependente") Integer idDependente,
                                      @Param("idTipo") Integer idTipo,
                                      @Param("inicio") java.time.LocalDateTime inicio);

}
