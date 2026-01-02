package com.bookedapp.backend.controller;

import com.bookedapp.backend.dto.response.PropertyResponse;
import com.bookedapp.backend.dto.response.RoomResponse;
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
}