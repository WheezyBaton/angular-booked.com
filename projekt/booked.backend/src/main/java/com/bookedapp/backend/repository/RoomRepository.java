package com.bookedapp.backend.repository;

import com.bookedapp.backend.model.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface RoomRepository extends JpaRepository<Room, Long> {

    @Query("SELECT r FROM Room r " +
            "JOIN r.property p " +
            "WHERE p.decisionStatus = 'APPROVED' " +
            "AND p.owner.isBanned = false " +
            "AND (:city IS NULL OR LOWER(p.city) = LOWER(CAST(:city AS string))) " +
            "AND (:minPrice IS NULL OR r.pricePerNight >= :minPrice) " +
            "AND (:maxPrice IS NULL OR r.pricePerNight <= :maxPrice) " +
            "AND r.quantity >= :roomsNeeded " +
            "AND (" +
            "   (:checkInDate IS NULL OR :checkOutDate IS NULL) " +
            "   OR " +
            "   (r.quantity - (" +
            "       SELECT COUNT(b) FROM Booking b " +
            "       WHERE b.room.id = r.id " +
            "       AND b.status != 'CANCELLED' " +
            "       AND (b.checkInDate < :checkOutDate AND b.checkOutDate > :checkInDate)" +
            "   )) >= :roomsNeeded" +
            ") " +
            "AND (:guestsNeeded IS NULL OR (r.capacity * :roomsNeeded) >= :guestsNeeded) " +
            "AND (:requiredAmenities IS NULL OR :amenitiesSize = 0 OR " +
            "  (SELECT COUNT(DISTINCT a) FROM Property p2 JOIN p2.amenities a " +
            "   WHERE p2 = p AND a.name IN :requiredAmenities) = :amenitiesSize)")
    List<Room> findAvailableRooms(
            @Param("city") String city,
            @Param("checkInDate") LocalDate checkInDate,
            @Param("checkOutDate") LocalDate checkOutDate,
            @Param("requiredAmenities") List<String> requiredAmenities,
            @Param("amenitiesSize") Long amenitiesSize,
            @Param("roomsNeeded") Long roomsNeeded,
            @Param("guestsNeeded") Long guestsNeeded,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice
    );

    @Query("SELECT r FROM Room r " +
            "WHERE r.property.id = :propertyId " +
            "AND r.quantity > (" +
            "   SELECT COUNT(b) FROM Booking b " +
            "   WHERE b.room.id = r.id " +
            "   AND b.status != 'CANCELLED' " +
            "   AND (b.checkInDate < :checkOutDate AND b.checkOutDate > :checkInDate)" +
            ")")
    List<Room> findAvailableRoomsByProperty(
            @Param("propertyId") Long propertyId,
            @Param("checkInDate") LocalDate checkInDate,
            @Param("checkOutDate") LocalDate checkOutDate
    );
}