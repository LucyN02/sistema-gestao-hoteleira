package com.hotel.gestao.repository;

import com.hotel.gestao.domain.entity.Pagamento;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PagamentoRepository extends JpaRepository<Pagamento, Long> {
    List<Pagamento> findByFaturaIdFatura(Long idFatura);
}
