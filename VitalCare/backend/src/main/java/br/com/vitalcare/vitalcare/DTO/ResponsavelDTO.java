package br.com.vitalcare.vitalcare.DTO;

import br.com.vitalcare.vitalcare.entity.Responsavel;

public class ResponsavelDTO {

    private Integer idResponsavel;
    private String nome;
    private String email;
    private String telefone;
    private String tipo;
    private String dataNascimento;

    public ResponsavelDTO() {}

    public ResponsavelDTO(Responsavel entidade) {
        this.idResponsavel = entidade.getIdResponsavel();
        this.nome = entidade.getNome();
        this.email = entidade.getEmail();
        this.telefone = entidade.getTelefone();
        this.tipo = entidade.getTipo();
        this.dataNascimento = entidade.getDataNascimento();
    }


    public Integer getIdResponsavel() { return idResponsavel; }
    public void setIdResponsavel(Integer idResponsavel) { this.idResponsavel = idResponsavel; }

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getTelefone() { return telefone; }
    public void setTelefone(String telefone) { this.telefone = telefone; }

    public String getTipo() { return tipo; }
    public void setTipo(String tipo) { this.tipo = tipo; }

    public String getDataNascimento() { return dataNascimento; }
    public void setDataNascimento(String dataNascimento) { this.dataNascimento = dataNascimento; }
}