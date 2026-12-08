package br.com.vitalcare.vitalcare.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "Responsavel_Dependente")
@IdClass(ResponsavelDependenteId.class)
public class ResponsavelDependente {

    @Id
    @Column(name = "id_responsavel")
    private Integer idResponsavel;

    @Id
    @Column(name = "id_dependente")
    private Integer idDependente;

    @Column(name = "tipo_vinculo", nullable = false)
    private String tipoVinculo;

    public Integer getIdResponsavel() { return idResponsavel; }
    public void setIdResponsavel(Integer idResponsavel) { this.idResponsavel = idResponsavel; }

    public Integer getIdDependente() { return idDependente; }
    public void setIdDependente(Integer idDependente) { this.idDependente = idDependente; }

    public String getTipoVinculo() { return tipoVinculo; }
    public void setTipoVinculo(String tipoVinculo) { this.tipoVinculo = tipoVinculo; }
}