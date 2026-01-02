package com.bookedapp.backend.service;

import com.bookedapp.backend.dto.response.BookingResponse;
import com.bookedapp.backend.dto.response.PropertySummaryDto;
import com.bookedapp.backend.model.*;
import com.bookedapp.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Transactional
    public Booking createBooking(Long userId, Long roomId, LocalDate checkIn, LocalDate checkOut) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono użytkownika o ID: " + userId));

        if (user.isBanned()) {
            throw new RuntimeException("Twoje konto jest zablokowane. Nie możesz dokonywać nowych rezerwacji.");
        }

        if (bookingRepository.isRoomOccupied(roomId, checkIn, checkOut)) {
            throw new RuntimeException("Pokój jest już zajęty w tym terminie.");
        }

        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono pokoju o ID: " + roomId));

        if (room.getProperty().getOwner().isBanned()) {
            throw new RuntimeException("Nie można dokonać rezerwacji w tym obiekcie (Właściciel zawieszony).");
        }

        long days = ChronoUnit.DAYS.between(checkIn, checkOut);
        if (days <= 0) throw new RuntimeException("Data wyjazdu musi być późniejska niż data przyjazdu.");
        BigDecimal totalPrice = room.getPricePerNight().multiply(BigDecimal.valueOf(days));

        Booking booking = Booking.builder()
                .room(room)
                .user(user)
                .checkInDate(checkIn)
                .checkOutDate(checkOut)
                .totalPrice(totalPrice)
                .status(BookingStatus.PENDING)
                .build();

        Booking savedBooking = bookingRepository.save(booking);

        auditLogService.logAction(
                "CREATE_BOOKING",
                userId,
                "Booking",
                savedBooking.getId(),
                "Utworzono rezerwację przez użytkownika " + user.getEmail()
        );

        return savedBooking;
    }

    public List<BookingResponse> getUserBookings(Long userId) {
        List<Booking> bookings = bookingRepository.findByUserId(userId);

        return bookings.stream()
                .map(booking -> BookingResponse.builder()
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
                        .build())
                .toList();
    }

    public void cancelBooking(Long bookingId, Long userId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Rezerwacja nie istnieje"));

        if (!booking.getUser().getId().equals(userId)) {
            throw new RuntimeException("Nie możesz anulować cudzej rezerwacji!");
        }

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new RuntimeException("Ta rezerwacja jest już anulowana.");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);

        auditLogService.logAction("CANCEL_BOOKING", userId, "Booking", bookingId, "Anulowano rezerwację");
    }
}