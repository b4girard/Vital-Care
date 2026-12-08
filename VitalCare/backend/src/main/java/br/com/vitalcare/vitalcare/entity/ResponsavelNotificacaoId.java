package br.com.vitalcare.vitalcare.entity;

import java.io.Serializable;
import java.util.Objects;

public class ResponsavelNotificacaoId implements Serializable {

    private Integer idResponsavel;
    private Integer idNotificacao;

    public ResponsavelNotificacaoId() {}

    public ResponsavelNotificacaoId(Integer idResponsavel, Integer idNotificacao) {
        this.idResponsavel = idResponsavel;
        this.idNotificacao = idNotificacao;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof ResponsavelNotificacaoId that)) return false;
        return Objects.equals(idResponsavel, that.idResponsavel)
                && Objects.equals(idNotificacao, that.idNotificacao);
    }

    @Override
    public int hashCode() {
        return Objects.hash(idResponsavel, idNotificacao);
    }
}
