package com.hotel.gestao.domain.entity;

import com.hotel.gestao.domain.enums.FormaPagamento;
import com.hotel.gestao.domain.enums.StatusPagamento;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "pagamento", indexes = {
    @Index(name = "idx_pagamento_fatura", columnList = "id_fatura")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Pagamento {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_pagamento")
    private Long idPagamento;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_fatura", nullable = false, foreignKey = @ForeignKey(name = "fk_pagamento_fatura"))
    private Fatura fatura;

    @Enumerated(EnumType.STRING)
    @Column(name = "forma_pagamento", nullable = false, length = 20)
    private FormaPagamento formaPagamento;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal valor;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private StatusPagamento status = StatusPagamento.PENDENTE;

    @Column(name = "data_pagamento")
    private LocalDateTime dataPagamento;
}
