package com.bookedapp.backend.controller;

import com.bookedapp.backend.dto.request.LoginRequest;
import com.bookedapp.backend.dto.request.RegisterRequest;
import com.bookedapp.backend.dto.response.AuthResponse;
import com.bookedapp.backend.model.Role;
import com.bookedapp.backend.model.User;
import com.bookedapp.backend.repository.UserRepository;
import com.bookedapp.backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request) {
        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.valueOf(request.getRole()));

        userRepository.save(user);

        String jwt = jwtService.generateToken(user);
        return ResponseEntity.ok(AuthResponse.builder().token(jwt).build());
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        var user = userRepository.findByEmail(request.getEmail())
                .orElseThrow();

        var jwt = jwtService.generateToken(user);
        return ResponseEntity.ok(AuthResponse.builder().token(jwt).build());
    }
}