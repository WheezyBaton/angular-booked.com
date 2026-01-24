package com.bookedapp.backend.controller;

import com.bookedapp.backend.dto.request.ChangePasswordRequest;
import com.bookedapp.backend.dto.request.UserUpdateRequest;
import com.bookedapp.backend.dto.response.UserResponse;
import com.bookedapp.backend.model.User;
import com.bookedapp.backend.repository.UserRepository;
import com.bookedapp.backend.service.UserService;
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

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "Profil Użytkownika", description = "Zarządzanie własnym kontem (dane osobowe, hasło)")
@SecurityRequirement(name = "bearerAuth")
public class UserController {

    private final UserService userService;
    private final UserRepository userRepository;

    @Operation(summary = "Pobierz dane profilowe")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Pobrano dane profilowe"),
            @ApiResponse(responseCode = "401", description = "Brak autoryzacji"),
            @ApiResponse(responseCode = "404", description = "Nie znaleziono użytkownika")
    })
    @GetMapping("/me")
    public ResponseEntity<UserResponse> getMyProfile(Authentication authentication) {
        return ResponseEntity.ok(userService.getUserProfile(getUserIdFromAuth(authentication)));
    }

    @Operation(summary = "Edytuj dane profilowe")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Zaktualizowano profil"),
            @ApiResponse(responseCode = "400", description = "Nieprawidłowe dane (walidacja)"),
            @ApiResponse(responseCode = "401", description = "Brak autoryzacji"),
            @ApiResponse(responseCode = "404", description = "Nie znaleziono użytkownika"),
            @ApiResponse(responseCode = "409", description = "Podany email jest już zajęty")
    })
    @PatchMapping("/me")
    public ResponseEntity<UserResponse> updateMyProfile(
            @Valid @RequestBody UserUpdateRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(userService.updateUser(getUserIdFromAuth(authentication), request));
    }

    @Operation(summary = "Zmień hasło")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Hasło zostało zmienione"),
            @ApiResponse(responseCode = "400", description = "Nieprawidłowe dane (np. stare hasło się nie zgadza, nowe hasła są różne)"),
            @ApiResponse(responseCode = "401", description = "Brak autoryzacji"),
            @ApiResponse(responseCode = "404", description = "Nie znaleziono użytkownika")
    })
    @PatchMapping("/me/password")
    public ResponseEntity<Void> changePassword(
            @Valid @RequestBody ChangePasswordRequest request,
            Authentication authentication
    ) {
        userService.changePassword(getUserIdFromAuth(authentication), request);
        return ResponseEntity.noContent().build();
    }

    private Long getUserIdFromAuth(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return user.getId();
    }
}