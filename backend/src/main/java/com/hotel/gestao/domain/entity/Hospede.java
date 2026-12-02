package com.hotel.gestao.domain.entity;

import com.hotel.gestao.domain.enums.PerfilHospede;
import com.hotel.gestao.domain.enums.TipoDocumento;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "hospede", uniqueConstraints = {
    @UniqueConstraint(name = "uq_hospede_documento", columnNames = "numero_documento")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Hospede {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_hospede")
    private Long idHospede;

    @Column(nullable = false, length = 120)
    private String nome;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_documento", nullable = false, length = 20)
    private TipoDocumento tipoDocumento;

    @Column(name = "numero_documento", nullable = false, length = 30)
    private String numeroDocumento;

    @Column(name = "data_nascimento", nullable = false)
    private LocalDate dataNascimento;

    @Column(length = 20)
    private String telefone;

    @Column(length = 120)
    private String email;

    @Column(nullable = false, length = 200)
    private String endereco;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    @Builder.Default
    private PerfilHospede perfil = PerfilHospede.REGULAR;

    @Column(name = "restricoes_alimentares", columnDefinition = "TEXT")
    private String restricoesAlimentares;

    @Column(columnDefinition = "TEXT")
    private String observacoes;
}
