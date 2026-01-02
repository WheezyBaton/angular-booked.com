package com.bookedapp.backend.repository;

import com.bookedapp.backend.model.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface RoomRepository extends JpaRepository<Room, Long> {
    List<Room> findByPropertyId(Long propertyId);
    @Query("SELECT r FROM Room r " +
            "WHERE LOWER(r.property.city) = LOWER(:city) " +
            "AND r.id NOT IN (" +
            "  SELECT b.room.id FROM Booking b " +
            "  WHERE b.status != 'CANCELLED' " +
            "  AND ((b.checkInDate < :checkOutDate) AND (b.checkOutDate > :checkInDate))" +
            ")")
    List<Room> findAvailableRooms(
            @Param("city") String city,
            @Param("checkInDate") LocalDate checkInDate,
            @Param("checkOutDate") LocalDate checkOutDate
    );
}