package com.bookedapp.backend.service;

import com.bookedapp.backend.dto.response.BookingResponse;
import com.bookedapp.backend.model.*;
import com.bookedapp.backend.repository.BookingRepository;
import com.bookedapp.backend.repository.RoomRepository;
import com.bookedapp.backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock
    private BookingRepository bookingRepository;
    @Mock
    private RoomRepository roomRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private AuditLogService auditLogService;

    @InjectMocks
    private BookingService bookingService;

    @Test
    void createBooking_ShouldSuccess_WhenAllConditionsMet() {
        Long userId = 1L;
        Long roomId = 10L;
        LocalDate checkIn = LocalDate.now().plusDays(1);
        LocalDate checkOut = LocalDate.now().plusDays(3);

        User user = new User();
        user.setId(userId);
        user.setBanned(false);
        user.setEmail("user@test.com");

        User owner = new User();
        owner.setBanned(false);

        Property property = new Property();
        property.setOwner(owner);

        Room room = new Room();
        room.setId(roomId);
        room.setName("Standard Room"); // Zmiana z setRoomNumber
        room.setQuantity(5);           // Nowe wymagane pole
        room.setPricePerNight(BigDecimal.valueOf(100));
        room.setProperty(property);

        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(roomRepository.findById(roomId)).thenReturn(Optional.of(room));
        // Zmiana: zamiast isRoomOccupied zwracamy 0 kolizji (0 < 5)
        when(bookingRepository.countOverlappingBookings(roomId, checkIn, checkOut)).thenReturn(0L);

        when(bookingRepository.save(any(Booking.class))).thenAnswer(invocation -> {
            Booking b = invocation.getArgument(0);
            b.setId(123L);
            return b;
        });

        Booking result = bookingService.createBooking(userId, roomId, checkIn, checkOut);

        assertThat(result.getId()).isEqualTo(123L);
        assertThat(result.getTotalPrice()).isEqualTo(BigDecimal.valueOf(200));
        assertThat(result.getStatus()).isEqualTo(BookingStatus.PENDING);

        verify(auditLogService).logAction(eq("CREATE_BOOKING"), eq(userId), eq("Booking"), eq(123L), anyString());
    }

    @Test
    void createBooking_ShouldThrow_WhenUserIsBanned() {
        User user = new User();
        user.setBanned(true);

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));

        assertThatThrownBy(() -> bookingService.createBooking(1L, 10L, LocalDate.now(), LocalDate.now().plusDays(1)))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Twoje konto jest zablokowane");
    }

    @Test
    void createBooking_ShouldThrow_WhenRoomOccupied() {
        User user = new User();
        user.setBanned(false);

        User owner = new User();
        owner.setBanned(false);
        Property property = new Property();
        property.setOwner(owner);

        Room room = new Room();
        room.setId(10L);
        room.setQuantity(5); // Mamy 5 pokoi tego typu
        room.setProperty(property);

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        // Najpierw serwis pobiera pokój
        when(roomRepository.findById(10L)).thenReturn(Optional.of(room));
        // Potem sprawdza dostępność. Zwracamy 5, co oznacza brak wolnych miejsc (5 >= 5)
        when(bookingRepository.countOverlappingBookings(any(), any(), any())).thenReturn(5L);

        assertThatThrownBy(() -> bookingService.createBooking(1L, 10L, LocalDate.now(), LocalDate.now().plusDays(1)))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Wszystkie pokoje tego typu są zajęte"); // Dostosuj do komunikatu w serwisie
    }

    @Test
    void createBooking_ShouldThrow_WhenOwnerIsBanned() {
        User user = new User();
        User owner = new User();
        owner.setBanned(true);

        Property property = new Property();
        property.setOwner(owner);
        Room room = new Room();
        room.setProperty(property);
        room.setQuantity(5);

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(roomRepository.findById(10L)).thenReturn(Optional.of(room));
        // countOverlappingBookings nie musi być wywoływane, bo ban właściciela przerywa proces

        assertThatThrownBy(() -> bookingService.createBooking(1L, 10L, LocalDate.now(), LocalDate.now().plusDays(1)))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Właściciel zawieszony");
    }

    @Test
    void createBooking_ShouldThrow_WhenDatesAreInvalid() {
        User user = new User();
        User owner = new User();
        owner.setBanned(false);
        Property property = new Property();
        property.setOwner(owner);
        Room room = new Room();
        room.setProperty(property);
        room.setQuantity(5);

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(roomRepository.findById(10L)).thenReturn(Optional.of(room));
        when(bookingRepository.countOverlappingBookings(any(), any(), any())).thenReturn(0L);

        LocalDate checkIn = LocalDate.now().plusDays(5);
        LocalDate checkOut = LocalDate.now().plusDays(1); // Data wsteczna

        assertThatThrownBy(() -> bookingService.createBooking(1L, 10L, checkIn, checkOut))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Data wyjazdu musi być późniejska");
    }

    @Test
    void getUserBookings_ShouldReturnMappedList() {
        Property property = new Property();
        property.setId(55L);
        property.setName("Grand Hotel");

        Room room = new Room();
        room.setName("Standard Room"); // Zmiana z setRoomNumber
        room.setProperty(property);

        Booking booking = new Booking();
        booking.setId(1L);
        booking.setRoom(room);
        booking.setTotalPrice(BigDecimal.TEN);
        booking.setStatus(BookingStatus.CONFIRMED);

        when(bookingRepository.findByUserId(1L)).thenReturn(List.of(booking));

        List<BookingResponse> result = bookingService.getUserBookings(1L);

        assertThat(result).hasSize(1);
        // Pole w BookingResponse nadal nazywa się roomNumber (zgodnie z DTO), ale zawiera wartość name z Room
        assertThat(result.get(0).getRoomNumber()).isEqualTo("Standard Room");
        assertThat(result.get(0).getProperty().getName()).isEqualTo("Grand Hotel");
        assertThat(result.get(0).getStatus()).isEqualTo(BookingStatus.CONFIRMED);
    }

    @Test
    void cancelBooking_ShouldSuccess_WhenOwnerCancels() {
        Long bookingId = 100L;
        Long userId = 1L;

        User user = new User();
        user.setId(userId);

        Booking booking = new Booking();
        booking.setId(bookingId);
        booking.setUser(user);
        booking.setStatus(BookingStatus.PENDING);

        when(bookingRepository.findById(bookingId)).thenReturn(Optional.of(booking));

        bookingService.cancelBooking(bookingId, userId);

        assertThat(booking.getStatus()).isEqualTo(BookingStatus.CANCELLED);
        verify(bookingRepository).save(booking);
        verify(auditLogService).logAction(eq("CANCEL_BOOKING"), eq(userId), any(), eq(bookingId), anyString());
    }

    @Test
    void cancelBooking_ShouldThrow_WhenUserIsNotOwner() {
        Long userId = 1L;
        Long otherUserId = 2L;

        User otherUser = new User();
        otherUser.setId(otherUserId);

        Booking booking = new Booking();
        booking.setUser(otherUser);

        when(bookingRepository.findById(100L)).thenReturn(Optional.of(booking));

        assertThatThrownBy(() -> bookingService.cancelBooking(100L, userId))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Nie możesz anulować cudzej rezerwacji");
    }

    @Test
    void cancelBooking_ShouldThrow_WhenAlreadyCancelled() {
        Long userId = 1L;
        User user = new User();
        user.setId(userId);

        Booking booking = new Booking();
        booking.setUser(user);
        booking.setStatus(BookingStatus.CANCELLED);

        when(bookingRepository.findById(100L)).thenReturn(Optional.of(booking));

        assertThatThrownBy(() -> bookingService.cancelBooking(100L, userId))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Ta rezerwacja jest już anulowana");
    }
}