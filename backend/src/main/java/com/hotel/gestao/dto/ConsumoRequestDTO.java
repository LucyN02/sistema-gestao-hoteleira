package com.hotel.gestao.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class ConsumoRequestDTO {
    @NotBlank
    private String descricao;
    @NotNull @Min(1)
    private Integer quantidade;
    @NotNull
    private BigDecimal valorUnitario;
}
