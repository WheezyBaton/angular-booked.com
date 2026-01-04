package com.bookedapp.backend.controller;

import com.bookedapp.backend.dto.request.LoginRequest;
import com.bookedapp.backend.dto.request.RegisterRequest;
import com.bookedapp.backend.dto.response.AuthResponse;
import com.bookedapp.backend.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.*;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Uwierzytelnianie", description = "Endpointy do rejestracji i logowania użytkowników")
public class AuthController {

    private final UserService userService;

    @Operation(
            summary = "Rejestracja nowego użytkownika",
            description = "Tworzy nowe konto użytkownika na podstawie podanych danych. Domyślnie nadaje rolę CLIENT. Zwraca token JWT."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Pomyślnie zarejestrowano"),
            @ApiResponse(responseCode = "400", description = "Nieprawidłowe dane lub email jest już zajęty")
    })
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request) {
        return ResponseEntity.ok(userService.register(request));
    }

    @Operation(
            summary = "Logowanie użytkownika",
            description = "Weryfikuje email i hasło. Jeśli są poprawne i konto nie jest zbanowane, zwraca token JWT."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Pomyślnie zalogowano"),
            @ApiResponse(responseCode = "401", description = "Błędne dane logowania lub konto zablokowane"),
            @ApiResponse(responseCode = "400", description = "Nieprawidłowe żądanie")
    })
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(userService.authenticate(request));
    }
}