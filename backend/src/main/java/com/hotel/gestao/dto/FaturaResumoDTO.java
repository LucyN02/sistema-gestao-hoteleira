package com.hotel.gestao.dto;

import com.hotel.gestao.domain.entity.Consumo;
import com.hotel.gestao.domain.entity.Pagamento;
import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data @Builder
public class FaturaResumoDTO {
    private Long idFatura;
    private Long idReserva;
    private String nomeHospede;
    private String numeroQuarto;
    private BigDecimal valorDiarias;
    private BigDecimal valorConsumos;
    private BigDecimal taxas;
    private BigDecimal desconto;
    private BigDecimal valorTotal; // Equivalente à VIEW vw_fatura_total
    private BigDecimal totalPago;
    private BigDecimal saldoPendente;
    private LocalDateTime dataEmissao;
    private List<Consumo> consumos;
    private List<Pagamento> pagamentos;
}
