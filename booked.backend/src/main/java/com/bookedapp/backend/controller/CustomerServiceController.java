package com.bookedapp.backend.controller;

import com.bookedapp.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cs")
@RequiredArgsConstructor
public class CustomerServiceController {

    private final UserService userService;

    @PatchMapping("/users/{userId}/ban")
    public ResponseEntity<Void> banUser(@PathVariable Long userId, @RequestParam boolean banned) {
        userService.setBanStatus(userId, banned);
        return ResponseEntity.noContent().build();
    }
}