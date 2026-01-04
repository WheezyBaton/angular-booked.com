package com.bookedapp.backend.repository;

import com.bookedapp.backend.model.RoomAvailability;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface RoomAvailabilityRepository extends JpaRepository<RoomAvailability, Long> {
    List<RoomAvailability> findByRoomIdAndDateBetween(Long roomId, LocalDate start, LocalDate end);
}