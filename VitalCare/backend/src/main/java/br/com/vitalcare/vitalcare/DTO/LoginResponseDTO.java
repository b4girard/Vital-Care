package br.com.vitalcare.vitalcare.DTO;

public class LoginResponseDTO {

    private String token;
    private ResponsavelDTO responsavel;

    public LoginResponseDTO(String token, ResponsavelDTO responsavel) {
        this.token = token;
        this.responsavel = responsavel;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public ResponsavelDTO getResponsavel() { return responsavel; }
    public void setResponsavel(ResponsavelDTO responsavel) { this.responsavel = responsavel; }
}