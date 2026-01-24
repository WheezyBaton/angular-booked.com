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
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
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
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Pomyślnie utworzono rezerwację"),
            @ApiResponse(responseCode = "400", description = "Nieprawidłowe dane (np. data wyjazdu przed przyjazdem)"),
            @ApiResponse(responseCode = "401", description = "Brak autoryzacji"),
            @ApiResponse(responseCode = "403", description = "Konto zbanowane lub właściciel obiektu zbanowany"),
            @ApiResponse(responseCode = "404", description = "Nie znaleziono pokoju lub użytkownika"),
            @ApiResponse(responseCode = "409", description = "Brak wolnych pokoi w wybranym terminie")
    })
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
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Pobrano listę rezerwacji"),
            @ApiResponse(responseCode = "401", description = "Brak autoryzacji")
    })
    @GetMapping("/my")
    public ResponseEntity<List<BookingResponse>> getMyBookings(Authentication authentication) {
        User user = getUserByAuth(authentication);
        return ResponseEntity.ok(bookingService.getUserBookings(user.getId()));
    }

    @Operation(summary = "Anuluj rezerwację")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Pomyślnie anulowano rezerwację"),
            @ApiResponse(responseCode = "400", description = "Rezerwacja już anulowana lub zakończona"),
            @ApiResponse(responseCode = "401", description = "Brak autoryzacji"),
            @ApiResponse(responseCode = "403", description = "Próba anulowania cudzej rezerwacji"),
            @ApiResponse(responseCode = "404", description = "Nie znaleziono rezerwacji")
    })
    @PatchMapping("/{id}/cancel")
    public ResponseEntity<Void> cancelBooking(@PathVariable Long id, Authentication authentication) {
        User user = getUserByAuth(authentication);
        bookingService.cancelBooking(id, user.getId());
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Zakończ rezerwację (Check-out)")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Pomyślnie zakończono pobyt"),
            @ApiResponse(responseCode = "400", description = "Za wcześnie na zakończenie lub rezerwacja ma zły status"),
            @ApiResponse(responseCode = "401", description = "Brak autoryzacji"),
            @ApiResponse(responseCode = "403", description = "Tylko właściciel może zakończyć rezerwację"),
            @ApiResponse(responseCode = "404", description = "Nie znaleziono rezerwacji")
    })
    @PatchMapping("/{id}/complete")
    public ResponseEntity<Void> completeBooking(@PathVariable Long id, Authentication authentication) {
        User user = getUserByAuth(authentication);
        bookingService.completeBooking(id, user.getId());
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Potwierdź rezerwację")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Pomyślnie potwierdzono rezerwację"),
            @ApiResponse(responseCode = "400", description = "Rezerwacja nie jest opłacona (wymagany status PAID)"),
            @ApiResponse(responseCode = "401", description = "Brak autoryzacji"),
            @ApiResponse(responseCode = "403", description = "Brak uprawnień do obiektu (tylko właściciel)"),
            @ApiResponse(responseCode = "404", description = "Nie znaleziono rezerwacji")
    })
    @PatchMapping("/{id}/confirm")
    public ResponseEntity<Void> confirmBooking(@PathVariable Long id, Authentication authentication) {
        User user = getUserByAuth(authentication);
        bookingService.confirmBooking(id, user.getId());
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Opłać rezerwację")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Pomyślnie opłacono rezerwację"),
            @ApiResponse(responseCode = "400", description = "Można opłacić tylko rezerwację o statusie PENDING"),
            @ApiResponse(responseCode = "401", description = "Brak autoryzacji"),
            @ApiResponse(responseCode = "403", description = "Próba opłacenia cudzej rezerwacji"),
            @ApiResponse(responseCode = "404", description = "Nie znaleziono rezerwacji")
    })
    @PatchMapping("/{id}/pay")
    public ResponseEntity<Void> payBooking(@PathVariable Long id, Authentication authentication) {
        User user = getUserByAuth(authentication);
        bookingService.payBooking(id, user.getId());
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Pobierz rezerwacje właściciela")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Pobrano listę rezerwacji dla obiektów właściciela"),
            @ApiResponse(responseCode = "401", description = "Brak autoryzacji"),
            @ApiResponse(responseCode = "403", description = "Brak roli OWNER")
    })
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