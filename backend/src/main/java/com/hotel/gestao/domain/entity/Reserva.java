package com.hotel.gestao.domain.entity;

import com.hotel.gestao.domain.enums.PoliticaReembolso;
import com.hotel.gestao.domain.enums.StatusReserva;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "reserva", indexes = {
    @Index(name = "idx_reserva_quarto_periodo", columnList = "id_quarto, data_entrada, data_saida"),
    @Index(name = "idx_reserva_hospede", columnList = "id_hospede")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Reserva {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_reserva")
    private Long idReserva;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_hospede", nullable = false, foreignKey = @ForeignKey(name = "fk_reserva_hospede"))
    private Hospede hospede;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_quarto", nullable = false, foreignKey = @ForeignKey(name = "fk_reserva_quarto"))
    private Quarto quarto;

    @Column(name = "data_entrada", nullable = false)
    private LocalDate dataEntrada;

    @Column(name = "data_saida", nullable = false)
    private LocalDate dataSaida;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal valor;

    @Enumerated(EnumType.STRING)
    @Column(name = "politica_reembolso", nullable = false, length = 30)
    @Builder.Default
    private PoliticaReembolso politicaReembolso = PoliticaReembolso.NAO_REEMBOLSAVEL;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private StatusReserva status = StatusReserva.CONFIRMADA;

    @Column(name = "data_checkin")
    private LocalDateTime dataCheckin;

    @Column(name = "data_checkout")
    private LocalDateTime dataCheckout;
}
