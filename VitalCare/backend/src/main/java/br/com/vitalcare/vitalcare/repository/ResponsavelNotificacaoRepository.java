package br.com.vitalcare.vitalcare.repository;

import br.com.vitalcare.vitalcare.entity.ResponsavelNotificacao;
import br.com.vitalcare.vitalcare.entity.ResponsavelNotificacaoId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface ResponsavelNotificacaoRepository
        extends JpaRepository<ResponsavelNotificacao, ResponsavelNotificacaoId> {

    interface NotificacaoLinha {
        Integer getIdNotificacao();
        String getTipo();
        String getDescricao();
        String getDataHora();          // "2026-10-18T21:45:10"
        String getStatus();
        Integer getIdDependente();
        String getNomeDependente();
        Integer getIdTipoMedicao();
        Double getValor();
        Double getValorSecundario();
    }

    @Query(value = """
            SELECT n.id_notificacao                               AS idNotificacao,
                   n.tipo                                         AS tipo,
                   n.descricao                                    AS descricao,
                   DATE_FORMAT(n.data_hora, '%Y-%m-%dT%H:%i:%s')  AS dataHora,
                   rn.status                                      AS status,
                   n.id_dependente                                AS idDependente,
                   d.nome                                         AS nomeDependente,
                   ds.id_tipo_medicao                             AS idTipoMedicao,
                   ds.valor                                       AS valor,
                   ds.valor_secundario                            AS valorSecundario
            FROM Responsavel_Notificacao rn
            INNER JOIN Notificacao n  ON n.id_notificacao = rn.id_notificacao
            LEFT JOIN Dados_Saude ds  ON ds.id_dados      = n.id_dados
            INNER JOIN Dependente d   ON d.id_dependente  = n.id_dependente
            WHERE rn.id_responsavel = :idResponsavel
            ORDER BY n.data_hora DESC, n.id_notificacao DESC
            LIMIT 50
            """, nativeQuery = true)
    List<NotificacaoLinha> listarDoResponsavel(@Param("idResponsavel") Integer idResponsavel);

    @Modifying
    @Transactional
    @Query(value = """
            UPDATE Responsavel_Notificacao
            SET status = 'Lida'
            WHERE id_responsavel = :idResponsavel AND id_notificacao = :idNotificacao
            """, nativeQuery = true)
    int marcarLida(@Param("idResponsavel") Integer idResponsavel,
                   @Param("idNotificacao") Integer idNotificacao);

    @Modifying
    @Transactional
    @Query(value = """
            UPDATE Responsavel_Notificacao
            SET status = 'Lida'
            WHERE id_responsavel = :idResponsavel AND status = 'Pendente'
            """, nativeQuery = true)
    int marcarTodasLidas(@Param("idResponsavel") Integer idResponsavel);
}