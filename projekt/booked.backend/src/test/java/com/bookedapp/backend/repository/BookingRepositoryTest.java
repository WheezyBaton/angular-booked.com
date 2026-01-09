package com.bookedapp.backend.repository;

import com.bookedapp.backend.model.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
class BookingRepositoryTest {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private TestEntityManager entityManager;

    private Room testRoom;

    @BeforeEach
    void setUp() {
        User owner = User.builder()
                .email("owner@test.com")
                .password("pass")
                .firstName("John")
                .lastName("Doe")
                .role(Role.OWNER)
                .build();
        entityManager.persist(owner);

        Property property = new Property();
        property.setOwner(owner);
        property.setName("Test Hotel");
        property.setCity("Warsaw");
        property.setAddress("Test Street 1");
        entityManager.persist(property);

        testRoom = new Room();
        testRoom.setName("Standard Room");
        testRoom.setQuantity(5);
        testRoom.setCapacity(2);
        testRoom.setPricePerNight(BigDecimal.valueOf(100));
        testRoom.setProperty(property);
        entityManager.persist(testRoom);

        User client = User.builder()
                .email("client@test.com")
                .password("pass")
                .firstName("Jane")
                .lastName("Smith")
                .role(Role.CLIENT)
                .build();
        entityManager.persist(client);

        Booking existingBooking = Booking.builder()
                .room(testRoom)
                .user(client)
                .checkInDate(LocalDate.of(2026, 5, 10))
                .checkOutDate(LocalDate.of(2026, 5, 15))
                .totalPrice(BigDecimal.valueOf(500))
                .status(BookingStatus.CONFIRMED)
                .build();
        entityManager.persist(existingBooking);

        entityManager.flush();
    }

    @Test
    void countOverlappingBookings_ShouldReturnOne_WhenDatesOverlapInside() {
        Long count = bookingRepository.countOverlappingBookings(
                testRoom.getId(),
                LocalDate.of(2026, 5, 12),
                LocalDate.of(2026, 5, 14)
        );

        assertThat(count).isEqualTo(1L);
    }

    @Test
    void countOverlappingBookings_ShouldReturnOne_WhenDatesOverlapStart() {
        Long count = bookingRepository.countOverlappingBookings(
                testRoom.getId(),
                LocalDate.of(2026, 5, 8),
                LocalDate.of(2026, 5, 12)
        );

        assertThat(count).isEqualTo(1L);
    }

    @Test
    void countOverlappingBookings_ShouldReturnZero_WhenDatesAreFree() {
        Long count = bookingRepository.countOverlappingBookings(
                testRoom.getId(),
                LocalDate.of(2026, 5, 20),
                LocalDate.of(2026, 5, 25)
        );

        assertThat(count).isEqualTo(0L);
    }
}