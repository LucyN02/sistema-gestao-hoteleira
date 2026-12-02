package com.hotel.gestao.repository;

import com.hotel.gestao.domain.entity.Fatura;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface FaturaRepository extends JpaRepository<Fatura, Long> {
    Optional<Fatura> findByReservaIdReserva(Long idReserva);
}
