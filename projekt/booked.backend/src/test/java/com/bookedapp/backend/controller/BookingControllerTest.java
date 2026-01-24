package com.bookedapp.backend.controller;

import com.bookedapp.backend.config.ApplicationConfig;
import com.bookedapp.backend.dto.request.BookingRequest;
import com.bookedapp.backend.dto.response.BookingResponse;
import com.bookedapp.backend.dto.response.PropertyBookingsResponse;
import com.bookedapp.backend.dto.response.PropertySummaryDto;
import com.bookedapp.backend.model.*;
import com.bookedapp.backend.repository.UserRepository;
import com.bookedapp.backend.security.JwtAuthenticationFilter;
import com.bookedapp.backend.security.JwtService;
import com.bookedapp.backend.security.SecurityConfig;
import com.bookedapp.backend.service.BookingService;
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
import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(BookingController.class)
@Import({SecurityConfig.class, ApplicationConfig.class, JwtAuthenticationFilter.class})
class BookingControllerTest {
    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;

    @MockitoBean private BookingService bookingService;
    @MockitoBean private UserRepository userRepository;
    @MockitoBean private JwtService jwtService;
    @MockitoBean private UserDetailsService userDetailsService;

    @Test
    @WithMockUser(username = "client@test.com")
    void createBooking_ShouldReturnResponse_WhenValid() throws Exception {
        BookingRequest request = new BookingRequest();
        request.setRoomId(10L);
        request.setCheckInDate(LocalDate.now().plusDays(1));
        request.setCheckOutDate(LocalDate.now().plusDays(5));

        User user = User.builder().id(1L).email("client@test.com").build();
        Property property = Property.builder().id(55L).name("Nice Hotel").build();
        Room room = Room.builder()
                .id(10L)
                .name("Pokój Standard")
                .quantity(10)
                .property(property)
                .pricePerNight(BigDecimal.valueOf(125))
                .build();

        Booking createdBooking = Booking.builder()
                .id(100L)
                .user(user)
                .room(room)
                .checkInDate(request.getCheckInDate())
                .checkOutDate(request.getCheckOutDate())
                .totalPrice(BigDecimal.valueOf(500))
                .status(BookingStatus.PENDING)
                .build();

        when(userRepository.findByEmail("client@test.com")).thenReturn(Optional.of(user));
        when(bookingService.createBooking(eq(1L), eq(10L), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(createdBooking);

        mockMvc.perform(post("/api/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(100L))
                .andExpect(jsonPath("$.totalPrice").value(500));
    }

    @Test
    @WithMockUser(username = "client@test.com")
    void getMyBookings_ShouldReturnList() throws Exception {
        User user = User.builder().id(1L).email("client@test.com").build();
        BookingResponse bookingResponse = BookingResponse.builder()
                .id(100L)
                .totalPrice(BigDecimal.valueOf(200))
                .property(PropertySummaryDto.builder().name("Hotel A").build())
                .build();

        when(userRepository.findByEmail("client@test.com")).thenReturn(Optional.of(user));
        when(bookingService.getUserBookings(1L)).thenReturn(List.of(bookingResponse));

        mockMvc.perform(get("/api/bookings/my"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.size()").value(1));
    }

    @Test
    @WithMockUser(username = "client@test.com")
    void cancelBooking_ShouldReturnNoContent() throws Exception {
        Long bookingId = 100L;
        User user = User.builder().id(1L).email("client@test.com").build();

        when(userRepository.findByEmail("client@test.com")).thenReturn(Optional.of(user));
        doNothing().when(bookingService).cancelBooking(bookingId, 1L);

        mockMvc.perform(patch("/api/bookings/{id}/cancel", bookingId)
                        .with(csrf()))
                .andExpect(status().isNoContent());
    }

    @Test
    void completeBooking_ShouldReturnNoContent() throws Exception {
        Long bookingId = 1L;
        User user = new User();
        user.setId(10L);
        user.setEmail("owner@test.com");

        when(userRepository.findByEmail("owner@test.com")).thenReturn(Optional.of(user));

        mockMvc.perform(patch("/api/bookings/{id}/complete", bookingId)
                        .with(user("owner@test.com").roles("OWNER"))
                        .with(csrf()))
                .andExpect(status().isNoContent());

        verify(bookingService).completeBooking(bookingId, 10L);
    }

    @Test
    void confirmBooking_ShouldReturnNoContent() throws Exception {
        Long bookingId = 1L;
        User user = new User();
        user.setId(10L);
        user.setEmail("owner@test.com");

        when(userRepository.findByEmail("owner@test.com")).thenReturn(Optional.of(user));

        mockMvc.perform(patch("/api/bookings/{id}/confirm", bookingId)
                        .with(user("owner@test.com").roles("OWNER"))
                        .with(csrf()))
                .andExpect(status().isNoContent());

        verify(bookingService).confirmBooking(bookingId, 10L);
    }

    @Test
    void payBooking_ShouldReturnNoContent() throws Exception {
        Long bookingId = 1L;
        User user = new User();
        user.setId(10L);
        user.setEmail("client@test.com");

        when(userRepository.findByEmail("client@test.com")).thenReturn(Optional.of(user));

        mockMvc.perform(patch("/api/bookings/{id}/pay", bookingId)
                        .with(user("client@test.com"))
                        .with(csrf()))
                .andExpect(status().isNoContent());

        verify(bookingService).payBooking(bookingId, 10L);
    }

    @Test
    void getOwnerBookings_ShouldReturnList() throws Exception {
        User user = new User();
        user.setId(10L);
        user.setEmail("owner@test.com");

        PropertyBookingsResponse response = PropertyBookingsResponse.builder()
                .propertyId(100L)
                .propertyName("Hotel Test")
                .city("Warsaw")
                .build();

        when(userRepository.findByEmail("owner@test.com")).thenReturn(Optional.of(user));
        when(bookingService.getOwnerBookings(10L)).thenReturn(List.of(response));

        mockMvc.perform(get("/api/bookings/owner")
                        .with(user("owner@test.com").roles("OWNER")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].propertyName").value("Hotel Test"));
    }
}