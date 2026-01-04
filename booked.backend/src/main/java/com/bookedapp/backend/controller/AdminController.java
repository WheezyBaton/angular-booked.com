package com.bookedapp.backend.controller;

import com.bookedapp.backend.model.User;
import com.bookedapp.backend.model.VerificationStatus;
import com.bookedapp.backend.service.PropertyService;
import com.bookedapp.backend.service.UserService;
import io.swagger.v3.oas.annotations.*;
import io.swagger.v3.oas.annotations.responses.*;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@Tag(name = "Panel Administratora", description = "Zarządzanie użytkownikami i weryfikacja obiektów (Wymagana rola ADMIN)")
@SecurityRequirement(name = "bearerAuth")
public class AdminController {

    private final PropertyService propertyService;
    private final UserService userService;

    @Operation(
            summary = "Zbanuj lub odbanuj użytkownika",
            description = "Zmienia status blokady użytkownika. Zbanowany użytkownik nie może wykonywać rezerwacji ani dodawać opinii."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Pomyślnie zmieniono status blokady"),
            @ApiResponse(responseCode = "404", description = "Nie znaleziono użytkownika"),
            @ApiResponse(responseCode = "403", description = "Brak uprawnień (tylko ADMIN)")
    })
    @PatchMapping("/users/{id}/ban")
    public ResponseEntity<Void> banUser(
            @Parameter(description = "ID użytkownika", required = true)
            @PathVariable Long id,

            @Parameter(description = "true = zbanuj, false = odbanuj", required = true)
            @RequestParam boolean isBanned
    ) {
        userService.setBanStatus(id, isBanned);
        return ResponseEntity.noContent().build();
    }

    @Operation(
            summary = "Weryfikacja obiektu noclegowego",
            description = "Zatwierdza (APPROVED) lub odrzuca (REJECTED) obiekt dodany przez właściciela. Tylko zatwierdzone obiekty są widoczne w wyszukiwarce."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Pomyślnie zmieniono status weryfikacji"),
            @ApiResponse(responseCode = "404", description = "Nie znaleziono obiektu"),
            @ApiResponse(responseCode = "403", description = "Brak uprawnień (tylko ADMIN)")
    })
    @PatchMapping("/properties/{id}/verify")
    public ResponseEntity<Void> verifyProperty(
            @Parameter(description = "ID obiektu do weryfikacji", required = true)
            @PathVariable Long id,

            @Parameter(description = "Nowy status (np. APPROVED, REJECTED)", required = true)
            @RequestParam VerificationStatus status,

            @Parameter(hidden = true)
            Authentication authentication
    ) {
        User admin = (User) authentication.getPrincipal();
        propertyService.verifyProperty(id, status, admin.getId());

        return ResponseEntity.noContent().build();
    }
}