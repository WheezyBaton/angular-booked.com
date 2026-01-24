package com.bookedapp.backend.controller;

import com.bookedapp.backend.dto.response.PropertyResponse;
import com.bookedapp.backend.dto.response.RoomResponse;
import com.bookedapp.backend.dto.response.UserResponse;
import com.bookedapp.backend.model.Amenity;
import com.bookedapp.backend.model.DecisionStatus;
import com.bookedapp.backend.model.Property;
import com.bookedapp.backend.model.User;
import com.bookedapp.backend.service.PropertyService;
import com.bookedapp.backend.service.UserService;
import com.bookedapp.backend.repository.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@Tag(name = "Panel Administratora", description = "Zarządzanie użytkownikami i weryfikacja obiektów (Wymagana rola ADMIN)")
@SecurityRequirement(name = "bearerAuth")
public class AdminController {

    private final PropertyService propertyService;
    private final UserService userService;
    private final UserRepository userRepository;

    @Operation(summary = "Zbanuj lub odbanuj użytkownika")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Pomyślnie zmieniono status bana użytkownika"),
            @ApiResponse(responseCode = "404", description = "Użytkownik nie znaleziony"),
            @ApiResponse(responseCode = "401", description = "Brak autoryzacji (nieprawidłowy token)"),
            @ApiResponse(responseCode = "403", description = "Brak uprawnień (Wymagana rola ADMIN)")
    })
    @PatchMapping("/users/{id}/ban")
    public ResponseEntity<Void> banUser(
            @PathVariable Long id,
            @RequestParam boolean isBanned
    ) {
        userService.setBanStatus(id, isBanned);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Weryfikacja obiektu noclegowego")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Pomyślnie zweryfikowano obiekt"),
            @ApiResponse(responseCode = "404", description = "Obiekt nie znaleziony"),
            @ApiResponse(responseCode = "401", description = "Brak autoryzacji (nieprawidłowy token)"),
            @ApiResponse(responseCode = "403", description = "Brak uprawnień (Wymagana rola ADMIN)")
    })
    @PatchMapping("/properties/{id}/verify")
    public ResponseEntity<Void> verifyProperty(
            @PathVariable Long id,
            @RequestParam DecisionStatus status,
            Authentication authentication
    ) {
        User admin = getUserByAuth(authentication);
        propertyService.verifyProperty(id, status, admin.getId());
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Pobierz obiekty wg statusu")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Pobrano listę obiektów"),
            @ApiResponse(responseCode = "401", description = "Brak autoryzacji"),
            @ApiResponse(responseCode = "403", description = "Brak uprawnień")
    })
    @GetMapping("/properties")
    public ResponseEntity<List<PropertyResponse>> getPropertiesByStatus(
            @RequestParam DecisionStatus status
    ) {
        List<Property> properties = propertyService.getPropertiesByStatus(status);
        return ResponseEntity.ok(properties.stream().map(this::mapToResponse).toList());
    }

    @Operation(summary = "Pobierz zbanowanych użytkowników")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Pobrano listę zbanowanych użytkowników"),
            @ApiResponse(responseCode = "401", description = "Brak autoryzacji"),
            @ApiResponse(responseCode = "403", description = "Brak uprawnień")
    })
    @GetMapping("/users/banned")
    public ResponseEntity<List<UserResponse>> getBannedUsers() {
        return ResponseEntity.ok(userService.getBannedUsers());
    }

    private PropertyResponse mapToResponse(Property property) {
        List<RoomResponse> roomResponses = new ArrayList<>();
        if (property.getRooms() != null) {
            roomResponses = property.getRooms().stream()
                    .map(room -> RoomResponse.builder()
                            .id(room.getId())
                            .name(room.getName())
                            .quantity(room.getQuantity())
                            .capacity(room.getCapacity())
                            .pricePerNight(room.getPricePerNight())
                            .build())
                    .toList();
        }

        return PropertyResponse.builder()
                .id(property.getId())
                .name(property.getName())
                .description(property.getDescription())
                .city(property.getCity())
                .address(property.getAddress())
                .ownerId(property.getOwner() != null ? property.getOwner().getId() : null)
                .decisionStatus(property.getDecisionStatus())
                .amenities(property.getAmenities().stream().map(Amenity::getName).toList())
                .photoUrls(property.getPhotoUrls())
                .rooms(roomResponses)
                .build();
    }

    private User getUserByAuth(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Admin not found"));
    }
}