package br.com.vitalcare.vitalcare.form;

import br.com.vitalcare.vitalcare.entity.Dependente;
import jakarta.validation.constraints.NotBlank;

public class DependenteForm {

    @NotBlank(message = "O nome é obrigatório")
    private String nome;

    private String dataNascimento;

    private String telefone;

    private String endereco;

    @NotBlank(message = "O tipo de vínculo é obrigatório")
    private String tipoVinculo;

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

    public Dependente toEntity() {
        Dependente entidade = new Dependente();
        entidade.setNome(this.nome);
        entidade.setDataNascimento(this.dataNascimento);
        entidade.setTelefone(this.telefone);
        entidade.setEndereco(this.endereco);
        return entidade;
    }
}