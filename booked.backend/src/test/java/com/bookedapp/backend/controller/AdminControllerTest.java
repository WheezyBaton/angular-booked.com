package com.bookedapp.backend.controller;

import com.bookedapp.backend.config.ApplicationConfig;
import com.bookedapp.backend.model.Role;
import com.bookedapp.backend.model.User;
import com.bookedapp.backend.repository.UserRepository;
import com.bookedapp.backend.security.JwtAuthenticationFilter;
import com.bookedapp.backend.security.JwtService;
import com.bookedapp.backend.security.SecurityConfig;
import com.bookedapp.backend.service.PropertyService;
import com.bookedapp.backend.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AdminController.class)
@Import({SecurityConfig.class, ApplicationConfig.class, JwtAuthenticationFilter.class})
class AdminControllerTest {
    @Autowired private MockMvc mockMvc;

    @MockitoBean private UserService userService;
    @MockitoBean private PropertyService propertyService;
    @MockitoBean private UserRepository userRepository;
    @MockitoBean private JwtService jwtService;
    @MockitoBean private UserDetailsService userDetailsService;
    @MockitoBean private AuthenticationProvider authenticationProvider;

    @Test
    @WithMockUser(username = "admin", roles = "ADMIN")
    void banUser_ShouldReturnNoContent() throws Exception {
        mockMvc.perform(patch("/api/admin/users/1/ban")
                        .param("isBanned", "true")
                        .with(csrf()))
                .andExpect(status().isNoContent());

        verify(userService).setBanStatus(eq(1L), eq(true));
    }

    @Test
    void verifyProperty_ShouldReturnNoContent() throws Exception {
        User admin = User.builder()
                .id(99L)
                .email("admin@test.com")
                .password("password")
                .role(Role.ADMIN)
                .build();

        mockMvc.perform(patch("/api/admin/properties/10/verify")
                        .param("status", "APPROVED")
                        .with(user(admin))
                        .with(csrf()))
                .andExpect(status().isNoContent());

        verify(propertyService).verifyProperty(eq(10L), any(), eq(99L));
    }
}