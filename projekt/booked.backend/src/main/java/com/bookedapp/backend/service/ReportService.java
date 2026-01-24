package com.bookedapp.backend.service;

import com.bookedapp.backend.dto.request.ReportRequest;
import com.bookedapp.backend.dto.response.ReportResponse;
import com.bookedapp.backend.model.*;
import com.bookedapp.backend.repository.BookingRepository;
import com.bookedapp.backend.repository.ReportRepository;
import com.bookedapp.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportService {
    private final ReportRepository reportRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Transactional
    public ReportResponse createReport(Long reporterId, ReportRequest request) {
        User reporter = userRepository.findById(reporterId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Reporter not found"));

        if (reporter.isBanned()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Twoje konto jest zablokowane. Nie możesz wysyłać zgłoszeń.");
        }

        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Rezerwacja nie istnieje"));

        User reportedUser;

        Long clientId = booking.getUser().getId();
        Long ownerId = booking.getRoom().getProperty().getOwner().getId();

        if (reporterId.equals(clientId)) {
            reportedUser = booking.getRoom().getProperty().getOwner();
        } else if (reporterId.equals(ownerId)) {
            reportedUser = booking.getUser();
        } else {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Nie jesteś stroną tej rezerwacji, nie możesz dokonać zgłoszenia.");
        }

        Report report = Report.builder()
                .reporter(reporter)
                .reportedUser(reportedUser)
                .booking(booking)
                .reason(request.getReason())
                .description(request.getDescription())
                .photoUrls(request.getPhotoUrls())
                .decisionStatus(DecisionStatus.PENDING)
                .createdAt(LocalDateTime.now())
                .build();

        reportRepository.save(report);

        auditLogService.logAction("CREATE_REPORT", reporterId, "Report", report.getId(),
                "Zgłoszono użytkownika: " + reportedUser.getEmail());

        return mapToResponse(report);
    }

    public List<ReportResponse> getAllReports() {
        return reportRepository.findAllWithDetails().stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public void updateReportStatus(Long reportId, DecisionStatus status, Long adminId) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Zgłoszenie nie istnieje"));

        report.setDecisionStatus(status);
        reportRepository.save(report);

        auditLogService.logAction("UPDATE_REPORT", adminId, "Report", reportId, "Status zmieniono na: " + status);
    }

    private ReportResponse mapToResponse(Report report) {
        return ReportResponse.builder()
                .id(report.getId())
                .bookingId(report.getBooking().getId())
                .reporterEmail(report.getReporter().getEmail())
                .reportedUserEmail(report.getReportedUser().getEmail())
                .reportedUserId(report.getReportedUser().getId())
                .roomName(report.getBooking().getRoom().getName())
                .reason(report.getReason())
                .description(report.getDescription())
                .decisionStatus(report.getDecisionStatus())
                .photoUrls(report.getPhotoUrls())
                .createdAt(report.getCreatedAt())
                .build();
    }
}