package com.bookedapp.backend.repository;

import com.bookedapp.backend.model.Amenity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;

public interface AmenityRepository extends JpaRepository<Amenity, Long> {
    Optional<Amenity> findByName(String name);
    List<Amenity> findByNameIn(List<String> names);
}