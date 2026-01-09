package com.bookedapp.backend.repository;

import com.bookedapp.backend.model.Property;
import com.bookedapp.backend.model.VerificationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface PropertyRepository extends JpaRepository<Property, Long> {
    List<Property> findByOwnerId(Long ownerId);
    List<Property> findByVerificationStatus(VerificationStatus status);
    List<Property> findByCityIgnoreCase(String city);

    @Query("SELECT DISTINCT p.city FROM Property p WHERE p.verificationStatus = 'APPROVED' AND p.city IS NOT NULL")
    List<String> findAllUniqueCities();
}