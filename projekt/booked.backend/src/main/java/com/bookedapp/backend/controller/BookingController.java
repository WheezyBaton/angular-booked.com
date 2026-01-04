package com.bookedapp.backend.controller;

import com.bookedapp.backend.dto.request.BookingRequest;
import com.bookedapp.backend.dto.response.BookingResponse;
import com.bookedapp.backend.dto.response.PropertySummaryDto;
import com.bookedapp.backend.model.Booking;
import com.bookedapp.backend.model.User;
import com.bookedapp.backend.repository.UserRepository;
import com.bookedapp.backend.service.BookingService;
import io.swagger.v3.oas.annotations.*;
import io.swagger.v3.oas.annotations.responses.*;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
@Tag(name = "Rezerwacje", description = "Zarządzanie procesem rezerwacji pokoi")
@SecurityRequirement(name = "bearerAuth")
public class BookingController {
    private final BookingService bookingService;
    private final UserRepository userRepository;

    @Operation(
            summary = "Utwórz nową rezerwację",
            description = "Tworzy rezerwację dla zalogowanego użytkownika. Sprawdza dostępność pokoju, status użytkownika (czy nie zbanowany) oraz poprawność dat."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Pomyślnie utworzono rezerwację"),
            @ApiResponse(responseCode = "400", description = "Pokój zajęty, błędne daty lub zbanowany użytkownik"),
            @ApiResponse(responseCode = "404", description = "Nie znaleziono pokoju lub użytkownika")
    })
    @PostMapping
    public ResponseEntity<BookingResponse> createBooking(
            @Valid @RequestBody BookingRequest request,
            @Parameter(hidden = true) Authentication authentication
    ) {
        String userEmail = authentication.getName();
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Zalogowany użytkownik nie został znaleziony w bazie."));

        Booking booking = bookingService.createBooking(
                user.getId(),
                request.getRoomId(),
                request.getCheckInDate(),
                request.getCheckOutDate()
        );

        BookingResponse response = BookingResponse.builder()
                .id(booking.getId())
                .checkInDate(booking.getCheckInDate())
                .checkOutDate(booking.getCheckOutDate())
                .totalPrice(booking.getTotalPrice())
                .status(booking.getStatus())
                .roomNumber(booking.getRoom().getRoomNumber())
                .property(PropertySummaryDto.builder()
                        .id(booking.getRoom().getProperty().getId())
                        .name(booking.getRoom().getProperty().getName())
                        .build())
                .build();

        return ResponseEntity.ok(response);
    }

    @Operation(
            summary = "Pobierz moje rezerwacje",
            description = "Zwraca listę wszystkich rezerwacji dokonanych przez zalogowanego użytkownika."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Pobrano listę rezerwacji")
    })
    @GetMapping("/my")
    public ResponseEntity<List<BookingResponse>> getMyBookings(
            @Parameter(hidden = true) Authentication authentication
    ) {
        String userEmail = authentication.getName();

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return ResponseEntity.ok(bookingService.getUserBookings(user.getId()));
    }

    @Operation(
            summary = "Anuluj rezerwację",
            description = "Zmienia status rezerwacji na CANCELLED. Można anulować tylko własne rezerwacje, które nie zostały jeszcze anulowane."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Pomyślnie anulowano rezerwację"),
            @ApiResponse(responseCode = "400", description = "Rezerwacja już anulowana lub należy do innego użytkownika"),
            @ApiResponse(responseCode = "404", description = "Nie znaleziono rezerwacji")
    })
    @PatchMapping("/{id}/cancel")
    public ResponseEntity<Void> cancelBooking(
            @Parameter(description = "ID rezerwacji do anulowania") @PathVariable Long id,
            @Parameter(hidden = true) Authentication authentication
    ) {
        String userEmail = authentication.getName();
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        bookingService.cancelBooking(id, user.getId());

        return ResponseEntity.noContent().build();
    }
}