package com.hotel.gestao.config;

import com.hotel.gestao.domain.entity.*;
import com.hotel.gestao.domain.enums.*;
import com.hotel.gestao.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {
    private final HospedeRepository hospedeRepo;
    private final QuartoRepository quartoRepo;
    private final ReservaRepository reservaRepo;
    private final ConsumoRepository consumoRepo;
    private final FaturaRepository faturaRepo;
    private final PagamentoRepository pagamentoRepo;

    @Override
    public void run(String... args) {
        if (hospedeRepo.count() > 0) return;

        Hospede maria = hospedeRepo.save(Hospede.builder()
                .nome("Maria Souza")
                .tipoDocumento(TipoDocumento.CPF)
                .numeroDocumento("12345678909")
                .dataNascimento(LocalDate.of(1985, 3, 10))
                .telefone("83999990000")
                .email("maria@email.com")
                .endereco("Rua A, 100 - João Pessoa, PB")
                .perfil(PerfilHospede.VIP)
                .restricoesAlimentares("Sem glúten")
                .observacoes("Cliente preferencial de andar alto.")
                .build());

        hospedeRepo.save(Hospede.builder()
                .nome("João Souza")
                .tipoDocumento(TipoDocumento.CPF)
                .numeroDocumento("98765432100")
                .dataNascimento(LocalDate.of(2016, 7, 2))
                .email("joao@email.com")
                .endereco("Rua A, 100 - João Pessoa, PB")
                .perfil(PerfilHospede.REGULAR)
                .observacoes("Dependente menor de idade.")
                .build());

        Hospede lucas = hospedeRepo.save(Hospede.builder()
                .nome("Lucas Mendes")
                .tipoDocumento(TipoDocumento.PASSAPORTE)
                .numeroDocumento("FP982314")
                .dataNascimento(LocalDate.of(1988, 8, 30))
                .telefone("11966665544")
                .email("lucas.mendes@travel.com")
                .endereco("Alameda Santos, 800 - São Paulo, SP")
                .perfil(PerfilHospede.INCOGNITO)
                .restricoesAlimentares("Vegetariano")
                .build());

        Quarto q101 = quartoRepo.save(Quarto.builder().numero("101").tipo("Standard").capacidade(2).valorDiaria(new BigDecimal("200.00")).status(StatusQuarto.OCUPADO).build());
        Quarto q201 = quartoRepo.save(Quarto.builder().numero("201").tipo("Suite").capacidade(4).valorDiaria(new BigDecimal("450.00")).status(StatusQuarto.DISPONIVEL).build());
        quartoRepo.save(Quarto.builder().numero("202").tipo("Deluxe").capacidade(3).valorDiaria(new BigDecimal("350.00")).status(StatusQuarto.LIMPEZA).build());
        quartoRepo.save(Quarto.builder().numero("301").tipo("Master").capacidade(4).valorDiaria(new BigDecimal("620.00")).status(StatusQuarto.MANUTENCAO).build());

        Reserva r1 = reservaRepo.save(Reserva.builder()
                .hospede(maria)
                .quarto(q101)
                .dataEntrada(LocalDate.of(2026, 12, 10))
                .dataSaida(LocalDate.of(2026, 12, 13))
                .valor(new BigDecimal("600.00"))
                .politicaReembolso(PoliticaReembolso.REEMBOLSO_PARCIAL)
                .status(StatusReserva.EM_ESTADIA)
                .dataCheckin(LocalDateTime.now().minusDays(1))
                .build());

        consumoRepo.save(Consumo.builder().reserva(r1).descricao("Frigobar - Água Mineral").quantidade(2).valorUnitario(new BigDecimal("8.00")).build());
        consumoRepo.save(Consumo.builder().reserva(r1).descricao("Room Service - Jantar").quantidade(1).valorUnitario(new BigDecimal("85.00")).build());

        Fatura f1 = faturaRepo.save(Fatura.builder()
                .reserva(r1)
                .desconto(BigDecimal.ZERO)
                .taxas(new BigDecimal("30.00"))
                .dataEmissao(LocalDateTime.now())
                .build());

        pagamentoRepo.save(Pagamento.builder()
                .fatura(f1)
                .formaPagamento(FormaPagamento.PIX)
                .valor(new BigDecimal("300.00"))
                .status(StatusPagamento.PAGO)
                .dataPagamento(LocalDateTime.now())
                .build());

        // Segunda reserva confirmada
        Reserva r2 = reservaRepo.save(Reserva.builder()
                .hospede(lucas)
                .quarto(q201)
                .dataEntrada(LocalDate.of(2026, 12, 15))
                .dataSaida(LocalDate.of(2026, 12, 18))
                .valor(new BigDecimal("1350.00"))
                .politicaReembolso(PoliticaReembolso.REEMBOLSO_TOTAL)
                .status(StatusReserva.CONFIRMADA)
                .build());
        faturaRepo.save(Fatura.builder().reserva(r2).build());
    }
}
