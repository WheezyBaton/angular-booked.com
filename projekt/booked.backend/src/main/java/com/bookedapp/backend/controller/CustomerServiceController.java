package com.bookedapp.backend.controller;

import com.bookedapp.backend.service.UserService;
import io.swagger.v3.oas.annotations.*;
import io.swagger.v3.oas.annotations.responses.*;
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

    @Operation(
            summary = "Zmień status blokady użytkownika",
            description = "Pozwala pracownikom obsługi klienta na zbanowanie lub odblokowanie konta użytkownika."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Pomyślnie zmieniono status blokady"),
            @ApiResponse(responseCode = "403", description = "Brak uprawnień (tylko CUSTOMER_SERVICE lub ADMIN)"),
            @ApiResponse(responseCode = "404", description = "Nie znaleziono użytkownika")
    })
    @PatchMapping("/users/{userId}/ban")
    public ResponseEntity<Void> banUser(
            @Parameter(description = "ID użytkownika", required = true)
            @PathVariable Long userId,

            @Parameter(description = "true = zbanuj, false = odbanuj", required = true)
            @RequestParam boolean banned
    ) {
        userService.setBanStatus(userId, banned);
        return ResponseEntity.noContent().build();
    }
}