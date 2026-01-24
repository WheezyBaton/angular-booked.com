package com.bookedapp.backend.service;

import com.bookedapp.backend.dto.response.BookingResponse;
import com.bookedapp.backend.dto.response.PropertyBookingsResponse;
import com.bookedapp.backend.dto.response.PropertySummaryDto;
import com.bookedapp.backend.model.*;
import com.bookedapp.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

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
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nie znaleziono użytkownika o ID: " + userId));

        if (user.isBanned()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Twoje konto jest zablokowane. Nie możesz dokonywać nowych rezerwacji.");
        }

        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nie znaleziono typu pokoju o ID: " + roomId));

        if (room.getProperty().getOwner().isBanned()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Nie można dokonać rezerwacji w tym obiekcie (Właściciel zawieszony).");
        }

        Long currentBookings = bookingRepository.countOverlappingBookings(roomId, checkIn, checkOut);
        if (currentBookings >= room.getQuantity()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Wszystkie pokoje tego typu są zajęte w wybranym terminie.");
        }

        long days = ChronoUnit.DAYS.between(checkIn, checkOut);
        if (days <= 0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Data wyjazdu musi być późniejska niż data przyjazdu.");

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
                "Utworzono rezerwację (" + room.getName() + ") przez " + user.getEmail()
        );

        return savedBooking;
    }

    public List<BookingResponse> getUserBookings(Long userId) {
        List<Booking> bookings = bookingRepository.findByUserIdWithDetails(userId);

        return bookings.stream()
                .map(booking -> BookingResponse.builder()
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
                        .build())
                .toList();
    }

    public void cancelBooking(Long bookingId, Long userId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Rezerwacja nie istnieje"));

        if (!booking.getUser().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Nie możesz anulować cudzej rezerwacji!");
        }

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ta rezerwacja jest już anulowana.");
        }

        if (booking.getCheckInDate().isBefore(LocalDate.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nie można anulować rozpoczętej lub zakończonej rezerwacji.");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);

        auditLogService.logAction("CANCEL_BOOKING", userId, "Booking", bookingId, "Anulowano rezerwację");
    }

    @Transactional
    public void completeBooking(Long bookingId, Long userId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Rezerwacja nie istnieje"));

        Long ownerId = booking.getRoom().getProperty().getOwner().getId();
        if (!ownerId.equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Tylko właściciel obiektu może zakończyć rezerwację.");
        }

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nie można zakończyć anulowanej rezerwacji.");
        }

        if (booking.getStatus() == BookingStatus.COMPLETED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ta rezerwacja jest już zamknięta.");
        }

        if (booking.getCheckOutDate().isAfter(LocalDate.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nie można zamknąć rezerwacji przed datą wymeldowania.");
        }

        booking.setStatus(BookingStatus.COMPLETED);
        bookingRepository.save(booking);

        auditLogService.logAction("COMPLETE_BOOKING", userId, "Booking", bookingId, "Rezerwacja zakończona (wymeldowanie).");
    }

    @Transactional
    public void confirmBooking(Long bookingId, Long userId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Rezerwacja nie istnieje"));

        if (!booking.getRoom().getProperty().getOwner().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Nie masz uprawnień do potwierdzenia tej rezerwacji.");
        }

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Można potwierdzić tylko rezerwacje o statusie PENDING.");
        }

        booking.setStatus(BookingStatus.CONFIRMED);
        bookingRepository.save(booking);

        auditLogService.logAction("CONFIRM_BOOKING", userId, "Booking", bookingId, "Potwierdzono rezerwację");
    }

    @Transactional
    public void payBooking(Long bookingId, Long userId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Rezerwacja nie istnieje"));

        if (!booking.getUser().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Możesz opłacić tylko własną rezerwację.");
        }

        if (booking.getStatus() == BookingStatus.CANCELLED || booking.getStatus() == BookingStatus.COMPLETED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nie można opłacić anulowanej lub zakończonej rezerwacji.");
        }

        if (booking.getStatus() == BookingStatus.PAID) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rezerwacja jest już opłacona.");
        }

        booking.setStatus(BookingStatus.PAID);
        bookingRepository.save(booking);

        auditLogService.logAction("PAY_BOOKING", userId, "Booking", bookingId, "Opłacono rezerwację (symulacja)");
    }

    public List<PropertyBookingsResponse> getOwnerBookings(Long ownerId) {
        List<Booking> bookings = bookingRepository.findByOwnerIdWithDetails(ownerId);

        Map<Property, List<Booking>> bookingsByProperty = bookings.stream()
                .collect(Collectors.groupingBy(b -> b.getRoom().getProperty()));

        return bookingsByProperty.entrySet().stream()
                .map(entry -> {
                    Property property = entry.getKey();
                    List<Booking> propertyBookings = entry.getValue();

                    List<BookingResponse> bookingResponses = propertyBookings.stream()
                            .map(booking -> BookingResponse.builder()
                                    .id(booking.getId())
                                    .checkInDate(booking.getCheckInDate())
                                    .checkOutDate(booking.getCheckOutDate())
                                    .totalPrice(booking.getTotalPrice())
                                    .status(booking.getStatus())
                                    .roomName(booking.getRoom().getName())
                                    .property(PropertySummaryDto.builder()
                                            .id(property.getId())
                                            .name(property.getName())
                                            .build())
                                    .build())
                            .toList();

                    return PropertyBookingsResponse.builder()
                            .propertyId(property.getId())
                            .propertyName(property.getName())
                            .city(property.getCity())
                            .address(property.getAddress())
                            .bookings(bookingResponses)
                            .build();
                })
                .toList();
    }
}