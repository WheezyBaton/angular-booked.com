package com.bookedapp.backend.controller;

import com.bookedapp.backend.dto.request.ChangePasswordRequest;
import com.bookedapp.backend.dto.request.UserUpdateRequest;
import com.bookedapp.backend.dto.response.UserResponse;
import com.bookedapp.backend.model.User;
import com.bookedapp.backend.repository.UserRepository;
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
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "Profil Użytkownika", description = "Zarządzanie własnym kontem (dane osobowe, hasło)")
@SecurityRequirement(name = "bearerAuth")
public class UserController {

    private final UserService userService;
    private final UserRepository userRepository;

    private Long getUserIdFromAuth(Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return user.getId();
    }

    @Operation(
            summary = "Pobierz dane profilowe",
            description = "Zwraca szczegóły konta zalogowanego użytkownika."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Pobrano dane profilowe"),
            @ApiResponse(responseCode = "403", description = "Brak autoryzacji")
    })
    @GetMapping("/me")
    public ResponseEntity<UserResponse> getMyProfile(
            @Parameter(hidden = true) Authentication authentication
    ) {
        return ResponseEntity.ok(userService.getUserProfile(getUserIdFromAuth(authentication)));
    }

    @Operation(
            summary = "Edytuj dane profilowe",
            description = "Pozwala zmienić imię, nazwisko lub adres email. Jeśli email jest zajęty, zwróci błąd."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Zaktualizowano profil"),
            @ApiResponse(responseCode = "400", description = "Email zajęty przez innego użytkownika")
    })
    @PatchMapping("/me")
    public ResponseEntity<UserResponse> updateMyProfile(
            @RequestBody UserUpdateRequest request,
            @Parameter(hidden = true) Authentication authentication
    ) {
        return ResponseEntity.ok(userService.updateUser(getUserIdFromAuth(authentication), request));
    }

    @Operation(
            summary = "Zmień hasło",
            description = "Wymaga podania starego hasła oraz dwukrotnie nowego hasła."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Hasło zostało zmienione"),
            @ApiResponse(responseCode = "400", description = "Stare hasło jest nieprawidłowe lub nowe hasła się nie zgadzają")
    })
    @PatchMapping("/me/password")
    public ResponseEntity<Void> changePassword(
            @RequestBody ChangePasswordRequest request,
            @Parameter(hidden = true) Authentication authentication
    ) {
        userService.changePassword(getUserIdFromAuth(authentication), request);
        return ResponseEntity.noContent().build();
    }
}