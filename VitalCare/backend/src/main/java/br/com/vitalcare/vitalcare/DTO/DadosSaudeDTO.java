package br.com.vitalcare.vitalcare.DTO;

import br.com.vitalcare.vitalcare.entity.DadosSaude;
import java.time.LocalDateTime;

public class DadosSaudeDTO {

    private Integer idDados;
    private Double valor;
    private Double valorSecundario;
    private LocalDateTime dataHora;
    private Integer idDependente;
    private Integer idRelogio;
    private Integer idTipoMedicao;

    public DadosSaudeDTO() {}

    public DadosSaudeDTO(DadosSaude entidade) {
        this.idDados = entidade.getIdDados();
        this.valor = entidade.getValor();
        this.valorSecundario = entidade.getValorSecundario();
        this.dataHora = entidade.getDataHora();
        this.idDependente = entidade.getIdDependente();
        this.idRelogio = entidade.getIdRelogio();
        this.idTipoMedicao = entidade.getIdTipoMedicao();
    }

    public Integer getIdDados() { return idDados; }
    public void setIdDados(Integer idDados) { this.idDados = idDados; }

    public Double getValor() { return valor; }
    public void setValor(Double valor) { this.valor = valor; }

    public Double getValorSecundario() { return valorSecundario; }
    public void setValorSecundario(Double valorSecundario) { this.valorSecundario = valorSecundario; }

    public LocalDateTime getDataHora() { return dataHora; }
    public void setDataHora(LocalDateTime dataHora) { this.dataHora = dataHora; }

    public Integer getIdDependente() { return idDependente; }
    public void setIdDependente(Integer idDependente) { this.idDependente = idDependente; }

    public Integer getIdRelogio() { return idRelogio; }
    public void setIdRelogio(Integer idRelogio) { this.idRelogio = idRelogio; }

    public Integer getIdTipoMedicao() { return idTipoMedicao; }
    public void setIdTipoMedicao(Integer idTipoMedicao) { this.idTipoMedicao = idTipoMedicao; }
}
