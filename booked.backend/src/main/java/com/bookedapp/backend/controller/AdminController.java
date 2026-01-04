package com.bookedapp.backend.controller;

import com.bookedapp.backend.model.User;
import com.bookedapp.backend.model.VerificationStatus;
import com.bookedapp.backend.service.PropertyService;
import com.bookedapp.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final PropertyService propertyService;
    private final UserService userService;

    @PatchMapping("/users/{id}/ban")
    public ResponseEntity<Void> banUser(@PathVariable Long id, @RequestParam boolean isBanned) {
        userService.setBanStatus(id, isBanned);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/properties/{id}/verify")
    public ResponseEntity<Void> verifyProperty(
            @PathVariable Long id,
            @RequestParam VerificationStatus status,
            Authentication authentication) {

        User admin = (User) authentication.getPrincipal();
        propertyService.verifyProperty(id, status, admin.getId());

        return ResponseEntity.noContent().build();
    }
}