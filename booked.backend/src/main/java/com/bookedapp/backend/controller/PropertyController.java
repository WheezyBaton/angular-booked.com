package com.bookedapp.backend.controller;

import com.bookedapp.backend.dto.response.PropertyResponse;
import com.bookedapp.backend.dto.response.RoomResponse;
import com.bookedapp.backend.dto.request.PropertyRequest; // Dodaj import
import com.bookedapp.backend.dto.request.RoomRequest;     // Dodaj import
import com.bookedapp.backend.model.Room;
import com.bookedapp.backend.model.User;                  // Dodaj import
import com.bookedapp.backend.repository.UserRepository;   // Dodaj import
import org.springframework.security.core.Authentication;
import com.bookedapp.backend.model.Property;
import com.bookedapp.backend.service.PropertyService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/properties")
@RequiredArgsConstructor
public class PropertyController {
    private final PropertyService propertyService;
    private final UserRepository userRepository;

    @GetMapping("/active")
    public ResponseEntity<List<PropertyResponse>> getApprovedProperties() {
        List<Property> properties = propertyService.getApprovedProperties();

        List<PropertyResponse> response = properties.stream()
                .map(property -> PropertyResponse.builder()
                        .id(property.getId())
                        .name(property.getName())
                        .city(property.getCity())
                        .address(property.getAddress())
                        .verificationStatus(property.getVerificationStatus())
                        .build())
                .toList();

        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<PropertyResponse> addProperty(@RequestBody Property property, @RequestParam Long ownerId) {
        Property savedProperty = propertyService.createProperty(property, ownerId);

        List<RoomResponse> roomResponses = savedProperty.getRooms().stream()
                .map(room -> RoomResponse.builder()
                        .id(room.getId())
                        .roomNumber(room.getRoomNumber())
                        .capacity(room.getCapacity())
                        .pricePerNight(room.getPricePerNight())
                        .build())
                .toList();

        PropertyResponse response = PropertyResponse.builder()
                .id(savedProperty.getId())
                .name(savedProperty.getName())
                .city(savedProperty.getCity())
                .address(savedProperty.getAddress())
                .verificationStatus(savedProperty.getVerificationStatus())
                .rooms(roomResponses)
                .build();

        return ResponseEntity.ok(response);
    }

    @GetMapping("/search")
    public ResponseEntity<List<RoomResponse>> searchRooms(
            @RequestParam String city,
            @RequestParam LocalDate checkIn,
            @RequestParam LocalDate checkOut) {

        return ResponseEntity.ok(propertyService.searchAvailableRooms(city, checkIn, checkOut));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PropertyResponse> updateProperty(
            @PathVariable Long id,
            @RequestBody PropertyRequest request,
            Authentication authentication) {

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Property updated = propertyService.updateProperty(id, request, user.getId());

        return ResponseEntity.ok(PropertyResponse.builder()
                .id(updated.getId())
                .name(updated.getName())
                .city(updated.getCity())
                .address(updated.getAddress())
                .verificationStatus(updated.getVerificationStatus())
                .build());
    }

    @PutMapping("/rooms/{roomId}")
    public ResponseEntity<RoomResponse> updateRoom(
            @PathVariable Long roomId,
            @RequestBody RoomRequest request,
            Authentication authentication) {

        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Room updated = propertyService.updateRoom(roomId, request, user.getId());

        return ResponseEntity.ok(RoomResponse.builder()
                .id(updated.getId())
                .roomNumber(updated.getRoomNumber())
                .capacity(updated.getCapacity())
                .pricePerNight(updated.getPricePerNight())
                .build());
    }
}