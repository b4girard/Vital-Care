package br.com.vitalcare.vitalcare.DTO;

import br.com.vitalcare.vitalcare.entity.Dependente;

public class DependenteDTO {

    private Integer idDependente;
    private String nome;
    private String dataNascimento;
    private String telefone;
    private String endereco;
    private String tipoVinculo; // vínculo do responsável logado com este paciente

    public DependenteDTO() {}

    public DependenteDTO(Dependente entidade) {
        this.idDependente = entidade.getIdDependente();
        this.nome = entidade.getNome();
        this.dataNascimento = entidade.getDataNascimento();
        this.telefone = entidade.getTelefone();
        this.endereco = entidade.getEndereco();
    }

    public DependenteDTO(Dependente entidade, String tipoVinculo) {
        this(entidade);
        this.tipoVinculo = tipoVinculo;
    }

    public Integer getIdDependente() { return idDependente; }
    public void setIdDependente(Integer idDependente) { this.idDependente = idDependente; }

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }

    public String getDataNascimento() { return dataNascimento; }
    public void setDataNascimento(String dataNascimento) { this.dataNascimento = dataNascimento; }

    public String getTelefone() { return telefone; }
    public void setTelefone(String telefone) { this.telefone = telefone; }

    public String getEndereco() { return endereco; }
    public void setEndereco(String endereco) { this.endereco = endereco; }

    public String getTipoVinculo() { return tipoVinculo; }
    public void setTipoVinculo(String tipoVinculo) { this.tipoVinculo = tipoVinculo; }
}