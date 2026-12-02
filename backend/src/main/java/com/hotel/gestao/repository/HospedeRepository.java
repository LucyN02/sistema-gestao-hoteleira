package com.hotel.gestao.repository;

import com.hotel.gestao.domain.entity.Hospede;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface HospedeRepository extends JpaRepository<Hospede, Long> {
    boolean existsByNumeroDocumento(String numeroDocumento);
    boolean existsByNumeroDocumentoAndIdHospedeNot(String numeroDocumento, Long idHospede);
    List<Hospede> findByNomeContainingIgnoreCaseOrNumeroDocumentoContaining(String nome, String doc);
}
