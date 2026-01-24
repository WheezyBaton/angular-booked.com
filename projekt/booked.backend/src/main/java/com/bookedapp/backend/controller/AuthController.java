package com.bookedapp.backend.controller;

import com.bookedapp.backend.dto.request.LoginRequest;
import com.bookedapp.backend.dto.request.RegisterRequest;
import com.bookedapp.backend.dto.response.AuthResponse;
import com.bookedapp.backend.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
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

    @Operation(summary = "Rejestracja nowego użytkownika")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Pomyślnie zarejestrowano"),
            @ApiResponse(responseCode = "400", description = "Nieprawidłowe dane (np. brak wymaganych pól, złym format emaila)"),
            @ApiResponse(responseCode = "409", description = "Email jest już zajęty")
    })
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(userService.register(request));
    }

    @Operation(summary = "Logowanie użytkownika")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Pomyślnie zalogowano"),
            @ApiResponse(responseCode = "400", description = "Nieprawidłowy format żądania"),
            @ApiResponse(responseCode = "401", description = "Błędne dane logowania (hasło lub email)"),
            @ApiResponse(responseCode = "404", description = "Użytkownik nie istnieje (techniczny błąd spójności)")
    })
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(userService.authenticate(request));
    }
}