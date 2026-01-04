package com.bookedapp.backend.repository;

import com.bookedapp.backend.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByPropertyId(Long propertyId);
    Optional<Review> findByBookingId(Long bookingId);
}