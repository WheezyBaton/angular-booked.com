package com.bookedapp.backend.controller;

import com.bookedapp.backend.dto.response.PropertyResponse;
import com.bookedapp.backend.model.Property;
import com.bookedapp.backend.service.PropertyService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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
    public ResponseEntity<Property> addProperty(@RequestBody Property property, @RequestParam Long ownerId) {
        return ResponseEntity.ok(propertyService.createProperty(property, ownerId));
    }
}