package br.com.vitalcare.vitalcare.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "Dados_Saude")
public class DadosSaude {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_dados")
    private Integer idDados;

    @Column(name = "valor")
    private Double valor;

    @Column(name = "data_hora", insertable = false, updatable = false)
    private LocalDateTime dataHora;

    @Column(name = "id_dependente")
    private Integer idDependente;

    @Column(name = "id_relogio")
    private Integer idRelogio;

    @Column(name = "id_tipo_medicao")
    private Integer idTipoMedicao;

    @Column(name = "valor_secundario")
    private Double valorSecundario;

    public Integer getIdDados() {
        return idDados;
    }

    public void setIdDados(Integer idDados) {
        this.idDados = idDados;
    }

    public Double getValor() {
        return valor;
    }

    public void setValor(Double valor) {
        this.valor = valor;
    }

    public LocalDateTime getDataHora() {
        return dataHora;
    }

    public void setDataHora(LocalDateTime dataHora) {
        this.dataHora = dataHora;
    }

    public Integer getIdDependente() {
        return idDependente;
    }

    public void setIdDependente(Integer idDependente) {
        this.idDependente = idDependente;
    }

    public Integer getIdRelogio() {
        return idRelogio;
    }

    public void setIdRelogio(Integer idRelogio) {
        this.idRelogio = idRelogio;
    }

    public Integer getIdTipoMedicao() {
        return idTipoMedicao;
    }

    public void setIdTipoMedicao(Integer idTipoMedicao) {
        this.idTipoMedicao = idTipoMedicao;
    }

    public Double getValorSecundario() {
        return valorSecundario;
    }

    public void setValorSecundario(Double valorSecundario) {
        this.valorSecundario = valorSecundario;
    }
}