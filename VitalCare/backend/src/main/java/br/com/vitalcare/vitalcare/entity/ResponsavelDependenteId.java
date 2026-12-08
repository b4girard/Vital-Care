package br.com.vitalcare.vitalcare.entity;

import java.io.Serializable;
import java.util.Objects;

public class ResponsavelDependenteId implements Serializable {

    private Integer idResponsavel;
    private Integer idDependente;

    public ResponsavelDependenteId() {}

    public ResponsavelDependenteId(Integer idResponsavel, Integer idDependente) {
        this.idResponsavel = idResponsavel;
        this.idDependente = idDependente;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof ResponsavelDependenteId)) return false;
        ResponsavelDependenteId that = (ResponsavelDependenteId) o;
        return Objects.equals(idResponsavel, that.idResponsavel) &&
                Objects.equals(idDependente, that.idDependente);
    }

    @Override
    public int hashCode() {
        return Objects.hash(idResponsavel, idDependente);
    }
}