package com.bookedapp.backend.controller;

import com.bookedapp.backend.dto.request.ReportRequest;
import com.bookedapp.backend.dto.response.ReportResponse;
import com.bookedapp.backend.model.ReportStatus;
import com.bookedapp.backend.model.User;
import com.bookedapp.backend.repository.UserRepository;
import com.bookedapp.backend.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;
    private final UserRepository userRepository;

    @PostMapping
    public ResponseEntity<ReportResponse> createReport(
            @RequestBody ReportRequest request,
            Authentication authentication) {

        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return ResponseEntity.ok(reportService.createReport(user.getId(), request));
    }

    @GetMapping
    public ResponseEntity<List<ReportResponse>> getAllReports() {
        return ResponseEntity.ok(reportService.getAllReports());
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Void> updateStatus(
            @PathVariable Long id,
            @RequestParam ReportStatus status,
            Authentication authentication) {

        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElseThrow();

        reportService.updateReportStatus(id, status, user.getId());
        return ResponseEntity.noContent().build();
    }
}