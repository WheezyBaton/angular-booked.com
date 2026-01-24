package com.bookedapp.backend.controller;

import com.bookedapp.backend.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cs")
@RequiredArgsConstructor
@Tag(name = "Obsługa Klienta", description = "Panel dla pracowników Customer Service (Wymagana rola CUSTOMER_SERVICE)")
@SecurityRequirement(name = "bearerAuth")
public class CustomerServiceController {

    private final UserService userService;

    @Operation(summary = "Zmień status blokady użytkownika")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Pomyślnie zmieniono status blokady"),
            @ApiResponse(responseCode = "400", description = "Brak wymaganych parametrów (np. ?banned=true)"),
            @ApiResponse(responseCode = "401", description = "Brak autoryzacji"),
            @ApiResponse(responseCode = "403", description = "Brak uprawnień (Próba zbanowania admina lub brak roli CS)"),
            @ApiResponse(responseCode = "404", description = "Nie znaleziono użytkownika")
    })
    @PatchMapping("/users/{userId}/ban")
    public ResponseEntity<Void> banUser(
            @PathVariable Long userId,
            @RequestParam boolean banned
    ) {
        userService.setBanStatus(userId, banned);
        return ResponseEntity.noContent().build();
    }
}