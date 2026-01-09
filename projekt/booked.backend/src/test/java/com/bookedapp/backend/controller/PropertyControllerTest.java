package com.bookedapp.backend.controller;

import com.bookedapp.backend.config.ApplicationConfig;
import com.bookedapp.backend.dto.request.PropertyRequest;
import com.bookedapp.backend.dto.request.RoomRequest;
import com.bookedapp.backend.dto.response.PropertyResponse;
import com.bookedapp.backend.dto.response.RoomResponse;
import com.bookedapp.backend.model.*;
import com.bookedapp.backend.repository.UserRepository;
import com.bookedapp.backend.security.JwtAuthenticationFilter;
import com.bookedapp.backend.security.JwtService;
import com.bookedapp.backend.security.SecurityConfig;
import com.bookedapp.backend.service.PropertyService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(PropertyController.class)
@Import({SecurityConfig.class, ApplicationConfig.class, JwtAuthenticationFilter.class})
class PropertyControllerTest {
    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;

    @MockitoBean private PropertyService propertyService;
    @MockitoBean private UserRepository userRepository;
    @MockitoBean private JwtService jwtService;
    @MockitoBean private UserDetailsService userDetailsService;

    @Test
    @WithMockUser
    void getApprovedProperties_ShouldReturnList() throws Exception {
        Property property = Property.builder()
                .id(1L)
                .name("Hotel Grand")
                .city("Warsaw")
                .verificationStatus(VerificationStatus.APPROVED)
                .amenities(new HashSet<>(Set.of(new Amenity(1L, "WiFi"))))
                .rooms(List.of())
                .build();

        when(propertyService.getApprovedProperties()).thenReturn(List.of(property));

        mockMvc.perform(get("/api/properties/active"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Hotel Grand"))
                .andExpect(jsonPath("$[0].city").value("Warsaw"));
    }

    @Test
    @WithMockUser
    void getAmenities_ShouldReturnListOfStrings() throws Exception {
        Amenity amenity = new Amenity(1L, "Pool");
        when(propertyService.getAllAmenities()).thenReturn(List.of(amenity));

        mockMvc.perform(get("/api/properties/amenities"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0]").value("Pool"));
    }

    @Test
    @WithMockUser
    void addProperty_ShouldReturnCreatedProperty() throws Exception {
        PropertyRequest request = new PropertyRequest();
        request.setName("New Hotel");
        request.setCity("Krakow");
        request.setAmenityNames(List.of("WiFi"));

        Property savedProperty = Property.builder()
                .id(10L)
                .name("New Hotel")
                .city("Krakow")
                .amenities(new HashSet<>())
                .rooms(List.of())
                .build();

        when(propertyService.createProperty(any(Property.class), eq(1L), anyList())).thenReturn(savedProperty);

        mockMvc.perform(post("/api/properties")
                        .param("ownerId", "1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(10L))
                .andExpect(jsonPath("$.name").value("New Hotel"));
    }

    @Test
    @WithMockUser
    void searchRooms_ShouldReturnRoomList() throws Exception {
        RoomResponse roomResponse = RoomResponse.builder()
                .id(100L)
                .name("Standard Room")
                .quantity(5)
                .pricePerNight(BigDecimal.valueOf(200))
                .build();

        PropertyResponse propertyResponse = PropertyResponse.builder()
                .id(1L)
                .name("Grand Hotel")
                .rooms(List.of(roomResponse))
                .build();

        when(propertyService.searchAvailableRooms(
                anyString(),
                any(LocalDate.class),
                any(LocalDate.class),
                anyList(),
                any(),
                any()
        )).thenReturn(List.of(propertyResponse));

        mockMvc.perform(get("/api/properties/search")
                        .param("city", "Warsaw")
                        .param("checkIn", "2026-06-01")
                        .param("checkOut", "2026-06-05")
                        .param("amenities", "WiFi")
                        .param("guests", "2")
                        .param("rooms", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Grand Hotel"))
                .andExpect(jsonPath("$[0].rooms[0].name").value("Standard Room"))
                .andExpect(jsonPath("$[0].rooms[0].quantity").value(5));
    }

    @Test
    @WithMockUser(username = "owner@test.com")
    void updateProperty_ShouldReturnUpdatedProperty() throws Exception {
        Long propertyId = 1L;
        User user = User.builder().id(5L).email("owner@test.com").build();

        PropertyRequest request = new PropertyRequest();
        request.setName("Updated Name");

        Property updatedProperty = Property.builder()
                .id(propertyId)
                .name("Updated Name")
                .city("Warsaw")
                .amenities(new HashSet<>())
                .rooms(List.of())
                .build();

        when(userRepository.findByEmail("owner@test.com")).thenReturn(Optional.of(user));
        when(propertyService.updateProperty(eq(propertyId), any(PropertyRequest.class), eq(5L)))
                .thenReturn(updatedProperty);

        mockMvc.perform(put("/api/properties/{id}", propertyId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Updated Name"));
    }

    @Test
    @WithMockUser(username = "owner@test.com")
    void updateRoom_ShouldReturnUpdatedRoom() throws Exception {
        Long roomId = 20L;
        User user = User.builder().id(5L).email("owner@test.com").build();

        RoomRequest request = new RoomRequest();
        request.setName("Pokój Deluxe");
        request.setQuantity(5);
        request.setPricePerNight(BigDecimal.valueOf(350));

        Room updatedRoom = Room.builder()
                .id(roomId)
                .name("Pokój Deluxe")
                .quantity(5)
                .capacity(2)
                .pricePerNight(BigDecimal.valueOf(350))
                .build();

        when(userRepository.findByEmail("owner@test.com")).thenReturn(Optional.of(user));
        when(propertyService.updateRoom(eq(roomId), any(RoomRequest.class), eq(5L)))
                .thenReturn(updatedRoom);

        mockMvc.perform(put("/api/properties/rooms/{roomId}", roomId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Pokój Deluxe"))
                .andExpect(jsonPath("$.quantity").value(5))
                .andExpect(jsonPath("$.pricePerNight").value(350));
    }
}