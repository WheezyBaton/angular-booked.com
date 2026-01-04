package com.bookedapp.backend.repository;

import com.bookedapp.backend.model.Report;
import com.bookedapp.backend.model.ReportStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReportRepository extends JpaRepository<Report, Long> {
    List<Report> findByStatus(ReportStatus status);
    List<Report> findByReportedUserId(Long userId);
}