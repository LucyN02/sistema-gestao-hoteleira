package com.hotel.gestao.repository;

import com.hotel.gestao.domain.entity.Quarto;
import com.hotel.gestao.domain.enums.StatusQuarto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface QuartoRepository extends JpaRepository<Quarto, Long> {
    boolean existsByNumero(String numero);
    List<Quarto> findByStatus(StatusQuarto status);

    @Query("""
        SELECT q FROM Quarto q
        WHERE q.capacidade >= :capacidade
          AND q.status <> com.hotel.gestao.domain.enums.StatusQuarto.MANUTENCAO
          AND NOT EXISTS (
              SELECT r FROM Reserva r
              WHERE r.quarto = q
                AND r.status IN (com.hotel.gestao.domain.enums.StatusReserva.CONFIRMADA, com.hotel.gestao.domain.enums.StatusReserva.EM_ESTADIA)
                AND :entrada < r.dataSaida
                AND :saida > r.dataEntrada
          )
    """)
    List<Quarto> buscarDisponiveis(@Param("entrada") LocalDate entrada, @Param("saida") LocalDate saida, @Param("capacidade") Integer capacidade);
}
