package com.bookedapp.backend.controller;

import com.bookedapp.backend.dto.request.ReportRequest;
import com.bookedapp.backend.dto.response.ReportResponse;
import com.bookedapp.backend.model.ReportStatus;
import com.bookedapp.backend.model.User;
import com.bookedapp.backend.repository.UserRepository;
import com.bookedapp.backend.service.ReportService;
import io.swagger.v3.oas.annotations.*;
import io.swagger.v3.oas.annotations.responses.*;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
@Tag(name = "Zgłoszenia", description = "System zgłaszania nieprawidłowości (Wymaga autoryzacji)")
@SecurityRequirement(name = "bearerAuth")
public class ReportController {

    private final ReportService reportService;
    private final UserRepository userRepository;

    @Operation(
            summary = "Utwórz zgłoszenie",
            description = "Pozwala użytkownikowi zgłosić problem z rezerwacją lub innym użytkownikiem. Wymaga bycia stroną danej rezerwacji."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Zgłoszenie przyjęte"),
            @ApiResponse(responseCode = "400", description = "Użytkownik nie jest powiązany z rezerwacją"),
            @ApiResponse(responseCode = "404", description = "Nie znaleziono rezerwacji lub użytkownika")
    })
    @PostMapping
    public ResponseEntity<ReportResponse> createReport(
            @RequestBody ReportRequest request,
            @Parameter(hidden = true) Authentication authentication) {

        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return ResponseEntity.ok(reportService.createReport(user.getId(), request));
    }

    @Operation(
            summary = "Pobierz wszystkie zgłoszenia",
            description = "Zwraca listę wszystkich zgłoszeń w systemie. Dostępne tylko dla ról: CUSTOMER_SERVICE, ADMIN."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Pobrano listę zgłoszeń"),
            @ApiResponse(responseCode = "403", description = "Brak wystarczających uprawnień")
    })
    @GetMapping
    public ResponseEntity<List<ReportResponse>> getAllReports() {
        return ResponseEntity.ok(reportService.getAllReports());
    }

    @Operation(
            summary = "Zaktualizuj status zgłoszenia",
            description = "Zmiana statusu zgłoszenia (np. na RESOLVED). Dostępne tylko dla ról: CUSTOMER_SERVICE, ADMIN."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Pomyślnie zaktualizowano status"),
            @ApiResponse(responseCode = "403", description = "Brak wystarczających uprawnień"),
            @ApiResponse(responseCode = "404", description = "Nie znaleziono zgłoszenia")
    })
    @PatchMapping("/{id}/status")
    public ResponseEntity<Void> updateStatus(
            @Parameter(description = "ID zgłoszenia") @PathVariable Long id,
            @Parameter(description = "Nowy status") @RequestParam ReportStatus status,
            @Parameter(hidden = true) Authentication authentication) {

        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElseThrow();

        reportService.updateReportStatus(id, status, user.getId());
        return ResponseEntity.noContent().build();
    }
}