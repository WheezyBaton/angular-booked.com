package com.bookedapp.backend.controller;

import com.bookedapp.backend.dto.request.ReviewRequest;
import com.bookedapp.backend.dto.response.ReviewResponse;
import com.bookedapp.backend.model.User;
import com.bookedapp.backend.repository.UserRepository;
import com.bookedapp.backend.service.ReviewService;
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
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
@Tag(name = "Opinie", description = "System oceniania i recenzowania obiektów")
public class ReviewController {

    private final ReviewService reviewService;
    private final UserRepository userRepository;

    @Operation(summary = "Dodaj opinię")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Pomyślnie dodano opinię"),
            @ApiResponse(responseCode = "400", description = "Nieprawidłowe dane (np. ocena spoza skali 1-5) lub rezerwacja nie jest zakończona"),
            @ApiResponse(responseCode = "401", description = "Brak autoryzacji"),
            @ApiResponse(responseCode = "403", description = "Próba ocenienia cudzej rezerwacji"),
            @ApiResponse(responseCode = "404", description = "Nie znaleziono rezerwacji lub użytkownika"),
            @ApiResponse(responseCode = "409", description = "Opinia do tej rezerwacji już istnieje")
    })
    @SecurityRequirement(name = "bearerAuth")
    @PostMapping
    public ResponseEntity<ReviewResponse> addReview(
            @Valid @RequestBody ReviewRequest request,
            Authentication authentication
    ) {
        User user = getUserByAuth(authentication);
        return ResponseEntity.ok(reviewService.addReview(request, user.getId()));
    }

    @Operation(summary = "Pobierz opinie obiektu")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Pobrano listę opinii"),
            @ApiResponse(responseCode = "404", description = "Obiekt o podanym ID nie istnieje")
    })
    @GetMapping("/property/{propertyId}")
    public ResponseEntity<List<ReviewResponse>> getReviews(@PathVariable Long propertyId) {
        return ResponseEntity.ok(reviewService.getPropertyReviews(propertyId));
    }

    private User getUserByAuth(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }
}