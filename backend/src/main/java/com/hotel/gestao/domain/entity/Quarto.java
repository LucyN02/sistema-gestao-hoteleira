package com.hotel.gestao.domain.entity;

import com.hotel.gestao.domain.enums.StatusQuarto;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "quarto", uniqueConstraints = {
    @UniqueConstraint(name = "uq_quarto_numero", columnNames = "numero")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Quarto {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_quarto")
    private Long idQuarto;

    @Column(nullable = false, length = 10)
    private String numero;

    @Column(nullable = false, length = 30)
    private String tipo;

    @Column(nullable = false)
    private Integer capacidade;

    @Column(name = "valor_diaria", nullable = false, precision = 10, scale = 2)
    private BigDecimal valorDiaria;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private StatusQuarto status = StatusQuarto.DISPONIVEL;
}
