package com.bookedapp.backend.repository;

import com.bookedapp.backend.model.Report;
import com.bookedapp.backend.model.DecisionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface ReportRepository extends JpaRepository<Report, Long> {

    @Query("SELECT r FROM Report r " +
            "JOIN FETCH r.reporter " +
            "JOIN FETCH r.reportedUser " +
            "JOIN FETCH r.booking b " +
            "JOIN FETCH b.room room " +
            "JOIN FETCH room.property")
    List<Report> findAllWithDetails();
}