package com.bookedapp.backend.controller;

import com.bookedapp.backend.dto.request.BookingRequest;
import com.bookedapp.backend.dto.response.BookingResponse;
import com.bookedapp.backend.dto.response.PropertyBookingsResponse;
import com.bookedapp.backend.dto.response.PropertySummaryDto;
import com.bookedapp.backend.model.Booking;
import com.bookedapp.backend.model.User;
import com.bookedapp.backend.repository.UserRepository;
import com.bookedapp.backend.service.BookingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
@Tag(name = "Rezerwacje", description = "Zarządzanie procesem rezerwacji pokoi")
@SecurityRequirement(name = "bearerAuth")
public class BookingController {
    private final BookingService bookingService;
    private final UserRepository userRepository;

    @Operation(summary = "Utwórz nową rezerwację")
    @PostMapping
    public ResponseEntity<BookingResponse> createBooking(
            @Valid @RequestBody BookingRequest request,
            Authentication authentication
    ) {
        User user = getUserByAuth(authentication);
        Booking booking = bookingService.createBooking(
                user.getId(),
                request.getRoomId(),
                request.getCheckInDate(),
                request.getCheckOutDate()
        );
        return ResponseEntity.ok(mapToResponse(booking));
    }

    @Operation(summary = "Pobierz moje rezerwacje")
    @GetMapping("/my")
    public ResponseEntity<List<BookingResponse>> getMyBookings(Authentication authentication) {
        User user = getUserByAuth(authentication);
        return ResponseEntity.ok(bookingService.getUserBookings(user.getId()));
    }

    @Operation(summary = "Anuluj rezerwację")
    @PatchMapping("/{id}/cancel")
    public ResponseEntity<Void> cancelBooking(@PathVariable Long id, Authentication authentication) {
        User user = getUserByAuth(authentication);
        bookingService.cancelBooking(id, user.getId());
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Zakończ rezerwację (Check-out)")
    @PatchMapping("/{id}/complete")
    public ResponseEntity<Void> completeBooking(@PathVariable Long id, Authentication authentication) {
        User user = getUserByAuth(authentication);
        bookingService.completeBooking(id, user.getId());
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Potwierdź rezerwację")
    @PatchMapping("/{id}/confirm")
    public ResponseEntity<Void> confirmBooking(@PathVariable Long id, Authentication authentication) {
        User user = getUserByAuth(authentication);
        bookingService.confirmBooking(id, user.getId());
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Opłać rezerwację")
    @PatchMapping("/{id}/pay")
    public ResponseEntity<Void> payBooking(@PathVariable Long id, Authentication authentication) {
        User user = getUserByAuth(authentication);
        bookingService.payBooking(id, user.getId());
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Pobierz rezerwacje właściciela")
    @GetMapping("/owner")
    public ResponseEntity<List<PropertyBookingsResponse>> getOwnerBookings(Authentication authentication) {
        User user = getUserByAuth(authentication);
        return ResponseEntity.ok(bookingService.getOwnerBookings(user.getId()));
    }

    private User getUserByAuth(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private BookingResponse mapToResponse(Booking booking) {
        return BookingResponse.builder()
                .id(booking.getId())
                .checkInDate(booking.getCheckInDate())
                .checkOutDate(booking.getCheckOutDate())
                .totalPrice(booking.getTotalPrice())
                .status(booking.getStatus())
                .roomName(booking.getRoom().getName())
                .property(PropertySummaryDto.builder()
                        .id(booking.getRoom().getProperty().getId())
                        .name(booking.getRoom().getProperty().getName())
                        .build())
                .build();
    }
}