package com.hotel.gestao.service;

import com.hotel.gestao.domain.entity.*;
import com.hotel.gestao.domain.enums.*;
import com.hotel.gestao.dto.*;
import com.hotel.gestao.exception.RegraNegocioException;
import com.hotel.gestao.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OperacaoHotelService {
    private final QuartoRepository quartoRepository;
    private final ReservaRepository reservaRepository;
    private final HospedeRepository hospedeRepository;
    private final ConsumoRepository consumoRepository;
    private final FaturaRepository faturaRepository;
    private final PagamentoRepository pagamentoRepository;

    // --- QUARTOS (RF002 / RF006) ---
    public List<Quarto> listarQuartos() {
        return quartoRepository.findAll();
    }

    public List<Quarto> buscarDisponiveis(LocalDate entrada, LocalDate saida, Integer capacidade) {
        if (!saida.isAfter(entrada)) {
            throw new RegraNegocioException("Data de saída deve ser posterior à data de entrada.");
        }
        return quartoRepository.buscarDisponiveis(entrada, saida, capacidade != null ? capacidade : 1);
    }

    @Transactional
    public Quarto salvarQuarto(Quarto quarto) {
        if (quarto.getIdQuarto() == null && quartoRepository.existsByNumero(quarto.getNumero())) {
            throw new RegraNegocioException("Já existe um quarto com o número " + quarto.getNumero());
        }
        return quartoRepository.save(quarto);
    }

    @Transactional
    public Quarto atualizarStatusQuarto(Long idQuarto, StatusQuarto status) {
        Quarto q = quartoRepository.findById(idQuarto)
                .orElseThrow(() -> new RegraNegocioException("Quarto não encontrado."));
        q.setStatus(status);
        return quartoRepository.save(q);
    }

    // --- RESERVAS, CHECK-IN E CHECK-OUT (RF003, RF004, RF005, RF009) ---
    public List<Reserva> listarReservas() {
        return reservaRepository.findAll();
    }

    @Transactional
    public Reserva criarReserva(ReservaRequestDTO dto) {
        if (!dto.getDataSaida().isAfter(dto.getDataEntrada())) {
            throw new RegraNegocioException("Período inválido: saída deve ser maior que entrada (ck_reserva_periodo).");
        }

        Hospede hospede = hospedeRepository.findById(dto.getIdHospede())
                .orElseThrow(() -> new RegraNegocioException("Hóspede não encontrado."));

        // Trigger trg_reserva_titular_maior_idade
        int idade = Period.between(hospede.getDataNascimento(), LocalDate.now()).getYears();
        if (idade < 18) {
            throw new RegraNegocioException("Menor de idade (" + idade + " anos) não pode ser titular da reserva (RF001).");
        }

        Quarto quarto = quartoRepository.findById(dto.getIdQuarto())
                .orElseThrow(() -> new RegraNegocioException("Quarto não encontrado."));

        if (quarto.getStatus() == StatusQuarto.MANUTENCAO) {
            throw new RegraNegocioException("Quarto em manutenção não pode receber reservas.");
        }

        // Trigger trg_reserva_sem_sobreposicao
        if (reservaRepository.existeSobreposicao(quarto.getIdQuarto(), dto.getDataEntrada(), dto.getDataSaida(), null)) {
            throw new RegraNegocioException("Quarto já reservado neste período (RF003).");
        }

        long dias = ChronoUnit.DAYS.between(dto.getDataEntrada(), dto.getDataSaida());
        BigDecimal valorCalculado = (dto.getValor() != null && dto.getValor().compareTo(BigDecimal.ZERO) > 0)
                ? dto.getValor()
                : quarto.getValorDiaria().multiply(BigDecimal.valueOf(dias));

        Reserva reserva = Reserva.builder()
                .hospede(hospede)
                .quarto(quarto)
                .dataEntrada(dto.getDataEntrada())
                .dataSaida(dto.getDataSaida())
                .valor(valorCalculado)
                .politicaReembolso(dto.getPoliticaReembolso() != null ? dto.getPoliticaReembolso() : PoliticaReembolso.NAO_REEMBOLSAVEL)
                .status(StatusReserva.CONFIRMADA)
                .build();

        Reserva salva = reservaRepository.save(reserva);

        // Cria fatura inicial vinculada automaticamente (RF007)
        Fatura fatura = Fatura.builder()
                .reserva(salva)
                .taxas(BigDecimal.ZERO)
                .desconto(BigDecimal.ZERO)
                .dataEmissao(LocalDateTime.now())
                .build();
        faturaRepository.save(fatura);

        return salva;
    }

    @Transactional
    public Reserva realizarCheckin(Long idReserva) {
        Reserva r = reservaRepository.findById(idReserva)
                .orElseThrow(() -> new RegraNegocioException("Reserva não encontrada."));
        if (r.getStatus() != StatusReserva.CONFIRMADA) {
            throw new RegraNegocioException("Apenas reservas CONFIRMADAS podem realizar check-in.");
        }
        r.setStatus(StatusReserva.EM_ESTADIA);
        r.setDataCheckin(LocalDateTime.now());

        Quarto q = r.getQuarto();
        q.setStatus(StatusQuarto.OCUPADO);
        quartoRepository.save(q);

        return reservaRepository.save(r);
    }

    @Transactional
    public Reserva realizarCheckout(Long idReserva) {
        Reserva r = reservaRepository.findById(idReserva)
                .orElseThrow(() -> new RegraNegocioException("Reserva não encontrada."));
        if (r.getStatus() != StatusReserva.EM_ESTADIA) {
            throw new RegraNegocioException("Apenas reservas EM_ESTADIA podem realizar check-out.");
        }
        r.setStatus(StatusReserva.CONCLUIDA);
        r.setDataCheckout(LocalDateTime.now());

        Quarto q = r.getQuarto();
        q.setStatus(StatusQuarto.LIMPEZA); // Libera quarto para limpeza
        quartoRepository.save(q);

        return reservaRepository.save(r);
    }

    @Transactional
    public Reserva cancelarReserva(Long idReserva, boolean noShow) {
        Reserva r = reservaRepository.findById(idReserva)
                .orElseThrow(() -> new RegraNegocioException("Reserva não encontrada."));
        if (r.getStatus() == StatusReserva.CONCLUIDA || r.getStatus() == StatusReserva.CANCELADA) {
            throw new RegraNegocioException("Reserva não pode mais ser cancelada.");
        }
        r.setStatus(noShow ? StatusReserva.NO_SHOW : StatusReserva.CANCELADA);
        if (r.getQuarto().getStatus() == StatusQuarto.OCUPADO) {
            r.getQuarto().setStatus(StatusQuarto.DISPONIVEL);
            quartoRepository.save(r.getQuarto());
        }
        return reservaRepository.save(r);
    }

    // --- CONSUMO, FATURA E PAGAMENTOS (RF005, RF007, RF008) ---
    @Transactional
    public Consumo adicionarConsumo(Long idReserva, ConsumoRequestDTO dto) {
        Reserva r = reservaRepository.findById(idReserva)
                .orElseThrow(() -> new RegraNegocioException("Reserva não encontrada."));
        Consumo c = Consumo.builder()
                .reserva(r)
                .descricao(dto.getDescricao())
                .quantidade(dto.getQuantidade())
                .valorUnitario(dto.getValorUnitario())
                .build();
        return consumoRepository.save(c);
    }

    public FaturaResumoDTO obterResumoFatura(Long idReserva) {
        Reserva r = reservaRepository.findById(idReserva)
                .orElseThrow(() -> new RegraNegocioException("Reserva não encontrada."));
        Fatura f = faturaRepository.findByReservaIdReserva(idReserva)
                .orElseGet(() -> faturaRepository.save(Fatura.builder().reserva(r).build()));

        List<Consumo> consumos = consumoRepository.findByReservaIdReserva(idReserva);
        List<Pagamento> pagamentos = pagamentoRepository.findByFaturaIdFatura(f.getIdFatura());

        BigDecimal totalConsumos = consumos.stream()
                .map(c -> c.getValorUnitario().multiply(BigDecimal.valueOf(c.getQuantidade())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Lógica da VIEW vw_fatura_total: diárias + consumos + taxas - desconto
        BigDecimal totalGeral = r.getValor().add(totalConsumos).add(f.getTaxas()).subtract(f.getDesconto());

        BigDecimal totalPago = pagamentos.stream()
                .filter(p -> p.getStatus() == StatusPagamento.PAGO)
                .map(Pagamento::getValor)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return FaturaResumoDTO.builder()
                .idFatura(f.getIdFatura())
                .idReserva(r.getIdReserva())
                .nomeHospede(r.getHospede().getNome())
                .numeroQuarto(r.getQuarto().getNumero())
                .valorDiarias(r.getValor())
                .valorConsumos(totalConsumos)
                .taxas(f.getTaxas())
                .desconto(f.getDesconto())
                .valorTotal(totalGeral)
                .totalPago(totalPago)
                .saldoPendente(totalGeral.subtract(totalPago).max(BigDecimal.ZERO))
                .dataEmissao(f.getDataEmissao())
                .consumos(consumos)
                .pagamentos(pagamentos)
                .build();
    }

    @Transactional
    public FaturaResumoDTO atualizarAjustesFatura(Long idReserva, BigDecimal taxas, BigDecimal desconto) {
        Fatura f = faturaRepository.findByReservaIdReserva(idReserva)
                .orElseThrow(() -> new RegraNegocioException("Fatura não encontrada."));
        if (taxas != null && taxas.compareTo(BigDecimal.ZERO) >= 0) f.setTaxas(taxas);
        if (desconto != null && desconto.compareTo(BigDecimal.ZERO) >= 0) f.setDesconto(desconto);
        faturaRepository.save(f);
        return obterResumoFatura(idReserva);
    }

    @Transactional
    public Pagamento registrarPagamento(Long idReserva, PagamentoRequestDTO dto) {
        Fatura f = faturaRepository.findByReservaIdReserva(idReserva)
                .orElseThrow(() -> new RegraNegocioException("Fatura não encontrada."));
        if (dto.getValor().compareTo(BigDecimal.ZERO) <= 0) {
            throw new RegraNegocioException("Valor do pagamento deve ser maior que zero.");
        }
        Pagamento p = Pagamento.builder()
                .fatura(f)
                .formaPagamento(dto.getFormaPagamento())
                .valor(dto.getValor())
                .status(StatusPagamento.PAGO)
                .dataPagamento(LocalDateTime.now())
                .build();
        return pagamentoRepository.save(p);
    }

    @Transactional
    public Pagamento reembolsarPagamento(Long idPagamento) {
        Pagamento p = pagamentoRepository.findById(idPagamento)
                .orElseThrow(() -> new RegraNegocioException("Pagamento não encontrado."));
        p.setStatus(StatusPagamento.REEMBOLSADO);
        return pagamentoRepository.save(p);
    }
}
