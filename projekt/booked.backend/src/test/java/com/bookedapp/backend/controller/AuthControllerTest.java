package com.bookedapp.backend.controller;

import com.bookedapp.backend.dto.request.LoginRequest;
import com.bookedapp.backend.dto.request.RegisterRequest;
import com.bookedapp.backend.dto.response.AuthResponse;
import com.bookedapp.backend.model.Role;
import com.bookedapp.backend.repository.UserRepository;
import com.bookedapp.backend.security.JwtService;
import com.bookedapp.backend.service.UserService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AuthController.class)
@AutoConfigureMockMvc(addFilters = false)
class AuthControllerTest {
    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;

    @MockitoBean private AuthenticationManager authenticationManager;
    @MockitoBean private UserService userService;
    @MockitoBean private JwtService jwtService;
    @MockitoBean private UserRepository userRepository;
    @MockitoBean private PasswordEncoder passwordEncoder;

    @Test
    void register_ShouldReturnToken_WhenSuccess() throws Exception {
        RegisterRequest request = RegisterRequest.builder()
                .firstName("New")
                .lastName("User")
                .email("new@test.com")
                .password("pass")
                .role(Role.CLIENT)
                .build();

        String mockToken = "mock.jwt.token";
        AuthResponse authResponse = AuthResponse.builder().token(mockToken).build();

        when(passwordEncoder.encode(any())).thenReturn("encodedPass");
        when(userService.register(any(RegisterRequest.class))).thenReturn(authResponse);

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value(mockToken));
    }

    @Test
    void login_ShouldReturnToken_WhenCredentialsCorrect() throws Exception {
        LoginRequest request = LoginRequest.builder()
                .email("test@test.com")
                .password("pass")
                .build();

        String mockToken = "login.token.123";
        AuthResponse authResponse = AuthResponse.builder().token(mockToken).build();

        when(userService.authenticate(any(LoginRequest.class))).thenReturn(authResponse);

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value(mockToken));
    }
}