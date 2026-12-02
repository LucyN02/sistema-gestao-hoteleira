package com.hotel.gestao.dto;

import com.hotel.gestao.domain.enums.PoliticaReembolso;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class ReservaRequestDTO {
    @NotNull
    private Long idHospede;
    @NotNull
    private Long idQuarto;
    @NotNull
    private LocalDate dataEntrada;
    @NotNull
    private LocalDate dataSaida;
    private BigDecimal valor;
    private PoliticaReembolso politicaReembolso;
}
