package com.bookedapp.backend.service;

import com.bookedapp.backend.dto.response.BookingResponse;
import com.bookedapp.backend.dto.response.PropertyBookingsResponse;
import com.bookedapp.backend.model.*;
import com.bookedapp.backend.repository.BookingRepository;
import com.bookedapp.backend.repository.RoomRepository;
import com.bookedapp.backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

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
        room.setName("Standard Room");
        room.setQuantity(5);
        room.setPricePerNight(BigDecimal.valueOf(100));
        room.setProperty(property);

        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(roomRepository.findById(roomId)).thenReturn(Optional.of(room));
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
                .isInstanceOf(ResponseStatusException.class)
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
        room.setQuantity(5);
        room.setProperty(property);

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(roomRepository.findById(10L)).thenReturn(Optional.of(room));
        when(bookingRepository.countOverlappingBookings(any(), any(), any())).thenReturn(5L);

        assertThatThrownBy(() -> bookingService.createBooking(1L, 10L, LocalDate.now(), LocalDate.now().plusDays(1)))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Wszystkie pokoje tego typu są zajęte");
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

        assertThatThrownBy(() -> bookingService.createBooking(1L, 10L, LocalDate.now(), LocalDate.now().plusDays(1)))
                .isInstanceOf(ResponseStatusException.class)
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
        LocalDate checkOut = LocalDate.now().plusDays(1);

        assertThatThrownBy(() -> bookingService.createBooking(1L, 10L, checkIn, checkOut))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Data wyjazdu musi być późniejsza");
    }

    @Test
    void getUserBookings_ShouldReturnMappedList() {
        Property property = new Property();
        property.setId(55L);
        property.setName("Grand Hotel");

        Room room = new Room();
        room.setName("Standard Room");
        room.setProperty(property);

        Booking booking = new Booking();
        booking.setId(1L);
        booking.setRoom(room);
        booking.setTotalPrice(BigDecimal.TEN);
        booking.setStatus(BookingStatus.CONFIRMED);

        when(bookingRepository.findByUserIdWithDetails(1L)).thenReturn(List.of(booking));

        List<BookingResponse> result = bookingService.getUserBookings(1L);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getRoomName()).isEqualTo("Standard Room");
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
        booking.setCheckInDate(LocalDate.now().plusDays(10));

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
                .isInstanceOf(ResponseStatusException.class)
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
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Ta rezerwacja jest już anulowana");
    }

    @Test
    void cancelBooking_ShouldThrow_WhenBookingAlreadyStarted() {
        Long bookingId = 100L;
        Long userId = 1L;

        User user = new User();
        user.setId(userId);

        Booking booking = new Booking();
        booking.setId(bookingId);
        booking.setUser(user);
        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setCheckInDate(LocalDate.now().minusDays(1));

        when(bookingRepository.findById(bookingId)).thenReturn(Optional.of(booking));

        assertThatThrownBy(() -> bookingService.cancelBooking(bookingId, userId))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Nie można anulować rozpoczętej lub zakończonej rezerwacji");
    }

    @Test
    void completeBooking_ShouldSuccess_WhenValid() {
        Long bookingId = 100L;
        Long ownerId = 5L;

        User owner = new User();
        owner.setId(ownerId);

        Property property = new Property();
        property.setOwner(owner);
        Room room = new Room();
        room.setProperty(property);

        Booking booking = new Booking();
        booking.setId(bookingId);
        booking.setRoom(room);
        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setCheckOutDate(LocalDate.now().minusDays(1));

        when(bookingRepository.findById(bookingId)).thenReturn(Optional.of(booking));

        bookingService.completeBooking(bookingId, ownerId);

        assertThat(booking.getStatus()).isEqualTo(BookingStatus.COMPLETED);
        verify(bookingRepository).save(booking);
        verify(auditLogService).logAction(eq("COMPLETE_BOOKING"), eq(ownerId), any(), eq(bookingId), anyString());
    }

    @Test
    void completeBooking_ShouldThrow_WhenUserIsNotOwner() {
        Long ownerId = 5L;
        Long hackerId = 99L;

        User owner = new User();
        owner.setId(ownerId);
        Property property = new Property();
        property.setOwner(owner);
        Room room = new Room();
        room.setProperty(property);

        Booking booking = new Booking();
        booking.setRoom(room);

        when(bookingRepository.findById(any())).thenReturn(Optional.of(booking));

        assertThatThrownBy(() -> bookingService.completeBooking(1L, hackerId))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Tylko właściciel obiektu może zakończyć rezerwację");
    }

    @Test
    void completeBooking_ShouldThrow_WhenStatusIsCancelledOrCompleted() {
        Long ownerId = 5L;
        User owner = new User();
        owner.setId(ownerId);
        Property property = new Property();
        property.setOwner(owner);
        Room room = new Room();
        room.setProperty(property);

        Booking booking = new Booking();
        booking.setRoom(room);
        booking.setStatus(BookingStatus.CANCELLED);

        when(bookingRepository.findById(any())).thenReturn(Optional.of(booking));

        assertThatThrownBy(() -> bookingService.completeBooking(1L, ownerId))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Nie można zakończyć anulowanej rezerwacji");

        booking.setStatus(BookingStatus.COMPLETED);
        assertThatThrownBy(() -> bookingService.completeBooking(1L, ownerId))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Ta rezerwacja jest już zamknięta");
    }

    @Test
    void completeBooking_ShouldThrow_WhenTooEarly() {
        Long ownerId = 5L;
        User owner = new User();
        owner.setId(ownerId);
        Property property = new Property();
        property.setOwner(owner);
        Room room = new Room();
        room.setProperty(property);

        Booking booking = new Booking();
        booking.setRoom(room);
        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setCheckOutDate(LocalDate.now().plusDays(5));

        when(bookingRepository.findById(any())).thenReturn(Optional.of(booking));

        assertThatThrownBy(() -> bookingService.completeBooking(1L, ownerId))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Nie można zamknąć rezerwacji przed datą wymeldowania");
    }

    @Test
    void confirmBooking_ShouldSuccess_WhenPendingAndOwner() {
        Long ownerId = 5L;
        User owner = new User();
        owner.setId(ownerId);
        Property property = new Property();
        property.setOwner(owner);
        Room room = new Room();
        room.setProperty(property);

        Booking booking = new Booking();
        booking.setId(100L);
        booking.setRoom(room);
        booking.setStatus(BookingStatus.PENDING);

        when(bookingRepository.findById(100L)).thenReturn(Optional.of(booking));

        bookingService.confirmBooking(100L, ownerId);

        assertThat(booking.getStatus()).isEqualTo(BookingStatus.CONFIRMED);
        verify(bookingRepository).save(booking);
    }

    @Test
    void confirmBooking_ShouldThrow_WhenNotPending() {
        Long ownerId = 5L;
        User owner = new User();
        owner.setId(ownerId);
        Property property = new Property();
        property.setOwner(owner);
        Room room = new Room();
        room.setProperty(property);

        Booking booking = new Booking();
        booking.setRoom(room);
        booking.setStatus(BookingStatus.CONFIRMED);

        when(bookingRepository.findById(any())).thenReturn(Optional.of(booking));

        assertThatThrownBy(() -> bookingService.confirmBooking(1L, ownerId))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Można potwierdzić tylko rezerwacje o statusie PENDING");
    }

    @Test
    void confirmBooking_ShouldThrow_WhenNotOwner() {
        Long ownerId = 5L;
        Long otherId = 99L;
        User owner = new User();
        owner.setId(ownerId);
        Property property = new Property();
        property.setOwner(owner);
        Room room = new Room();
        room.setProperty(property);

        Booking booking = new Booking();
        booking.setRoom(room);

        when(bookingRepository.findById(any())).thenReturn(Optional.of(booking));

        assertThatThrownBy(() -> bookingService.confirmBooking(1L, otherId))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Nie masz uprawnień");
    }

    @Test
    void payBooking_ShouldSuccess_WhenStatusValid() {
        Long userId = 1L;
        User user = new User();
        user.setId(userId);

        Booking booking = new Booking();
        booking.setId(100L);
        booking.setUser(user);
        booking.setStatus(BookingStatus.CONFIRMED);

        when(bookingRepository.findById(100L)).thenReturn(Optional.of(booking));

        bookingService.payBooking(100L, userId);

        assertThat(booking.getStatus()).isEqualTo(BookingStatus.PAID);
        verify(bookingRepository).save(booking);
    }

    @Test
    void payBooking_ShouldThrow_WhenUserNotOwnerOfBooking() {
        Long userId = 1L;
        Long otherId = 2L;
        User user = new User();
        user.setId(userId);

        Booking booking = new Booking();
        booking.setUser(user);

        when(bookingRepository.findById(any())).thenReturn(Optional.of(booking));

        assertThatThrownBy(() -> bookingService.payBooking(1L, otherId))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Możesz opłacić tylko własną rezerwację");
    }

    @Test
    void payBooking_ShouldThrow_WhenStatusInvalid() {
        Long userId = 1L;
        User user = new User();
        user.setId(userId);
        Booking booking = new Booking();
        booking.setUser(user);

        when(bookingRepository.findById(any())).thenReturn(Optional.of(booking));

        booking.setStatus(BookingStatus.CANCELLED);
        assertThatThrownBy(() -> bookingService.payBooking(1L, userId))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Nie można opłacić anulowanej");

        booking.setStatus(BookingStatus.PAID);
        assertThatThrownBy(() -> bookingService.payBooking(1L, userId))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Rezerwacja jest już opłacona");
    }

    @Test
    void getOwnerBookings_ShouldReturnGroupedList() {
        Long ownerId = 5L;

        Property p1 = new Property(); p1.setId(10L); p1.setName("Hotel A");
        Property p2 = new Property(); p2.setId(20L); p2.setName("Hotel B");

        Room r1 = new Room(); r1.setProperty(p1); r1.setName("R1");
        Room r2 = new Room(); r2.setProperty(p2); r2.setName("R2");

        Booking b1 = new Booking(); b1.setId(100L); b1.setRoom(r1); b1.setTotalPrice(BigDecimal.TEN);
        Booking b2 = new Booking(); b2.setId(101L); b2.setRoom(r2); b2.setTotalPrice(BigDecimal.ONE);

        when(bookingRepository.findByOwnerIdWithDetails(ownerId)).thenReturn(List.of(b1, b2));

        List<PropertyBookingsResponse> result = bookingService.getOwnerBookings(ownerId);

        assertThat(result).hasSize(2);

        PropertyBookingsResponse responseA = result.stream()
                .filter(r -> r.getPropertyId().equals(10L)).findFirst().orElseThrow();

        assertThat(responseA.getPropertyName()).isEqualTo("Hotel A");
        assertThat(responseA.getBookings()).hasSize(1);
        assertThat(responseA.getBookings().get(0).getId()).isEqualTo(100L);
    }
}