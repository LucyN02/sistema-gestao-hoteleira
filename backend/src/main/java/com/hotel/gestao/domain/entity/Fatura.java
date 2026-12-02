package com.hotel.gestao.domain.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "fatura", uniqueConstraints = {
    @UniqueConstraint(name = "uq_fatura_reserva", columnNames = "id_reserva")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Fatura {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_fatura")
    private Long idFatura;

    @OneToOne(optional = false)
    @JoinColumn(name = "id_reserva", nullable = false, foreignKey = @ForeignKey(name = "fk_fatura_reserva"))
    private Reserva reserva;

    @Column(nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal desconto = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal taxas = BigDecimal.ZERO;

    @Column(name = "data_emissao", nullable = false)
    @Builder.Default
    private LocalDateTime dataEmissao = LocalDateTime.now();
}
