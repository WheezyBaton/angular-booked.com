package com.bookedapp.backend.controller;

import com.bookedapp.backend.dto.request.PropertyRequest;
import com.bookedapp.backend.dto.request.RoomRequest;
import com.bookedapp.backend.dto.response.PropertyResponse;
import com.bookedapp.backend.dto.response.RoomResponse;
import com.bookedapp.backend.model.Amenity;
import com.bookedapp.backend.model.Property;
import com.bookedapp.backend.model.Room;
import com.bookedapp.backend.model.User;
import com.bookedapp.backend.repository.UserRepository;
import com.bookedapp.backend.service.PropertyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/properties")
@RequiredArgsConstructor
@Tag(name = "Zarządzanie Obiektami", description = "Przeglądanie, dodawanie i edycja obiektów noclegowych")
public class PropertyController {

    private final PropertyService propertyService;
    private final UserRepository userRepository;

    @Operation(summary = "Pobierz aktywne obiekty")
    @GetMapping("/active")
    public ResponseEntity<List<PropertyResponse>> getApprovedProperties() {
        List<Property> properties = propertyService.getApprovedProperties();
        return ResponseEntity.ok(properties.stream().map(this::mapToResponse).toList());
    }

    @Operation(summary = "Pobierz listę udogodnień")
    @GetMapping("/amenities")
    public ResponseEntity<List<String>> getAmenities() {
        return ResponseEntity.ok(propertyService.getAllAmenities().stream()
                .map(Amenity::getName).toList());
    }

    @Operation(summary = "Dodaj nowy obiekt")
    @SecurityRequirement(name = "bearerAuth")
    @PostMapping
    public ResponseEntity<PropertyResponse> addProperty(
            @RequestBody PropertyRequest request,
            @RequestParam Long ownerId
    ) {
        Property property = new Property();
        property.setName(request.getName());
        property.setDescription(request.getDescription());
        property.setCity(request.getCity());
        property.setAddress(request.getAddress());
        if (request.getPhotoUrls() != null) property.setPhotoUrls(request.getPhotoUrls());

        if (request.getRooms() != null) {
            List<Room> rooms = request.getRooms().stream().map(rDto -> {
                Room room = new Room();
                room.setName(rDto.getName());
                room.setQuantity(rDto.getQuantity());
                room.setCapacity(rDto.getCapacity());
                room.setPricePerNight(rDto.getPricePerNight());
                room.setProperty(property);
                return room;
            }).collect(Collectors.toList());
            property.setRooms(rooms);
        }

        Property savedProperty = propertyService.createProperty(property, ownerId, request.getAmenities());
        return ResponseEntity.ok(mapToResponse(savedProperty));
    }

    @Operation(summary = "Wyszukaj pokoje")
    @GetMapping("/search")
    public ResponseEntity<List<PropertyResponse>> searchRooms(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) LocalDate checkIn,
            @RequestParam(required = false) LocalDate checkOut,
            @RequestParam(required = false) List<String> amenities,
            @RequestParam(required = false) Integer guests,
            @RequestParam(required = false) Integer rooms,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice
    ) {
        return ResponseEntity.ok(propertyService.searchAvailableRooms(
                city, checkIn, checkOut, amenities, guests, rooms, minPrice, maxPrice));
    }

    @Operation(summary = "Zaktualizuj obiekt")
    @SecurityRequirement(name = "bearerAuth")
    @PutMapping("/{id}")
    public ResponseEntity<PropertyResponse> updateProperty(
            @PathVariable Long id,
            @RequestBody PropertyRequest request,
            Authentication authentication) {

        User user = getUserByAuth(authentication);
        Property updated = propertyService.updateProperty(id, request, user.getId());
        return ResponseEntity.ok(mapToResponse(updated));
    }

    @Operation(summary = "Zaktualizuj pokój")
    @SecurityRequirement(name = "bearerAuth")
    @PutMapping("/rooms/{roomId}")
    public ResponseEntity<RoomResponse> updateRoom(
            @PathVariable Long roomId,
            @RequestBody RoomRequest request,
            Authentication authentication) {

        User user = getUserByAuth(authentication);
        Room updated = propertyService.updateRoom(roomId, request, user.getId());

        return ResponseEntity.ok(RoomResponse.builder()
                .id(updated.getId())
                .name(updated.getName())
                .quantity(updated.getQuantity())
                .capacity(updated.getCapacity())
                .pricePerNight(updated.getPricePerNight())
                .build());
    }

    @Operation(summary = "Pobierz dostępne pokoje w obiekcie")
    @GetMapping("/{id}/available-rooms")
    public ResponseEntity<List<RoomResponse>> getAvailableRoomsForProperty(
            @PathVariable Long id,
            @RequestParam LocalDate checkIn,
            @RequestParam LocalDate checkOut
    ) {
        return ResponseEntity.ok(propertyService.getAvailableRoomsForProperty(id, checkIn, checkOut));
    }

    @Operation(summary = "Pobierz szczegóły obiektu")
    @GetMapping("/{id}")
    public ResponseEntity<PropertyResponse> getPropertyById(@PathVariable Long id) {
        Property property = propertyService.getPropertyById(id);
        return ResponseEntity.ok(mapToResponse(property));
    }

    @Operation(summary = "Pobierz obiekty właściciela")
    @GetMapping("/owner/{ownerId}")
    public ResponseEntity<List<PropertyResponse>> getPropertiesByOwner(@PathVariable Long ownerId) {
        List<Property> properties = propertyService.getPropertiesByOwner(ownerId);
        return ResponseEntity.ok(properties.stream().map(this::mapToResponse).toList());
    }

    @Operation(summary = "Pobierz listę miast")
    @GetMapping("/cities")
    public ResponseEntity<List<String>> getCities() {
        return ResponseEntity.ok(propertyService.getAllCities());
    }

    private User getUserByAuth(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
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
                .photoCount(property.getPhotoUrls() != null ? property.getPhotoUrls().size() : 0)
                .averageRating(property.getAverageRating() != null ? property.getAverageRating() : 0.0)
                .reviewCount(property.getReviewCount() != null ? property.getReviewCount() : 0)
                .rooms(roomResponses)
                .build();
    }
}