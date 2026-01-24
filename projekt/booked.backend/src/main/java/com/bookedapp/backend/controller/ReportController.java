package com.bookedapp.backend.controller;

import com.bookedapp.backend.dto.request.ReportRequest;
import com.bookedapp.backend.dto.response.ReportResponse;
import com.bookedapp.backend.model.DecisionStatus;
import com.bookedapp.backend.model.User;
import com.bookedapp.backend.repository.UserRepository;
import com.bookedapp.backend.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
@Tag(name = "Zgłoszenia", description = "System zgłaszania nieprawidłowości (Wymaga autoryzacji)")
@SecurityRequirement(name = "bearerAuth")
public class ReportController {

    private final ReportService reportService;
    private final UserRepository userRepository;

    @Operation(summary = "Utwórz zgłoszenie")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Pomyślnie utworzono zgłoszenie"),
            @ApiResponse(responseCode = "400", description = "Nieprawidłowe dane zgłoszenia (walidacja)"),
            @ApiResponse(responseCode = "401", description = "Brak autoryzacji"),
            @ApiResponse(responseCode = "404", description = "Nie znaleziono zgłaszanego obiektu/rezerwacji lub użytkownika")
    })
    @PostMapping
    public ResponseEntity<ReportResponse> createReport(
            @Valid @RequestBody ReportRequest request,
            Authentication authentication
    ) {
        User user = getUserByAuth(authentication);
        return ResponseEntity.ok(reportService.createReport(user.getId(), request));
    }

    @Operation(summary = "Pobierz wszystkie zgłoszenia")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Pobrano listę zgłoszeń"),
            @ApiResponse(responseCode = "401", description = "Brak autoryzacji"),
            @ApiResponse(responseCode = "403", description = "Brak uprawnień (Tylko Admin/CS)")
    })
    @GetMapping
    public ResponseEntity<List<ReportResponse>> getAllReports() {
        return ResponseEntity.ok(reportService.getAllReports());
    }

    @Operation(summary = "Zaktualizuj status zgłoszenia")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Pomyślnie zaktualizowano status"),
            @ApiResponse(responseCode = "400", description = "Nieprawidłowy status lub brak parametru"),
            @ApiResponse(responseCode = "401", description = "Brak autoryzacji"),
            @ApiResponse(responseCode = "403", description = "Brak uprawnień do edycji zgłoszeń"),
            @ApiResponse(responseCode = "404", description = "Nie znaleziono zgłoszenia")
    })
    @PatchMapping("/{id}/status")
    public ResponseEntity<Void> updateStatus(
            @PathVariable Long id,
            @RequestParam DecisionStatus status,
            Authentication authentication
    ) {
        User user = getUserByAuth(authentication);
        reportService.updateReportStatus(id, status, user.getId());
        return ResponseEntity.noContent().build();
    }

    private User getUserByAuth(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }
}