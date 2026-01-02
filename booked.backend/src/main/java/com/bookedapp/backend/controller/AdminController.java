package com.bookedapp.backend.controller;

import com.bookedapp.backend.model.VerificationStatus;
import com.bookedapp.backend.service.PropertyService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final PropertyService propertyService;

    @PatchMapping("/properties/{id}/verify")
    public ResponseEntity<Void> verifyProperty(
            @PathVariable Long id,
            @RequestParam VerificationStatus status,
            @RequestParam Long adminId) {
        propertyService.verifyProperty(id, status, adminId);
        return ResponseEntity.noContent().build();
    }
}