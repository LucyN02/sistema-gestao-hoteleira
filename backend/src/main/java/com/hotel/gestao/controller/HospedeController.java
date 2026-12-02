package com.hotel.gestao.controller;

import com.hotel.gestao.dto.HospedeDTO;
import com.hotel.gestao.service.HospedeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/hospedes")
@RequiredArgsConstructor
public class HospedeController {
    private final HospedeService hospedeService;

    @GetMapping
    public List<HospedeDTO> listar(@RequestParam(required = false) String search) {
        return hospedeService.listar(search);
    }

    @GetMapping("/{id}")
    public HospedeDTO buscarPorId(@PathVariable Long id) {
        return hospedeService.buscarPorId(id);
    }

    @PostMapping
    public ResponseEntity<HospedeDTO> criar(@Valid @RequestBody HospedeDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(hospedeService.criar(dto));
    }

    @PutMapping("/{id}")
    public HospedeDTO atualizar(@PathVariable Long id, @Valid @RequestBody HospedeDTO dto) {
        return hospedeService.atualizar(id, dto);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        hospedeService.excluir(id);
        return ResponseEntity.noContent().build();
    }
}
