package com.hotel.gestao.controller;

import com.hotel.gestao.domain.entity.*;
import com.hotel.gestao.domain.enums.StatusQuarto;
import com.hotel.gestao.dto.*;
import com.hotel.gestao.service.OperacaoHotelService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class HotelOperacaoController {
    private final OperacaoHotelService service;

    // --- QUARTOS ---
    @GetMapping("/quartos")
    public List<Quarto> listarQuartos() {
        return service.listarQuartos();
    }

    @GetMapping("/quartos/disponiveis")
    public List<Quarto> buscarDisponiveis(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate entrada,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate saida,
            @RequestParam(defaultValue = "1") Integer capacidade) {
        return service.buscarDisponiveis(entrada, saida, capacidade);
    }

    @PostMapping("/quartos")
    public ResponseEntity<Quarto> criarQuarto(@RequestBody Quarto quarto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.salvarQuarto(quarto));
    }

    @PatchMapping("/quartos/{id}/status")
    public Quarto atualizarStatusQuarto(@PathVariable Long id, @RequestParam StatusQuarto status) {
        return service.atualizarStatusQuarto(id, status);
    }

    // --- RESERVAS ---
    @GetMapping("/reservas")
    public List<Reserva> listarReservas() {
        return service.listarReservas();
    }

    @PostMapping("/reservas")
    public ResponseEntity<Reserva> criarReserva(@Valid @RequestBody ReservaRequestDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.criarReserva(dto));
    }

    @PostMapping("/reservas/{id}/checkin")
    public Reserva checkin(@PathVariable Long id) {
        return service.realizarCheckin(id);
    }

    @PostMapping("/reservas/{id}/checkout")
    public Reserva checkout(@PathVariable Long id) {
        return service.realizarCheckout(id);
    }

    @PostMapping("/reservas/{id}/cancelar")
    public Reserva cancelar(@PathVariable Long id, @RequestParam(defaultValue = "false") boolean noShow) {
        return service.cancelarReserva(id, noShow);
    }

    // --- CONSUMOS, FATURAS E PAGAMENTOS ---
    @PostMapping("/reservas/{id}/consumos")
    public ResponseEntity<Consumo> adicionarConsumo(@PathVariable Long id, @Valid @RequestBody ConsumoRequestDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.adicionarConsumo(id, dto));
    }

    @GetMapping("/reservas/{id}/fatura")
    public FaturaResumoDTO obterFatura(@PathVariable Long id) {
        return service.obterResumoFatura(id);
    }

    @PatchMapping("/reservas/{id}/fatura")
    public FaturaResumoDTO atualizarFatura(
            @PathVariable Long id,
            @RequestParam(required = false) BigDecimal taxas,
            @RequestParam(required = false) BigDecimal desconto) {
        return service.atualizarAjustesFatura(id, taxas, desconto);
    }

    @PostMapping("/reservas/{id}/pagamentos")
    public ResponseEntity<Pagamento> registrarPagamento(@PathVariable Long id, @Valid @RequestBody PagamentoRequestDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.registrarPagamento(id, dto));
    }

    @PostMapping("/pagamentos/{id}/reembolsar")
    public Pagamento reembolsar(@PathVariable Long id) {
        return service.reembolsarPagamento(id);
    }
}
