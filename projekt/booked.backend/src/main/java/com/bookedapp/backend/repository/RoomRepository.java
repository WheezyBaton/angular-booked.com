package com.bookedapp.backend.repository;

import com.bookedapp.backend.model.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface RoomRepository extends JpaRepository<Room, Long> {
    List<Room> findByPropertyId(Long propertyId);

    //
    @Query("SELECT r FROM Room r " +
            "JOIN r.property p " +
            "WHERE p.verificationStatus = 'APPROVED' " +
            "AND (:city IS NULL OR LOWER(p.city) = LOWER(:city)) " +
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
            @Param("guestsNeeded") Long guestsNeeded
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