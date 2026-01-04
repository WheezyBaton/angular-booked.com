package com.bookedapp.backend.repository;

import com.bookedapp.backend.model.Property;
import com.bookedapp.backend.model.VerificationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PropertyRepository extends JpaRepository<Property, Long> {
    List<Property> findByOwnerId(Long ownerId);
    List<Property> findByVerificationStatus(VerificationStatus status);
    List<Property> findByCityIgnoreCase(String city);
}