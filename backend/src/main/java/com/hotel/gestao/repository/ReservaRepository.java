package com.hotel.gestao.repository;

import com.hotel.gestao.domain.entity.Reserva;
import com.hotel.gestao.domain.enums.StatusReserva;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface ReservaRepository extends JpaRepository<Reserva, Long> {
    boolean existsByHospedeIdHospede(Long idHospede);

    @Query("""
        SELECT COUNT(r) > 0 FROM Reserva r
        WHERE r.quarto.idQuarto = :idQuarto
          AND r.status IN (com.hotel.gestao.domain.enums.StatusReserva.CONFIRMADA, com.hotel.gestao.domain.enums.StatusReserva.EM_ESTADIA)
          AND :entrada < r.dataSaida
          AND :saida > r.dataEntrada
          AND (:ignoreId IS NULL OR r.idReserva <> :ignoreId)
    """)
    boolean existeSobreposicao(@Param("idQuarto") Long idQuarto, @Param("entrada") LocalDate entrada, @Param("saida") LocalDate saida, @Param("ignoreId") Long ignoreId);

    List<Reserva> findByStatus(StatusReserva status);
}
