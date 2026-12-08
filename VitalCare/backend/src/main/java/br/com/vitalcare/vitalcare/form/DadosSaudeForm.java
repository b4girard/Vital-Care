package br.com.vitalcare.vitalcare.form;

import br.com.vitalcare.vitalcare.entity.DadosSaude;
import jakarta.validation.constraints.NotNull;

public class DadosSaudeForm {

    @NotNull(message = "O valor é obrigatório")
    private Double valor;

    private Double valorSecundario; // usado só para pressão arterial (sistólica/diastólica)

    @NotNull(message = "O id do dependente é obrigatório")
    private Integer idDependente;

    private Integer idRelogio; // pode ser nulo se a medição for manual, sem relógio

    @NotNull(message = "O tipo de medição é obrigatório")
    private Integer idTipoMedicao;


    public Double getValor() { return valor; }
    public void setValor(Double valor) { this.valor = valor; }

    public Double getValorSecundario() { return valorSecundario; }
    public void setValorSecundario(Double valorSecundario) { this.valorSecundario = valorSecundario; }

    public Integer getIdDependente() { return idDependente; }
    public void setIdDependente(Integer idDependente) { this.idDependente = idDependente; }

    public Integer getIdRelogio() { return idRelogio; }
    public void setIdRelogio(Integer idRelogio) { this.idRelogio = idRelogio; }

    public Integer getIdTipoMedicao() { return idTipoMedicao; }
    public void setIdTipoMedicao(Integer idTipoMedicao) { this.idTipoMedicao = idTipoMedicao; }

    public DadosSaude toEntity() {
        DadosSaude entidade = new DadosSaude();
        entidade.setValor(this.valor);
        entidade.setValorSecundario(this.valorSecundario);
        entidade.setIdDependente(this.idDependente);
        entidade.setIdRelogio(this.idRelogio);
        entidade.setIdTipoMedicao(this.idTipoMedicao);
        return entidade;
    }
}