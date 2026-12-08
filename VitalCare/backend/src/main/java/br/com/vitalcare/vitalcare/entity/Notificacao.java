package br.com.vitalcare.vitalcare.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "Notificacao")
public class Notificacao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_notificacao")
    private Integer idNotificacao;

    @Column(name = "descricao", nullable = false)
    private String descricao;

    // o banco preenche com CURRENT_TIMESTAMP
    @Column(name = "data_hora", insertable = false, updatable = false)
    private java.time.LocalDateTime dataHora;

    // Nulo quando a notificação não vem de uma medição (ex.: SOS)
    @Column(name = "id_dados")
    private Integer idDados;

    // 'ALERTA' (medição fora do padrão) ou 'EMERGENCIA' (botão SOS)
    @Column(name = "tipo", nullable = false)
    private String tipo = "ALERTA";

    @Column(name = "id_dependente")
    private Integer idDependente;

    public Integer getIdNotificacao() { return idNotificacao; }
    public void setIdNotificacao(Integer idNotificacao) { this.idNotificacao = idNotificacao; }

    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }

    public java.time.LocalDateTime getDataHora() { return dataHora; }

    public String getTipo() { return tipo; }
    public void setTipo(String tipo) { this.tipo = tipo; }

    public Integer getIdDependente() { return idDependente; }
    public void setIdDependente(Integer idDependente) { this.idDependente = idDependente; }

    public Integer getIdDados() { return idDados; }
    public void setIdDados(Integer idDados) { this.idDados = idDados; }
}