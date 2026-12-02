package com.hotel.gestao.service;

import com.hotel.gestao.domain.entity.Hospede;
import com.hotel.gestao.domain.enums.PerfilHospede;
import com.hotel.gestao.dto.HospedeDTO;
import com.hotel.gestao.exception.RegraNegocioException;
import com.hotel.gestao.repository.HospedeRepository;
import com.hotel.gestao.repository.ReservaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Period;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class HospedeService {
    private final HospedeRepository hospedeRepository;
    private final ReservaRepository reservaRepository;

    public List<HospedeDTO> listar(String search) {
        List<Hospede> lista = (search != null && !search.isBlank())
                ? hospedeRepository.findByNomeContainingIgnoreCaseOrNumeroDocumentoContaining(search, search)
                : hospedeRepository.findAll();
        return lista.stream().map(this::toDTO).collect(Collectors.toList());
    }

    public HospedeDTO buscarPorId(Long id) {
        Hospede h = hospedeRepository.findById(id)
                .orElseThrow(() -> new RegraNegocioException("Hóspede não encontrado."));
        return toDTO(h);
    }

    @Transactional
    public HospedeDTO criar(HospedeDTO dto) {
        validarRegrasHospede(dto, null);
        Hospede h = Hospede.builder()
                .nome(dto.getNome())
                .tipoDocumento(dto.getTipoDocumento())
                .numeroDocumento(dto.getNumeroDocumento().trim())
                .dataNascimento(dto.getDataNascimento())
                .telefone(dto.getTelefone())
                .email(dto.getEmail())
                .endereco(dto.getEndereco())
                .perfil(dto.getPerfil() != null ? dto.getPerfil() : PerfilHospede.REGULAR)
                .restricoesAlimentares(dto.getRestricoesAlimentares())
                .observacoes(dto.getObservacoes())
                .build();
        return toDTO(hospedeRepository.save(h));
    }

    @Transactional
    public HospedeDTO atualizar(Long id, HospedeDTO dto) {
        Hospede h = hospedeRepository.findById(id)
                .orElseThrow(() -> new RegraNegocioException("Hóspede não encontrado."));
        validarRegrasHospede(dto, id);

        h.setNome(dto.getNome());
        h.setTipoDocumento(dto.getTipoDocumento());
        h.setNumeroDocumento(dto.getNumeroDocumento().trim());
        h.setDataNascimento(dto.getDataNascimento());
        h.setTelefone(dto.getTelefone());
        h.setEmail(dto.getEmail());
        h.setEndereco(dto.getEndereco());
        h.setPerfil(dto.getPerfil() != null ? dto.getPerfil() : PerfilHospede.REGULAR);
        h.setRestricoesAlimentares(dto.getRestricoesAlimentares());
        h.setObservacoes(dto.getObservacoes());
        return toDTO(hospedeRepository.save(h));
    }

    @Transactional
    public void excluir(Long id) {
        if (!hospedeRepository.existsById(id)) {
            throw new RegraNegocioException("Hóspede não encontrado.");
        }
        // FK fk_reserva_hospede ON DELETE RESTRICT
        if (reservaRepository.existsByHospedeIdHospede(id)) {
            throw new RegraNegocioException("Não é possível excluir: hóspede possui reservas vinculadas (fk_reserva_hospede ON DELETE RESTRICT).");
        }
        hospedeRepository.deleteById(id);
    }

    private void validarRegrasHospede(HospedeDTO dto, Long idAtual) {
        // ck_hospede_contato
        boolean semTel = dto.getTelefone() == null || dto.getTelefone().isBlank();
        boolean semEmail = dto.getEmail() == null || dto.getEmail().isBlank();
        if (semTel && semEmail) {
            throw new RegraNegocioException("Regra ck_hospede_contato: informe pelo menos telefone ou e-mail.");
        }
        // uq_hospede_documento
        boolean docDuplicado = (idAtual == null)
                ? hospedeRepository.existsByNumeroDocumento(dto.getNumeroDocumento().trim())
                : hospedeRepository.existsByNumeroDocumentoAndIdHospedeNot(dto.getNumeroDocumento().trim(), idAtual);
        if (docDuplicado) {
            throw new RegraNegocioException("Documento já cadastrado no sistema (uq_hospede_documento).");
        }
    }

    public HospedeDTO toDTO(Hospede h) {
        int idade = Period.between(h.getDataNascimento(), LocalDate.now()).getYears();
        HospedeDTO dto = new HospedeDTO();
        dto.setIdHospede(h.getIdHospede());
        dto.setNome(h.getNome());
        dto.setTipoDocumento(h.getTipoDocumento());
        dto.setNumeroDocumento(h.getNumeroDocumento());
        dto.setDataNascimento(h.getDataNascimento());
        dto.setTelefone(h.getTelefone());
        dto.setEmail(h.getEmail());
        dto.setEndereco(h.getEndereco());
        dto.setPerfil(h.getPerfil());
        dto.setRestricoesAlimentares(h.getRestricoesAlimentares());
        dto.setObservacoes(h.getObservacoes());
        dto.setIdade(idade);
        dto.setMenorDeIdade(idade < 18);
        return dto;
    }
}
