package com.hotel.gestao.dto;

import com.hotel.gestao.domain.enums.PerfilHospede;
import com.hotel.gestao.domain.enums.TipoDocumento;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;

@Data
public class HospedeDTO {
    private Long idHospede;
    @NotBlank(message = "Nome é obrigatório")
    private String nome;
    @NotNull(message = "Tipo de documento é obrigatório")
    private TipoDocumento tipoDocumento;
    @NotBlank(message = "Número do documento é obrigatório")
    private String numeroDocumento;
    @NotNull(message = "Data de nascimento é obrigatória")
    private LocalDate dataNascimento;
    private String telefone;
    private String email;
    @NotBlank(message = "Endereço é obrigatório")
    private String endereco;
    private PerfilHospede perfil;
    private String restricoesAlimentares;
    private String observacoes;
    private Integer idade;
    private Boolean menorDeIdade;
}
