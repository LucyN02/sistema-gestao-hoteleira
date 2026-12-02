package com.hotel.gestao.dto;

import com.hotel.gestao.domain.enums.FormaPagamento;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class PagamentoRequestDTO {
    @NotNull
    private FormaPagamento formaPagamento;
    @NotNull
    private BigDecimal valor;
}
