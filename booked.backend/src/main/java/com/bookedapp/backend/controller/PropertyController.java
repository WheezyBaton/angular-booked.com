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
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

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
                .map(this::mapToResponse)
                .toList();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/amenities")
    public ResponseEntity<List<String>> getAmenities() {
        return ResponseEntity.ok(propertyService.getAllAmenities().stream()
                .map(Amenity::getName).toList());
    }

    @PostMapping
    public ResponseEntity<PropertyResponse> addProperty(@RequestBody PropertyRequest request, @RequestParam Long ownerId) {
        Property property = new Property();
        property.setName(request.getName());
        property.setDescription(request.getDescription());
        property.setCity(request.getCity());
        property.setAddress(request.getAddress());

        if (request.getPhotoUrls() != null) {
            property.setPhotoUrls(request.getPhotoUrls());
        }

        if (request.getRooms() != null) {
            List<Room> rooms = request.getRooms().stream().map(rDto -> {
                Room room = new Room();
                room.setRoomNumber(rDto.getRoomNumber());
                room.setCapacity(rDto.getCapacity());
                room.setPricePerNight(rDto.getPricePerNight());
                room.setProperty(property);
                return room;
            }).collect(Collectors.toList());
            property.setRooms(rooms);
        }

        Property savedProperty = propertyService.createProperty(property, ownerId, request.getAmenityNames());

        return ResponseEntity.ok(mapToResponse(savedProperty));
    }

    @GetMapping("/search")
    public ResponseEntity<List<RoomResponse>> searchRooms(
            @RequestParam String city,
            @RequestParam LocalDate checkIn,
            @RequestParam LocalDate checkOut,
            @RequestParam(required = false) List<String> amenities) {

        return ResponseEntity.ok(propertyService.searchAvailableRooms(city, checkIn, checkOut, amenities));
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
        return ResponseEntity.ok(mapToResponse(updated));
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

    private PropertyResponse mapToResponse(Property property) {
        List<RoomResponse> roomResponses = new ArrayList<>();
        if (property.getRooms() != null) {
            roomResponses = property.getRooms().stream()
                    .map(room -> RoomResponse.builder()
                            .id(room.getId())
                            .roomNumber(room.getRoomNumber())
                            .capacity(room.getCapacity())
                            .pricePerNight(room.getPricePerNight())
                            .build())
                    .toList();
        }

        return PropertyResponse.builder()
                .id(property.getId())
                .name(property.getName())
                .city(property.getCity())
                .address(property.getAddress())
                .verificationStatus(property.getVerificationStatus())
                .amenities(property.getAmenities().stream().map(Amenity::getName).toList())
                .photoUrls(property.getPhotoUrls())
                .rooms(roomResponses)
                .build();
    }
}