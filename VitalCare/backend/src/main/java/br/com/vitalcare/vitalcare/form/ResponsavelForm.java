package br.com.vitalcare.vitalcare.form;

import br.com.vitalcare.vitalcare.entity.Responsavel;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class ResponsavelForm {

    @NotBlank(message = "O nome é obrigatório")
    private String nome;

    @NotBlank(message = "O e-mail é obrigatório")
    @Email(message = "E-mail inválido")
    private String email;

    @NotBlank(message = "A senha é obrigatória")
    private String senha;

    private String telefone;

    @NotBlank(message = "O tipo é obrigatório")
    private String tipo;

    private String dataNascimento;


    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getSenha() { return senha; }
    public void setSenha(String senha) { this.senha = senha; }

    public String getTelefone() { return telefone; }
    public void setTelefone(String telefone) { this.telefone = telefone; }

    public String getTipo() { return tipo; }
    public void setTipo(String tipo) { this.tipo = tipo; }

    public String getDataNascimento() { return dataNascimento; }
    public void setDataNascimento(String dataNascimento) { this.dataNascimento = dataNascimento; }

    public Responsavel toEntity() {
        Responsavel entidade = new Responsavel();
        entidade.setNome(this.nome);
        entidade.setEmail(this.email);
        entidade.setSenha(this.senha);
        entidade.setTelefone(this.telefone);
        entidade.setTipo(this.tipo);
        entidade.setDataNascimento(this.dataNascimento);
        return entidade;
    }
}