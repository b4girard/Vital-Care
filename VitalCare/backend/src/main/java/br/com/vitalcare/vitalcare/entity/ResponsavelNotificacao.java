package br.com.vitalcare.vitalcare.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "Responsavel_Notificacao")
@IdClass(ResponsavelNotificacaoId.class)
public class ResponsavelNotificacao {

    @Id
    @Column(name = "id_responsavel")
    private Integer idResponsavel;

    @Id
    @Column(name = "id_notificacao")
    private Integer idNotificacao;

    // 'Pendente' ou 'Lida' (CHECK no banco)
    @Column(name = "status", nullable = false)
    private String status = "Pendente";

    public Integer getIdResponsavel() { return idResponsavel; }
    public void setIdResponsavel(Integer idResponsavel) { this.idResponsavel = idResponsavel; }

    public Integer getIdNotificacao() { return idNotificacao; }
    public void setIdNotificacao(Integer idNotificacao) { this.idNotificacao = idNotificacao; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
