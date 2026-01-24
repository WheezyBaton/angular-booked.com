package com.bookedapp.backend.repository;

import com.bookedapp.backend.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    Optional<Review> findByBookingId(Long bookingId);

    @Query("SELECT r FROM Review r " +
            "JOIN FETCH r.booking b " +
            "JOIN FETCH b.user u " +
            "WHERE r.property.id = :propertyId")
    List<Review> findAllByPropertyIdWithDetails(@Param("propertyId") Long propertyId);

    @Query("SELECT COALESCE(AVG(r.rating), 0.0) FROM Review r WHERE r.property.id = :propertyId")
    Double getAverageRating(@Param("propertyId") Long propertyId);

    @Query("SELECT COUNT(r) FROM Review r WHERE r.property.id = :propertyId")
    Integer countReviews(@Param("propertyId") Long propertyId);
}