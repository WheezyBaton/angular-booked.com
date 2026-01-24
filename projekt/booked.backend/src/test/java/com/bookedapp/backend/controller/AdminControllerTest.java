package com.bookedapp.backend.controller;

import com.bookedapp.backend.config.ApplicationConfig;
import com.bookedapp.backend.model.*;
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

import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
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

        when(userRepository.findByEmail("admin@test.com")).thenReturn(Optional.of(admin));

        mockMvc.perform(patch("/api/admin/properties/10/verify")
                        .param("status", "APPROVED")
                        .with(user(admin))
                        .with(csrf()))
                .andExpect(status().isNoContent());

        verify(propertyService).verifyProperty(eq(10L), eq(DecisionStatus.APPROVED), eq(99L));
    }

    @Test
    void getPropertiesByStatus_ShouldReturnMappedList() throws Exception {
        DecisionStatus status = DecisionStatus.PENDING;

        User owner = new User();
        owner.setId(99L);

        Room room = new Room();
        room.setId(1L);
        room.setName("Single Room");
        room.setQuantity(10);
        room.setCapacity(1);
        room.setPricePerNight(BigDecimal.valueOf(100));

        Property property = new Property();
        property.setId(10L);
        property.setName("Test Hotel");
        property.setDescription("Desc");
        property.setCity("Warsaw");
        property.setAddress("Main St");
        property.setOwner(owner);
        property.setDecisionStatus(status);
        property.setPhotoUrls(List.of("url1", "url2"));

        Amenity amenity = new Amenity();
        amenity.setName("WiFi");
        property.setAmenities(Set.of(amenity));

        room.setProperty(property);
        property.setRooms(List.of(room));

        when(propertyService.getPropertiesByStatus(status)).thenReturn(List.of(property));

        mockMvc.perform(get("/api/admin/properties")
                        .param("status", status.name())
                        .with(user("admin").roles("ADMIN")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(10L))
                .andExpect(jsonPath("$[0].name").value("Test Hotel"))
                .andExpect(jsonPath("$[0].ownerId").value(99L))
                .andExpect(jsonPath("$[0].amenities[0]").value("WiFi"))
                .andExpect(jsonPath("$[0].rooms[0].name").value("Single Room"))
                .andExpect(jsonPath("$[0].rooms[0].pricePerNight").value(100));
    }

    @Test
    void getPropertiesByStatus_ShouldHandleNullFieldsInMapping() throws Exception {
        Property property = new Property();
        property.setId(20L);
        property.setName("Empty Property");
        property.setOwner(null);
        property.setRooms(null);
        property.setAmenities(Collections.emptySet());

        when(propertyService.getPropertiesByStatus(DecisionStatus.APPROVED)).thenReturn(List.of(property));

        mockMvc.perform(get("/api/admin/properties")
                        .param("status", "APPROVED")
                        .with(user("admin").roles("ADMIN")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(20L))
                .andExpect(jsonPath("$[0].ownerId").isEmpty())
                .andExpect(jsonPath("$[0].rooms").isArray())
                .andExpect(jsonPath("$[0].rooms").isEmpty());
    }
}