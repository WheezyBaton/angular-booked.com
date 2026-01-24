package com.bookedapp.backend.service;

import com.bookedapp.backend.dto.request.ReportRequest;
import com.bookedapp.backend.dto.response.ReportResponse;
import com.bookedapp.backend.model.*;
import com.bookedapp.backend.repository.BookingRepository;
import com.bookedapp.backend.repository.ReportRepository;
import com.bookedapp.backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ReportServiceTest {

    @Mock
    private ReportRepository reportRepository;
    @Mock
    private BookingRepository bookingRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private AuditLogService auditLogService;

    @InjectMocks
    private ReportService reportService;

    @Test
    void createReport_ShouldSucceed_WhenClientReportsOwner() {
        Long reporterId = 1L;
        Long ownerId = 2L;
        Long bookingId = 100L;

        User client = User.builder().id(reporterId).email("client@test.com").build();
        User owner = User.builder().id(ownerId).email("owner@test.com").build();

        Property property = Property.builder().owner(owner).build();

        Room room = Room.builder()
                .property(property)
                .name("Standard Room")
                .quantity(10)
                .build();

        Booking booking = Booking.builder()
                .id(bookingId)
                .user(client)
                .room(room)
                .build();

        ReportRequest request = new ReportRequest();
        request.setBookingId(bookingId);
        request.setReason(ReportReason.FRAUD);
        request.setDescription("Scam");

        when(userRepository.findById(reporterId)).thenReturn(Optional.of(client));
        when(bookingRepository.findById(bookingId)).thenReturn(Optional.of(booking));
        when(reportRepository.save(any(Report.class))).thenAnswer(invocation -> {
            Report r = invocation.getArgument(0);
            r.setId(50L);
            r.setCreatedAt(LocalDateTime.now());
            return r;
        });

        ReportResponse response = reportService.createReport(reporterId, request);

        assertThat(response.getId()).isEqualTo(50L);
        assertThat(response.getReporterEmail()).isEqualTo("client@test.com");
        assertThat(response.getReportedUserEmail()).isEqualTo("owner@test.com");
        assertThat(response.getReason()).isEqualTo(ReportReason.FRAUD);
        assertThat(response.getRoomName()).isEqualTo("Standard Room");

        verify(auditLogService).logAction(eq("CREATE_REPORT"), eq(reporterId), eq("Report"), eq(50L), anyString());
    }

    @Test
    void createReport_ShouldSucceed_WhenOwnerReportsClient() {
        Long reporterId = 2L;
        Long clientId = 1L;
        Long bookingId = 100L;

        User client = User.builder().id(clientId).email("client@test.com").build();
        User owner = User.builder().id(reporterId).email("owner@test.com").build();

        Property property = Property.builder().owner(owner).build();

        Room room = Room.builder()
                .property(property)
                .name("Deluxe Room")
                .quantity(5)
                .build();

        Booking booking = Booking.builder()
                .id(bookingId)
                .user(client)
                .room(room)
                .build();

        ReportRequest request = new ReportRequest();
        request.setBookingId(bookingId);
        request.setReason(ReportReason.DAMAGE);

        when(userRepository.findById(reporterId)).thenReturn(Optional.of(owner));
        when(bookingRepository.findById(bookingId)).thenReturn(Optional.of(booking));

        when(reportRepository.save(any(Report.class))).thenAnswer(i -> {
            Report r = i.getArgument(0);
            r.setId(51L);
            r.setCreatedAt(LocalDateTime.now());
            return r;
        });

        ReportResponse response = reportService.createReport(reporterId, request);

        assertThat(response.getReporterEmail()).isEqualTo("owner@test.com");
        assertThat(response.getReportedUserEmail()).isEqualTo("client@test.com");
        assertThat(response.getRoomName()).isEqualTo("Deluxe Room");
        verify(reportRepository).save(any(Report.class));
    }

    @Test
    void createReport_ShouldThrow_WhenReporterIsNotPartOfBooking() {
        Long reporterId = 99L;
        Long clientId = 1L;
        Long ownerId = 2L;

        User reporter = User.builder().id(reporterId).build();
        User client = User.builder().id(clientId).build();
        User owner = User.builder().id(ownerId).build();

        Property property = Property.builder().owner(owner).build();
        Room room = Room.builder().property(property).name("Room").quantity(1).build();
        Booking booking = Booking.builder().id(100L).user(client).room(room).build();

        ReportRequest request = new ReportRequest();
        request.setBookingId(100L);

        when(userRepository.findById(reporterId)).thenReturn(Optional.of(reporter));
        when(bookingRepository.findById(100L)).thenReturn(Optional.of(booking));

        assertThatThrownBy(() -> reportService.createReport(reporterId, request))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Nie jesteś stroną tej rezerwacji");

        verify(reportRepository, never()).save(any());
    }

    @Test
    void createReport_ShouldThrow_WhenBookingNotFound() {
        ReportRequest request = new ReportRequest();
        request.setBookingId(999L);
        when(userRepository.findById(1L)).thenReturn(Optional.of(new User()));
        when(bookingRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> reportService.createReport(1L, request))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Rezerwacja nie istnieje");
    }

    @Test
    void getAllReports_ShouldReturnList() {
        User u1 = User.builder().email("a@a.com").build();
        User u2 = User.builder().email("b@b.com").build();

        Room r = Room.builder().name("Single Room").build();

        Booking b = Booking.builder().room(r).build();

        Report report = Report.builder()
                .id(1L)
                .reporter(u1)
                .reportedUser(u2)
                .booking(b)
                .decisionStatus(DecisionStatus.PENDING)
                .build();

        when(reportRepository.findAllWithDetails()).thenReturn(List.of(report));

        List<ReportResponse> results = reportService.getAllReports();

        assertThat(results).hasSize(1);
        assertThat(results.get(0).getReporterEmail()).isEqualTo("a@a.com");
        assertThat(results.get(0).getRoomName()).isEqualTo("Single Room");
    }

    @Test
    void updateReportStatus_ShouldUpdateAndLog() {
        Long reportId = 10L;
        Long adminId = 5L;
        Report report = new Report();
        report.setId(reportId);
        report.setDecisionStatus(DecisionStatus.PENDING);

        when(reportRepository.findById(reportId)).thenReturn(Optional.of(report));

        reportService.updateReportStatus(reportId, DecisionStatus.APPROVED, adminId);

        assertThat(report.getDecisionStatus()).isEqualTo(DecisionStatus.APPROVED);
        verify(reportRepository).save(report);
        verify(auditLogService).logAction(eq("UPDATE_REPORT"), eq(adminId), eq("Report"), eq(reportId), anyString());
    }

    @Test
    void updateReportStatus_ShouldThrow_WhenReportNotFound() {
        when(reportRepository.findById(any())).thenReturn(Optional.empty());

        assertThatThrownBy(() -> reportService.updateReportStatus(1L, DecisionStatus.REJECTED, 1L))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Zgłoszenie nie istnieje");
    }
}