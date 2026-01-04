package com.bookedapp.backend.controller;

import com.bookedapp.backend.dto.request.ReviewRequest;
import com.bookedapp.backend.dto.response.ReviewResponse;
import com.bookedapp.backend.model.User;
import com.bookedapp.backend.repository.UserRepository;
import com.bookedapp.backend.service.ReviewService;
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
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
@Tag(name = "Opinie", description = "System oceniania i recenzowania obiektów")
public class ReviewController {

    private final ReviewService reviewService;
    private final UserRepository userRepository;

    @Operation(
            summary = "Dodaj opinię",
            description = "Pozwala użytkownikowi ocenić zakończony pobyt. Wymaga autoryzacji. Nie można ocenić trwającego pobytu ani cudzej rezerwacji.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Opinia dodana pomyślnie"),
            @ApiResponse(responseCode = "400", description = "Pobyt nie zakończony lub opinia już istnieje"),
            @ApiResponse(responseCode = "403", description = "Próba oceny cudzej rezerwacji lub konto zbanowane"),
            @ApiResponse(responseCode = "404", description = "Nie znaleziono rezerwacji")
    })
    @PostMapping
    public ResponseEntity<ReviewResponse> addReview(
            @RequestBody ReviewRequest request,
            @Parameter(hidden = true) Authentication authentication
    ) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return ResponseEntity.ok(reviewService.addReview(request, user.getId()));
    }

    @Operation(
            summary = "Pobierz opinie obiektu",
            description = "Zwraca listę wszystkich opinii dla danego obiektu noclegowego. Endpoint publiczny."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Pobrano listę opinii")
    })
    @GetMapping("/property/{propertyId}")
    public ResponseEntity<List<ReviewResponse>> getReviews(
            @Parameter(description = "ID obiektu", required = true)
            @PathVariable Long propertyId
    ) {
        return ResponseEntity.ok(reviewService.getPropertyReviews(propertyId));
    }
}