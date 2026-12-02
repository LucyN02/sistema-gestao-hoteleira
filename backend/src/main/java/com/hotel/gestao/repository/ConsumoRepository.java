package com.hotel.gestao.repository;

import com.hotel.gestao.domain.entity.Consumo;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ConsumoRepository extends JpaRepository<Consumo, Long> {
    List<Consumo> findByReservaIdReserva(Long idReserva);
}
