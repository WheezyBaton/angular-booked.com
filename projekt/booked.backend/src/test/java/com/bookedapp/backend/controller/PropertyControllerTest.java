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
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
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
                .decisionStatus(DecisionStatus.APPROVED)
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
        request.setAmenities(List.of("WiFi"));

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
                .photoCount(1)
                .averageRating(4.0)
                .reviewCount(5)
                .build();

        when(propertyService.searchAvailableRooms(
                anyString(),
                any(LocalDate.class),
                any(LocalDate.class),
                anyList(),
                any(),
                any(),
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

    @Test
    void addProperty_ShouldMapPhotosAndRooms_WhenProvided() throws Exception {
        Long ownerId = 1L;

        PropertyRequest request = new PropertyRequest();
        request.setName("Luxury Villa");
        request.setCity("Gdańsk");
        request.setAddress("Długa 1");
        request.setPhotoUrls(List.of("http://img1.com", "http://img2.com"));

        RoomRequest roomReq = new RoomRequest();
        roomReq.setName("Suite");
        roomReq.setQuantity(2);
        roomReq.setCapacity(4);
        roomReq.setPricePerNight(BigDecimal.valueOf(500));
        request.setRooms(List.of(roomReq));
        request.setAmenities(List.of("WiFi"));

        Property savedProperty = new Property();
        savedProperty.setId(100L);
        savedProperty.setName("Luxury Villa");
        savedProperty.setPhotoUrls(List.of("http://img1.com", "http://img2.com"));

        Room savedRoom = new Room();
        savedRoom.setId(1L);
        savedRoom.setName("Suite");
        savedRoom.setProperty(savedProperty);
        savedProperty.setRooms(List.of(savedRoom));

        when(propertyService.createProperty(any(Property.class), eq(ownerId), anyList()))
                .thenReturn(savedProperty);

        mockMvc.perform(post("/api/properties")
                        .param("ownerId", String.valueOf(ownerId))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .with(user("owner").roles("OWNER"))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(100L))
                .andExpect(jsonPath("$.photoUrls.length()").value(2))
                .andExpect(jsonPath("$.rooms.length()").value(1))
                .andExpect(jsonPath("$.rooms[0].name").value("Suite"));

        verify(propertyService).createProperty(argThat(p ->
                p.getPhotoUrls().size() == 2 &&
                        p.getRooms().size() == 1 &&
                        p.getRooms().get(0).getName().equals("Suite")
        ), eq(ownerId), anyList());
    }

    @Test
    void getAvailableRoomsForProperty_ShouldReturnList() throws Exception {
        Long propertyId = 10L;
        LocalDate checkIn = LocalDate.now().plusDays(1);
        LocalDate checkOut = LocalDate.now().plusDays(5);

        RoomResponse roomResp = RoomResponse.builder()
                .id(1L)
                .name("Deluxe")
                .pricePerNight(BigDecimal.valueOf(200))
                .build();

        when(propertyService.getAvailableRoomsForProperty(propertyId, checkIn, checkOut))
                .thenReturn(List.of(roomResp));

        mockMvc.perform(get("/api/properties/{id}/available-rooms", propertyId)
                        .param("checkIn", checkIn.toString())
                        .param("checkOut", checkOut.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].name").value("Deluxe"));
    }

    @Test
    void getPropertyById_ShouldReturnDetails_WhenExists() throws Exception {
        Long propId = 1L;
        User owner = new User();
        owner.setId(55L);

        Property property = new Property();
        property.setId(propId);
        property.setName("Hotel");
        property.setOwner(owner);
        property.setReviewCount(10);
        property.setAverageRating(4.5);
        property.setPhotoUrls(List.of("url1"));
        property.setAmenities(Set.of(new Amenity(1L, "WiFi")));

        when(propertyService.getPropertyById(propId)).thenReturn(property);

        mockMvc.perform(get("/api/properties/{id}", propId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(propId))
                .andExpect(jsonPath("$.ownerId").value(55L))
                .andExpect(jsonPath("$.reviewCount").value(10))
                .andExpect(jsonPath("$.photoCount").value(1))
                .andExpect(jsonPath("$.amenities[0]").value("WiFi"));
    }

    @Test
    void getPropertyById_ShouldHandleNullFields_InMapping() throws Exception {
        Long propId = 2L;
        Property property = new Property();
        property.setId(propId);
        property.setName("Empty Hotel");
        property.setOwner(null);
        property.setPhotoUrls(null);
        property.setRooms(null);
        property.setAverageRating(null);
        property.setReviewCount(null);
        property.setAmenities(Collections.emptySet());

        when(propertyService.getPropertyById(propId)).thenReturn(property);

        mockMvc.perform(get("/api/properties/{id}", propId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ownerId").isEmpty())
                .andExpect(jsonPath("$.photoCount").value(0))
                .andExpect(jsonPath("$.averageRating").value(0.0))
                .andExpect(jsonPath("$.reviewCount").value(0))
                .andExpect(jsonPath("$.rooms").isEmpty());
    }

    @Test
    void getPropertiesByOwner_ShouldReturnList() throws Exception {
        Long ownerId = 5L;
        Property p1 = new Property();
        p1.setId(10L);
        p1.setName("Prop 1");
        p1.setAmenities(Collections.emptySet());

        when(propertyService.getPropertiesByOwner(ownerId)).thenReturn(List.of(p1));

        mockMvc.perform(get("/api/properties/owner/{ownerId}", ownerId)
                        .with(user("testUser")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].name").value("Prop 1"));
    }

    @Test
    void getCities_ShouldReturnList() throws Exception {
        when(propertyService.getAllCities()).thenReturn(List.of("Warsaw", "Krakow"));

        mockMvc.perform(get("/api/properties/cities"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0]").value("Warsaw"));
    }
}